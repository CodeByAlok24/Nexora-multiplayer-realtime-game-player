'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Crown,
  Flame,
  Shuffle,
  Smile,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { GAMES } from '@/lib/game-catalog';
import { ordinals, type GameBreakdown, type ProfileStats as Stats } from '@/lib/profile';
import type { GameId, MatchRecord } from '@/lib/types';
import { cn, formatScore } from '@/lib/utils';

const GAME_ICONS: Record<GameId, typeof Zap> = {
  'speed-quiz': Zap,
  'guess-emoji': Smile,
  'word-scramble': Shuffle,
};

const EASE = [0.22, 1, 0.36, 1] as const;

function StatTile({
  icon,
  label,
  value,
  suffix,
  sub,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  sub: string;
  tone: 'violet' | 'amber' | 'cyan' | 'emerald';
}) {
  const tones = {
    violet: 'border-violet-300/20 bg-violet-400/[0.09] text-violet-200',
    amber: 'border-amber-300/20 bg-amber-400/[0.09] text-amber-200',
    cyan: 'border-cyan-300/20 bg-cyan-400/[0.09] text-cyan-200',
    emerald: 'border-emerald-300/20 bg-emerald-400/[0.09] text-emerald-200',
  } as const;
  return (
    <div className="rounded-[18px] border border-white/[0.07] bg-white/[0.028] p-3.5 sm:p-4">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] border',
            tones[tone],
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
        <p className="min-w-0 truncate font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          {label}
        </p>
      </div>
      <p className="mt-3 font-mono text-[26px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white sm:text-[30px]">
        {value}
        {suffix && (
          <span className="ml-1 font-mono text-[12px] font-semibold tracking-normal text-slate-400">
            {suffix}
          </span>
        )}
      </p>
      <p className="mt-2 truncate text-[11.5px] text-slate-400">{sub}</p>
    </div>
  );
}

function FormDot({ match, index }: { match: MatchRecord; index: number }) {
  const isWin = match.won;
  const isPodium = match.rank <= 3;
  const game = GAMES[match.gameId];
  const label = isWin
    ? `Win in ${game.name}`
    : `${ordinals(match.rank)} in ${game.name}`;
  return (
    <motion.li
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 + index * 0.05, type: 'spring', stiffness: 380, damping: 22 }}
      title={`${label} · ${formatScore(match.points)} pts · ${match.totalPlayers} players`}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-[11px] border font-mono text-[10.5px] font-bold tabular-nums',
        isWin
          ? 'border-amber-300/45 bg-amber-400/[0.18] text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_18px_-10px_rgba(251,191,36,0.8)]'
          : isPodium
            ? 'border-cyan-300/30 bg-cyan-400/[0.11] text-cyan-100'
            : 'border-white/[0.08] bg-white/[0.035] text-slate-400',
      )}
    >
      {isWin ? 'W' : `#${match.rank}`}
    </motion.li>
  );
}

