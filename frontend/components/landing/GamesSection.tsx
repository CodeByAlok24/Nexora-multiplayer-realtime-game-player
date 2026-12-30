'use client';

import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock3, Play, Users } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { GAME_LIST, GAMES } from '@/lib/game-catalog';
import type { GameId } from '@/lib/types';
import { TokenVisual } from '@/components/three/SceneWrappers';
import { cn } from '@/lib/utils';

const easeOut = [0.22, 1, 0.36, 1] as const;

const DIFFICULTY_LEVEL: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };

function CardBackdrop({ gameId, accent }: { gameId: GameId; accent: string }) {
  if (gameId === 'speed-quiz') {
    return (
      <>
        <div
          className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/15"
          style={{ boxShadow: '0 0 70px -12px rgba(59,130,246,0.35) inset' }}
        />
        <div className="absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 animate-[spin_26s_linear_infinite] rounded-full border border-dashed border-cyan-300/20" />
        <div className="absolute -left-10 top-12 h-24 w-[130%] -rotate-[14deg] bg-[linear-gradient(90deg,transparent,rgba(34,211,238,0.15),transparent)] blur-xl" />
        <div className="absolute -right-6 bottom-10 h-16 w-[80%] rotate-[10deg] bg-[linear-gradient(90deg,transparent,rgba(59,130,246,0.16),transparent)] blur-lg" />
        <span className="absolute right-7 top-[52%] h-2 w-2 rounded-full bg-cyan-300/70 shadow-[0_0_14px_3px_rgba(34,211,238,0.5)]" />
        <span className="absolute left-9 top-[34%] h-1.5 w-1.5 rounded-full bg-blue-300/60" />
      </>
    );
  }
  if (gameId === 'guess-emoji') {
    return (
      <>
        <div className="absolute left-[10%] top-[22%] h-32 w-32 rounded-full bg-violet-500/25 blur-2xl" />
        <div className="absolute bottom-[8%] right-[8%] h-28 w-28 rounded-full bg-pink-500/20 blur-2xl" />
        <div className="absolute left-[16%] top-[34%] h-12 w-12 rounded-2xl border border-violet-300/20 bg-violet-400/[0.06] backdrop-blur-sm" />
        <div className="absolute right-[13%] top-[28%] h-7 w-7 rotate-12 rounded-xl border border-pink-300/20 bg-pink-400/[0.08]" />
        <div className="absolute bottom-[20%] left-[20%] h-5 w-5 -rotate-12 rounded-lg border border-fuchsia-300/25" />
        <span className="absolute right-[22%] bottom-[22%] h-2 w-2 rounded-full bg-pink-300/80 shadow-[0_0_14px_3px_rgba(244,114,182,0.45)]" />
        <span className="absolute left-[28%] top-[20%] font-mono text-[13px] text-violet-200/50">✦</span>
      </>
    );
  }
  return (
    <>
      <span className="absolute left-[9%] top-[20%] -rotate-12 font-mono text-[74px] font-bold leading-none text-cyan-300/[0.07]">
        W
      </span>
      <span className="absolute right-[10%] top-[30%] rotate-[10deg] font-mono text-[84px] font-bold leading-none text-violet-300/[0.08]">
        R
      </span>
      <span className="absolute bottom-[4%] left-[44%] rotate-[6deg] font-mono text-[66px] font-bold leading-none text-blue-300/[0.07]">
        O
      </span>
      <div className="absolute left-[12%] top-[62%] h-8 w-8 rotate-12 rounded-lg border border-cyan-300/20 bg-cyan-400/[0.05]" />
      <div className="absolute right-[14%] top-[19%] h-5 w-5 -rotate-6 rounded-md border border-violet-300/25 bg-violet-400/[0.07]" />
      <div
        className="absolute left-1/2 top-1/2 h-[275px] w-[275px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ boxShadow: `inset 0 0 70px -20px ${accent}55` }}
      />
    </>
  );
}

function DifficultyMeter({ level, color }: { level: number; color: string }) {
  return (
    <span className="inline-flex items-end gap-[3px]" aria-hidden="true">
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className="w-[3px] rounded-full"
          style={{
            height: `${5 + step * 3}px`,
            backgroundColor: step <= level ? color : 'rgba(255,255,255,0.16)',
            boxShadow: step <= level ? `0 0 8px ${color}66` : undefined,
          }}
        />
      ))}
    </span>
  );
}

