import { EventEmitter } from 'node:events';
import { randomInt } from 'node:crypto';
import { getAvatar } from './shared/identity';
import { modeFor } from './game-engine';
import { AppError } from './errors';
import type { AnswerInput, AuthenticatedPlayer, LivePlayer, RoomSnapshot, RoundResult, Settings } from './domain';
import type { Persistence } from './persistence';

interface SecretRound {
  challengeId: string;
  answers: Map<string, { value: string | number; submittedAt: number }>;
}

interface RoomAggregate {
  snapshot: RoomSnapshot;
  secretRound: SecretRound | null;
  sessionId: string | null;
  timer: NodeJS.Timeout | null;
  settleTimer: NodeJS.Timeout | null;
}

const ROOM_TTL_MS = 4 * 60 * 60 * 1000;
const HOST_DISCONNECT_GRACE_MS = 12_000;

export class RoomService extends EventEmitter {
  private rooms = new Map<string, RoomAggregate>();

  constructor(private readonly persistence: Persistence) {
    super();
    const cleanup = setInterval(() => this.cleanup(), 60_000);
    cleanup.unref();
  }

  get(code: string) {
    const room = this.rooms.get(code);
    if (!room) throw new AppError('ROOM_NOT_FOUND', 'No room was found with that code.', 404);
    return this.copy(room.snapshot);
  }

  listHistory(playerId: string, take: number) {
    return this.persistence.history(playerId, take);
  }

