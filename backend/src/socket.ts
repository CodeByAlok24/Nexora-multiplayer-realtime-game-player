import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { AckResult, ClientEvents, ServerEvents, SocketData } from './domain';
import { verifyGuestToken } from './auth';
import { AppError, safeError } from './errors';
import { log } from './logger';
import { RoomService } from './room-service';
import { answerSchema, joinRoomSchema, renameSchema, roomCodeSchema, settingsPatchSchema } from './validation';
import { config } from './config';

type ArenaSocketServer = Server<ClientEvents, ServerEvents, Record<string, never>, SocketData>;

export function createSocketServer(httpServer: HttpServer, rooms: RoomService): ArenaSocketServer {
  const playerSockets = new Map<string, Set<string>>();
  const membershipKey = (code: string, playerId: string) => `${code}:${playerId}`;
  const addMembership = (code: string, playerId: string, socketId: string) => {
    const key = membershipKey(code, playerId);
    const connected = playerSockets.get(key) ?? new Set<string>();
    connected.add(socketId);
    playerSockets.set(key, connected);
  };
  const io: ArenaSocketServer = new Server(httpServer, {
    serveClient: true,
    cors: { origin: config.webOrigins, credentials: true },
    maxHttpBufferSize: 16 * 1024,
    pingInterval: 25_000,
    pingTimeout: 20_000,
  });

  io.use((socket, next) => {
    try {
      const token = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : '';
      if (!token) throw new AppError('UNAUTHORIZED', 'A player session is required.', 401);
      const identity = verifyGuestToken(token);
      socket.data.playerId = identity.playerId;
      socket.data.nickname = identity.nickname;
      next();
    } catch (error) {
      const safe = safeError(error);
      next(new Error(`${safe.code}:${safe.message}`));
    }
  });

  rooms.on('change', (snapshot) => io.to(roomChannel(snapshot.code)).emit('room:snapshot', snapshot));
  rooms.on('closed', ({ code, reason }) => io.to(roomChannel(code)).emit('room:closed', { code, reason }));
  rooms.on('persistenceError', (error) => log('error', 'persistence.failure', { message: error instanceof Error ? error.message : 'unknown' }));

  io.on('connection', (socket) => {
    let windowStartedAt = Date.now();
    let eventCount = 0;
    const guard = <T>(ack: (result: AckResult<T>) => void, operation: () => Promise<T> | T) => {
      const now = Date.now();
      if (now - windowStartedAt >= 1000) { windowStartedAt = now; eventCount = 0; }
      eventCount += 1;
      if (eventCount > 24) {
        ack({ ok: false, error: { code: 'RATE_LIMITED', message: 'Too many game actions. Please slow down.' } });
        return;
      }
      Promise.resolve().then(operation).then(
        (data) => ack({ ok: true, data }),
        (error) => {
          const safe = error?.name === 'ZodError'
            ? { code: 'VALIDATION_ERROR', message: 'That request was not valid.', status: 400 }
            : safeError(error);
          ack({ ok: false, error: { code: safe.code, message: safe.message } });
        },
      );
    };

    socket.on('room:join', (payload, ack) => guard(ack, async () => {
      const input = joinRoomSchema.parse(payload);
      const snapshot = await rooms.join(input.code, {
        playerId: socket.data.playerId,
        nickname: socket.data.nickname,
      }, input.avatar ?? 0);
      await socket.join(roomChannel(input.code));
      addMembership(input.code, socket.data.playerId, socket.id);
      return snapshot;
    }));

    socket.on('room:leave', (payload, ack) => guard(ack, async () => {
      const code = roomCodeSchema.parse(payload.code);
      const snapshot = await rooms.leave(code, socket.data.playerId);
      const connected = playerSockets.get(membershipKey(code, socket.data.playerId));
      connected?.delete(socket.id);
      if (!connected?.size) playerSockets.delete(membershipKey(code, socket.data.playerId));
      await socket.leave(roomChannel(code));
      return snapshot;
    }));

    socket.on('player:rename', (payload, ack) => guard(ack, async () => {
      const input = renameSchema.parse(payload);
      return rooms.rename(input.code, socket.data.playerId, input.nickname);
    }));

    socket.on('room:settings', (payload, ack) => guard(ack, async () => {
      const code = roomCodeSchema.parse(payload.code);
      const settings = settingsPatchSchema.parse(payload.settings);
      return rooms.updateSettings(code, socket.data.playerId, settings);
    }));

    socket.on('game:start', (payload, ack) => guard(ack, () => rooms.start(roomCodeSchema.parse(payload.code), socket.data.playerId)));
    socket.on('answer:submit', (payload, ack) => guard(ack, () => {
      const code = roomCodeSchema.parse(payload.code);
      const answer = answerSchema.parse(payload.answer);
      return rooms.submitAnswer(code, socket.data.playerId, answer);
    }));
    socket.on('round:advance', (payload, ack) => guard(ack, () => rooms.advance(roomCodeSchema.parse(payload.code), socket.data.playerId)));
    socket.on('game:rematch', (payload, ack) => guard(ack, () => rooms.rematch(roomCodeSchema.parse(payload.code), socket.data.playerId)));
    socket.on('room:sync', (payload, ack) => guard(ack, () => {
      const code = roomCodeSchema.parse(payload.code);
      const snapshot = rooms.get(code);
      if (!snapshot.players.some((player) => player.id === socket.data.playerId)) {
        throw new AppError('NOT_A_MEMBER', 'Join the room before requesting its state.', 403);
      }
      socket.join(roomChannel(code));
      addMembership(code, socket.data.playerId, socket.id);
      return snapshot;
    }));

    socket.on('disconnect', () => {
      const codes = [...socket.rooms].filter((name) => /^room:\d{6}$/.test(name)).map((name) => name.slice(5));
      for (const code of codes) {
        const key = membershipKey(code, socket.data.playerId);
        const connected = playerSockets.get(key);
        connected?.delete(socket.id);
        if (!connected?.size) {
          playerSockets.delete(key);
          void rooms.disconnected(code, socket.data.playerId);
        }
      }
    });
  });
  return io;
}

function roomChannel(code: string) { return `room:${code}`; }
