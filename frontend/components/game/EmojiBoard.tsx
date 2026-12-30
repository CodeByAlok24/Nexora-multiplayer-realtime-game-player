'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock3, Lightbulb, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { EmojiChallenge } from '@/lib/game-catalog';
import { cn } from '@/lib/utils';
import { AnswerFeedback } from './AnswerFeedback';

const SPRING = { type: 'spring', stiffness: 300, damping: 20, mass: 0.7 } as const;

export function EmojiBoard({
  challenge,
  answeredValue,
  expired,
  canAnswer = true,
  onAnswer,
  answeredCount,
  totalPlayers,
}: {
  challenge: EmojiChallenge;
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

  // Auto-submit whatever has been typed when the clock hits zero.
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
      {/* Puzzle */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(139,92,246,0.22),rgba(12,17,36,0.94)_56%,rgba(244,114,182,0.11))] px-4 py-7 text-center sm:px-8 sm:py-9">
        <div
          className="pointer-events-none absolute inset-0 dot-bg opacity-20 [mask-image:radial-gradient(70%_70%_at_50%_0%,black,transparent)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-violet-500/25 blur-3xl"
          aria-hidden="true"
        />

        <p className="relative font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-fuchsia-200/85">
          Decode the emojis
        </p>

        <div
          className="relative mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-6 sm:gap-4"
          role="img"
          aria-label={`Emoji clue: ${challenge.parts.join(' ')}`}
        >
          {challenge.parts.map((part, index) => (
            <motion.span
              key={`${challenge.id}-${index}`}
              initial={{ opacity: 0, y: 18, scale: 0.7 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.06 + index * 0.1 }}
              className="flex h-[86px] w-[86px] select-none items-center justify-center rounded-[24px] border border-white/[0.13] bg-white/[0.06] text-[52px] leading-none shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_26px_50px_-28px_rgba(139,92,246,0.95)] sm:h-[110px] sm:w-[110px] sm:rounded-[28px] sm:text-[64px]"
            >
              <span aria-hidden="true" className="translate-y-[-2px]">
                {part}
              </span>
            </motion.span>
          ))}
          <motion.span
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRING, delay: 0.06 + challenge.parts.length * 0.1 }}
            className="flex h-[86px] w-[86px] items-center justify-center rounded-[24px] border border-dashed border-white/20 bg-white/[0.02] font-display text-[38px] font-semibold text-slate-500 sm:h-[110px] sm:w-[110px] sm:rounded-[28px] sm:text-[48px]"
            aria-hidden="true"
          >
            ?
          </motion.span>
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
          answeredCount={answeredCount}
          totalPlayers={totalPlayers}
        />
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 sm:mt-5" noValidate>
          <label htmlFor="emoji-answer" className="sr-only">
            Your answer
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
            <div className="relative flex-1">
              <input
                ref={inputRef}
                id="emoji-answer"
                name="emoji-answer"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                disabled={expired || !canAnswer}
                maxLength={40}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="send"
                placeholder="Type what the emojis mean…"
                className="field-input h-[60px] rounded-[18px] pl-5 pr-5 text-[17px] font-semibold disabled:opacity-55 sm:pr-16 sm:text-[18.5px]"
              />
              <span
                className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] font-medium text-slate-600 sm:block"
                aria-hidden="true"
              >
                {draft.length}/40
              </span>
            </div>
            <Button
              type="submit"
              size="xl"
              disabled={!canSubmit}
              icon={<Send className="h-4 w-4" aria-hidden="true" />}
              className="h-[60px] shrink-0 rounded-[18px] px-8 text-[16px]"
            >
              Submit
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
            <span>Spelling counts — spaces and capitals don&apos;t.</span>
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
