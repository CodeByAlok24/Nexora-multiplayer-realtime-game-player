'use client';

import { motion } from 'framer-motion';
import { Check, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Live progress strip showing how many players have locked an answer this round. */
export function WaitingBar({
  answeredCount,
  totalPlayers,
  className,
}: {
  answeredCount: number;
  totalPlayers: number;
  className?: string;
}) {
  const clamped = Math.min(answeredCount, totalPlayers);
  const pct = totalPlayers > 0 ? Math.round((clamped / totalPlayers) * 100) : 0;
  const everyone = totalPlayers > 0 && clamped >= totalPlayers;

  return (
    <div
      className={cn(
        'rounded-[16px] border border-white/[0.07] bg-black/25 px-4 py-3.5',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className="inline-flex items-center gap-2 text-[12.5px] font-medium text-slate-300"
          role="status"
          aria-live="polite"
        >
          <LoaderCircle className="h-3.5 w-3.5 animate-spin text-cyan-300" aria-hidden="true" />
          {everyone
            ? 'Everyone is in — results incoming…'
            : `${clamped} of ${totalPlayers} players locked in`}
        </span>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          {pct}%
        </span>
      </div>
      <div
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
        role="progressbar"
        aria-label="Players who have answered"
        aria-valuemin={0}
        aria-valuemax={totalPlayers}
        aria-valuenow={clamped}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-300"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: EASE }}
        />
      </div>
    </div>
  );
}

/**
 * Shown in place of the answer form for text games once an answer is locked in.
 * Announces the result to assistive tech and keeps players posted on the room.
 */
export function AnswerFeedback({
  correct,
  answer,
  answeredCount,
  totalPlayers,
  upper = false,
}: {
  correct: boolean | null;
  answer: string;
  answeredCount: number;
  totalPlayers: number;
  /** Render the answer in uppercase (used for word scramble). */
  upper?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.36, ease: EASE }}
      className="mt-4 sm:mt-5"
      role="status"
      aria-live="polite"
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-[24px] border p-4 sm:p-5',
          correct === true
            ? 'border-emerald-400/30 bg-[linear-gradient(150deg,rgba(16,185,129,0.16),rgba(8,14,28,0.9)_62%)]'
            : correct === false
              ? 'border-rose-400/30 bg-[linear-gradient(150deg,rgba(244,63,94,0.13),rgba(8,14,28,0.9)_62%)]'
              : 'border-cyan-300/25 bg-[linear-gradient(150deg,rgba(34,211,238,0.1),rgba(8,14,28,0.9)_62%)]',
        )}
      >
        <div className="flex items-start gap-3.5 sm:gap-4">
          <motion.span
            initial={{ scale: 0.4, rotate: -18 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.05 }}
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] sm:h-12 sm:w-12',
              correct === true
                ? 'bg-[linear-gradient(160deg,#6ee7b7,#10b981)] text-emerald-950'
                : correct === false
                  ? 'bg-[linear-gradient(160deg,#fda4af,#f43f5e)] text-rose-950'
                  : 'bg-cyan-300 text-slate-950',
            )}
            aria-hidden="true"
          >
            {correct === true ? (
              <Check className="h-6 w-6" strokeWidth={3} />
            ) : (
              <LoaderCircle className="h-5 w-5" />
            )}
          </motion.span>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                'font-mono text-[10px] font-semibold uppercase tracking-[0.2em]',
                correct === true ? 'text-emerald-300' : correct === false ? 'text-rose-300' : 'text-cyan-200',
              )}
            >
              {correct === true ? 'Correct' : correct === false ? 'Not quite' : 'Answer received'}
            </p>
            <p className="mt-1 font-display text-[21px] font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[24px]">
              {correct === true ? 'Spot on — locked in!' : correct === false ? 'Locked in. Onto the next one.' : 'Your answer is locked in.'}
            </p>
            <div className="mt-3 rounded-[13px] border border-white/10 bg-black/30 px-3.5 py-2.5">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Your answer
              </p>
              <p
                className={cn(
                  'mt-1 break-words text-[15.5px] font-semibold text-white sm:text-[17px]',
                  upper && 'font-mono uppercase tracking-[0.1em]',
                )}
              >
                {answer}
              </p>
            </div>
          </div>
        </div>
      </div>
      <WaitingBar className="mt-2.5" answeredCount={answeredCount} totalPlayers={totalPlayers} />
    </motion.div>
  );
}
