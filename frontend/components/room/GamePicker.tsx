'use client';

import { Check, Shuffle, Smile, Zap } from 'lucide-react';
import { GAME_LIST } from '@/lib/game-catalog';
import type { GameId } from '@/lib/types';
import { cn } from '@/lib/utils';

const ICONS = {
  'speed-quiz': Zap,
  'guess-emoji': Smile,
  'word-scramble': Shuffle,
} as const;

export function GamePicker({
  value,
  onChange,
  name = 'game',
  compact = false,
}: {
  value: GameId;
  onChange: (gameId: GameId) => void;
  name?: string;
  compact?: boolean;
}) {
  return (
    <fieldset>
      <legend className="sr-only">Choose a game</legend>
      <div className={cn('grid gap-2.5', compact ? 'sm:grid-cols-3' : 'sm:grid-cols-3')}>
        {GAME_LIST.map((game) => {
          const Icon = ICONS[game.id];
          const active = value === game.id;
          return (
            <label
              key={game.id}
              style={
                active
                  ? {
                      borderColor: `${game.accent}99`,
                      background: `linear-gradient(165deg, rgba(${game.accentRgb}, 0.2), rgba(10,15,32,0.9) 72%)`,
                      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 18px 36px -24px ${game.accent}`,
                    }
                  : undefined
              }
              className={cn(
                'group relative flex cursor-pointer flex-col overflow-hidden rounded-[18px] border transition duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan-300/80 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#0B1022]',
                compact ? 'p-3.5' : 'p-4 sm:p-4',
                active
                  ? 'bg-[#0C1226]'
                  : 'border-white/[0.08] bg-white/[0.025] hover:border-white/[0.18] hover:bg-white/[0.05]',
              )}
            >
              <input
                type="radio"
                name={name}
                value={game.id}
                checked={active}
                onChange={() => onChange(game.id)}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    'flex items-center justify-center rounded-[12px] border transition',
                    compact ? 'h-9 w-9' : 'h-10 w-10',
                  )}
                  style={{
                    color: active ? game.accentSoft : '#94A3B8',
                    borderColor: active ? `${game.accent}66` : 'rgba(255,255,255,0.09)',
                    background: active ? `${game.accent}1f` : 'rgba(255,255,255,0.035)',
                  }}
                >
                  <Icon className={compact ? 'h-4 w-4' : 'h-[18px] w-[18px]'} aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full border transition',
                    active
                      ? 'border-transparent bg-white text-[#0A1020]'
                      : 'border-white/15 bg-white/[0.03] text-transparent',
                  )}
                  aria-hidden="true"
                >
                  <Check className="h-3 w-3" strokeWidth={3.2} />
                </span>
              </span>

              <span
                className={cn(
                  'mt-3.5 font-display font-semibold tracking-[-0.025em] text-white',
                  compact ? 'text-[15.5px]' : 'text-[17px]',
                )}
              >
                {game.name}
              </span>
              <span className="mt-1 text-[11.5px] leading-snug text-slate-400">
                {compact ? `${game.difficulty} · ${game.duration}` : game.tagline}
              </span>
              {!compact && (
                <span className="mt-3.5 flex items-center gap-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: active ? game.accentSoft : '#475569' }}
                    aria-hidden="true"
                  />
                  {game.difficulty} · {game.duration}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
