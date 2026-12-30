'use client';

import { useEffect } from 'react';
import { getTournamentRanking } from '@/lib/room-logic';
import { useProfileStore } from '@/lib/store/profileStore';
import type { Room } from '@/lib/types';

/**
 * Saves a finished match to the local player profile exactly once per game run
 * (identified by the first round's start time, so the record is stable whether
 * it is written on the final results screen or after the host wraps up).
 */
export function useRecordMatch(room: Room | null, me: string) {
  const complete = Boolean(
    room &&
      (room.status === 'finished' ||
        (room.status === 'results' && room.history.length >= room.settings.rounds)),
  );
  const firstRoundStart = room?.history[0]?.startedAt ?? 0;
  const recordId = room ? `${room.code}-${firstRoundStart}` : '';

  useEffect(() => {
    if (!room || !complete || !me || !firstRoundStart) return;
    const ranking = getTournamentRanking(room.players, room.history);
    const mine = ranking.find((row) => row.player.id === me);
    if (!mine) return;
    const lastRound = room.history[room.history.length - 1];
    const roundWinners = room.history.filter((round) => round.winnerIds.includes(me)).length;

    useProfileStore.getState().recordMatch({
      id: recordId,
      code: room.code,
      gameId: room.settings.gameId,
      playedAt: room.finishedAt ?? lastRound?.endedAt ?? Date.now(),
      rank: mine.rank,
      totalPlayers: room.players.length,
      points: mine.player.score,
      correct: mine.correct,
      rounds: room.history.length,
      won: mine.rank === 1 && mine.player.score > 0,
      roundWinners,
    });
  }, [room, complete, me, firstRoundStart, recordId]);
}
