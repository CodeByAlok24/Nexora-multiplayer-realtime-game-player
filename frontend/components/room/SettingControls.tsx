'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChoiceOption<T extends string | number> {
  value: T;
  label: string;
  hint?: string;
}

/**
 * Segmented radio group built on native inputs for keyboard + screen reader support.
 */
export function SegmentedChoice<T extends string | number>({
  name,
  value,
  options,
  onChange,
  columns = 3,
  size = 'md',
  ariaLabel,
}: {
  name: string;
  value: T;
  options: Array<ChoiceOption<T>>;
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
  size?: 'sm' | 'md';
  ariaLabel: string;
}) {
  const cols =
    columns === 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : columns === 3
        ? 'grid-cols-3'
        : 'grid-cols-2';
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn('grid gap-2', cols)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <label
            key={String(option.value)}
            className={cn(
              'relative flex cursor-pointer flex-col items-center justify-center rounded-[14px] border text-center transition duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan-300/80 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#0B1022]',
              size === 'sm' ? 'min-h-[46px] px-2 py-2' : 'min-h-[58px] px-3 py-2.5',
              active
                ? 'border-violet-400/60 bg-[linear-gradient(180deg,rgba(139,92,246,0.26),rgba(92,64,196,0.14))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_26px_-16px_rgba(139,92,246,0.9)]'
                : 'border-white/[0.08] bg-white/[0.025] text-slate-300 hover:border-white/[0.18] hover:bg-white/[0.05]',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={active}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className={cn('font-semibold tracking-[-0.01em]', size === 'sm' ? 'text-[13px]' : 'text-[14.5px]')}>
              {option.label}
            </span>
            {option.hint && (
              <span className={cn('mt-0.5 text-[10.5px]', active ? 'text-violet-100/75' : 'text-slate-500')}>
                {option.hint}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  suffix?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-[16px] border border-white/[0.1] bg-[#080C1B]/70 p-1.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
        className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/[0.08] bg-white/[0.04] text-slate-200 transition hover:border-white/20 hover:bg-white/[0.09] disabled:opacity-35"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className="min-w-[72px] px-2 text-center font-display text-[20px] font-semibold tracking-[-0.03em] text-white"
        aria-live="polite"
      >
        {value}
        {suffix && <span className="ml-1 text-[12px] font-medium text-slate-400">{suffix}</span>}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
        className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/[0.08] bg-white/[0.04] text-slate-200 transition hover:border-white/20 hover:bg-white/[0.09] disabled:opacity-35"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
