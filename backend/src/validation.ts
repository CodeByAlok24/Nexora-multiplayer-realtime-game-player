import { z } from 'zod';

const nickname = z.string().trim().min(2).max(20).regex(/^[\p{L}\p{N}][\p{L}\p{N} .'_-]*$/u);

export const guestSchema = z.object({
  guestKey: z.string().min(16).max(128),
  nickname,
  avatar: z.number().int().min(0).max(9).default(0),
});

export const settingsSchema = z.object({
  gameId: z.enum(['speed-quiz', 'guess-emoji', 'word-scramble']),
  maxPlayers: z.number().int().min(2).max(12),
  rounds: z.union([z.literal(3), z.literal(5), z.literal(7)]),
  roundDuration: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)]),
});

export const createRoomSchema = z.object({
  nickname,
  avatar: z.number().int().min(0).max(9).default(0),
  settings: settingsSchema,
});

export const joinRoomSchema = z.object({
  code: z.string().regex(/^\d{6}$/),
  nickname: nickname.optional(),
  avatar: z.number().int().min(0).max(9).optional(),
});
export const roomCodeSchema = z.string().regex(/^\d{6}$/);
export const renameSchema = z.object({ code: roomCodeSchema, nickname });

export const settingsPatchSchema = z.object({
  gameId: settingsSchema.shape.gameId.optional(),
  maxPlayers: settingsSchema.shape.maxPlayers.optional(),
  rounds: settingsSchema.shape.rounds.optional(),
  roundDuration: settingsSchema.shape.roundDuration.optional(),
}).strict();

export const answerSchema = z.object({
  value: z.union([z.string().trim().min(1).max(80), z.number().int().min(0).max(3)]),
  roundIndex: z.number().int().min(0).max(6),
  submittedAtClient: z.number().finite().optional(),
}).strict();

export type GuestBody = z.infer<typeof guestSchema>;
export type CreateRoomBody = z.infer<typeof createRoomSchema>;
export type JoinRoomBody = z.infer<typeof joinRoomSchema>;
