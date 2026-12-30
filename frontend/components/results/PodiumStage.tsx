'use client';

import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Crown, Sparkles } from 'lucide-react';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { PodiumSceneMount } from '@/components/three/SceneWrappers';
import type { PodiumEntry } from '@/components/three/PodiumScene';
import { useCanRender3D } from '@/hooks/useEnvironment';
import { cn, formatScore } from '@/lib/utils';

const SLOT_ORDER: Array<1 | 2 | 3> = [2, 1, 3];

/** Podium entry plus an optional avatar index for the CSS fallback stage. */
export type StageEntry = PodiumEntry & { avatar?: number };

const METALS = {
  1: {
    bar: 'from-amber-200 via-amber-400/80 to-amber-600/30',
    text: 'text-amber-200',
    border: 'border-amber-300/35',
    glow: 'rgba(251,191,36,0.34)',
    blockHeight: 'h-[122px] sm:h-[150px]',
  },
  2: {
    bar: 'from-sky-200 via-sky-400/70 to-sky-600/25',
    text: 'text-sky-200',
    border: 'border-sky-300/30',
    glow: 'rgba(96,165,250,0.28)',
    blockHeight: 'h-[88px] sm:h-[108px]',
  },
  3: {
    bar: 'from-violet-200 via-violet-400/70 to-violet-600/25',
    text: 'text-violet-200',
    border: 'border-violet-300/30',
    glow: 'rgba(167,139,250,0.26)',
    blockHeight: 'h-[66px] sm:h-[82px]',
  },
} as const;

function rankLabel(rank: number, mode: 'round' | 'tournament') {
  if (rank === 1) return mode === 'tournament' ? 'Champion' : 'Round MVP';
  return rank === 2 ? '2nd place' : '3rd place';
}

