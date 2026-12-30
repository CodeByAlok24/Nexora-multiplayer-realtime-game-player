'use client';

import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { GAMES } from '@/lib/game-catalog';
import type { Room } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Horizontal timeline of every round in the match. Empty future rounds appear
 * as dashed placeholders; played rounds show who won and the top score.
 */
export function RoundHistoryStrip({
  room,
  activeRound,
  wrap = false,
}: {
  room: Room;
  activeRound?: number;
  /** Use a responsive grid instead of a horizontal scroller (tournament page). */
  wrap?: boolean;
}) {
  const total = room.settings.rounds;

  return (
    <section aria-labelledby="round-history-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="round-history-title"
          className="font-display text-[16px] font-semibold tracking-[-0.02em] text-white"
        >
          Round by round
        </h2>
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          {room.history.length} of {total} played
        </span>
      </div>

      <ol
        className={cn(
          'mt-3',
          wrap
            ? 'grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-2'
            : 'flex gap-2 overflow-x-auto pb-1 no-scrollbar',
        )}
      >
        {Array.from({ length: total }, (_, index) => {
          const round = room.history[index];
          const roundNumber = index + 1;
          const active = activeRound === roundNumber;

          if (!round) {
            return (
              <li
                key={roundNumber}
                className={cn(
                  'flex min-w-0 flex-col justify-between rounded-[16px] border border-dashed border-white/[0.08] bg-white/[0.012] px-3.5 py-3',
                  !wrap && 'min-w-[128px] flex-1',
                )}
              >
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                  Round {roundNumber}
                </p>
                <p className="mt-2 text-[12px] font-medium text-slate-600">
                  {index === room.history.length ? 'Up next' : 'Scheduled'}
                </p>
                <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-700">
                  Awaiting players
                </p>
              </li>
            );
          }

          const game = GAMES[round.gameId];
          const singleWinner =
            round.winnerIds.length === 1
              ? room.players.find((player) => player.id === round.winnerIds[0]) ?? null
              : null;
          const isTie = round.winnerIds.length > 1;
          const topPoints = round.results.reduce((max, result) => Math.max(max, result.points), 0);

          return (
            <li
              key={roundNumber}
              className={cn(
                'relative overflow-hidden rounded-[16px] border px-3.5 py-3',
                !wrap && 'min-w-[148px] flex-1',
                active
                  ? 'border-cyan-300/30 bg-cyan-400/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'border-white/[0.07] bg-white/[0.028]',
              )}
            >
              <span
                className="absolute inset-x-3 top-0 h-[2px] rounded-b-full opacity-80"
                style={{ background: `linear-gradient(90deg, ${game.accent}, transparent)` }}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Round {roundNumber}
                </p>
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: game.accentSoft }}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-2 flex min-w-0 items-center gap-2">
                {singleWinner ? (
                  <>
                    <AvatarBadge avatar={singleWinner.avatar} size="xs" glow={false} />
                    <span className="truncate text-[12.5px] font-semibold text-white">
                      {singleWinner.name}
                    </span>
                  </>
                ) : isTie ? (
                  <span className="truncate text-[12.5px] font-semibold text-slate-200">
                    Tie · {round.winnerIds.length} players
                  </span>
                ) : (
                  <span className="truncate text-[12.5px] font-medium text-slate-400">
                    Stumped everyone
                  </span>
                )}
              </div>

              <p className="mt-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                {topPoints > 0 ? `Top score +${topPoints} pts` : 'No points scored'}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
