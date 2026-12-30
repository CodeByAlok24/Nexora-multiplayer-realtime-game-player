'use client';

import { motion } from 'framer-motion';
import { Activity, Check, Clock3, QrCode, Radio, ShieldCheck, Smartphone, UsersRound, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

const easeOut = [0.22, 1, 0.36, 1] as const;

const FEATURES = [
  {
    icon: QrCode,
    color: '#67E8F9',
    title: 'Join by code or QR',
    text: 'From the lift queue to the meeting room, everyone gets in with one six-digit code or a quick scan.',
  },
  {
    icon: Activity,
    color: '#A78BFA',
    title: 'Live scores, zero refresh',
    text: 'Answers, timers and leaderboards stay in step across every phone, tablet and laptop in the room.',
  },
  {
    icon: UsersRound,
    color: '#93C5FD',
    title: 'Built for the whole floor',
    text: 'Rooms for 2 to 12 players, three game modes, and enough rounds to settle every office debate.',
  },
];

const OPTIONS = [
  { key: 'A', label: 'Venus' },
  { key: 'B', label: 'Mars', selected: true },
  { key: 'C', label: 'Jupiter' },
  { key: 'D', label: 'Mercury' },
];

const SCORES = [
  { name: 'You', emoji: '🦊', score: 380, width: '100%', color: '#8B5CF6', you: true },
  { name: 'Maya', emoji: '🦉', score: 340, width: '89%', color: '#3B82F6', you: false },
  { name: 'Leo', emoji: '🐼', score: 290, width: '76%', color: '#22D3EE', you: false },
  { name: 'Sam', emoji: '🐯', score: 210, width: '55%', color: '#F472B6', you: false },
];

function LiveRoundMock() {
  return (
    <div className="relative">
      {/* backdrop glows */}
      <div
        className="pointer-events-none absolute -inset-10 -z-10 rounded-[48px] bg-[radial-gradient(60%_60%_at_55%_45%,rgba(139,92,246,0.28),transparent_70%)] blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-12 -left-10 -z-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.2),transparent_65%)] blur-xl"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.85, ease: easeOut }}
        className="relative lg:[transform:perspective(1800px)_rotateY(-5deg)_rotateX(1.5deg)] lg:transition-transform lg:duration-700 lg:hover:[transform:perspective(1800px)_rotateY(0deg)_rotateX(0deg)]"
      >
        {/* floating chips */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.45, duration: 0.6, ease: easeOut }}
          className="absolute -left-4 top-[24%] z-20 hidden animate-float-slow items-center gap-2.5 rounded-2xl border border-white/12 bg-[#101830]/90 px-3.5 py-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:flex lg:-left-10"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[12px] font-semibold leading-tight text-white">Answer locked</p>
            <p className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">
              +142 pts · 4.2s
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, duration: 0.6, ease: easeOut }}
          className="absolute -bottom-6 -right-3 z-20 hidden animate-float-slower items-center gap-2.5 rounded-2xl border border-white/12 bg-[#101830]/90 px-3.5 py-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:flex lg:-right-6"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200">
            <Wifi className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[12px] font-semibold leading-tight text-white">Everyone&apos;s in</p>
            <p className="mt-0.5 text-[10.5px] text-slate-400">4 players · synced live</p>
          </div>
        </motion.div>

        {/* app window */}
        <div className="relative overflow-hidden rounded-[26px] border border-white/[0.11] bg-[linear-gradient(160deg,#121A35_0%,#0C1226_55%,#090E1E_100%)] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.09)]">
          {/* top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <span className="hidden font-mono text-[10.5px] font-medium tracking-[0.06em] text-slate-500 min-[420px]:inline">
                officearena.live / 428193
              </span>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/[0.08] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
              </span>
              Round 2 of 5
            </span>
          </div>

          <div className="grid md:grid-cols-[minmax(0,1fr)_172px]">
            {/* main gameplay */}
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg border border-blue-400/25 bg-blue-500/[0.12] px-2 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.15em] text-blue-200">
                    Speed Quiz
                  </span>
                  <span className="hidden items-center gap-1.5 text-[11.5px] font-medium text-slate-400 min-[420px]:inline-flex">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    30s round
                  </span>
                </div>
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="3.2" />
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      fill="none"
                      stroke="#22D3EE"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray="113"
                      strokeDashoffset="42"
                      style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.55))' }}
                    />
                  </svg>
                  <span className="font-mono text-[11.5px] font-bold text-white">18</span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#080D1C]/70 p-4 sm:p-5">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Question 02
                </p>
                <p className="mt-2 font-display text-[18px] font-semibold leading-[1.3] tracking-[-0.02em] text-white sm:text-[21px]">
                  Which planet is known as the Red Planet?
                </p>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                {OPTIONS.map((option) => (
                  <div
                    key={option.key}
                    className={cn(
                      'flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-[12px] font-semibold transition sm:text-[13px]',
                      option.selected
                        ? 'border-cyan-300/50 bg-[linear-gradient(180deg,rgba(34,211,238,0.2),rgba(59,130,246,0.14))] text-white shadow-[0_0_30px_-10px_rgba(34,211,238,0.65)]'
                        : 'border-white/[0.07] bg-white/[0.03] text-slate-400',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold',
                        option.selected ? 'bg-white text-[#081120]' : 'bg-white/[0.06] text-slate-500',
                      )}
                    >
                      {option.selected ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : option.key}
                    </span>
                    {option.label}
                  </div>
                ))}
              </div>

              {/* mobile score strip */}
              <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 md:hidden">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5">
                    {SCORES.slice(0, 3).map((score) => (
                      <span
                        key={score.name}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#0C1226] bg-[#182241] text-[11px]"
                      >
                        {score.emoji}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">4 players in</span>
                </div>
                <span className="font-mono text-[10.5px] font-semibold text-cyan-300">You lead · 380</span>
              </div>
            </div>

            {/* live scoreboard */}
            <aside className="hidden border-l border-white/[0.07] bg-white/[0.018] p-4 md:block">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Live scores
                </span>
                <Radio className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              </div>
              <div className="mt-4 space-y-3">
                {SCORES.map((score, index) => (
                  <motion.div
                    key={score.name}
                    initial={{ opacity: 0, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ delay: 0.3 + index * 0.09, duration: 0.5, ease: easeOut }}
                    className={cn(
                      'rounded-xl border px-2.5 py-2',
                      score.you
                        ? 'border-violet-400/30 bg-violet-500/[0.1]'
                        : 'border-white/[0.055] bg-white/[0.02]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-200">
                        <span className="text-[13px]">{score.emoji}</span>
                        {score.name}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-white">{score.score}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: score.width }}
                        viewport={{ once: true, margin: '-60px' }}
                        transition={{ delay: 0.45 + index * 0.1, duration: 0.9, ease: easeOut }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${score.color}77, ${score.color})`,
                          boxShadow: `0 0 10px ${score.color}66`,
                        }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#080D1C]/60 px-2.5 py-2">
                <Smartphone className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                <p className="text-[10px] leading-snug text-slate-400">Playable on any phone browser</p>
              </div>
            </aside>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function MultiplayerSection() {
  return (
    <section id="experience" className="relative scroll-mt-20 overflow-hidden py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute right-[-10%] top-[10%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.13),transparent_64%)] blur-2xl" />
        <div className="absolute left-[-8%] bottom-[5%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.11),transparent_65%)] blur-2xl" />
      </div>

      <div className="container-arena relative grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 xl:gap-20">
        <div>
          <p className="eyebrow">// 03 — Multiplayer, minus the friction</p>
          <h2 className="mt-4 max-w-[560px] font-display text-[38px] font-semibold leading-[1.04] tracking-[-0.045em] text-white sm:text-[48px] lg:text-[54px]">
            Everyone&apos;s in.
            <br />
            <span className="text-slate-400">Nobody downloaded a thing.</span>
          </h2>
          <p className="mt-5 max-w-[500px] text-[15.5px] leading-[1.72] text-slate-400">
            Office Arena runs in the browser your team already has open. Share one link and
            teammates join from phones, tablets or laptops in seconds — then every answer lands
            on every screen at once.
          </p>

          <div className="mt-9 space-y-5">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: index * 0.08, ease: easeOut }}
                  className="flex gap-4"
                >
                  <span
                    className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.045]"
                    style={{ color: feature.color }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1 max-w-[430px] text-[14px] leading-[1.65] text-slate-400">
                      {feature.text}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-9 grid max-w-[480px] grid-cols-3 divide-x divide-white/[0.08] border-t border-white/[0.08] pt-6">
            {[
              { value: '2–12', label: 'players per room' },
              { value: '3', label: 'party game modes' },
              { value: '0', label: 'downloads needed' },
            ].map((stat) => (
              <div key={stat.label} className="px-4 first:pl-0">
                <p className="font-display text-[28px] font-semibold leading-none tracking-[-0.04em] text-white">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[11.5px] leading-snug text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <LiveRoundMock />
      </div>

      <div className="container-arena relative mt-20 hidden items-center justify-center gap-8 text-[12px] font-medium text-slate-500 md:flex">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-slate-600" aria-hidden="true" />
          No account required
        </span>
        <span className="h-1 w-1 rounded-full bg-slate-700" aria-hidden="true" />
        <span className="inline-flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-slate-600" aria-hidden="true" />
          Mobile-first controls
        </span>
        <span className="h-1 w-1 rounded-full bg-slate-700" aria-hidden="true" />
        <span className="inline-flex items-center gap-2">
          <Radio className="h-4 w-4 text-slate-600" aria-hidden="true" />
          Synced in real time
        </span>
      </div>
    </section>
  );
}
