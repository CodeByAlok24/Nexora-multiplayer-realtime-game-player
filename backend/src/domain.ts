export type GameMode = 'speed-quiz' | 'guess-emoji' | 'word-scramble';
export type LiveStatus = 'lobby' | 'playing' | 'results' | 'finished';

export interface Settings {
  gameId: GameMode;
  maxPlayers: number;
  rounds: number;
  roundDuration: number;
}

export interface LivePlayer {
  id: string;
  name: string;
  avatar: number;
  color: string;
  isHost: boolean;
  joinedAt: number;
  connected: boolean;
  score: number;
  wins: number;
  correctCount: number;
  totalResponseMs: number;
}

export type PublicChallenge =
  | { id: string; type: 'quiz'; prompt: string; options: string[] }
  | { id: string; type: 'emoji'; parts: string[]; hint: string }
  | { id: string; type: 'scramble'; scrambled: string; hint: string };

export interface PublicRound {
  roundIndex: number;
  startedAt: number;
  deadlineAt: number;
  challenge: PublicChallenge;
  answeredPlayerIds: string[];
}

export interface RoundResult {
  roundNumber: number;
  gameId: GameMode;
  challengeId: string;
  startedAt: number;
  endedAt: number;
  answerLabel: string;
  challenge: PublicChallenge;
  results: Array<{
    playerId: string;
    answer: string | number | null;
    correct: boolean;
    points: number;
    responseMs: number | null;
  }>;
  winnerIds: string[];
}

export interface RoomSnapshot {
  code: string;
  hostId: string;
  settings: Settings;
  players: LivePlayer[];
  status: LiveStatus;
  createdAt: number;
  updatedAt: number;
  revision: number;
  currentRound: number;
  round: PublicRound | null;
  history: RoundResult[];
  finishedAt: number | null;
}

export interface GuestIdentity {
  playerId: string;
  nickname: string;
  guestKey: string;
}

export interface AuthenticatedPlayer {
  playerId: string;
  nickname: string;
}

export interface AnswerInput {
  value: string | number;
  submittedAtClient?: number;
  roundIndex: number;
}

export interface Ack<T = undefined> {
  ok: true;
  data: T;
}

export interface AckError {
  ok: false;
  error: { code: string; message: string };
}

export type AckResult<T = undefined> = Ack<T> | AckError;

export interface ClientEvents {
  'room:join': (payload: { code: string; avatar?: number }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
  'room:leave': (payload: { code: string }, ack: (result: AckResult<RoomSnapshot | null>) => void) => void;
  'player:rename': (payload: { code: string; nickname: string }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
  'room:settings': (payload: { code: string; settings: Partial<Settings> }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
  'game:start': (payload: { code: string }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
  'answer:submit': (payload: { code: string; answer: AnswerInput }, ack: (result: AckResult<{ accepted: true }>) => void) => void;
  'round:advance': (payload: { code: string }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
  'game:rematch': (payload: { code: string }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
  'room:sync': (payload: { code: string }, ack: (result: AckResult<RoomSnapshot>) => void) => void;
}

export interface ServerEvents {
  'room:snapshot': (snapshot: RoomSnapshot) => void;
  'room:closed': (payload: { code: string; reason: string }) => void;
  'room:error': (payload: { code: string; message: string }) => void;
}

export interface SocketData {
  playerId: string;
  nickname: string;
}
