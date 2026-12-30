'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Pencil, RotateCcw, Save, ShieldCheck, Sparkles } from 'lucide-react';
import { AvatarPicker } from '@/components/room/AvatarPicker';
import { Button } from '@/components/ui/Button';
import { getAvatar } from '@/lib/identity';
import { cn, formatScore } from '@/lib/utils';

function formatJoined(timestamp: number) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return 'today';
  }
}

export function ProfileHero({
  nickname,
  avatar,
  hasIdentity,
  createdAt,
  matchesCount,
  bestScore,
  draftName,
  draftAvatar,
  error,
  dirty,
  onNameChange,
  onAvatarChange,
  onSave,
  onResetDraft,
}: {
  nickname: string;
  avatar: number;
  hasIdentity: boolean;
  createdAt: number;
  matchesCount: number;
  bestScore: number;
  draftName: string;
  draftAvatar: number;
  error: string | null;
  dirty: boolean;
  onNameChange: (value: string) => void;
  onAvatarChange: (index: number) => void;
  onSave: () => void;
  onResetDraft: () => void;
}) {
  const draftOption = getAvatar(draftAvatar);
  const savedOption = getAvatar(avatar);
  const displayName = draftName.trim() || nickname.trim() || 'New challenger';
  const previewOption = dirty ? draftOption : savedOption;

  return (
    <section
      aria-labelledby="identity-title"
      className="glass-deep relative overflow-hidden rounded-[28px]"
    >
      {/* Ambient decoration */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-0 transition-[background] duration-500"
          style={{
            background: `radial-gradient(70% 80% at 0% 0%, ${previewOption.color}2b, transparent 65%), radial-gradient(60% 70% at 100% 100%, rgba(34,211,238,0.12), transparent 70%)`,
          }}
        />
        <div className="absolute inset-0 grid-bg-sm opacity-50 [mask-image:linear-gradient(120deg,black,transparent_62%)]" />
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full border border-white/[0.05]" />
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-dashed border-white/[0.06]" />
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      </div>

      <div className="relative grid gap-8 p-5 sm:p-7 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-10 lg:p-8">
        {/* Identity preview */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-400/[0.08] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Local profile
            </span>
            {hasIdentity && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/[0.08] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-emerald-200">
                <Check className="h-3 w-3" aria-hidden="true" />
                Saved
              </span>
            )}
          </div>

          <div className="mt-5 flex items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <motion.div
                key={draftAvatar}
                initial={{ scale: 0.86, rotate: -6, opacity: 0.6 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                className="relative"
              >
                <span
                  className="absolute -inset-2.5 rounded-[30px] blur-xl"
                  style={{ background: `${previewOption.color}52` }}
                  aria-hidden="true"
                />
                <span
                  className="relative flex h-[84px] w-[84px] items-center justify-center rounded-[26px] border text-[44px] leading-none shadow-[inset_0_2px_0_rgba(255,255,255,0.16)] sm:h-[96px] sm:w-[96px] sm:rounded-[30px] sm:text-[50px]"
                  style={{
                    background: `linear-gradient(155deg, ${previewOption.color}47 0%, rgba(12,17,36,0.94) 70%)`,
                    borderColor: `${previewOption.color}80`,
                  }}
                  aria-hidden="true"
                >
                  <span className="translate-y-[2px]">{previewOption.emoji}</span>
                </span>
              </motion.div>
              <span
                className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-[#0C1122] bg-emerald-400"
                aria-hidden="true"
              >
                <Sparkles className="h-3 w-3 text-emerald-950" />
              </span>
            </div>

            <div className="min-w-0">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Break-room alias
              </p>
              <h1
                id="identity-title"
                className="mt-1.5 break-words font-display text-[26px] font-semibold leading-[1.05] tracking-[-0.04em] text-white sm:text-[32px]"
              >
                {displayName}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-slate-400">
                <span>{draftOption.label} energy</span>
                <span className="h-1 w-1 rounded-full bg-slate-600" aria-hidden="true" />
                <span>Joined {formatJoined(createdAt)}</span>
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-[360px] text-[13.5px] leading-[1.65] text-slate-400">
            {hasIdentity
              ? 'This is how you show up in every lobby, live round and podium. Your teammates see this name the next time you join a room.'
              : 'Pick a nickname and an avatar so your team knows exactly who is taking the crown. It takes ten seconds.'}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-2.5">
            <div className="rounded-[16px] border border-white/[0.07] bg-white/[0.03] px-3.5 py-3">
              <dt className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Matches played
              </dt>
              <dd className="mt-1.5 font-mono text-[20px] font-bold leading-none tabular-nums text-white">
                {matchesCount}
              </dd>
            </div>
            <div className="rounded-[16px] border border-white/[0.07] bg-white/[0.03] px-3.5 py-3">
              <dt className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Best single match
              </dt>
              <dd className="mt-1.5 font-mono text-[20px] font-bold leading-none tabular-nums text-white">
                {formatScore(bestScore)}
                <span className="ml-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  pts
                </span>
              </dd>
            </div>
          </dl>

          <p className="mt-5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
            No account, no passwords. Your identity and match history live in this browser only.
          </p>
        </div>

        {/* Editor */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
          className="flex min-w-0 flex-col rounded-[22px] border border-white/[0.08] bg-[#070B18]/65 p-4 sm:p-5"
          noValidate
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-violet-300">
                Edit identity
              </p>
              <h2 className="mt-1 font-display text-[19px] font-semibold tracking-[-0.025em] text-white">
                Dress for the podium
              </h2>
            </div>
            <AnimatePresence>
              {dirty && (
                <motion.span
                  initial={{ opacity: 0, y: -4, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.92 }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/[0.1] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-200"
                >
                  <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                  Unsaved
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="profile-nickname"
                className="text-[12.5px] font-semibold text-slate-200"
              >
                Nickname
              </label>
              <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-slate-500">
                {draftName.length}/20
              </span>
            </div>
            <div className="relative mt-2">
              <input
                id="profile-nickname"
                name="nickname"
                type="text"
                value={draftName}
                onChange={(event) => onNameChange(event.target.value)}
                maxLength={20}
                autoComplete="nickname"
                enterKeyHint="done"
                placeholder="e.g. Quiz Khalifa"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'profile-nickname-error' : 'profile-nickname-hint'}
                className="field-input pr-11"
              />
              <span
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[17px]"
                aria-hidden="true"
              >
                {draftOption.emoji}
              </span>
            </div>
            <AnimatePresence mode="wait">
              {error ? (
                <motion.p
                  key="error"
                  id="profile-nickname-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 text-[12px] font-medium text-rose-300"
                >
                  {error}
                </motion.p>
              ) : (
                <motion.p
                  key="hint"
                  id="profile-nickname-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 text-[11.5px] text-slate-500"
                >
                  2–20 characters. Letters, numbers, spaces and simple punctuation.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[12.5px] font-semibold text-slate-200">Avatar</span>
              <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-slate-500">
                {draftOption.label}
              </span>
            </div>
            <AvatarPicker
              value={draftAvatar}
              onChange={onAvatarChange}
              name="profile-avatar"
              className="mt-2.5"
            />
          </div>

          <div className="mt-auto flex flex-col-reverse gap-2 pt-6 min-[430px]:flex-row min-[430px]:items-center">
            {dirty && (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                onClick={onResetDraft}
                icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                className="h-[50px] rounded-[15px] text-[14px]"
              >
                Discard
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={!dirty}
              icon={<Save className="h-4 w-4" aria-hidden="true" />}
              className={cn(
                'h-[50px] flex-1 rounded-[15px] text-[14.5px]',
                !dirty && 'opacity-60',
              )}
            >
              {dirty ? 'Save changes' : hasIdentity ? 'Identity saved' : 'Save identity'}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
