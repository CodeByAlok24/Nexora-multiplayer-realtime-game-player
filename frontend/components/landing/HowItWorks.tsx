'use client';

import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronRight,
  Clock3,
  Crown,
  DoorOpen,
  QrCode,
  Share2,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react';

const easeOut = [0.22, 1, 0.36, 1] as const;

function MiniQr() {
  // Decorative QR-style glyph for the step illustration (the lobby uses a real QR code).
  const cells = [
    [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    [1, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1],
    [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
    [0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0],
    [1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1],
    [0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0],
    [1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0],
    [0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    [1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1],
  ];
  return (
    <div className="grid h-[62px] w-[62px] grid-cols-12 gap-[1.5px] rounded-[10px] bg-[#F1F5F9] p-[6px]" aria-hidden="true">
      {cells.flatMap((row, y) =>
        row.map((value, x) => (
          <span
            key={`${x}-${y}`}
            className="rounded-[1px]"
            style={{ backgroundColor: value ? '#0B1124' : 'transparent' }}
          />
        )),
      )}
    </div>
  );
}

function StepOneVisual() {
  return (
    <div className="relative h-[218px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#070B18] p-4">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.32),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          New room
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/20 bg-violet-400/10 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-violet-200">
          <Crown className="h-3 w-3" aria-hidden="true" />
          You host
        </span>
      </div>

      <div className="relative mt-3.5 grid grid-cols-3 gap-2">
        {[
          { label: 'Speed Quiz', active: true, color: '#3B82F6' },
          { label: 'Emoji', active: false, color: '#8B5CF6' },
          { label: 'Scramble', active: false, color: '#22D3EE' },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-xl border px-2 py-2.5 text-center text-[11px] font-semibold ${
              item.active
                ? 'border-blue-400/50 bg-blue-500/[0.14] text-white shadow-[0_0_24px_-8px_rgba(59,130,246,0.8)]'
                : 'border-white/[0.07] bg-white/[0.025] text-slate-400'
            }`}
          >
            <span
              className="mx-auto mb-1.5 block h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color, boxShadow: `0 0 10px ${item.color}` }}
            />
            {item.label}
          </div>
        ))}
      </div>

      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {[
          { icon: <Trophy className="h-3 w-3" />, label: '5 rounds' },
          { icon: <Clock3 className="h-3 w-3" />, label: '30 sec' },
          { icon: <Users className="h-3 w-3" />, label: '8 players' },
        ].map((chip) => (
          <span
            key={chip.label}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.035] px-2 py-1.5 text-[10.5px] font-medium text-slate-300"
          >
            <span className="text-slate-500">{chip.icon}</span>
            {chip.label}
          </span>
        ))}
      </div>

      <div className="relative mt-3 flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[linear-gradient(180deg,#9d78ff,#6a45e3)] text-[12px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_24px_-10px_rgba(139,92,246,0.9)]">
        Create room
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
    </div>
  );
}

function StepTwoVisual() {
  const digits = ['4', '2', '8', '1', '9', '3'];
  return (
    <div className="relative h-[218px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#070B18] p-4">
      <div
        className="pointer-events-none absolute -left-16 -top-14 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.24),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Invite the team
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_rgba(34,211,238,0.6)]" />
          Live
        </span>
      </div>

      <div className="relative mt-4 flex gap-1.5">
        {digits.map((digit, index) => (
          <span
            key={index}
            className="flex h-12 flex-1 items-center justify-center rounded-xl border border-white/[0.1] bg-[#0C1226] font-mono text-[21px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            {digit}
          </span>
        ))}
      </div>

      <div className="relative mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-2.5">
        <MiniQr />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
            <QrCode className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Point. Scan. You&apos;re in.
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
            Or drop the invite link in the team chat.
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
            <Smartphone className="h-2.5 w-2.5" aria-hidden="true" />
            officearena / join
          </span>
        </div>
      </div>
    </div>
  );
}

function StepThreeVisual() {
  const rows = [
    { label: 'Product', score: 410, width: '100%', color: '#8B5CF6', emoji: '🦊', highlight: true },
    { label: 'Design', score: 365, width: '86%', color: '#3B82F6', emoji: '🐼', highlight: false },
    { label: 'Sales', score: 320, width: '73%', color: '#22D3EE', emoji: '🦉', highlight: false },
  ];
  return (
    <div className="relative h-[218px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#070B18] p-4">
      <div
        className="pointer-events-none absolute -bottom-16 -right-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.25),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Live standings
        </span>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          Demo round
        </span>
      </div>

      <div className="relative mt-4 space-y-2.5">
        {rows.map((row, index) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: 0.15 + index * 0.12, duration: 0.5, ease: easeOut }}
            className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 ${
              row.highlight
                ? 'border-violet-400/30 bg-violet-500/[0.09]'
                : 'border-white/[0.06] bg-white/[0.02]'
            }`}
          >
            <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-[13px]">
              {row.emoji}
              {index === 0 && (
                <Crown
                  className="absolute -right-1.5 -top-2 h-3.5 w-3.5 rotate-12 text-amber-300"
                  aria-hidden="true"
                />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className={`font-semibold ${row.highlight ? 'text-white' : 'text-slate-300'}`}>
                  {row.label}
                </span>
                <span className="font-mono font-semibold text-slate-200">{row.score}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: row.width }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ delay: 0.35 + index * 0.12, duration: 0.8, ease: easeOut }}
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${row.color}88, ${row.color})`,
                    boxShadow: `0 0 10px ${row.color}66`,
                  }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const STEPS = [
  {
    number: '01',
    icon: DoorOpen,
    title: 'Open a room',
    description:
      'Pick a game, choose your rounds and timer, and get a six-digit room code in one tap.',
    visual: <StepOneVisual />,
    accent: '#A78BFA',
  },
  {
    number: '02',
    icon: Share2,
    title: 'Share the code',
    description:
      'Drop the link in chat or let teammates scan the QR. No accounts, no downloads, no waiting.',
    visual: <StepTwoVisual />,
    accent: '#67E8F9',
  },
  {
    number: '03',
    icon: Trophy,
    title: 'Battle for bragging rights',
    description:
      'Answer fast, climb the live board, and crown your office champion before the coffee gets cold.',
    visual: <StepThreeVisual />,
    accent: '#93C5FD',
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-20 overflow-hidden border-y border-white/[0.06] bg-[#090E1E] py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 dot-bg opacity-[0.18] [mask-image:radial-gradient(65%_60%_at_50%_45%,black,transparent)]" />
        <div className="absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.11),transparent_65%)]" />
      </div>

      <div className="container-arena relative">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <p className="eyebrow">// 02 — How it works</p>
            <h2 className="mt-4 font-display text-[38px] font-semibold leading-[1.03] tracking-[-0.045em] text-white sm:text-[50px] lg:text-[58px]">
              From break room to arena
              <br className="hidden sm:block" /> in{' '}
              <span className="bg-gradient-to-r from-violet-200 to-cyan-200 bg-clip-text text-transparent">
                30 seconds.
              </span>
            </h2>
          </div>
          <p className="max-w-[350px] text-[15px] leading-[1.7] text-slate-400 lg:pb-1.5">
            No downloads. No sign-ups. No IT ticket. One person opens a room and everyone else
            just taps in.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:mt-14 lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-70px' }}
                transition={{ duration: 0.7, delay: index * 0.1, ease: easeOut }}
                className="relative"
              >
                <div className="glass-panel h-full rounded-[28px] p-3.5">
                  {step.visual}
                  <div className="px-2.5 pb-4 pt-6 sm:px-3">
                    <div className="flex items-center justify-between">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.045]"
                        style={{ color: step.accent }}
                      >
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-slate-600">
                        STEP {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-[23px] font-semibold tracking-[-0.03em] text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.68] text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>

                {index < STEPS.length - 1 && (
                  <div
                    className="absolute -right-6 top-[109px] z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-[#0D1327] text-slate-400 lg:flex"
                    aria-hidden="true"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
