'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, UserRound, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Games', href: '/#games' },
  { label: 'How It Works', href: '/#how' },
  { label: 'Tournaments', href: '/#tournaments' },
  { label: 'Leaderboard', href: '/profile' },
  { label: 'About', href: '/#why-teams' },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        scrolled || open
          ? 'border-b border-white/[0.08] bg-[#080B18]/72 backdrop-blur-2xl'
          : 'border-b border-white/[0.05] bg-gradient-to-b from-[#070914]/45 to-transparent',
      )}
    >
      <div className="container-wide flex h-[68px] items-center justify-between gap-4 sm:h-[74px]">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-7 xl:flex">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative inline-flex items-start gap-2 rounded-full py-2 text-[11px] font-medium uppercase tracking-[0.13em] text-slate-300/85 transition hover:text-white"
            >
              {link.label}
              <span className="font-mono text-[8px] tracking-normal text-white/35">0{index + 1}</span>
              <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-white/70 transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/profile"
            aria-label="Player profile"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-200 transition hover:border-white/35 hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <UserRound className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </Link>
          <ButtonLink
            href="/create-room"
            size="sm"
            className="hidden sm:inline-flex"
          >
            Create a game
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080B18]/35 text-slate-100 transition hover:bg-white/10 xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/[0.06] lg:hidden"
          >
            <div className="container-wide flex flex-col gap-1 py-5">
              {NAV_LINKS.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index }}
                  className="flex items-center justify-between rounded-2xl px-3 py-3.5 text-[17px] font-semibold text-slate-100 transition hover:bg-white/[0.05]"
                >
                  {link.label}
                  <ArrowUpRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </motion.a>
              ))}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <ButtonLink href="/profile" variant="secondary" size="lg" onClick={() => setOpen(false)}>
                  Profile
                </ButtonLink>
                <ButtonLink href="/create-room" size="lg" onClick={() => setOpen(false)}>
                  Create Game
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
