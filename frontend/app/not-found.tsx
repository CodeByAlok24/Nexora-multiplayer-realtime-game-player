import Link from 'next/link';
import { ArrowLeft, DoorOpen, Plus, RadioTower } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#080B18] px-5 py-16 text-center">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_38%,rgba(139,92,246,0.2),transparent_70%),radial-gradient(45%_40%_at_82%_72%,rgba(34,211,238,0.1),transparent_70%)]" />
        <div className="absolute inset-0 grid-bg opacity-25 [mask-image:radial-gradient(65%_60%_at_50%_45%,black,transparent)]" />
      </div>

      <div className="relative flex h-[120px] w-[120px] items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-violet-400/25" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-300/70 [animation-duration:9s]" />
        <span className="absolute inset-3 rounded-full border border-dashed border-white/12" />
        <span className="absolute inset-6 rounded-full border border-white/[0.06]" />
        <LogoMark className="h-11 w-11" />
      </div>

      <p className="relative mt-7 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-300">
        Error 404 · Signal lost
      </p>
      <h1 className="relative mx-auto mt-3 max-w-[680px] text-balance font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.05em] text-white sm:text-[56px]">
        This corner of the arena
        <span className="block bg-gradient-to-r from-violet-300 via-cyan-200 to-cyan-300 bg-clip-text text-transparent">
          isn&apos;t on the map.
        </span>
      </h1>
      <p className="relative mx-auto mt-4 max-w-[460px] text-[14.5px] leading-[1.7] text-slate-400">
        The page may have moved, the link might be mistyped, or the round ended before you got
        here. The break room is still open though.
      </p>

      <div className="relative mt-7 flex w-full max-w-[520px] flex-col items-stretch justify-center gap-2.5 min-[460px]:flex-row">
        <Link
          href="/"
          className="inline-flex h-[52px] items-center justify-center gap-2 rounded-[16px] bg-[linear-gradient(180deg,#9d78ff_0%,#7c55f4_48%,#6a45e3_100%)] px-6 text-[14.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_12px_32px_-12px_rgba(139,92,246,0.85)] transition hover:brightness-[1.08]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
        <ButtonLink
          href="/join-room"
          variant="secondary"
          size="lg"
          icon={<DoorOpen className="h-4 w-4" aria-hidden="true" />}
          className="h-[52px] rounded-[16px] px-6 text-[14.5px]"
        >
          Join with a code
        </ButtonLink>
        <ButtonLink
          href="/create-room"
          variant="outline"
          size="lg"
          icon={<Plus className="h-4 w-4" aria-hidden="true" />}
          className="h-[52px] rounded-[16px] px-6 text-[14.5px]"
        >
          Create a game
        </ButtonLink>
      </div>

      <p className="relative mt-9 inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
        <RadioTower className="h-3.5 w-3.5" aria-hidden="true" />
        Office Arena · Break room league
      </p>
    </div>
  );
}
