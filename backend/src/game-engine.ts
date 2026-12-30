import { calculatePoints, getChallenge, pickChallengeId, isAnswerCorrect } from './shared/games';
import { scrambleWord } from './shared/utils';
import type { GameMode, PublicChallenge, RoundResult } from './domain';

export interface GameModeModule {
  readonly id: GameMode;
  startRound(usedChallengeIds: string[]): { challengeId: string };
  publicData(challengeId: string): PublicChallenge;
  validate(answer: string | number): boolean;
  score(challengeId: string, answer: string | number, responseMs: number, durationMs: number): { correct: boolean; points: number };
  reveal(challengeId: string): string;
}

function challengeOrThrow(gameId: GameMode, challengeId: string) {
  const challenge = getChallenge(gameId, challengeId);
  if (!challenge) throw new Error(`Unknown ${gameId} challenge ${challengeId}`);
  return challenge;
}

function createMode(id: GameMode): GameModeModule {
  return {
    id,
    startRound(usedChallengeIds) {
      return { challengeId: pickChallengeId(id, usedChallengeIds) };
    },
    publicData(challengeId) {
      const challenge = challengeOrThrow(id, challengeId);
      if (challenge.type === 'quiz') {
        return { id: challenge.id, type: 'quiz', prompt: challenge.prompt, options: challenge.options };
      }
      if (challenge.type === 'emoji') {
        return { id: challenge.id, type: 'emoji', parts: challenge.parts, hint: challenge.hint };
      }
      return {
        id: challenge.id,
        type: 'scramble',
        scrambled: scrambleWord(challenge.word, challenge.id),
        hint: challenge.hint,
      };
    },
    validate(answer) {
      if (id === 'speed-quiz') return typeof answer === 'number' && answer >= 0 && answer <= 3;
      return typeof answer === 'string' && answer.trim().length > 0 && answer.length <= 80;
    },
    score(challengeId, answer, responseMs, durationMs) {
      const correct = isAnswerCorrect(id, challengeId, answer);
      return { correct, points: correct ? calculatePoints(true, responseMs, durationMs) : 0 };
    },
    reveal(challengeId) {
      const challenge = challengeOrThrow(id, challengeId);
      if (challenge.type === 'quiz') return challenge.options[challenge.correctIndex];
      if (challenge.type === 'emoji') return challenge.answer;
      return challenge.word;
    },
  };
}

export const GAME_MODES: Record<GameMode, GameModeModule> = {
  'speed-quiz': createMode('speed-quiz'),
  'guess-emoji': createMode('guess-emoji'),
  'word-scramble': createMode('word-scramble'),
};

export function modeFor(id: GameMode): GameModeModule {
  return GAME_MODES[id];
}

export type { RoundResult };
