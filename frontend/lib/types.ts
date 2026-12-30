export type GameId = 'speed-quiz' | 'guess-emoji' | 'word-scramble';

export type RoomStatus = 'lobby' | 'playing' | 'results' | 'finished';

export interface RoomSettings {
  gameId: GameId;
  maxPlayers: number;
  rounds: number;
  /** Seconds per round */
  roundDuration: number;
}

export interface Player {
  id: string;
  name: string;
  avatar: number;
  color: string;
  isHost: boolean;
  connected?: boolean;
  joinedAt: number;
  score: number;
  wins: number;
  correctCount: number;
  /** Milliseconds spent on correctly answered rounds. Lower is better. */
  totalResponseMs: number;
}

export interface AnswerRecord {
  value: string | number;
  submittedAt: number;
}

export interface GameState {
  roundIndex: number;
  challengeId: string;
  startedAt: number;
  endsAt: number;
  answers: Record<string, AnswerRecord>;
  publicChallenge?: PublicRoomChallenge;
  /** Estimated server clock adjustment for comparing server-owned deadlines. */
  serverOffsetMs?: number;
}

export type PublicRoomChallenge =
  | { id: string; type: 'quiz'; prompt: string; options: string[] }
  | { id: string; type: 'emoji'; parts: string[]; hint: string }
  | { id: string; type: 'scramble'; scrambled: string; hint: string };

export interface PlayerRoundResult {
  playerId: string;
  answer: string | number | null;
  correct: boolean;
  points: number;
  responseMs: number | null;
}

export interface RoundResult {
  roundNumber: number;
  gameId: GameId;
  challengeId: string;
  startedAt: number;
  endedAt: number;
  results: PlayerRoundResult[];
  winnerIds: string[];
  answerLabel?: string;
  publicChallenge?: PublicRoomChallenge;
}

export interface Room {
  code: string;
  hostId: string;
  settings: RoomSettings;
  players: Player[];
  status: RoomStatus;
  createdAt: number;
  updatedAt: number;
  revision: number;
  currentRound: number;
  gameState: GameState | null;
  history: RoundResult[];
  finishedAt: number | null;
}

export interface MatchRecord {
  id: string;
  code: string;
  gameId: GameId;
  playedAt: number;
  rank: number;
  totalPlayers: number;
  points: number;
  correct: number;
  rounds: number;
  won: boolean;
  roundWinners: number;
}

export type SyncMessage =
  | { type: 'ROOM_SYNC'; room: Room }
  | { type: 'JOIN_ROOM'; code: string; player: Player }
  | {
      type: 'ANSWER';
      code: string;
      playerId: string;
      roundIndex: number;
      value: string | number;
      submittedAt: number;
    }
  | { type: 'RENAME'; code: string; playerId: string; name: string }
  | { type: 'LEAVE'; code: string; playerId: string };