  async create(identity: AuthenticatedPlayer, avatar: number, settings: Settings) {
    const code = this.newCode();
    const now = Date.now();
    const option = getAvatar(avatar);
    const host: LivePlayer = {
      id: identity.playerId,
      name: identity.nickname,
      avatar,
      color: option.color,
      isHost: true,
      joinedAt: now,
      connected: true,
      score: 0,
      wins: 0,
      correctCount: 0,
      totalResponseMs: 0,
    };
    const snapshot: RoomSnapshot = {
      code,
      hostId: identity.playerId,
      settings,
      players: [host],
      status: 'lobby',
      createdAt: now,
      updatedAt: now,
      revision: 0,
      currentRound: 0,
      round: null,
      history: [],
      finishedAt: null,
    };
    const aggregate: RoomAggregate = { snapshot, secretRound: null, sessionId: null, timer: null, settleTimer: null };
    this.rooms.set(code, aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(snapshot);
  }

  async join(code: string, identity: AuthenticatedPlayer, avatar = 0) {
    const aggregate = this.requireRoom(code);
    const current = aggregate.snapshot;
    const existing = current.players.find((player) => player.id === identity.playerId);
    if (existing) {
      existing.connected = true;
      this.touch(aggregate);
      await this.persist(aggregate);
      this.changed(aggregate);
      return this.copy(current);
    }
    if (current.status !== 'lobby') throw new AppError('ROOM_IN_PROGRESS', 'This game has already started.', 409);
    if (current.players.length >= current.settings.maxPlayers) throw new AppError('ROOM_FULL', 'This room is full.', 409);
    const clean = identity.nickname.trim();
    if (current.players.some((player) => player.name.toLocaleLowerCase() === clean.toLocaleLowerCase())) {
      throw new AppError('NICKNAME_TAKEN', 'That nickname is already in this room.', 409);
    }
    const option = getAvatar(avatar);
    current.players.push({
      id: identity.playerId,
      name: clean,
      avatar,
      color: option.color,
      isHost: false,
      joinedAt: Date.now(),
      connected: true,
      score: 0,
      wins: 0,
      correctCount: 0,
      totalResponseMs: 0,
    });
    this.touch(aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(current);
  }

  async leave(code: string, playerId: string) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    const index = room.players.findIndex((player) => player.id === playerId);
    if (index < 0) return this.copy(room);
    if (room.status === 'lobby') room.players.splice(index, 1);
    else room.players[index].connected = false;
    if (room.players.length === 0) {
      this.dispose(aggregate);
      this.rooms.delete(code);
      void this.persistence.closeRoom(code).catch((error) => this.emit('persistenceError', error));
      this.emit('closed', { code, reason: 'empty' });
      return null;
    }
    this.transferHostIfNeeded(aggregate, playerId);
    this.touch(aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(room);
  }

  async disconnected(code: string, playerId: string) {
    const aggregate = this.rooms.get(code);
    if (!aggregate) return;
    const player = aggregate.snapshot.players.find((item) => item.id === playerId);
    if (!player) return;
    player.connected = false;
    this.transferHostIfNeeded(aggregate, playerId);
    this.touch(aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    if (aggregate.snapshot.status === 'lobby') {
      setTimeout(() => {
        const live = this.rooms.get(code);
        const still = live?.snapshot.players.find((item) => item.id === playerId);
        if (still && !still.connected) void this.leave(code, playerId).catch(() => undefined);
      }, HOST_DISCONNECT_GRACE_MS).unref();
    }
  }

  async rename(code: string, playerId: string, nickname: string) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    if (room.status !== 'lobby') throw new AppError('ROOM_LOCKED', 'Nicknames are locked after the game starts.', 409);
    const player = this.requireMember(room, playerId);
    if (room.players.some((item) => item.id !== playerId && item.name.toLowerCase() === nickname.toLowerCase())) {
      throw new AppError('NICKNAME_TAKEN', 'That nickname is already in this room.', 409);
    }
    player.name = nickname;
    await this.persistence.updateNickname(playerId, nickname);
    this.touch(aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(room);
  }

  async updateSettings(code: string, playerId: string, patch: Partial<Settings>) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    this.requireHost(room, playerId);
    if (room.status !== 'lobby') throw new AppError('ROOM_LOCKED', 'Room settings are locked after the game starts.', 409);
    const settings = { ...room.settings, ...patch };
    if (settings.maxPlayers < room.players.length) throw new AppError('CAPACITY_TOO_LOW', 'Capacity is below the number of players in the room.');
    room.settings = settings;
    this.touch(aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(room);
  }

  async start(code: string, playerId: string) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    this.requireHost(room, playerId);
    if (room.status !== 'lobby') throw new AppError('INVALID_STATE', 'This room cannot start a game right now.', 409);
    if (room.players.filter((player) => player.connected).length < 2) {
      throw new AppError('NEED_MORE_PLAYERS', 'At least two connected players are required to start.', 409);
    }
    for (const player of room.players) {
      player.score = 0;
      player.wins = 0;
      player.correctCount = 0;
      player.totalResponseMs = 0;
    }
    room.history = [];
    room.finishedAt = null;
    room.currentRound = 0;
    room.status = 'playing';
    await this.beginRound(aggregate, 3_000);
    if (aggregate.snapshot.round) {
      try {
        aggregate.sessionId = await this.persistence.startSession(room, {
          challengeId: aggregate.secretRound!.challengeId,
          startedAt: room.round!.startedAt,
          deadlineAt: room.round!.deadlineAt,
        });
      } catch (error) {
        this.emit('persistenceError', error);
      }
    }
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(room);
  }

  submitAnswer(code: string, playerId: string, input: AnswerInput) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    if (room.status !== 'playing' || !room.round || !aggregate.secretRound) {
      throw new AppError('ROUND_CLOSED', 'This round is no longer accepting answers.', 409);
    }
    const player = this.requireMember(room, playerId);
    if (!player.connected) throw new AppError('PLAYER_DISCONNECTED', 'Reconnect to submit an answer.', 409);
    if (input.roundIndex !== room.round.roundIndex) throw new AppError('STALE_ROUND', 'That answer belongs to an older round.', 409);
    if (Date.now() < room.round.startedAt) throw new AppError('ROUND_NOT_STARTED', 'The round countdown has not finished yet.', 409);
    const mode = modeFor(room.settings.gameId);
    if (!mode.validate(input.value)) throw new AppError('INVALID_ANSWER', 'That answer is not valid for this game.');
    if (aggregate.secretRound.answers.has(playerId)) throw new AppError('DUPLICATE_ANSWER', 'You have already locked in an answer.', 409);
    const submittedAt = Date.now();
    if (submittedAt > room.round.deadlineAt) throw new AppError('ROUND_EXPIRED', 'The timer has ended.', 409);
    aggregate.secretRound.answers.set(playerId, { value: input.value, submittedAt });
    room.round.answeredPlayerIds = [...aggregate.secretRound.answers.keys()];
    this.touch(aggregate);
    this.changed(aggregate);
    if (aggregate.secretRound.answers.size >= room.players.filter((item) => item.connected).length) {
      aggregate.settleTimer = setTimeout(() => void this.finalize(code), 650);
      aggregate.settleTimer.unref();
    }
    return { accepted: true as const };
  }

  async advance(code: string, playerId: string) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    this.requireHost(room, playerId);
    if (room.status !== 'results') throw new AppError('INVALID_STATE', 'The round results are not ready.', 409);
    if (room.history.length >= room.settings.rounds) {
      room.status = 'finished';
      room.finishedAt = Date.now();
      this.touch(aggregate);
      if (aggregate.sessionId) {
        try { await this.persistence.finishSession(room, aggregate.sessionId); }
        catch (error) { this.emit('persistenceError', error); }
      }
    } else {
      room.status = 'playing';
      await this.beginRound(aggregate, 2_500);
    }
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(room);
  }

