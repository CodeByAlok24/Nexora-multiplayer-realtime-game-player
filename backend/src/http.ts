import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { config } from './config';
import { requireAuth, signGuestToken, type AuthRequest } from './auth';
import { AppError, safeError } from './errors';
import { log } from './logger';
import type { Persistence } from './persistence';
import { RoomService } from './room-service';
import { createRoomSchema, guestSchema, joinRoomSchema, settingsPatchSchema } from './validation';

export function createApp(rooms: RoomService, persistence: Persistence) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: config.webOrigins, credentials: true, methods: ['GET', 'POST', 'PATCH', 'OPTIONS'] }));
  app.use(express.json({ limit: '32kb' }));
  app.use((req, res, next) => {
    const requestId = randomUUID();
    const started = Date.now();
    res.setHeader('x-request-id', requestId);
    res.on('finish', () => log('info', 'http.request', {
      requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - started,
    }));
    next();
  });

  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Wait a moment and try again.' } },
  });
  app.use('/api', limiter);

  app.get('/health', (_req, res) => res.json({ ok: true, service: 'office-arena-api', databaseConfigured: config.hasDatabase }));
  app.post('/api/sessions/guest', async (req, res, next) => {
    try {
      const input = guestSchema.parse(req.body);
      const identity = await persistence.createGuest(input.guestKey, input.nickname);
      res.status(201).json({ data: { token: signGuestToken(identity), player: identity } });
    } catch (error) { next(error); }
  });

  app.post('/api/rooms', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const input = createRoomSchema.parse(req.body);
      await persistence.updateNickname(req.identity!.playerId, input.nickname);
      const room = await rooms.create({ ...req.identity!, nickname: input.nickname }, input.avatar, input.settings);
      res.status(201).json({ data: room });
    } catch (error) { next(error); }
  });
  app.get('/api/rooms/:code', requireAuth, (req, res, next) => {
    try {
      const code = String(req.params.code).replace(/\s/g, '');
      if (!/^\d{6}$/.test(code)) throw new AppError('INVALID_ROOM_CODE', 'Enter a six-digit room code.');
      res.json({ data: rooms.get(code) });
    } catch (error) { next(error); }
  });
  app.post('/api/rooms/:code/join', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const input = joinRoomSchema.parse({ ...req.body, code: req.params.code });
      const identity = input.nickname ? { ...req.identity!, nickname: input.nickname } : req.identity!;
      if (input.nickname) await persistence.updateNickname(req.identity!.playerId, input.nickname);
      res.json({ data: await rooms.join(input.code, identity, input.avatar ?? 0) });
    } catch (error) { next(error); }
  });
  app.patch('/api/rooms/:code/settings', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const patch = settingsPatchSchema.parse(req.body);
      res.json({ data: await rooms.updateSettings(String(req.params.code), req.identity!.playerId, patch) });
    } catch (error) { next(error); }
  });
  app.get('/api/players/me/history', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const take = Math.max(1, Math.min(50, Number(req.query.take ?? 20)));
      res.json({ data: await rooms.listHistory(req.identity!.playerId, take) });
    } catch (error) { next(error); }
  });
  app.get('/api/leaderboard', requireAuth, async (_req, res, next) => {
    try {
      res.json({ data: await persistence.leaderboard(50) });
    } catch (error) { next(error); }
  });

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error?.name === 'ZodError') {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Check the submitted room or player details.' } });
    }
    const safe = safeError(error);
    if (safe.status >= 500) log('error', 'http.error', { code: safe.code, message: error instanceof Error ? error.message : 'unknown' });
    return res.status(safe.status).json({ error: { code: safe.code, message: safe.message } });
  };
  app.use(errorHandler);
  return app;
}
