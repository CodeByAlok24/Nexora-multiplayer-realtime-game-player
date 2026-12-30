'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, TriangleAlert } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Office Arena crashed:', error);
  }, [error]);

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#080B18] px-5 py-16 text-center">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_38%,rgba(244,63,94,0.13),transparent_70%),radial-gradient(50%_45%_at_50%_80%,rgba(139,92,246,0.14),transparent_70%)]" />
        <div className="absolute inset-0 grid-bg opacity-25 [mask-image:radial-gradient(65%_60%_at_50%_45%,black,transparent)]" />
      </div>

      <div className="relative flex h-[96px] w-[96px] items-center justify-center rounded-[28px] border border-rose-400/30 bg-[linear-gradient(160deg,rgba(244,63,94,0.2),rgba(12,17,36,0.92))] text-rose-200 shadow-[0_28px_60px_-30px_rgba(244,63,94,0.7)]">
        <TriangleAlert className="h-9 w-9" aria-hidden="true" />
        <LogoMark className="absolute -bottom-3 -right-3 h-8 w-8 rounded-xl bg-[#080B18] p-1" />
      </div>

      <p className="relative mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-rose-300">
        Fumble in the arena
      </p>
      <h1 className="relative mx-auto mt-3 max-w-[620px] text-balance font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.045em] text-white sm:text-[46px]">
        Something tripped the wires.
      </h1>
      <p className="relative mx-auto mt-3.5 max-w-[440px] text-[14.5px] leading-[1.7] text-slate-400">
        An unexpected error interrupted this screen. Your saved rooms and profile live in this
        browser, so a quick reload usually gets you right back in.
      </p>

      <div className="relative mt-7 flex w-full max-w-[420px] flex-col items-stretch justify-center gap-2.5 min-[420px]:flex-row">
        <Button
          size="lg"
          onClick={reset}
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          className="h-[52px] rounded-[16px] px-6 text-[14.5px]"
        >
          Try again
        </Button>
        <Link
          href="/"
          className="inline-flex h-[52px] items-center justify-center gap-2 rounded-[16px] border border-white/12 bg-white/[0.055] px-6 text-[14.5px] font-semibold text-slate-50 transition hover:border-white/22 hover:bg-white/[0.095]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </div>
  );
}
