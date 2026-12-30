import Link from 'next/link';
import { useId } from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  href?: string;
  className?: string;
  compact?: boolean;
  markOnly?: boolean;
}

export function LogoMark({ className }: { className?: string }) {
  const rawId = useId();
  const id = `oa-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn('h-9 w-9 shrink-0', className)}
    >
      <defs>
        <linearGradient id={`${id}-stroke`} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="0.5" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient id={`${id}-fill`} x1="15" y1="12" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C4B5FD" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path
        d="M24 3.5 42.2 14v20L24 44.5 5.8 34V14L24 3.5Z"
        fill="rgba(139,92,246,0.08)"
        stroke={`url(#${id}-stroke)`}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M24 10.5 36.5 34h-6.8L24 22.4 18.3 34h-6.8L24 10.5Z" fill={`url(#${id}-fill)`} />
      <path d="M20.6 30.2h6.8L24 24.9l-3.4 5.3Z" fill="#080B18" />
      <circle cx="24" cy="39.4" r="1.5" fill="#22D3EE" />
      <path d="M8 18.2 12 16v16" stroke="rgba(248,250,252,0.22)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M40 29.8 36 32V16" stroke="rgba(248,250,252,0.22)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = '/', className, compact = false, markOnly = false }: LogoProps) {
  const content = (
    <span className={cn('group inline-flex items-center gap-2.5', className)}>
      <LogoMark className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-6" />
      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display font-bold tracking-[-0.045em] text-white',
              compact ? 'text-[18px]' : 'text-[21px]',
            )}
          >
            Office<span className="text-white/55">Arena</span>
          </span>
          {!compact && (
            <span className="mt-1 hidden font-mono text-[8px] font-medium uppercase tracking-[0.28em] text-slate-500 sm:block">
              Break room league
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="Office Arena home" className="inline-flex rounded-lg">
      {content}
    </Link>
  );
}
