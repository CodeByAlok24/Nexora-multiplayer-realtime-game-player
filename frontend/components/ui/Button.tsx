import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'cyan'
  | 'danger'
  | 'white';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl' | 'icon';

const BASE =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[14px] font-semibold tracking-[-0.01em] transition-[transform,background-color,border-color,color,box-shadow,filter] duration-200 ease-out active:scale-[0.975] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B18]';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[linear-gradient(180deg,#9d78ff_0%,#7c55f4_48%,#6a45e3_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_12px_32px_-12px_rgba(139,92,246,0.85)] hover:brightness-[1.08] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.36),0_16px_40px_-12px_rgba(139,92,246,0.95)]',
  secondary:
    'border border-white/12 bg-white/[0.055] text-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md hover:border-white/22 hover:bg-white/[0.095]',
  outline:
    'border border-white/16 bg-transparent text-slate-100 hover:border-white/30 hover:bg-white/[0.06]',
  ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
  cyan:
    'bg-[linear-gradient(180deg,#67e8f9_0%,#22d3ee_55%,#0ea5c9_100%)] text-[#06121f] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_12px_30px_-12px_rgba(34,211,238,0.75)] hover:brightness-[1.06]',
  danger:
    'border border-rose-400/25 bg-rose-500/10 text-rose-200 hover:border-rose-400/45 hover:bg-rose-500/18',
  white:
    'bg-white text-[#080B18] shadow-[inset_0_-2px_0_rgba(8,11,24,0.08),0_12px_30px_-12px_rgba(255,255,255,0.45)] hover:bg-slate-100',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13px] rounded-[11px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-[52px] px-6 text-[15px]',
  xl: 'h-[56px] px-7 text-base',
  icon: 'h-11 w-11 p-0 rounded-[13px]',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  full = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  className?: string;
} = {}) {
  return cn(BASE, VARIANTS[variant], SIZES[size], full && 'w-full', className);
}

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  full = false,
  loading = false,
  icon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, full, className })}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  icon?: ReactNode;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  full = false,
  icon,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, size, full, className })} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
