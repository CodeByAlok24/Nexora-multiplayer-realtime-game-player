'use client';

import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, KeyRound } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';

const easeOut = [0.22, 1, 0.36, 1] as const;
const reveal = {
  hidden: { opacity: 0, y: 20 },
  show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.78, delay, ease: easeOut } }),
};

export function Hero() {
  return (
    <section className="game-world game-world--home relative isolate overflow-hidden bg-[#070914] pt-[74px] lg:h-[100svh] lg:min-h-[780px] lg:max-h-[1180px]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(70%_85%_at_76%_44%,rgba(50,58,139,0.42),transparent_72%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(50%_55%_at_73%_94%,rgba(139,92,246,0.16),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#080B18] to-transparent" />
      </div>

      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] lg:block" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1500&q=88"
          alt=""
          className="h-full w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080b18] via-[#080b18]/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080b18]/65 via-transparent to-[#080b18]/10" />
      </div>

      <div className="container-wide relative z-10 flex flex-col lg:h-full lg:justify-center lg:pb-16">
        <div className="max-w-[700px] py-14 sm:py-20 lg:py-0">
          <motion.p
            variants={reveal}
            initial="hidden"
            animate="show"
            custom={0.05}
            className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-100/75 sm:text-[11px]"
          >
            <span className="h-px w-8 bg-cyan-200/70" />
            Office Arena · Multiplayer games
          </motion.p>

          <motion.h1
            variants={reveal}
            initial="hidden"
            animate="show"
            custom={0.14}
            className="mt-7 max-w-full font-display text-[clamp(2.6rem,9vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-[#f7f8ff] sm:text-[clamp(4rem,7vw,5.1rem)] lg:mt-9 lg:text-[clamp(4rem,5vw,5.2rem)]"
          >
            Bring your team
            <br />
            together.<br />
            <span className="bg-gradient-to-r from-[#e8bc7e] via-[#f1d59e] to-[#f7e9c6] bg-clip-text text-transparent">
              Let the games begin.
            </span>
          </motion.h1>

          <motion.p
            variants={reveal}
            initial="hidden"
            animate="show"
            custom={0.24}
            className="mt-6 max-w-[450px] text-[14px] leading-[1.75] text-slate-300/85 sm:text-[15.5px] lg:mt-7 lg:text-[16px]"
          >
            Quick multiplayer games for office breaks, team events and friendly competition.
          </motion.p>

          <motion.div
            variants={reveal}
            initial="hidden"
            animate="show"
            custom={0.34}
            className="mt-8 flex flex-col gap-3 min-[440px]:flex-row"
          >
            <ButtonLink href="/create-room" size="xl" className="group w-full min-[440px]:w-auto">
              Create a Game
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink
              href="/join-room"
              variant="secondary"
              size="xl"
              className="w-full min-[440px]:w-auto"
              icon={<KeyRound className="h-[17px] w-[17px] text-cyan-200" aria-hidden="true" />}
            >
              Join a Room
            </ButtonLink>
          </motion.div>

          <motion.div
            variants={reveal}
            initial="hidden"
            animate="show"
            custom={0.45}
            className="mt-9 flex items-center gap-3 text-[11px] font-medium text-slate-400 sm:mt-11"
          >
            <span className="flex -space-x-2" aria-hidden="true">
              {['#a78bfa', '#60a5fa', '#22d3ee', '#f472b6'].map((color, index) => (
                <span
                  key={color}
                  className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#0a0c1a] font-mono text-[8px] font-bold text-white"
                  style={{ background: `linear-gradient(145deg, ${color}aa, #171b35)` }}
                >
                  {['A', 'M', 'J', '+'][index]}
                </span>
              ))}
            </span>
            <span><strong className="font-semibold text-slate-200">2–12 players</strong> · one shared arena</span>
          </motion.div>
        </div>

        {/* Phone layout keeps the artwork in normal flow below all controls. */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.75, ease: easeOut }}
          className="relative -mx-1 mb-7 h-[230px] overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#080B18] sm:h-[320px] lg:hidden"
          aria-hidden="true"
        >
          <img src="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1100&q=88" alt="" className="h-full w-full object-cover object-center opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080B18]/75 via-transparent to-[#080B18]/10" />
          <div className="absolute bottom-4 left-4 font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-100/75">
            The arena is open
          </div>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden items-center gap-5 px-[clamp(1.25rem,4vw,3.5rem)] pb-7 lg:flex" aria-hidden="true">
        <div className="h-px flex-1 bg-white/15" />
        <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-slate-500">Your office · Your arena · Your game</span>
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
          Scroll to explore <ArrowDown className="h-3 w-3" />
        </div>
      </div>
    </section>
  );
}
