import { PrismaClient } from '@prisma/client';
import type { GuestIdentity, RoomSnapshot, RoundResult } from './domain';

export interface Persistence {
  createGuest(guestKey: string, nickname: string): Promise<GuestIdentity>;
  updateNickname(playerId: string, nickname: string): Promise<void>;
  closeRoom(code: string): Promise<void>;
  saveRoom(snapshot: RoomSnapshot): Promise<void>;
  startSession(snapshot: RoomSnapshot, firstRound: { challengeId: string; startedAt: number; deadlineAt: number }): Promise<string>;
  saveRound(snapshot: RoomSnapshot, sessionId: string, result: RoundResult): Promise<void>;
  finishSession(snapshot: RoomSnapshot, sessionId: string): Promise<void>;
  history(playerId: string, take: number): Promise<unknown[]>;
  leaderboard(take: number): Promise<unknown[]>;
  close(): Promise<void>;
}

export class MemoryPersistence implements Persistence {
  private guests = new Map<string, GuestIdentity>();
  async createGuest(guestKey: string, nickname: string) {
    const existing = this.guests.get(guestKey);
    const guest = existing ?? { playerId: `guest_${crypto.randomUUID()}`, nickname, guestKey };
    guest.nickname = nickname;
    this.guests.set(guestKey, guest);
    return { ...guest };
  }
  async updateNickname(playerId: string, nickname: string) {
    for (const [key, guest] of this.guests) {
      if (guest.playerId === playerId) this.guests.set(key, { ...guest, nickname });
    }
  }
  async closeRoom() {}
  async saveRoom() {}
  async startSession() { return `session_${crypto.randomUUID()}`; }
  async saveRound() {}
  async finishSession() {}
  async history() { return []; }
  async leaderboard() { return []; }
  async close() {}
}

export class PrismaPersistence implements Persistence {
  constructor(private readonly prisma: PrismaClient) {}

  async createGuest(guestKey: string, nickname: string): Promise<GuestIdentity> {
    const player = await this.prisma.player.upsert({
      where: { guestKey },
      create: { guestKey, nickname },
      update: { nickname },
      select: { id: true, guestKey: true, nickname: true },
    });
    return { playerId: player.id, guestKey: player.guestKey, nickname: player.nickname };
  }

  async updateNickname(playerId: string, nickname: string) {
    await this.prisma.player.update({ where: { id: playerId }, data: { nickname } });
  }

  async closeRoom(code: string) {
    await this.prisma.gameRoom.updateMany({
      where: { roomCode: code, status: { not: 'CLOSED' } },
      data: { status: 'CLOSED', closedAt: new Date() },
    });
  }

  async saveRoom(snapshot: RoomSnapshot) {
    await this.prisma.$transaction(async (tx) => {
      const settings = {
        gameId: snapshot.settings.gameId,
        maxPlayers: snapshot.settings.maxPlayers,
        rounds: snapshot.settings.rounds,
        roundDuration: snapshot.settings.roundDuration,
      };
      await tx.gameRoom.upsert({
        where: { roomCode: snapshot.code },
        create: {
          roomCode: snapshot.code,
          hostId: snapshot.hostId,
          gameMode: snapshot.settings.gameId,
          status: dbRoomStatus(snapshot.status),
          maxPlayers: snapshot.settings.maxPlayers,
          settings,
          createdAt: new Date(snapshot.createdAt),
          updatedAt: new Date(snapshot.updatedAt),
          closedAt: snapshot.finishedAt ? new Date(snapshot.finishedAt) : null,
        },
        update: {
          hostId: snapshot.hostId,
          gameMode: snapshot.settings.gameId,
          status: dbRoomStatus(snapshot.status),
          maxPlayers: snapshot.settings.maxPlayers,
          settings,
          updatedAt: new Date(snapshot.updatedAt),
          closedAt: snapshot.finishedAt ? new Date(snapshot.finishedAt) : null,
        },
      });

      const room = await tx.gameRoom.findUniqueOrThrow({ where: { roomCode: snapshot.code }, select: { id: true } });
      const ids = snapshot.players.map((player) => player.id);
      await tx.roomPlayer.deleteMany({ where: { roomId: room.id, playerId: { notIn: ids } } });
      for (const player of snapshot.players) {
        await tx.roomPlayer.upsert({
          where: { roomId_playerId: { roomId: room.id, playerId: player.id } },
          create: {
            roomId: room.id,
            playerId: player.id,
            nickname: player.name,
            avatar: player.avatar,
            joinedAt: new Date(player.joinedAt),
            lastSeenAt: new Date(),
            disconnectedAt: player.connected ? null : new Date(),
          },
          update: {
            nickname: player.name,
            avatar: player.avatar,
            lastSeenAt: new Date(),
            disconnectedAt: player.connected ? null : new Date(),
          },
        });
      }
    });
  }

