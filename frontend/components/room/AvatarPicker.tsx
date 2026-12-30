'use client';

import { AVATARS } from '@/lib/identity';
import { cn } from '@/lib/utils';

/**
 * Native radio group styled as an emoji swatch grid. Arrow keys, screen readers
 * and form semantics all work out of the box.
 */
export function AvatarPicker({
  value,
  onChange,
  name = 'avatar',
  className,
}: {
  value: number;
  onChange: (index: number) => void;
  name?: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose an avatar"
      className={cn('grid grid-cols-5 gap-2 sm:grid-cols-10 sm:gap-1.5', className)}
    >
      {AVATARS.map((avatar, index) => {
        const active = value === index;
        return (
          <label
            key={avatar.label}
            title={avatar.label}
            className={cn(
              'relative flex aspect-square cursor-pointer items-center justify-center rounded-[13px] border text-[21px] transition duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan-300/80 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#0B1022] sm:text-[19px]',
              active
                ? 'scale-[1.04] border-transparent text-white'
                : 'border-white/[0.08] bg-white/[0.03] opacity-70 hover:border-white/20 hover:bg-white/[0.07] hover:opacity-100',
            )}
            style={
              active
                ? {
                    background: `linear-gradient(160deg, ${avatar.color}4d, rgba(12,17,36,0.9))`,
                    borderColor: `${avatar.color}99`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 10px 24px -12px ${avatar.color}`,
                  }
                : undefined
            }
          >
            <input
              type="radio"
              name={name}
              value={index}
              checked={active}
              onChange={() => onChange(index)}
              className="sr-only"
              aria-label={`${avatar.label} avatar`}
            />
            <span aria-hidden="true" className="translate-y-[1px]">
              {avatar.emoji}
            </span>
            {active && (
              <span
                className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1022]"
                style={{ backgroundColor: avatar.color }}
                aria-hidden="true"
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
