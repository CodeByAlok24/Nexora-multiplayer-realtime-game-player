'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock3, X } from 'lucide-react';
import type { QuizChallenge } from '@/lib/game-catalog';
import { cn } from '@/lib/utils';
import { WaitingBar } from './AnswerFeedback';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];
const SHORTCUTS: Record<string, number> = {
  '1': 0,
  '2': 1,
  '3': 2,
  '4': 3,
  a: 0,
  b: 1,
  c: 2,
  d: 3,
};

export function QuizBoard({
  challenge,
  answeredValue,
  expired,
  canAnswer = true,
  onAnswer,
  answeredCount,
  totalPlayers,
}: {
  challenge: QuizChallenge;
  answeredValue: string | number | null;
  expired: boolean;
  canAnswer?: boolean;
  onAnswer: (value: number) => void;
  answeredCount: number;
  totalPlayers: number;
}) {
  const selected = typeof answeredValue === 'number' ? answeredValue : null;
  const locked = selected !== null;
  const revealAvailable = challenge.correctIndex >= 0;
  const wasCorrect = revealAvailable && locked && selected === challenge.correctIndex;

  useEffect(() => {
    if (locked || expired || !canAnswer) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const index = SHORTCUTS[event.key.toLowerCase()];
      if (index === undefined || index >= challenge.options.length) return;
      event.preventDefault();
      onAnswer(index);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [challenge, locked, expired, canAnswer, onAnswer]);

  return (
    <div>
      {/* Question */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(155deg,rgba(59,130,246,0.2),rgba(12,17,36,0.93)_56%,rgba(34,211,238,0.08))] px-5 py-6 sm:px-8 sm:py-8">
        <div
          className="pointer-events-none absolute inset-0 dot-bg opacity-20 [mask-image:radial-gradient(70%_70%_at_18%_0%,black,transparent)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-2">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-400/15 font-mono text-[12px] font-bold text-cyan-200"
            aria-hidden="true"
          >
            ?
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Multiple choice
          </span>
          <span className="ml-auto hidden font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:block">
            Keys 1–4 work too
          </span>
        </div>
        <h2
          id="quiz-prompt"
          className="relative mt-3.5 text-balance font-display text-[23px] font-semibold leading-[1.16] tracking-[-0.03em] text-white sm:text-[30px] lg:text-[34px]"
        >
          {challenge.prompt}
        </h2>
      </div>

      {/* Options */}
      <div
        className="mt-4 grid gap-2.5 sm:mt-5 sm:grid-cols-2 sm:gap-3.5"
        role="group"
        aria-labelledby="quiz-prompt"
      >
        {challenge.options.map((option, index) => {
          const chosen = selected === index;
          const isCorrectOption = revealAvailable && index === challenge.correctIndex;
          const showCorrect = revealAvailable && locked && isCorrectOption;
          const showWrong = revealAvailable && locked && chosen && !isCorrectOption;
          const dimmed = (locked && !showCorrect && !showWrong) || (expired && !locked);

          return (
            <button
              key={`${challenge.id}-${index}`}
              type="button"
              disabled={locked || expired || !canAnswer}
              onClick={() => onAnswer(index)}
              aria-pressed={chosen}
              className={cn(
                'group relative flex min-h-[68px] w-full items-center gap-3 overflow-hidden rounded-[18px] border px-3.5 py-3 text-left transition-[border-color,background-color,box-shadow,transform,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B18] sm:min-h-[86px] sm:gap-4 sm:rounded-[20px] sm:px-5',
                showCorrect &&
                  'border-emerald-400/60 bg-[linear-gradient(150deg,rgba(16,185,129,0.22),rgba(9,17,30,0.92))] shadow-[0_18px_44px_-26px_rgba(52,211,153,0.85)]',
                locked && !revealAvailable && chosen && 'border-cyan-300/50 bg-cyan-400/[0.1]',
                showWrong &&
                  'border-rose-400/60 bg-[linear-gradient(150deg,rgba(244,63,94,0.2),rgba(9,13,26,0.92))] shadow-[0_18px_44px_-26px_rgba(251,113,133,0.8)]',
                locked &&
                  !showCorrect &&
                  !showWrong &&
                  'border-white/[0.06] bg-white/[0.02] opacity-40',
                expired &&
                  !locked &&
                  'border-white/[0.06] bg-white/[0.02] opacity-45',
                !locked &&
                  !expired &&
                  'border-white/[0.09] bg-white/[0.035] hover:-translate-y-0.5 hover:border-blue-400/55 hover:bg-[linear-gradient(150deg,rgba(59,130,246,0.17),rgba(255,255,255,0.045))] hover:shadow-[0_18px_40px_-24px_rgba(59,130,246,0.8)] active:translate-y-0 active:scale-[0.99]',
              )}
            >
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border font-mono text-[13px] font-bold transition-colors sm:h-10 sm:w-10 sm:rounded-[13px] sm:text-[14px]',
                  showCorrect
                    ? 'border-emerald-300/50 bg-emerald-400/20 text-emerald-100'
                    : showWrong
                      ? 'border-rose-300/50 bg-rose-400/20 text-rose-100'
                      : 'border-white/10 bg-white/[0.055] text-slate-200 group-hover:border-blue-300/40 group-hover:bg-blue-400/15 group-hover:text-white',
                )}
                aria-hidden="true"
              >
                {OPTION_KEYS[index]}
              </span>

              <span
                className={cn(
                  'min-w-0 flex-1 font-display text-[16.5px] font-semibold leading-snug tracking-[-0.015em] sm:text-[19px]',
                  showCorrect
                    ? 'text-emerald-50'
                    : showWrong
                      ? 'text-rose-50'
                      : 'text-white',
                )}
              >
                {option}
              </span>

              {showCorrect ? (
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-emerald-950 shadow-[0_8px_20px_-8px_rgba(52,211,153,0.9)]"
                  aria-hidden="true"
                >
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
              ) : showWrong ? (
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-400 text-rose-950"
                  aria-hidden="true"
                >
                  <X className="h-4 w-4" strokeWidth={3} />
                </span>
              ) : (
                <kbd
                  className={cn(
                    'ml-auto hidden h-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-2 font-mono text-[11px] font-semibold text-slate-400 transition-colors sm:inline-flex',
                    !locked && !expired && 'group-hover:border-blue-300/40 group-hover:text-blue-100',
                  )}
                  aria-hidden="true"
                >
                  {index + 1}
                </kbd>
              )}

              <span className="sr-only">
                {showCorrect ? ' (correct answer)' : showWrong ? ' (your answer)' : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      <AnimatePresence initial={false} mode="wait">
        {locked ? (
          <motion.div
            key="quiz-locked"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 sm:mt-5"
            role="status"
            aria-live="polite"
          >
            <div
              className={cn(
                'flex items-center gap-3 rounded-[16px] border px-4 py-3',
                !revealAvailable
                  ? 'border-cyan-300/25 bg-cyan-400/[0.07]'
                  : wasCorrect
                  ? 'border-emerald-400/25 bg-emerald-500/[0.08]'
                  : 'border-rose-400/25 bg-rose-500/[0.08]',
              )}
            >
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px]',
                  !revealAvailable
                    ? 'bg-cyan-300 text-slate-950'
                    : wasCorrect
                    ? 'bg-[linear-gradient(160deg,#6ee7b7,#10b981)] text-emerald-950'
                    : 'bg-[linear-gradient(160deg,#fda4af,#f43f5e)] text-rose-950',
                )}
                aria-hidden="true"
              >
                {!revealAvailable ? (
                  <Clock3 className="h-4 w-4" />
                ) : wasCorrect ? (
                  <Check className="h-4 w-4" strokeWidth={3} />
                ) : (
                  <X className="h-4 w-4" strokeWidth={3} />
                )}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    'text-[14px] font-semibold leading-tight',
                    !revealAvailable ? 'text-cyan-100' : wasCorrect ? 'text-emerald-100' : 'text-rose-100',
                  )}
                >
                {revealAvailable
                  ? wasCorrect
                    ? 'Correct — nicely done.'
                    : `Not quite — the answer was “${challenge.options[challenge.correctIndex]}”.`
                  : 'Answer locked — waiting for the round results.'}
                </p>
                <p className="mt-0.5 text-[12px] text-slate-400">
                  {wasCorrect
                    ? 'Faster answers earn the biggest speed bonus.'
                    : 'Shake it off — there are more rounds ahead.'}
                </p>
              </div>
            </div>
            <WaitingBar className="mt-2.5" answeredCount={answeredCount} totalPlayers={totalPlayers} />
          </motion.div>
        ) : expired ? (
          <motion.div
            key="quiz-expired"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-2.5 rounded-[16px] border border-amber-300/25 bg-amber-400/[0.08] px-4 py-3 text-[13px] font-medium text-amber-100 sm:mt-5"
            role="status"
          >
            <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Time&apos;s up — no answer locked in this round.
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
