'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Crown, History } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { GAMES } from '@/lib/game-catalog';
import { formatMatchDate, ordinals } from '@/lib/profile';
import type { MatchRecord } from '@/lib/types';
import { cn, formatRoomCode, formatScore } from '@/lib/utils';

const INITIAL_VISIBLE = 8;

function rankBadgeClasses(rank: number) {
  if (rank === 1) {
    return 'border-amber-300/45 bg-[linear-gradient(160deg,rgba(251,191,36,0.3),rgba(12,17,36,0.9))] text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_22px_-12px_rgba(251,191,36,0.75)]';
  }
  if (rank === 2) {
    return 'border-sky-300/35 bg-[linear-gradient(160deg,rgba(96,165,250,0.24),rgba(12,17,36,0.9))] text-sky-100';
  }
  if (rank === 3) {
    return 'border-violet-300/35 bg-[linear-gradient(160deg,rgba(167,139,250,0.24),rgba(12,17,36,0.9))] text-violet-100';
  }
  return 'border-white/[0.09] bg-white/[0.035] text-slate-400';
}

export function MatchHistory({
  matches,
  className,
}: {
  matches: MatchRecord[];
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = useMemo(
    () => (showAll ? matches : matches.slice(0, INITIAL_VISIBLE)),
    [matches, showAll],
  );
  const hidden = Math.max(0, matches.length - INITIAL_VISIBLE);

  return (
    <section
      aria-labelledby="match-history-title"
      className={cn('glass-deep overflow-hidden rounded-[26px]', className)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.035] text-slate-300"
            aria-hidden="true"
          >
            <History className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
              The tape
            </p>
            <h2
              id="match-history-title"
              className="font-display text-[18px] font-semibold tracking-[-0.025em] text-white"
            >
              Match history
            </h2>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          {matches.length} {matches.length === 1 ? 'match' : 'matches'}
        </span>
      </div>

      <ol>
        {visible.map((match, index) => {
          const game = GAMES[match.gameId];
          const isWin = match.won;
          return (
            <li
              key={match.id}
              className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/[0.045] px-4 py-3.5 last:border-b-0 sm:grid-cols-[44px_minmax(0,1fr)_116px_96px] sm:gap-4 sm:px-5"
            >
              {/* Placement */}
              <span
                className={cn(
                  'flex h-10 w-10 flex-col items-center justify-center rounded-[13px] border font-mono leading-none',
                  rankBadgeClasses(match.rank),
                )}
                aria-label={`Finished ${ordinals(match.rank)} of ${match.totalPlayers}`}
              >
                <span className="text-[15px] font-bold tabular-nums">{match.rank}</span>
                <span className="mt-0.5 text-[7px] font-semibold uppercase tracking-[0.08em] opacity-70">
                  of {match.totalPlayers}
                </span>
              </span>

              {/* Match */}
              <div className="min-w-0">
                <p className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-semibold text-white">
                  <span className="truncate">{game.name}</span>
                  {isWin && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300/30 bg-amber-400/[0.12] px-1.5 py-0.5 font-mono text-[7.5px] font-bold uppercase tracking-[0.1em] text-amber-200">
                      <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                      Champion
                    </span>
                  )}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.04em] text-slate-400">
                    {formatRoomCode(match.code)}
                  </span>
                  <span className="h-0.5 w-0.5 rounded-full bg-slate-600" aria-hidden="true" />
                  <span>{formatMatchDate(match.playedAt)}</span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500 sm:hidden">
                  {match.correct}/{match.rounds} correct · {match.roundWinners}{' '}
                  {match.roundWinners === 1 ? 'round win' : 'round wins'}
                </p>
              </div>

              {/* Accuracy details (desktop) */}
              <div className="hidden text-right sm:block">
                <p className="font-mono text-[12.5px] font-semibold tabular-nums text-slate-200">
                  {match.correct}/{match.rounds}{' '}
                  <span className="text-[9px] font-medium uppercase tracking-[0.1em] text-slate-500">
                    correct
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {match.roundWinners} {match.roundWinners === 1 ? 'round win' : 'round wins'}
                </p>
              </div>

              {/* Points */}
              <div className="text-right">
                <AnimatedNumber
                  value={match.points}
                  delay={Math.min(index, 8) * 0.045}
                  duration={0.8}
                  className={cn(
                    'font-mono text-[17px] font-bold tabular-nums',
                    match.points > 0 ? 'text-white' : 'text-slate-500',
                  )}
                />
                <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  pts
                </p>
                <p className="mt-1 hidden text-[10.5px] text-slate-500 sm:block">
                  {isWin ? 'Champion' : `${ordinals(match.rank)} place`}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {hidden > 0 && (
        <div className="border-t border-white/[0.06] p-3">
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            aria-expanded={showAll}
            className="flex w-full items-center justify-center gap-2 rounded-[13px] border border-white/[0.08] bg-white/[0.03] py-2.5 text-[12.5px] font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
          >
            {showAll ? 'Show fewer matches' : `Show all ${matches.length} matches`}
            <ChevronDown
              className={cn('h-3.5 w-3.5 transition-transform', showAll && 'rotate-180')}
              aria-hidden="true"
            />
          </button>
        </div>
      )}

      <p className="border-t border-white/[0.05] px-4 py-3 text-[11px] text-slate-500 sm:px-5">
        {formatScore(matches.reduce((sum, match) => sum + match.points, 0))} career points across{' '}
        {matches.length} {matches.length === 1 ? 'match' : 'matches'} · saved on this browser
      </p>
    </section>
  );
}
