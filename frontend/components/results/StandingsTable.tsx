'use client';

import { Crown } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { getTournamentRanking } from '@/lib/room-logic';
import type { Player, RoundResult } from '@/lib/types';
import { cn, formatResponseTime } from '@/lib/utils';

export interface StandingsRow {
  rank: number;
  player: Player;
  accuracy: number;
  correct: number;
  wins: number;
  avgMs: number | null;
}

export function buildStandings(players: Player[], history: RoundResult[]): StandingsRow[] {
  return getTournamentRanking(players, history).map((row) => {
    const wins = history.reduce(
      (count, round) => count + (round.winnerIds.includes(row.player.id) ? 1 : 0),
      0,
    );
    const avgMs =
      row.correct > 0 ? Math.round(row.player.totalResponseMs / row.correct) : null;
    return { ...row, wins, avgMs };
  });
}

function medalClasses(rank: number, earned: boolean) {
  if (!earned) return 'border-white/[0.08] bg-white/[0.035] text-slate-400';
  if (rank === 1) return 'border-amber-300/40 bg-amber-400/[0.16] text-amber-200';
  if (rank === 2) return 'border-sky-300/35 bg-sky-400/[0.13] text-sky-200';
  if (rank === 3) return 'border-violet-300/35 bg-violet-400/[0.13] text-violet-200';
  return 'border-white/[0.08] bg-white/[0.035] text-slate-400';
}

/**
 * Standings after a round (compact) or final tournament standings (detailed,
 * adding wins, accuracy and average answer speed).
 */
export function StandingsTable({
  rows,
  me,
  detailed = false,
  delayBase = 0,
  className,
}: {
  rows: StandingsRow[];
  me: string;
  detailed?: boolean;
  delayBase?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {detailed && (
        <div className="hidden grid-cols-[30px_minmax(0,1fr)_68px_42px_64px_78px] gap-2.5 border-b border-white/[0.06] px-5 py-2.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-500 xl:grid">
          <span>#</span>
          <span>Player</span>
          <span className="text-right">Points</span>
          <span className="text-center">Wins</span>
          <span className="text-center">Accuracy</span>
          <span className="text-center">Avg speed</span>
        </div>
      )}
      <ol>
        {rows.map((row, index) => {
          const isMe = row.player.id === me;
          const earned = row.player.score > 0;
          return (
            <li
              key={row.player.id}
              className={cn(
                'relative grid items-center gap-3 px-4 py-3 sm:px-5',
                detailed
                  ? 'grid-cols-[26px_minmax(0,1fr)_auto] xl:grid-cols-[30px_minmax(0,1fr)_68px_42px_64px_78px] xl:gap-2.5'
                  : 'grid-cols-[24px_minmax(0,1fr)_auto]',
                isMe && 'bg-cyan-400/[0.06]',
                index !== rows.length - 1 && 'border-b border-white/[0.045]',
              )}
            >
              {isMe && (
                <span
                  className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-[10px] border font-mono text-[11.5px] font-bold tabular-nums',
                  medalClasses(row.rank, earned),
                )}
                aria-label={`Rank ${row.rank}`}
              >
                {row.rank}
              </span>

              <div className="flex min-w-0 items-center gap-2.5">
                <AvatarBadge avatar={row.player.avatar} size="sm" glow={isMe} />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white">
                    <span className="truncate">{row.player.name}</span>
                    {isMe && (
                      <span className="shrink-0 rounded-md border border-cyan-300/25 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-cyan-200">
                        You
                      </span>
                    )}
                    {row.rank === 1 && earned && (
                      <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                    )}
                  </p>
                  {detailed ? (
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 xl:hidden">
                      {row.wins} {row.wins === 1 ? 'win' : 'wins'} · {row.accuracy}% accuracy ·{' '}
                      {formatResponseTime(row.avgMs)} avg speed
                    </p>
                  ) : (
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {row.wins} round {row.wins === 1 ? 'win' : 'wins'} · {row.accuracy}% accuracy
                    </p>
                  )}
                </div>
              </div>

              <div className="text-right">
                <AnimatedNumber
                  value={row.player.score}
                  delay={delayBase + index * 0.06}
                  className={cn(
                    'font-mono text-[16px] font-bold tabular-nums sm:text-[17px]',
                    earned ? 'text-white' : 'text-slate-500',
                  )}
                />
                <span className="ml-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  pts
                </span>
              </div>

              {detailed && (
                <>
                  <span className="hidden text-center font-mono text-[13px] font-semibold text-slate-200 xl:block">
                    {row.wins}
                  </span>
                  <span className="hidden text-center font-mono text-[13px] font-semibold text-slate-200 xl:block">
                    {row.accuracy}%
                  </span>
                  <span className="hidden text-center font-mono text-[13px] font-semibold text-slate-200 xl:block">
                    {formatResponseTime(row.avgMs)}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
