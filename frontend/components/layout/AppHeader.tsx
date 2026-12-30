import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { cn } from '@/lib/utils';

/**
 * Compact top bar used on every sub-page (create, join, profile, lobby, game, results).
 * Uses a solid translucent background so it stays legible above 3D scenes.
 */
export function AppHeader({
  label,
  right,
  backHref,
  backLabel,
  overlay = false,
  className,
  children,
  brandHref = '/',
}: {
  label?: ReactNode;
  right?: ReactNode;
  backHref?: string;
  backLabel?: string;
  /** Position absolutely over a full-bleed 3D scene. */
  overlay?: boolean;
  className?: string;
  children?: ReactNode;
  /** Pass `null` to render the logo as plain branding instead of a home link. */
  brandHref?: string | null;
}) {
  return (
    <header
      className={cn(
        overlay ? 'absolute inset-x-0 top-0 z-40' : 'sticky top-0 z-40',
        'border-b border-white/[0.065] bg-[#080B18]/88 backdrop-blur-xl',
        className,
      )}
    >
      <div className="container-wide flex h-[64px] items-center justify-between gap-3 sm:h-[70px]">
        <div className="flex min-w-0 items-center gap-3">
          <Logo compact href={brandHref === null ? '' : brandHref} />
          {label && (
            <>
              <span className="hidden h-5 w-px bg-white/12 sm:block" aria-hidden="true" />
              <span className="hidden min-w-0 items-center gap-2 sm:flex">
                <span className="truncate font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  {label}
                </span>
              </span>
            </>
          )}
        </div>

        {children}

        <div className="flex shrink-0 items-center gap-2">
          {right}
          {backHref && (
            <Link
              href={backHref}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-[12.5px] font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden min-[420px]:inline">{backLabel ?? 'Back'}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