export function GameTicker() {
  const items = [
    'Speed Quiz',
    'Guess the Emoji',
    'Word Scramble',
    'Live leaderboards',
    'Office tournaments',
    'Join by QR',
    'No downloads',
    'Break-room bragging rights',
  ];
  return (
    <div className="relative overflow-hidden border-y border-white/[0.06] bg-[#090D1C] py-4" aria-label="Office Arena highlights">
      <div className="flex w-max animate-marquee whitespace-nowrap will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {items.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center gap-7 px-7 font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-slate-400 sm:text-[11px]"
              >
                {item}
                <span className="text-violet-400/80">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GamesSection() {
  return (
    <section id="games" className="relative scroll-mt-20 overflow-hidden py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.13),transparent)] blur-2xl" />
        <div className="absolute right-0 top-1/3 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.07),transparent_65%)]" />
      </div>

      <div className="container-arena relative">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[640px]">
            <p className="eyebrow">// 01 — Featured games</p>
            <h2 className="mt-4 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-[50px] lg:text-[60px]">
              Three games.
              <br />
              <span className="text-slate-400">One office title.</span>
            </h2>
          </div>
          <p className="max-w-[370px] text-[15px] leading-[1.7] text-slate-400 lg:pb-1.5 lg:text-right lg:text-[15.5px]">
            Pick a crowd-pleaser, share the room code, and let the group chat do the trash
            talking. Every game is built for fast hands and short breaks.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:mt-14 md:gap-6 lg:grid-cols-3">
          {GAME_LIST.map((game, index) => {
            const level = DIFFICULTY_LEVEL[game.difficulty];
            const style = {
              '--accent': game.accent,
              '--accent-soft': game.accentSoft,
              '--accent-rgb': game.accentRgb,
            } as CSSProperties;
            return (
              <motion.article
                key={game.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-70px' }}
                transition={{ duration: 0.7, delay: index * 0.1, ease: easeOut }}
                whileHover={{ y: -8 }}
                style={style}
                className="group relative flex flex-col overflow-hidden rounded-[28px] border border-white/[0.085] bg-[linear-gradient(180deg,#0F162C_0%,#0A0F21_100%)] shadow-[0_34px_90px_-46px_rgba(0,0,0,0.95)] transition-colors duration-300 hover:border-white/[0.17]"
              >
                {/* visual stage */}
                <div
                  className="relative h-[250px] overflow-hidden border-b border-white/[0.065]"
                  style={{
                    background: `radial-gradient(80% 90% at 50% 68%, rgba(${game.accentRgb}, 0.22), transparent 72%), linear-gradient(180deg, #0A1023, #0B1226)`,
                  }}
                >
                  <div className="dot-bg absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
                  <CardBackdrop gameId={game.id} accent={game.accent} />

                  <div className="absolute inset-x-5 top-5 z-20 flex items-center justify-between sm:inset-x-6">
                    <span className="rounded-full border border-white/10 bg-[#080C1B]/60 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 backdrop-blur-md">
                      Game / {game.index}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080C1B]/60 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-200 backdrop-blur-md">
                      <DifficultyMeter level={level} color={game.accentSoft} />
                      {game.difficulty}
                    </span>
                  </div>

                  <div className="absolute inset-0 z-10 flex items-center justify-center pt-5">
                    <div className="h-[236px] w-[270px] transition-transform duration-500 ease-out group-hover:scale-[1.07] group-hover:-rotate-1">
                      <TokenVisual gameId={game.id} />
                    </div>
                  </div>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0F162C] to-transparent" />
                </div>

                {/* content */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p
                    className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: game.accentSoft }}
                  >
                    {game.tagline}
                  </p>
                  <h3 className="mt-2.5 font-display text-[27px] font-semibold tracking-[-0.035em] text-white">
                    {game.name}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-slate-400">{game.description}</p>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
                    <div className="flex items-center gap-5 text-[12.5px] font-medium text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="h-[15px] w-[15px] text-slate-500" aria-hidden="true" />
                        {game.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-[15px] w-[15px] text-slate-500" aria-hidden="true" />
                        {game.players}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-slate-500">
                      {game.mode === 'Choice' ? 'Multiple choice' : 'Type your answer'}
                    </span>
                    <ButtonLink
                      href={`/create-room?game=${game.id}`}
                      variant="secondary"
                      size="md"
                      className={cn(
                        'group/play border-white/12 bg-white/[0.045] pl-4 pr-3.5 hover:bg-white/[0.09]',
                      )}
                      icon={<Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
                      aria-label={`Play ${game.name}`}
                    >
                      Play
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 group-hover/play:translate-x-0.5 group-hover/play:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </ButtonLink>
                  </div>
                </div>

                {/* accent underline on hover */}
                <span
                  className="pointer-events-none absolute inset-x-8 bottom-0 h-px origin-center scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                  style={{ background: `linear-gradient(90deg, transparent, ${game.accentSoft}, transparent)` }}
                />
              </motion.article>
            );
          })}
        </div>

        <p className="mt-9 text-center text-[13px] text-slate-500">
          Every game works solo or with a full room — the scoreboard doesn&apos;t care.
        </p>
      </div>
    </section>
  );
}

export const GAME_NAMES = GAMES;
