'use client';

import { motion } from 'framer-motion';
import { Coffee, HeartHandshake, Sparkles, Trophy } from 'lucide-react';

const REASONS = [
  {
    icon: Coffee,
    number: '01',
    title: 'A better kind of break',
    text: 'Give the team a reason to step away from the inbox and come back smiling.',
    color: '#67E8F9',
  },
  {
    icon: HeartHandshake,
    number: '02',
    title: 'Everyone gets a seat',
    text: 'Quick rounds make room for every voice, every department and every unexpected expert.',
    color: '#C4B5FD',
  },
  {
    icon: Trophy,
    number: '03',
    title: 'Rivalries worth keeping',
    text: 'Live scores and a final podium turn the little wins into stories the team retells.',
    color: '#93C5FD',
  },
];

const easeOut = [0.22, 1, 0.36, 1] as const;

export function WhyTeamsSection() {
  return (
    <section id="why-teams" className="relative scroll-mt-20 overflow-hidden border-y border-white/[0.06] bg-[#0A0E1C] py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(108,91,220,0.16),transparent)] blur-3xl" />
        <div className="absolute inset-0 grid-bg opacity-[0.14] [mask-image:radial-gradient(70%_80%_at_50%_35%,black,transparent)]" />
      </div>

      <div className="container-arena relative">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">// 05 — The good kind of competition</p>
            <h2 className="mt-4 max-w-[540px] font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.05em] text-white sm:text-[50px]">
              Good for the game.
              <br />
              <span className="text-slate-500">Great for the team.</span>
            </h2>
            <p className="mt-5 max-w-[430px] text-[14.5px] leading-[1.75] text-slate-400 sm:text-[15px]">
              A little friendly rivalry brings people together. Office Arena makes it easy to make
              space for play in the middle of a busy day.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {REASONS.map((reason, index) => {
              const Icon = reason.icon;
              return (
                <motion.article
                  key={reason.number}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.55, delay: index * 0.08, ease: easeOut }}
                  className="group relative min-h-[220px] overflow-hidden rounded-[20px] border border-white/[0.075] bg-white/[0.025] p-5 transition-colors duration-300 hover:border-white/[0.15] hover:bg-white/[0.04]"
                >
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-[0.11] blur-2xl transition-opacity duration-300 group-hover:opacity-20"
                    style={{ backgroundColor: reason.color }}
                    aria-hidden="true"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-[13px] border border-white/10 bg-white/[0.04]" style={{ color: reason.color }}>
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.2em] text-slate-600">{reason.number}</span>
                  </div>
                  <h3 className="relative mt-8 font-display text-[16px] font-semibold tracking-[-0.025em] text-white">
                    {reason.title}
                  </h3>
                  <p className="relative mt-2 text-[12.5px] leading-[1.65] text-slate-400">{reason.text}</p>
                </motion.article>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex items-center gap-3 border-t border-white/[0.07] pt-5 text-[11px] text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
          <span>Made for the people you work with. Powered by the things you already know.</span>
        </div>
      </div>
    </section>
  );
}
