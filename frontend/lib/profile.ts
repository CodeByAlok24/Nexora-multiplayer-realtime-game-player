import { GAMES } from './game-catalog';
import type { GameId, MatchRecord } from './types';

export interface GameBreakdown {
  gameId: GameId;
  played: number;
  wins: number;
  podiums: number;
  bestRank: number | null;
  bestScore: number;
  totalPoints: number;
  correct: number;
  rounds: number;
  accuracy: number;
}

export interface ProfileStats {
  played: number;
  wins: number;
  podiums: number;
  winRate: number;
  accuracy: number;
  totalPoints: number;
  totalCorrect: number;
  totalRounds: number;
  avgPoints: number;
  bestScore: number;
  roundWinners: number;
  /** Consecutive championship finishes, counting back from the latest match. */
  streak: number;
  /** Most recent matches first, capped at five. */
  form: MatchRecord[];
  games: GameBreakdown[];
  favoriteGameId: GameId | null;
}

const GAME_IDS: GameId[] = ['speed-quiz', 'guess-emoji', 'word-scramble'];

/**
 * Derive every profile number from the saved match list. Matches are stored
 * newest-first by the profile store; we sort defensively so older snapshots
 * still chart and streak correctly.
 */
export function buildProfileStats(matches: MatchRecord[]): ProfileStats {
  const ordered = [...matches].sort((a, b) => b.playedAt - a.playedAt);
  const played = ordered.length;
  const wins = ordered.filter((match) => match.won).length;
  const podiums = ordered.filter((match) => match.rank > 0 && match.rank <= 3).length;
  const totalPoints = ordered.reduce((sum, match) => sum + match.points, 0);
  const totalCorrect = ordered.reduce((sum, match) => sum + match.correct, 0);
  const totalRounds = ordered.reduce((sum, match) => sum + match.rounds, 0);
  const roundWinners = ordered.reduce((sum, match) => sum + match.roundWinners, 0);
  const bestScore = ordered.reduce((best, match) => Math.max(best, match.points), 0);

  let streak = 0;
  for (const match of ordered) {
    if (!match.won) break;
    streak += 1;
  }

  const games: GameBreakdown[] = GAME_IDS.map((gameId) => {
    const subset = ordered.filter((match) => match.gameId === gameId);
    const gameWins = subset.filter((match) => match.won).length;
    const gamePodiums = subset.filter((match) => match.rank > 0 && match.rank <= 3).length;
    const bestRank = subset.length
      ? subset.reduce((best, match) => Math.min(best, match.rank), Number.POSITIVE_INFINITY)
      : null;
    const gameBestScore = subset.reduce((best, match) => Math.max(best, match.points), 0);
    const gamePoints = subset.reduce((sum, match) => sum + match.points, 0);
    const correct = subset.reduce((sum, match) => sum + match.correct, 0);
    const rounds = subset.reduce((sum, match) => sum + match.rounds, 0);
    return {
      gameId,
      played: subset.length,
      wins: gameWins,
      podiums: gamePodiums,
      bestRank: bestRank === Number.POSITIVE_INFINITY ? null : bestRank,
      bestScore: gameBestScore,
      totalPoints: gamePoints,
      correct,
      rounds,
      accuracy: rounds > 0 ? Math.round((correct / rounds) * 100) : 0,
    };
  });

  const favorite = [...games]
    .filter((game) => game.played > 0)
    .sort((a, b) => b.played - a.played || b.wins - a.wins || b.totalPoints - a.totalPoints)[0];

  return {
    played,
    wins,
    podiums,
    winRate: played > 0 ? Math.round((wins / played) * 100) : 0,
    accuracy: totalRounds > 0 ? Math.round((totalCorrect / totalRounds) * 100) : 0,
    totalPoints,
    totalCorrect,
    totalRounds,
    avgPoints: played > 0 ? Math.round(totalPoints / played) : 0,
    bestScore,
    roundWinners,
    streak,
    form: ordered.slice(0, 5),
    games,
    favoriteGameId: favorite?.gameId ?? null,
  };
}

export function ordinals(value: number) {
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** "Today · 14:32", "Yesterday · 09:10" or "Dec 22 · 16:45". */
export function formatMatchDate(timestamp: number) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const time = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  const today = startOfDay(new Date());
  const day = startOfDay(date);
  const diffDays = Math.round((today - day) / 86_400_000);
  if (diffDays === 0) return `Today · ${time}`;
  if (diffDays === 1) return `Yesterday · ${time}`;
  const dayLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
  return `${dayLabel} · ${time}`;
}

export function gameName(gameId: GameId) {
  return GAMES[gameId]?.name ?? 'Game';
}