  async rematch(code: string, playerId: string) {
    const aggregate = this.requireRoom(code);
    const room = aggregate.snapshot;
    this.requireHost(room, playerId);
    if (room.status !== 'finished') throw new AppError('INVALID_STATE', 'Only a completed game can be restarted.', 409);
    room.status = 'lobby';
    room.history = [];
    room.currentRound = 0;
    room.finishedAt = null;
    room.round = null;
    aggregate.secretRound = null;
    aggregate.sessionId = null;
    room.players.forEach((player) => {
      player.score = 0;
      player.wins = 0;
      player.correctCount = 0;
      player.totalResponseMs = 0;
    });
    this.touch(aggregate);
    await this.persist(aggregate);
    this.changed(aggregate);
    return this.copy(room);
  }

  private async finalize(code: string) {
    const aggregate = this.rooms.get(code);
    if (!aggregate || aggregate.snapshot.status !== 'playing' || !aggregate.snapshot.round || !aggregate.secretRound) return;
    const room = aggregate.snapshot;
    const liveRound = room.round;
    if (!liveRound) return;
    const secret = aggregate.secretRound;
    const now = Date.now();
    if (now < liveRound.deadlineAt && secret.answers.size < room.players.filter((item) => item.connected).length) return;
    this.clearRoundTimers(aggregate);
    const durationMs = room.settings.roundDuration * 1000;
    const mode = modeFor(room.settings.gameId);
    const results = room.players.map((player) => {
      const answer = secret.answers.get(player.id);
      const responseMs = answer ? Math.max(0, Math.min(durationMs, answer.submittedAt - liveRound.startedAt)) : null;
      const scored = answer && responseMs !== null
        ? mode.score(secret.challengeId, answer.value, responseMs, durationMs)
        : { correct: false, points: 0 };
      return { playerId: player.id, answer: answer?.value ?? null, ...scored, responseMs };
    });
    const top = Math.max(0, ...results.map((item) => item.points));
    const winnerIds = top > 0 ? results.filter((item) => item.points === top).map((item) => item.playerId) : [];
    const result: RoundResult = {
      roundNumber: liveRound.roundIndex + 1,
      gameId: room.settings.gameId,
      challengeId: secret.challengeId,
      startedAt: liveRound.startedAt,
      endedAt: now,
      answerLabel: mode.reveal(secret.challengeId),
      challenge: liveRound.challenge,
      results,
      winnerIds,
    };
    room.players = room.players.map((player) => {
      const item = results.find((entry) => entry.playerId === player.id)!;
      return {
        ...player,
        score: player.score + item.points,
        wins: player.wins + (winnerIds.includes(player.id) ? 1 : 0),
        correctCount: player.correctCount + (item.correct ? 1 : 0),
        totalResponseMs: player.totalResponseMs + (item.correct && item.responseMs !== null ? item.responseMs : 0),
      };
    });
    room.history.push(result);
    room.status = 'results';
    room.round = null;
    aggregate.secretRound = null;
    this.touch(aggregate);
    if (aggregate.sessionId) {
      try { await this.persistence.saveRound(room, aggregate.sessionId, result); }
      catch (error) { this.emit('persistenceError', error); }
    }
    await this.persist(aggregate);
    this.changed(aggregate);
  }

