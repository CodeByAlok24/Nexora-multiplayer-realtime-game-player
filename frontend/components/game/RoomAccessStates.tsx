'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  DoorOpen,
  LoaderCircle,
  RadioTower,
  SearchX,
  UserX,
  WifiOff,
} from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { formatRoomCode } from '@/lib/utils';

export function StageLoader({ label = 'Syncing your arena…' }: { label?: string }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#080B18] px-6 text-center">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_45%,rgba(139,92,246,0.18),transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-violet-400/30" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-300/80" />
        <span className="absolute inset-2 rounded-full border border-dashed border-white/15" />
        <LogoMark className="h-9 w-9" />
      </div>
      <p
        className="relative mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400"
        role="status"
        aria-live="polite"
      >
        {label}
      </p>
    </div>
  );
}

export function StageTransition({ label }: { label: string }) {
  const reduced = useReducedMotion();
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#080B18] px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_45%,rgba(34,211,238,0.15),transparent_70%)]" aria-hidden="true" />
      <motion.div
        initial={reduced ? false : { scale: 0.82, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-24 w-24 items-center justify-center"
      >
        <span className="absolute inset-0 rounded-full border border-cyan-300/25" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-300/80 [animation-duration:1.1s]" />
        <span className="absolute inset-3 rounded-full border border-dashed border-white/15" />
        <LogoMark className="h-10 w-10" />
      </motion.div>
      <p className="relative mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200" role="status" aria-live="polite">
        {label}
      </p>
    </div>
  );
}

function StateShell({
  icon,
  eyebrow,
  title,
  children,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#080B18] px-5 py-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_35%,rgba(139,92,246,0.16),transparent_70%)]" />
        <div className="absolute inset-0 grid-bg opacity-30 [mask-image:radial-gradient(60%_60%_at_50%_45%,black,transparent)]" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="glass-deep relative w-full max-w-[520px] rounded-[28px] p-6 text-center sm:p-9"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] border border-white/10 bg-white/[0.045] text-cyan-200">
          {icon}
        </div>
        <p className="mt-6 font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-[34px]">
          {title}
        </h1>
        <div className="mt-3 text-[14.5px] leading-[1.65] text-slate-400">{children}</div>
      </motion.div>
    </div>
  );
}

export function RoomMissing({ code }: { code: string }) {
  return (
    <StateShell
      icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
      eyebrow="Arena not found"
      title="This room has left the building."
    >
      <p>
        We couldn&apos;t find an active arena for{' '}
        <span className="font-mono font-semibold tracking-wider text-slate-200">
          {formatRoomCode(code) || 'that code'}
        </span>
        . It may have wrapped up, or the code may be one digit off.
      </p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <ButtonLink href="/create-room" size="lg" icon={<DoorOpen className="h-4 w-4" aria-hidden="true" />}>
          Host a new room
        </ButtonLink>
        <ButtonLink href="/join-room" variant="secondary" size="lg">
          Try another code
        </ButtonLink>
      </div>
      <Link
        href="/"
        className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-500 transition hover:text-slate-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to home
      </Link>
    </StateShell>
  );
}

export function RoomNotMember({ code }: { code: string }) {
  return (
    <StateShell
      icon={<UserX className="h-7 w-7" aria-hidden="true" />}
      eyebrow="Not on the roster"
      title="You're not in this arena yet."
    >
      <p>
        Room{' '}
        <span className="font-mono font-semibold tracking-wider text-slate-200">
          {formatRoomCode(code)}
        </span>{' '}
        is live, but this tab hasn&apos;t joined with a nickname. Grab a seat from the join screen.
      </p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <ButtonLink
          href={`/join-room?code=${code}`}
          size="lg"
          icon={<RadioTower className="h-4 w-4" aria-hidden="true" />}
        >
          Join with code <span className="font-mono tracking-wider">{code}</span>
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" size="lg">
          Back to home
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </StateShell>
  );
}

export function RoomConnectionError({ message }: { message: string }) {
  return (
    <StateShell
      icon={<WifiOff className="h-7 w-7" aria-hidden="true" />}
      eyebrow="Live connection unavailable"
      title="We couldn't sync this arena."
    >
      <p>{message}</p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <ButtonLink href="/join-room" size="lg" icon={<RadioTower className="h-4 w-4" aria-hidden="true" />}>
          Rejoin a room
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" size="lg">Back to home</ButtonLink>
      </div>
    </StateShell>
  );
}

export function InlineSpinner({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-slate-400" role="status" aria-live="polite">
      <LoaderCircle className="h-3.5 w-3.5 animate-spin text-cyan-300" aria-hidden="true" />
      {label}
    </span>
  );
}
