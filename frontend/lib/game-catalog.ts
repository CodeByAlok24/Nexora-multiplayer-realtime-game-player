import type { GameId } from './types';

export interface GameMeta {
  id: GameId;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  duration: string;
  players: string;
  accent: string;
  accentSoft: string;
  accentRgb: string;
  mode: 'Choice' | 'Text';
  howTo: string;
}

export const GAMES: Record<GameId, GameMeta> = {
  'speed-quiz': {
    id: 'speed-quiz', index: '01', name: 'Speed Quiz', shortName: 'Speed Quiz',
    tagline: 'Think fast. Answer faster.',
    description: 'A fast-paced knowledge challenge. Four options, one clock, and bragging rights on the line.',
    difficulty: 'Medium', duration: '~5 min', players: '2–12 players', accent: '#3B82F6',
    accentSoft: '#22D3EE', accentRgb: '59, 130, 246', mode: 'Choice',
    howTo: 'Pick the right answer from four options before the timer runs out. Quicker answers earn bonus points.',
  },
  'guess-emoji': {
    id: 'guess-emoji', index: '02', name: 'Guess the Emoji', shortName: 'Emoji',
    tagline: 'Say it with symbols.',
    description: 'Decode emoji combinations before your colleagues. The clues look simple — until the clock starts.',
    difficulty: 'Easy', duration: '~6 min', players: '2–12 players', accent: '#8B5CF6',
    accentSoft: '#F472B6', accentRgb: '139, 92, 246', mode: 'Text',
    howTo: 'Read the emoji clue and type what it represents. Spelling is forgiving — capitalization and spaces are not counted.',
  },
  'word-scramble': {
    id: 'word-scramble', index: '03', name: 'Word Scramble', shortName: 'Scramble',
    tagline: 'Unscramble the chaos.',
    description: 'Find the hidden word before the timer ends. A hint is there when you need it, and glory is there when you do not.',
    difficulty: 'Hard', duration: '~7 min', players: '2–12 players', accent: '#22D3EE',
    accentSoft: '#A78BFA', accentRgb: '34, 211, 238', mode: 'Text',
    howTo: 'Rearrange the scrambled letters into the hidden word. Use the hint if you get stuck.',
  },
};

export const GAME_LIST: GameMeta[] = [GAMES['speed-quiz'], GAMES['guess-emoji'], GAMES['word-scramble']];
export const GAME_IDS: GameId[] = ['speed-quiz', 'guess-emoji', 'word-scramble'];
export const ROUND_CHOICES = [3, 5, 7];
export const DURATION_CHOICES = [15, 30, 45, 60];
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const DEFAULT_SETTINGS = {
  gameId: 'speed-quiz' as GameId,
  maxPlayers: 8,
  rounds: 5,
  roundDuration: 30,
};

export interface QuizChallenge {
  id: string;
  type: 'quiz';
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface EmojiChallenge {
  id: string;
  type: 'emoji';
  parts: string[];
  answer: string;
  accepted: string[];
  hint: string;
}

export interface ScrambleChallenge {
  id: string;
  type: 'scramble';
  word: string;
  scrambled?: string;
  hint: string;
}

export function getSpeedTier(responseMs: number, durationMs: number): 'Lightning' | 'Quick' | 'Steady' {
  const ratio = responseMs / Math.max(durationMs, 1);
  if (ratio <= 0.33) return 'Lightning';
  if (ratio <= 0.66) return 'Quick';
  return 'Steady';
}