  private async beginRound(aggregate: RoomAggregate, countdownMs = 0) {
    const room = aggregate.snapshot;
    const mode = modeFor(room.settings.gameId);
    const used = room.history.map((round) => round.challengeId);
    const { challengeId } = mode.startRound(used);
    const startedAt = Date.now() + countdownMs;
    const deadlineAt = startedAt + room.settings.roundDuration * 1000;
    const roundIndex = room.history.length;
    room.currentRound = roundIndex + 1;
    room.round = {
      roundIndex,
      startedAt,
      deadlineAt,
      challenge: mode.publicData(challengeId),
      answeredPlayerIds: [],
    };
    aggregate.secretRound = { challengeId, answers: new Map() };
    this.clearRoundTimers(aggregate);
    aggregate.timer = setTimeout(() => void this.finalize(room.code), Math.max(0, deadlineAt - Date.now()));
    aggregate.timer.unref();
  }

  private requireRoom(code: string) {
    const room = this.rooms.get(code);
    if (!room) throw new AppError('ROOM_NOT_FOUND', 'No room was found with that code.', 404);
    return room;
  }
  private requireHost(room: RoomSnapshot, playerId: string) {
    if (room.hostId !== playerId) throw new AppError('HOST_ONLY', 'Only the room host can do that.', 403);
    this.requireMember(room, playerId);
  }
  private requireMember(room: RoomSnapshot, playerId: string) {
    const player = room.players.find((item) => item.id === playerId);
    if (!player) throw new AppError('NOT_A_MEMBER', 'You are not a member of this room.', 403);
    return player;
  }
  private transferHostIfNeeded(aggregate: RoomAggregate, leavingId: string) {
    const room = aggregate.snapshot;
    const currentHost = room.players.find((player) => player.id === room.hostId);
    if (currentHost && currentHost.id !== leavingId && currentHost.connected) return;
    const successor = room.players
      .filter((player) => player.id !== leavingId && player.connected)
      .sort((a, b) => a.joinedAt - b.joinedAt)[0]
      ?? room.players.find((player) => player.id !== leavingId);
    if (!successor) return;
    room.hostId = successor.id;
    room.players = room.players.map((player) => ({ ...player, isHost: player.id === successor.id }));
  }
  private newCode() {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const code = String(randomInt(100_000, 1_000_000));
      if (!this.rooms.has(code)) return code;
    }
    throw new AppError('CODE_EXHAUSTED', 'Could not allocate a room code. Try again.', 503);
  }
  private touch(aggregate: RoomAggregate) {
    aggregate.snapshot.revision += 1;
    aggregate.snapshot.updatedAt = Date.now();
  }
  private changed(aggregate: RoomAggregate) {
    this.emit('change', this.copy(aggregate.snapshot));
  }
  private async persist(aggregate: RoomAggregate) {
    try {
      await this.persistence.saveRoom(aggregate.snapshot);
    } catch (error) {
      this.emit('persistenceError', error);
    }
  }
  private copy(room: RoomSnapshot): RoomSnapshot {
    return structuredClone(room);
  }
  private clearRoundTimers(aggregate: RoomAggregate) {
    if (aggregate.timer) clearTimeout(aggregate.timer);
    if (aggregate.settleTimer) clearTimeout(aggregate.settleTimer);
    aggregate.timer = null;
    aggregate.settleTimer = null;
  }
  private dispose(aggregate: RoomAggregate) { this.clearRoundTimers(aggregate); }
  private cleanup() {
    const now = Date.now();
    for (const [code, aggregate] of this.rooms) {
      if (now - aggregate.snapshot.updatedAt > ROOM_TTL_MS) {
        this.dispose(aggregate);
        this.rooms.delete(code);
        void this.persistence.closeRoom(code).catch((error) => this.emit('persistenceError', error));
        this.emit('closed', { code, reason: 'expired' });
      }
    }
  }
}