  async startSession(snapshot: RoomSnapshot, firstRound: { challengeId: string; startedAt: number; deadlineAt: number }) {
    const room = await this.prisma.gameRoom.findUniqueOrThrow({ where: { roomCode: snapshot.code }, select: { id: true } });
    const session = await this.prisma.gameSession.create({
      data: {
        roomId: room.id,
        rounds: {
          create: {
            roundNumber: 1,
            gameMode: snapshot.settings.gameId,
            challengeId: firstRound.challengeId,
            startedAt: new Date(firstRound.startedAt),
            deadlineAt: new Date(firstRound.deadlineAt),
          },
        },
      },
      select: { id: true },
    });
    return session.id;
  }

  async saveRound(snapshot: RoomSnapshot, sessionId: string, result: RoundResult) {
    await this.prisma.$transaction(async (tx) => {
      const round = await tx.gameRound.upsert({
        where: { sessionId_roundNumber: { sessionId, roundNumber: result.roundNumber } },
        create: {
          sessionId,
          roundNumber: result.roundNumber,
          gameMode: result.gameId,
          challengeId: result.challengeId,
          startedAt: new Date(result.startedAt),
          deadlineAt: new Date(result.startedAt + snapshot.settings.roundDuration * 1000),
          endedAt: new Date(result.endedAt),
        },
        update: { endedAt: new Date(result.endedAt) },
        select: { id: true },
      });
      await tx.gameRound.update({ where: { id: round.id }, data: { endedAt: new Date(result.endedAt) } });
      for (const item of result.results) {
        await tx.playerAnswer.upsert({
          where: { roundId_playerId: { roundId: round.id, playerId: item.playerId } },
          create: {
            roundId: round.id,
            playerId: item.playerId,
            answer: item.answer ?? undefined,
            isCorrect: item.correct,
            responseTime: item.responseMs ?? snapshot.settings.roundDuration * 1000,
            points: item.points,
          },
          update: {},
        });
      }
    });
  }

  async finishSession(snapshot: RoomSnapshot, sessionId: string) {
    const ranked = [...snapshot.players].sort((a, b) =>
      b.score - a.score ||
      b.wins - a.wins ||
      b.correctCount - a.correctCount ||
      (a.correctCount > 0 && b.correctCount > 0 ? a.totalResponseMs - b.totalResponseMs : 0) ||
      a.joinedAt - b.joinedAt,
    );
    await this.prisma.$transaction(async (tx) => {
      await tx.gameSession.update({ where: { id: sessionId }, data: { status: 'COMPLETED', completedAt: new Date() } });
      await tx.tournamentResult.createMany({
        data: ranked.map((player, index) => ({
          sessionId,
          playerId: player.id,
          finalScore: player.score,
          finalRank: index + 1,
          wins: player.wins,
          correctCount: player.correctCount,
          totalResponseMs: player.totalResponseMs,
        })),
        skipDuplicates: true,
      });
    });
  }

  async history(playerId: string, take: number) {
    return this.prisma.tournamentResult.findMany({
      where: { playerId },
      orderBy: { createdAt: 'desc' },
      take,
      include: { session: { include: { room: { select: { roomCode: true, gameMode: true } } } } },
    });
  }

  async leaderboard(take: number) {
    const totals = await this.prisma.tournamentResult.groupBy({
      by: ['playerId'],
      _sum: { finalScore: true, wins: true },
      _count: { sessionId: true },
      orderBy: { _sum: { finalScore: 'desc' } },
      take,
    });
    const players = await this.prisma.player.findMany({
      where: { id: { in: totals.map((item) => item.playerId) } },
      select: { id: true, nickname: true },
    });
    const names = new Map(players.map((player) => [player.id, player.nickname]));
    return totals.map((item, index) => ({
      playerId: item.playerId,
      nickname: names.get(item.playerId) ?? 'Player',
      rank: index + 1,
      totalScore: item._sum.finalScore ?? 0,
      wins: item._sum.wins ?? 0,
      tournamentsPlayed: item._count.sessionId,
    }));
  }

  async close() { await this.prisma.$disconnect(); }
}

function dbRoomStatus(status: RoomSnapshot['status']) {
  if (status === 'finished') return 'COMPLETED' as const;
  return status.toUpperCase() as 'LOBBY' | 'PLAYING' | 'RESULTS';
}