/** Lightweight CSS podium for phones, tablets and reduced-motion devices. */
function CssPodium({ entries, mode }: { entries: StageEntry[]; mode: 'round' | 'tournament' }) {
  const reduced = useReducedMotion();
  const byRank = useMemo(() => new Map(entries.map((entry) => [entry.rank, entry])), [entries]);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[linear-gradient(180deg,#0D1329_0%,#080C1B_64%,#070A16_100%)]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(139,92,246,0.26),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[radial-gradient(70%_100%_at_50%_100%,rgba(34,211,238,0.14),transparent_72%)]" />
        <div className="absolute inset-0 dot-bg opacity-20 [mask-image:radial-gradient(75%_65%_at_50%_55%,black,transparent)]" />
        <div className="absolute left-1/2 top-7 h-40 w-40 -translate-x-1/2 rounded-full border border-white/[0.06] sm:h-56 sm:w-56" />
        <div className="absolute left-1/2 top-2 h-52 w-52 -translate-x-1/2 rounded-full border border-dashed border-white/[0.05] sm:h-72 sm:w-72" />
      </div>

      <div className="relative px-3.5 pb-0 pt-7 sm:px-8 sm:pt-9">
        <div className="flex items-end justify-center gap-2.5 sm:gap-5">
          {SLOT_ORDER.map((rank) => {
            const entry = byRank.get(rank);
            const metal = METALS[rank];
            const tallest = rank === 1;
            return (
              <motion.div
                key={rank}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 250,
                  damping: 26,
                  mass: 0.85,
                  delay: rank === 1 ? 0.2 : rank === 2 ? 0.08 : 0.3,
                }}
                className="flex min-w-0 flex-1 flex-col items-center"
                style={{ maxWidth: tallest ? 190 : 150 }}
              >
                <div className="flex min-h-[156px] flex-col items-center justify-end sm:min-h-[196px]">
                  {entry ? (
                    <>
                      {rank === 1 && (
                        <motion.span
                          initial={reduced ? false : { opacity: 0, y: 10, rotate: -12, scale: 0.6 }}
                          animate={{ opacity: 1, y: 0, rotate: -10, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.5 }}
                          className="mb-1.5 flex h-7 w-8 items-center justify-center text-amber-300 drop-shadow-[0_0_14px_rgba(251,191,36,0.7)]"
                          aria-hidden="true"
                        >
                          <Crown className="h-6 w-6 fill-amber-300/40 sm:h-7 sm:w-7" />
                        </motion.span>
                      )}
                      <div className="relative">
                        <div
                          className="pointer-events-none absolute -inset-2 rounded-[26px] blur-lg"
                          style={{ background: metal.glow, opacity: rank === 1 ? 0.8 : 0.45 }}
                          aria-hidden="true"
                        />
                        <AvatarBadge
                          avatar={entry.avatar ?? 0}
                          size={tallest ? 'lg' : 'md'}
                          className="relative sm:hidden"
                        />
                        <AvatarBadge
                          avatar={entry.avatar ?? 0}
                          size={tallest ? 'xl' : 'lg'}
                          className="relative hidden sm:inline-flex"
                        />
                      </div>
                      <p className="mt-2.5 w-full truncate text-center font-display text-[13px] font-semibold tracking-[-0.02em] text-white sm:mt-3 sm:text-[17px]">
                        {entry.name}
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] sm:text-[10px]',
                          metal.text,
                        )}
                      >
                        {rankLabel(rank, mode)}
                      </p>
                    </>
                  ) : (
                    <>
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-dashed border-white/15 text-slate-600 sm:h-[68px] sm:w-[68px] sm:rounded-[20px]"
                        aria-hidden="true"
                      >
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <p className="mt-2.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                        Open slot
                      </p>
                    </>
                  )}
                </div>

                {/* Podium block */}
                <div
                  className={cn(
                    'relative mt-3 w-full overflow-hidden rounded-t-[18px] border border-b-0',
                    metal.border,
                    metal.blockHeight,
                  )}
                  style={{
                    background: entry
                      ? `linear-gradient(180deg, ${metal.glow}, rgba(10, 15, 32, 0.94) 74%)`
                      : 'rgba(255,255,255,0.02)',
                    boxShadow: entry
                      ? `0 -20px 46px -28px ${metal.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`
                      : undefined,
                  }}
                >
                  <div
                    className={cn(
                      'h-[3px] w-full bg-gradient-to-r',
                      entry ? metal.bar : 'from-white/10 to-transparent',
                    )}
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 dot-bg opacity-15"
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      'pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[52px] font-bold leading-none tabular-nums sm:text-[66px]',
                      entry ? 'text-white/[0.22]' : 'text-white/[0.07]',
                    )}
                    aria-hidden="true"
                  >
                    {rank}
                  </span>
                  {entry && (
                    <div className="absolute inset-x-0 bottom-2.5 text-center sm:bottom-3">
                      <AnimatedNumber
                        value={entry.score}
                        delay={0.35 + (rank === 1 ? 0.15 : 0)}
                        className="font-mono text-[15px] font-bold tabular-nums text-white sm:text-[19px]"
                      />
                      <span className="ml-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:text-[9.5px]">
                        pts
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
      {/* Stage floor */}
      <div className="relative h-[3px] w-full bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" aria-hidden="true" />
      <div className="relative h-3 w-full bg-[linear-gradient(180deg,rgba(34,211,238,0.12),transparent)]" aria-hidden="true" />

      {/* Screen-reader summary */}
      <ol className="sr-only">
        {[1, 2, 3].map((rank) => {
          const entry = byRank.get(rank);
          if (!entry) return null;
          return (
            <li key={rank}>
              {rankLabel(rank, mode)}: {entry.name}, {formatScore(entry.score)} points
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Cinematic podium: interactive 3D stage on capable desktops, a lively CSS
 * podium everywhere else.
 */
export function PodiumStage({
  entries,
  mode,
  className,
}: {
  entries: StageEntry[];
  mode: 'round' | 'tournament';
  className?: string;
}) {
  const canRender = useCanRender3D(1024);

  if (!canRender) {
    return (
      <div className={className}>
        <CssPodium entries={entries} mode={mode} />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="relative h-[400px] overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#070A16] sm:h-[450px] lg:h-[490px]">
        <PodiumSceneMount entries={entries} mode={mode} />
        {/* HUD frame + vignette (non-interactive so the 3D camera still follows the pointer) */}
        <div className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_0_90px_rgba(5,8,18,0.6)]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080C1B]/70 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-slate-200">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
            </span>
            {mode === 'tournament' ? 'Champions stage' : 'Round podium'}
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#080C1B]/70 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:inline-flex">
            Move cursor to orbit
          </span>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070A16] to-transparent" aria-hidden="true" />
      </div>
      <ol className="sr-only">
        {[1, 2, 3].map((rank) => {
          const entry = entries.find((item) => item.rank === rank);
          if (!entry) return null;
          return (
            <li key={rank}>
              {rankLabel(rank, mode)}: {entry.name}, {formatScore(entry.score)} points
            </li>
          );
        })}
      </ol>
    </div>
  );
}
