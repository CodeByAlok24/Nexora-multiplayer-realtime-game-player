import Link from 'next/link';
import { ArrowUpRight, Heart } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

const COLUMNS = [
  {
    title: 'Play',
    links: [
      { label: 'Create a Room', href: '/create-room' },
      { label: 'Join a Room', href: '/join-room' },
      { label: 'Your Profile', href: '/profile' },
    ],
  },
  {
    title: 'Games',
    links: [
      { label: 'Speed Quiz', href: '/create-room?game=speed-quiz' },
      { label: 'Guess the Emoji', href: '/create-room?game=guess-emoji' },
      { label: 'Word Scramble', href: '/create-room?game=word-scramble' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'How It Works', href: '/#how' },
      { label: 'Multiplayer', href: '/#experience' },
      { label: 'Tournaments', href: '/#tournaments' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#070A16]">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.14),transparent)] blur-2xl"
        aria-hidden="true"
      />
      <div className="container-arena relative py-14 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr] lg:gap-16">
          <div>
            <Logo />
            <p className="mt-5 max-w-[310px] text-[14px] leading-[1.7] text-slate-400">
              Multiplayer games for teams who believe the best ideas — and the best rivalries —
              start in the break room.
            </p>
            <p className="mt-5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Your office. Your arena. Your game.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-300 transition hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight
                          className="h-3.5 w-3.5 -translate-x-0.5 translate-y-0.5 text-slate-600 opacity-0 transition-all group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-cyan-300 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] pt-6 text-[12.5px] text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 Office Arena. Built for better breaks.</p>
          <p className="inline-flex items-center gap-1.5">
            Made for break rooms, not boardrooms
            <Heart className="h-3.5 w-3.5 text-violet-400/80" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
