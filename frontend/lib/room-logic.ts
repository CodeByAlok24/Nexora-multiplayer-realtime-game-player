import type { Player, PlayerRoundResult, Room, RoundResult } from './types';

export function compareTournamentPlayers(a: Player, b: Player) {
  if (b.score !== a.score) return b.score - a.score;
  if (b.wins !== a.wins) return b.wins - a.wins;
  if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
  if (a.correctCount > 0 && b.correctCount > 0 && a.totalResponseMs !== b.totalResponseMs) {
    return a.totalResponseMs - b.totalResponseMs;
  }
  return a.joinedAt - b.joinedAt;
}

export function getTournamentRanking(players: Player[], history: RoundResult[] = []) {
  const sorted = [...players].sort(compareTournamentPlayers);
  return sorted.map((player, index) => {
    const correct = history.reduce((count, round) => {
      const result = round.results.find((item) => item.playerId === player.id);
      return count + (result?.correct ? 1 : 0);
    }, 0);
    return {
      player,
      rank: index + 1,
      accuracy: history.length > 0 ? Math.round((correct / history.length) * 100) : 0,
      correct,
    };
  });
}

export function getRoundRanking(round: RoundResult, players: Player[]) {
  const rows = round.results.map((result) => {
    const player = players.find((item) => item.id === result.playerId);
    return {
      result,
      player: player ?? null,
    };
  });
  rows.sort((a, b) => {
    if (b.result.points !== a.result.points) return b.result.points - a.result.points;
    if (a.result.correct !== b.result.correct) return a.result.correct ? -1 : 1;
    const aTime = a.result.responseMs ?? Number.POSITIVE_INFINITY;
    const bTime = b.result.responseMs ?? Number.POSITIVE_INFINITY;
    if (aTime !== bTime) return aTime - bTime;
    return (a.player?.joinedAt ?? 0) - (b.player?.joinedAt ?? 0);
  });
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

export function getPodium(round: RoundResult, players: Player[]) {
  return getRoundRanking(round, players)
    .slice(0, 3)
    .map((row) => ({
      playerId: row.result.playerId,
      name: row.player?.name ?? 'Player',
      color: row.player?.color ?? '#8B5CF6',
      avatar: row.player?.avatar ?? 0,
      score: row.result.points,
      rank: row.rank,
    }));
}

export function getTournamentPodium(players: Player[], history: RoundResult[] = []) {
  return getTournamentRanking(players, history)
    .slice(0, 3)
    .map((row) => ({
      playerId: row.player.id,
      name: row.player.name,
      color: row.player.color,
      avatar: row.player.avatar,
      score: row.player.score,
      rank: row.rank,
    }));
}

export function getRoomWinner(room: Room) {
  return getTournamentRanking(room.players, room.history)[0] ?? null;
}

export type RoundLeaderboardRow = PlayerRoundResult & {
  name: string;
  color: string;
  avatar: number;
  isYou: boolean;
};
