'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, Crown, Sparkles, Trophy } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';

const easeOut = [0.22, 1, 0.36, 1] as const;

const PODIUM = [
  {
    rank: '2',
    team: 'Design',
    emoji: '🐼',
    score: 840,
    height: 92,
    color: '#60A5FA',
    delay: 0.15,
    highlight: false,
  },
  {
    rank: '1',
    team: 'Product',
    emoji: '🦊',
    score: 980,
    height: 132,
    color: '#A78BFA',
    delay: 0.05,
    highlight: true,
  },
  {
    rank: '3',
    team: 'Sales',
    emoji: '🦉',
    score: 760,
    height: 72,
    color: '#22D3EE',
    delay: 0.25,
    highlight: false,
  },
];

const BULLETS = [
  'Multi-round seasons with cumulative scoring',
  'Live standings after every single question',
  'A podium moment worth sharing in the group chat',
];

export function TournamentSection() {
  return (
    <section id="tournaments" className="relative scroll-mt-20 py-10 md:py-16">
      <div className="container-arena">
        <div className="relative overflow-hidden rounded-[32px] border border-white/[0.09] bg-[#0A0F21] px-5 py-12 shadow-[0_50px_120px_-50px_rgba(0,0,0,0.95)] sm:px-9 sm:py-14 lg:px-14 lg:py-16">
          {/* cinematic backdrop */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute inset-0 bg-[radial-gradient(85%_95%_at_84%_42%,rgba(109,74,230,0.34)_0%,rgba(30,41,110,0.16)_38%,transparent_68%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(55%_65%_at_10%_100%,rgba(34,211,238,0.1),transparent_65%)]" />
            <div className="absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(70%_80%_at_65%_45%,black,transparent)]" />
            <div className="absolute -right-24 top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full border border-violet-300/10" />
            <div className="absolute -right-10 top-1/2 h-[390px] w-[390px] -translate-y-1/2 rounded-full border border-cyan-300/10" />
            <div className="absolute right-32 top-1/2 h-[260px] w-[260px] -translate-y-1/2 rounded-full border border-dashed border-white/10" />
            <div className="absolute right-10 top-8 font-mono text-[11px] tracking-[0.3em] text-white/15">
              OFFICE CUP // 04
            </div>
          </div>

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 xl:gap-16">
            <div>
              <p className="eyebrow">// 04 — Office tournaments</p>
              <h2 className="mt-4 max-w-[560px] font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.045em] text-white sm:text-[48px] lg:text-[54px]">
                Crown the undisputed{' '}
                <span className="bg-gradient-to-r from-[#ddd6fe] via-[#c4b5fd] to-[#93c5fd] bg-clip-text text-transparent">
                  break-room champion.
                </span>
              </h2>
              <p className="mt-5 max-w-[500px] text-[15.5px] leading-[1.72] text-slate-400">
                Run a lunchtime league, a Friday showdown or a full-blown Office Cup. Every round
                feeds the live leaderboard, and the final podium settles the debate for good.
              </p>

              <ul className="mt-7 space-y-3">
                {BULLETS.map((item, index) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.55, delay: 0.1 + index * 0.08, ease: easeOut }}
                    className="flex items-start gap-3 text-[14.5px] font-medium text-slate-200"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-violet-300/25 bg-violet-400/10 text-violet-200">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {item}
                  </motion.li>
                ))}
              </ul>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <ButtonLink
                  href="/create-room?mode=tournament&rounds=7"
                  size="lg"
                  className="group w-full sm:w-auto"
                  icon={<Trophy className="h-[18px] w-[18px]" aria-hidden="true" />}
                >
                  Host a Tournament
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/#how" variant="ghost" size="lg" className="w-full sm:w-auto">
                  See how it works
                </ButtonLink>
              </div>
              <p className="mt-5 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-slate-500">
                3, 5 or 7 rounds · live cumulative standings · winner reveal included
              </p>
            </div>

            {/* Office Cup sample card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.8, ease: easeOut }}
              className="relative mx-auto w-full max-w-[500px]"
            >
              <div
                className="pointer-events-none absolute -inset-8 -z-10 rounded-[44px] bg-[radial-gradient(60%_60%_at_50%_50%,rgba(139,92,246,0.3),transparent_70%)] blur-2xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[26px] border border-white/[0.11] bg-[linear-gradient(165deg,#141C38_0%,#0D1329_55%,#090E1E_100%)] p-4 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.09)] sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[13px] border border-amber-200/20 bg-[linear-gradient(180deg,rgba(251,191,36,0.24),rgba(139,92,246,0.16))] text-amber-200">
                      <Trophy className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white">
                        The Office Cup
                      </p>
                      <p className="mt-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-slate-500">
                        Friday showdown · sample
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_rgba(34,211,238,0.6)]" />
                    Demo
                  </span>
                </div>

                {/* podium illustration */}
                <div className="relative mt-5 overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#070B18] px-3 pb-0 pt-6 sm:px-5">
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-[radial-gradient(65%_100%_at_50%_100%,rgba(139,92,246,0.32),transparent_72%)]"
                    aria-hidden="true"
                  />
                  <div className="pointer-events-none absolute inset-0 dot-bg opacity-20 [mask-image:linear-gradient(to_top,black,transparent_85%)]" aria-hidden="true" />
                  <div className="pointer-events-none absolute left-1/2 top-6 h-44 w-44 -translate-x-1/2 rounded-full border border-dashed border-white/[0.08]" aria-hidden="true" />
                  <Sparkles className="absolute left-[22%] top-8 h-4 w-4 text-violet-300/60" aria-hidden="true" />
                  <Sparkles className="absolute right-[18%] top-16 h-3.5 w-3.5 text-cyan-300/60" aria-hidden="true" />

                  <div className="relative flex items-end justify-center gap-2.5 sm:gap-4">
                    {PODIUM.map((item) => (
                      <div key={item.rank} className="flex w-[31%] max-w-[132px] flex-col items-center">
                        <div className="relative mb-3 flex flex-col items-center">
                          {item.highlight && (
                            <Crown
                              className="absolute -top-8 h-6 w-6 -rotate-6 text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.65)]"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className="relative flex h-12 w-12 items-center justify-center rounded-2xl border text-[22px] shadow-[0_8px_24px_rgba(0,0,0,0.4)] sm:h-14 sm:w-14"
                            style={{
                              borderColor: `${item.color}66`,
                              background: `linear-gradient(180deg, ${item.color}2e, rgba(11,16,35,0.85))`,
                              boxShadow: item.highlight ? `0 0 34px -8px ${item.color}` : undefined,
                            }}
                          >
                            {item.emoji}
                          </span>
                          <p
                            className={`mt-2.5 text-[12.5px] font-semibold ${
                              item.highlight ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {item.team}
                          </p>
                          <p className="mt-0.5 font-mono text-[10.5px] font-semibold text-slate-500">
                            {item.score.toLocaleString()} pts
                          </p>
                        </div>

                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: item.height }}
                          viewport={{ once: true, margin: '-70px' }}
                          transition={{ duration: 0.85, delay: item.delay, ease: easeOut }}
                          className="relative flex w-full items-start justify-center overflow-hidden rounded-t-[16px] border border-b-0"
                          style={{
                            borderColor: `${item.color}45`,
                            background: item.highlight
                              ? `linear-gradient(180deg, ${item.color}4a 0%, rgba(109,74,230,0.16) 45%, rgba(13,19,41,0.85) 100%)`
                              : `linear-gradient(180deg, ${item.color}2a 0%, rgba(13,19,41,0.85) 100%)`,
                          }}
                        >
                          <span
                            className="absolute inset-x-0 top-0 h-[3px]"
                            style={{
                              background: `linear-gradient(90deg, transparent, ${item.color}, transparent)`,
                              boxShadow: `0 0 16px ${item.color}`,
                            }}
                          />
                          <span
                            className="mt-3 font-display text-[28px] font-bold leading-none tracking-[-0.04em]"
                            style={{ color: item.highlight ? '#FFFFFF' : `${item.color}` }}
                          >
                            {item.rank}
                          </span>
                        </motion.div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 pb-0.5">
                  <span className="inline-flex items-center gap-2 text-[11.5px] font-medium text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_rgba(34,211,238,0.5)]" />
                    Live standings after Round 4
                  </span>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    7 rounds · 12 players
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
