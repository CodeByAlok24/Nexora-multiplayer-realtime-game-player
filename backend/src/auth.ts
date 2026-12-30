import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { config } from './config';
import { AppError } from './errors';
import type { AuthenticatedPlayer, GuestIdentity } from './domain';

export interface AuthRequest extends Request {
  identity?: AuthenticatedPlayer;
}

export function signGuestToken(identity: GuestIdentity) {
  return jwt.sign(
    { nickname: identity.nickname },
    config.jwtSecret,
    { subject: identity.playerId, expiresIn: config.jwtTtl as jwt.SignOptions['expiresIn'], issuer: 'office-arena' },
  );
}

export function verifyGuestToken(token: string): AuthenticatedPlayer {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { issuer: 'office-arena' }) as JwtPayload & {
      nickname?: string;
    };
    if (!payload.sub || !payload.nickname) throw new Error('invalid claims');
    return { playerId: payload.sub, nickname: payload.nickname };
  } catch {
    throw new AppError('UNAUTHORIZED', 'Your player session is invalid or has expired.', 401);
  }
}

export function requireAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next(new AppError('UNAUTHORIZED', 'Sign in with a guest session first.', 401));
  try {
    req.identity = verifyGuestToken(token);
    next();
  } catch (error) {
    next(error);
  }
}
