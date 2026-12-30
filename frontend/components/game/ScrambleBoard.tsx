'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock3, Lightbulb, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { ScrambleChallenge } from '@/lib/game-catalog';
import { cn } from '@/lib/utils';
import { AnswerFeedback } from './AnswerFeedback';

const SPRING = { type: 'spring', stiffness: 320, damping: 21, mass: 0.65 } as const;

export function ScrambleBoard({
  challenge,
  answeredValue,
  expired,
  canAnswer = true,
  onAnswer,
  answeredCount,
  totalPlayers,
}: {
  challenge: ScrambleChallenge;
  answeredValue: string | number | null;
  expired: boolean;
  canAnswer?: boolean;
  onAnswer: (value: string) => void;
  answeredCount: number;
  totalPlayers: number;
}) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const autoSubmitted = useRef(false);

  const letters = useMemo(
    () => (challenge.scrambled ?? challenge.word).split(''),
    [challenge.scrambled, challenge.word],
  );
  const longWord = letters.length >= 9;

  const submitted = answeredValue !== null;
  const answerText = answeredValue === null ? '' : String(answeredValue);
  const correct = submitted ? null : null;
  const trimmed = draft.trim();
  const canSubmit = !submitted && canAnswer && !expired && trimmed.length > 0;

  useEffect(() => {
    if (submitted) return;
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
    // Only on mount: each round mounts a fresh board.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (submitted || autoSubmitted.current || !expired) return;
    if (trimmed.length === 0) return;
    autoSubmitted.current = true;
    onAnswer(trimmed);
  }, [expired, submitted, trimmed, onAnswer]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    autoSubmitted.current = true;
    onAnswer(trimmed);
  }

  return (
    <div>
      {/* Tiles */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(34,211,238,0.18),rgba(11,16,34,0.94)_56%,rgba(139,92,246,0.14))] px-3.5 py-7 text-center sm:px-8 sm:py-9">
        <div
          className="pointer-events-none absolute inset-0 dot-bg opacity-20 [mask-image:radial-gradient(70%_70%_at_50%_0%,black,transparent)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-center gap-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-200/90">
            Unscramble the word
          </p>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {letters.length} letters
          </span>
        </div>

        <div
          className="relative mt-5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 sm:mt-6 sm:gap-x-2.5 sm:gap-y-3"
          role="img"
          aria-label={`Scrambled letters: ${letters.join(', ')}`}
        >
          {letters.map((letter, index) => (
            <motion.span
              key={`${challenge.id}-${index}`}
              initial={{ opacity: 0, y: 18, rotate: index % 2 === 0 ? -8 : 8, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.04 + index * 0.045 }}
              className={cn(
                'flex select-none items-center justify-center rounded-[12px] border border-cyan-300/25 bg-[linear-gradient(170deg,rgba(34,211,238,0.22),rgba(10,16,34,0.92))] font-display font-bold uppercase leading-none text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_18px_34px_-22px_rgba(34,211,238,0.9)] sm:rounded-[15px]',
                longWord
                  ? 'h-11 min-w-[32px] px-1.5 text-[22px] sm:h-16 sm:min-w-[48px] sm:px-2.5 sm:text-[31px]'
                  : 'h-12 min-w-[36px] px-2 text-[25px] sm:h-[68px] sm:min-w-[52px] sm:px-3 sm:text-[36px]',
              )}
            >
              <span aria-hidden="true">{letter}</span>
            </motion.span>
          ))}
        </div>

        <div className="relative mt-5 inline-flex max-w-full items-start gap-2 rounded-[16px] border border-white/[0.08] bg-[#070B18]/60 px-3.5 py-2 text-left text-[12px] leading-relaxed text-slate-300 sm:mt-6 sm:items-center">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200 sm:mt-0" aria-hidden="true" />
          <span>
            <span className="font-semibold text-amber-100/90">Hint:</span> {challenge.hint}
          </span>
        </div>
      </div>

      {/* Answer */}
      {submitted ? (
        <AnswerFeedback
          correct={correct}
          answer={answerText}
          upper={false}
          answeredCount={answeredCount}
          totalPlayers={totalPlayers}
        />
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 sm:mt-5" noValidate>
          <label htmlFor="scramble-answer" className="sr-only">
            Your answer
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
            <div className="relative flex-1">
              <input
                ref={inputRef}
                id="scramble-answer"
                name="scramble-answer"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value.toUpperCase())}
                disabled={expired || !canAnswer}
                maxLength={(challenge.scrambled?.length ?? challenge.word.length) + 4}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                enterKeyHint="send"
                placeholder="Type the unscrambled word…"
                className="field-input h-[60px] rounded-[18px] pl-5 pr-5 font-mono text-[19px] font-semibold uppercase tracking-[0.12em] placeholder:font-sans placeholder:text-[16px] placeholder:normal-case placeholder:tracking-normal disabled:opacity-55 sm:text-[21px]"
              />
            </div>
            <Button
              type="submit"
              size="xl"
              variant="cyan"
              disabled={!canSubmit}
              icon={<Send className="h-4 w-4" aria-hidden="true" />}
              className="h-[60px] shrink-0 rounded-[18px] px-8 text-[16px]"
            >
              Submit
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
            <span>Use every letter once. Spaces aren&apos;t needed.</span>
            {expired ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-200" role="status">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                Time&apos;s up
              </span>
            ) : (
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <kbd className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  Enter
                </kbd>
                to submit
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
