'use client';

import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Sparkles, Zap } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';

const easeOut = [0.22, 1, 0.36, 1] as const;

export function FinalCta() {
  return (
    <section className="relative py-20 md:py-28">
      <div className="container-arena">
        <div className="relative overflow-hidden rounded-[34px] border border-white/[0.1] bg-[#0A0F21] px-5 py-16 text-center shadow-[0_50px_130px_-50px_rgba(0,0,0,0.95)] sm:px-10 sm:py-20 lg:py-24">
          {/* atmosphere */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute inset-0 bg-[radial-gradient(75%_95%_at_50%_110%,rgba(109,74,230,0.5)_0%,rgba(37,49,130,0.24)_38%,transparent_70%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(45%_60%_at_50%_-10%,rgba(34,211,238,0.13),transparent_65%)]" />
            <div className="absolute inset-0 grid-bg opacity-35 [mask-image:radial-gradient(65%_75%_at_50%_50%,black,transparent)]" />
            {/* arena rings */}
            <div className="absolute left-1/2 top-full h-[560px] w-[560px] -translate-x-1/2 -translate-y-[310px] rounded-full border border-violet-300/20 sm:h-[820px] sm:w-[820px] sm:-translate-y-[430px]" />
            <div className="absolute left-1/2 top-full h-[440px] w-[440px] -translate-x-1/2 -translate-y-[250px] rounded-full border border-cyan-300/15 sm:h-[640px] sm:w-[640px] sm:-translate-y-[340px]" />
            <div className="absolute left-1/2 top-full h-[320px] w-[320px] -translate-x-1/2 -translate-y-[190px] rounded-full border border-dashed border-white/10 sm:h-[460px] sm:w-[460px] sm:-translate-y-[250px]" />
            <div className="absolute left-1/2 top-full h-[200px] w-[200px] -translate-x-1/2 -translate-y-[130px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.6),rgba(34,211,238,0.14)_55%,transparent_72%)] blur-2xl sm:h-[280px] sm:w-[280px] sm:-translate-y-[180px]" />
            <span className="absolute left-[12%] top-[22%] hidden font-mono text-sm text-white/15 sm:block">+</span>
            <span className="absolute right-[12%] top-[30%] hidden font-mono text-sm text-white/15 sm:block">+</span>
          </div>

          <div className="relative mx-auto max-w-[820px]">
            <motion.span
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.6, ease: easeOut }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-200 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
              The next break starts here
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.75, delay: 0.08, ease: easeOut }}
              className="mx-auto mt-6 max-w-[780px] font-display text-[38px] font-semibold leading-[0.98] tracking-[-0.05em] text-white sm:text-[56px] lg:text-[72px]"
            >
              Your Office. Your Arena.
              <br />
              <span className="bg-gradient-to-r from-[#c4b5fd] via-[#93c5fd] to-[#67e8f9] bg-clip-text text-transparent">
                Your Game.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.65, delay: 0.16, ease: easeOut }}
              className="mx-auto mt-5 max-w-[520px] text-[15.5px] leading-[1.7] text-slate-300/85 sm:text-[16.5px]"
            >
              The next break is fifteen minutes away. Open a room, rally the team, and give the
              group chat something worth talking about.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.65, delay: 0.24, ease: easeOut }}
              className="mt-8 flex flex-col items-center justify-center gap-3 min-[480px]:flex-row"
            >
              <ButtonLink
                href="/create-room"
                size="xl"
                className="group w-full min-[480px]:w-auto"
                icon={<Zap className="h-[18px] w-[18px]" aria-hidden="true" />}
              >
                Create a Game
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                href="/join-room"
                variant="secondary"
                size="xl"
                className="w-full min-[480px]:w-auto"
                icon={<KeyRound className="h-[18px] w-[18px] text-cyan-300" aria-hidden="true" />}
              >
                Join a Room
              </ButtonLink>
            </motion.div>

            <p className="relative mt-10 font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-slate-500">
              Free to play · No downloads · Works on any phone
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