function ScoringTrend({ matches, bestScore }: { matches: MatchRecord[]; bestScore: number }) {
  const reduced = useReducedMotion();
  const chart = [...matches]
    .sort((a, b) => a.playedAt - b.playedAt)
    .slice(-8);
  const max = Math.max(1, ...chart.map((match) => match.points));

  return (
    <section
      aria-labelledby="trend-title"
      className="glass-deep flex h-full flex-col overflow-hidden rounded-[26px] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Momentum
          </p>
          <h2
            id="trend-title"
            className="mt-1 font-display text-[19px] font-semibold tracking-[-0.025em] text-white"
          >
            Points by match
          </h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          <TrendingUp className="h-3 w-3 text-cyan-300" aria-hidden="true" />
          Last {chart.length}
        </span>
      </div>

      <div
        className="mt-5 flex flex-1 items-end gap-2 sm:gap-3"
        role="img"
        aria-label={`Points scored in the last ${chart.length} matches: ${chart
          .map((match) => `${formatScore(match.points)} points`)
          .join(', ')}.`}
      >
        {chart.map((match, index) => {
          const pct = Math.max(4, Math.round((match.points / max) * 100));
          const date = new Date(match.playedAt);
          const dateLabel = Number.isNaN(date.getTime())
            ? `#${index + 1}`
            : new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric' }).format(date);
          const game = GAMES[match.gameId];
          return (
            <div
              key={match.id}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              title={`${game.name} · ${formatScore(match.points)} pts · ${ordinals(match.rank)} place`}
            >
              <span
                className={cn(
                  'font-mono text-[9px] font-semibold tabular-nums',
                  match.points > 0 ? 'text-slate-300' : 'text-slate-600',
                )}
              >
                {match.points > 0 ? formatScore(match.points) : '–'}
              </span>
              <div className="relative mt-1.5 flex h-[132px] w-full items-end justify-center sm:h-[160px]">
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/[0.08]"
                  aria-hidden="true"
                />
                <motion.div
                  initial={reduced ? false : { height: 0 }}
                  whileInView={{ height: `${pct}%` }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: reduced ? 0 : 0.75, delay: reduced ? 0 : index * 0.055, ease: EASE }}
                  className={cn(
                    'relative w-full max-w-[42px] rounded-t-[9px] border border-b-0',
                    match.won
                      ? 'border-amber-200/45 bg-gradient-to-t from-amber-500/25 via-amber-400/70 to-amber-200 shadow-[0_-10px_26px_-14px_rgba(251,191,36,0.9)]'
                      : 'border-violet-300/25 bg-gradient-to-t from-violet-600/25 via-violet-500/60 to-cyan-300/85 shadow-[0_-10px_26px_-14px_rgba(139,92,246,0.75)]',
                  )}
                  style={reduced ? { height: `${pct}%` } : undefined}
                >
                  <span
                    className="absolute inset-x-[3px] top-[3px] h-[3px] rounded-full bg-white/45"
                    aria-hidden="true"
                  />
                </motion.div>
              </div>
              <span className="mt-2 font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-slate-500">
                {dateLabel}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[0.06] pt-3.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />
          Championship win
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-400" aria-hidden="true" />
          Match played
        </span>
        <span className="ml-auto normal-case tracking-normal text-slate-400">
          Peak <span className="font-bold text-slate-200">{formatScore(bestScore)}</span> pts
        </span>
      </div>
    </section>
  );
}

function GameCard({ breakdown }: { breakdown: GameBreakdown }) {
  const game = GAMES[breakdown.gameId];
  const Icon = GAME_ICONS[breakdown.gameId];

  return (
    <article
      className="relative flex flex-col overflow-hidden rounded-[22px] border border-white/[0.075] bg-white/[0.026] p-4"
      style={{
        background: `linear-gradient(160deg, rgba(${game.accentRgb}, 0.085), rgba(10,14,30,0.6) 58%, rgba(10,14,30,0.35))`,
      }}
    >
      <span
        className="absolute inset-x-5 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${game.accentSoft}, transparent)`,
        }}
        aria-hidden="true"
      />
      <div className="flex items-center gap-2.5">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border"
          style={{
            color: game.accentSoft,
            borderColor: `${game.accent}45`,
            background: `${game.accent}1c`,
          }}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-[15px] font-semibold tracking-[-0.02em] text-white">
            {game.name}
          </h3>
          <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {breakdown.played === 0
              ? 'Not played yet'
              : `${breakdown.played} ${breakdown.played === 1 ? 'match' : 'matches'}`}
          </p>
        </div>
        <Link
          href={`/create-room?game=${breakdown.gameId}`}
          aria-label={`Host a ${game.name} room`}
          title={`Host ${game.name}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {breakdown.played === 0 ? (
        <p className="mt-4 text-[12.5px] leading-relaxed text-slate-500">
          No results on the board yet. Host a room and put this game on the schedule.
        </p>
      ) : (
        <dl className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-[12px] border border-white/[0.06] bg-[#070B18]/55 px-2.5 py-2">
            <dt className="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Wins
            </dt>
            <dd className="mt-1 font-mono text-[15px] font-bold leading-none tabular-nums text-white">
              {breakdown.wins}
              <span className="text-[10px] font-medium text-slate-500">/{breakdown.played}</span>
            </dd>
          </div>
          <div className="rounded-[12px] border border-white/[0.06] bg-[#070B18]/55 px-2.5 py-2">
            <dt className="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Best finish
            </dt>
            <dd className="mt-1 font-mono text-[15px] font-bold leading-none tabular-nums text-white">
              {breakdown.bestRank ? ordinals(breakdown.bestRank) : '—'}
            </dd>
          </div>
          <div className="rounded-[12px] border border-white/[0.06] bg-[#070B18]/55 px-2.5 py-2">
            <dt className="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Accuracy
            </dt>
            <dd className="mt-1 font-mono text-[15px] font-bold leading-none tabular-nums text-white">
              {breakdown.accuracy}%
            </dd>
          </div>
        </dl>
      )}
    </article>
  );
}

export function ProfileStats({ stats, matches }: { stats: Stats; matches: MatchRecord[] }) {
  return (
    <div>
      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)]">
        {/* Career record */}
        <section
          aria-labelledby="career-title"
          className="glass-deep flex flex-col overflow-hidden rounded-[26px] p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-violet-300">
                All-time
              </p>
              <h2
                id="career-title"
                className="mt-1 font-display text-[19px] font-semibold tracking-[-0.025em] text-white"
              >
                Career record
              </h2>
            </div>
            {stats.streak > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/[0.1] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-amber-200">
                <Flame className="h-3 w-3" aria-hidden="true" />
                {stats.streak} win{stats.streak === 1 ? '' : 's'} in a row
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <StatTile
              icon={<Trophy className="h-3.5 w-3.5" />}
              label="Matches"
              value={formatScore(stats.played)}
              sub={`${stats.totalRounds} rounds played`}
              tone="violet"
            />
            <StatTile
              icon={<Crown className="h-3.5 w-3.5" />}
              label="Titles"
              value={formatScore(stats.wins)}
              sub={`${stats.winRate}% win rate`}
              tone="amber"
            />
            <StatTile
              icon={<Target className="h-3.5 w-3.5" />}
              label="Accuracy"
              value={`${stats.accuracy}`}
              suffix="%"
              sub={`${stats.totalCorrect}/${stats.totalRounds} answers right`}
              tone="emerald"
            />
            <StatTile
              icon={<Zap className="h-3.5 w-3.5" />}
              label="Total points"
              value={formatScore(stats.totalPoints)}
              sub={`${formatScore(stats.avgPoints)} avg per match`}
              tone="cyan"
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-[16px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
            <div>
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Recent form
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Latest match first</p>
            </div>
            <ol className="flex items-center gap-1.5" aria-label="Recent match finishes">
              {stats.form.map((match, index) => (
                <FormDot key={match.id} match={match} index={index} />
              ))}
            </ol>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-[14px] border border-white/[0.06] bg-white/[0.02] px-2.5 py-2.5 text-center">
              <p className="font-mono text-[16px] font-bold leading-none tabular-nums text-white">
                {stats.podiums}
              </p>
              <p className="mt-1.5 font-mono text-[7.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Podiums
              </p>
            </div>
            <div className="rounded-[14px] border border-white/[0.06] bg-white/[0.02] px-2.5 py-2.5 text-center">
              <p className="font-mono text-[16px] font-bold leading-none tabular-nums text-white">
                {stats.roundWinners}
              </p>
              <p className="mt-1.5 font-mono text-[7.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Round wins
              </p>
            </div>
            <div className="rounded-[14px] border border-white/[0.06] bg-white/[0.02] px-2.5 py-2.5 text-center">
              <p className="font-mono text-[16px] font-bold leading-none tabular-nums text-white">
                {formatScore(stats.bestScore)}
              </p>
              <p className="mt-1.5 font-mono text-[7.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Best match
              </p>
            </div>
          </div>
        </section>

        <ScoringTrend matches={matches} bestScore={stats.bestScore} />
      </div>

      {/* Per-game breakdown */}
      <section className="mt-5" aria-labelledby="by-game-title">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-amber-200/90">
              The full stable
            </p>
            <h2
              id="by-game-title"
              className="mt-1 font-display text-[19px] font-semibold tracking-[-0.025em] text-white"
            >
              By game
            </h2>
          </div>
          <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Three ways to win
          </span>
        </div>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
          {stats.games.map((breakdown) => (
            <GameCard key={breakdown.gameId} breakdown={breakdown} />
          ))}
        </div>
      </section>
    </div>
  );
}
