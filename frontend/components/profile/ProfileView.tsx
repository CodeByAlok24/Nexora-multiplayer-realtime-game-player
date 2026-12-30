'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  DoorOpen,
  Plus,
  Shuffle,
  Smile,
  Sparkles,
  Trash2,
  UserRound,
  Zap,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { StageLoader } from '@/components/game/RoomAccessStates';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { MatchHistory } from '@/components/profile/MatchHistory';
import { ProfileHero } from '@/components/profile/ProfileHero';
import { ProfileStats } from '@/components/profile/ProfileStats';
import { useMounted } from '@/hooks/useEnvironment';
import { sanitizeName, validateName } from '@/lib/identity';
import { buildProfileStats } from '@/lib/profile';
import { useProfileStore } from '@/lib/store/profileStore';
import { toast } from '@/lib/store/uiStore';
import { cn } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

const PREVIEW_GAMES = [
  { icon: Zap, color: '#FBBF24', label: 'Speed Quiz' },
  { icon: Smile, color: '#22D3EE', label: 'Guess the Emoji' },
  { icon: Shuffle, color: '#A78BFA', label: 'Word Scramble' },
] as const;

const STEPS = [
  {
    title: 'Play a match',
    body: 'Host a room or join with a code. Any game, any number of rounds.',
  },
  {
    title: 'Finish the final round',
    body: 'When the host crowns a champion, your result is saved right here.',
  },
  {
    title: 'Watch the numbers grow',
    body: 'Points, accuracy, win streaks and a game-by-game scouting report.',
  },
] as const;

function EmptyState() {
  return (
    <section
      aria-labelledby="empty-history-title"
      className="glass-deep relative mt-5 overflow-hidden rounded-[26px] px-5 py-10 text-center sm:px-10 sm:py-14"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(139,92,246,0.2),transparent_70%)]" />
        <div className="absolute inset-0 dot-bg opacity-20 [mask-image:radial-gradient(65%_60%_at_50%_40%,black,transparent)]" />
      </div>

      <div className="relative mx-auto flex w-fit items-center gap-2.5">
        {PREVIEW_GAMES.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.span
              key={item.label}
              initial={{ opacity: 0, y: 12, rotate: index === 0 ? -8 : index === 2 ? 8 : 0 }}
              animate={{ opacity: 1, y: 0, rotate: index === 0 ? -6 : index === 2 ? 6 : 0 }}
              transition={{ delay: 0.08 * index, type: 'spring', stiffness: 320, damping: 22 }}
              title={item.label}
              className="flex h-12 w-12 items-center justify-center rounded-[15px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] sm:h-14 sm:w-14 sm:rounded-[18px]"
              style={{
                color: item.color,
                borderColor: `${item.color}55`,
                background: `linear-gradient(160deg, ${item.color}33, rgba(12,17,36,0.92))`,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.14), 0 18px 34px -20px ${item.color}`,
              }}
            >
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
            </motion.span>
          );
        })}
      </div>

      <p className="relative mt-6 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300">
        Nothing on the tape yet
      </p>
      <h2
        id="empty-history-title"
        className="relative mx-auto mt-2.5 max-w-[560px] text-balance font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.04em] text-white sm:text-[36px]"
      >
        Your first podium is waiting.
      </h2>
      <p className="relative mx-auto mt-3 max-w-[480px] text-[14px] leading-[1.7] text-slate-400 sm:text-[15px]">
        Finish a match and your stats show up here automatically — points, accuracy, win streaks
        and every result on the record.
      </p>

      <div className="relative mx-auto mt-7 flex max-w-[440px] flex-col items-stretch justify-center gap-2.5 min-[440px]:flex-row">
        <ButtonLink
          href="/create-room"
          size="lg"
          icon={<Plus className="h-4 w-4" aria-hidden="true" />}
          className="h-[52px] rounded-[16px] px-6 text-[14.5px]"
        >
          Create a Game
        </ButtonLink>
        <ButtonLink
          href="/join-room"
          variant="secondary"
          size="lg"
          icon={<DoorOpen className="h-4 w-4" aria-hidden="true" />}
          className="h-[52px] rounded-[16px] px-6 text-[14.5px]"
        >
          Join a Room
        </ButtonLink>
      </div>

      <ol className="relative mx-auto mt-9 grid max-w-[820px] gap-2.5 text-left sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="rounded-[18px] border border-white/[0.07] bg-[#070B18]/55 p-4"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/[0.1] font-mono text-[10px] font-bold text-cyan-200">
              {index + 1}
            </span>
            <p className="mt-3 text-[13px] font-semibold text-white">{step.title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProfileScreen() {
  const nickname = useProfileStore((state) => state.nickname);
  const avatar = useProfileStore((state) => state.avatar);
  const hasIdentity = useProfileStore((state) => state.hasIdentity);
  const createdAt = useProfileStore((state) => state.createdAt);
  const matches = useProfileStore((state) => state.matches);
  const setIdentity = useProfileStore((state) => state.setIdentity);
  const clearProfile = useProfileStore((state) => state.clearProfile);

  const [draftName, setDraftName] = useState(nickname);
  const [draftAvatar, setDraftAvatar] = useState(avatar);
  const [error, setError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const stats = useMemo(() => buildProfileStats(matches), [matches]);
  const dirty = sanitizeName(draftName) !== nickname || draftAvatar !== avatar;

  function handleNameChange(value: string) {
    setDraftName(value);
    if (error) setError(validateName(value));
  }

  function handleAvatarChange(index: number) {
    setDraftAvatar(index);
  }

  function handleResetDraft() {
    setDraftName(nickname);
    setDraftAvatar(avatar);
    setError(null);
  }

  function handleSave() {
    const message = validateName(draftName);
    if (message) {
      setError(message);
      return;
    }
    const clean = sanitizeName(draftName);
    setIdentity(clean, draftAvatar);
    setDraftName(clean);
    setDraftAvatar(draftAvatar % 10);
    setError(null);
    toast(hasIdentity ? 'Profile updated.' : 'Profile saved — see you in the arena.', 'success');
  }

  function handleClearProfile() {
    clearProfile();
    setDraftName('');
    setDraftAvatar(0);
    setError(null);
    setResetOpen(false);
    toast('Local profile cleared.', 'default');
  }

  return (
    <div className="game-world game-world--profile relative min-h-dvh overflow-x-clip bg-[#080B18]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(60%_38%_at_50%_0%,rgba(139,92,246,0.16),transparent_70%),radial-gradient(45%_36%_at_96%_22%,rgba(34,211,238,0.1),transparent_70%),radial-gradient(45%_36%_at_4%_46%,rgba(59,130,246,0.08),transparent_70%)]" />
        <div className="absolute inset-0 grid-bg opacity-20 [mask-image:radial-gradient(80%_50%_at_50%_0%,black,transparent)]" />
      </div>

      <AppHeader
        label="Player profile"
        backHref="/"
        backLabel="Home"
        right={
          <ButtonLink
            href="/create-room"
            size="sm"
            icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            className="rounded-full px-3.5 text-[12.5px]"
          >
            New game
          </ButtonLink>
        }
      />

      <main id="main" className="relative z-10 pb-16 pt-6 sm:pt-9">
        <div className="container-wide max-w-[1280px]">
          {/* Intro row */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="eyebrow inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                Player profile
              </p>
              <h1 className="mt-2 font-display text-[28px] font-semibold leading-[1.04] tracking-[-0.04em] text-white sm:text-[36px]">
                Your seat at the table.
              </h1>
              <p className="mt-2 max-w-[540px] text-[13.5px] leading-relaxed text-slate-400 sm:text-[14.5px]">
                Tune your alias, then check the receipts: every match you finish gets counted here.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/[0.07] px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-emerald-200">
                <Check className="h-3 w-3" aria-hidden="true" />
                Saved locally
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 min-[420px]:inline-flex">
                <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                No sign-in needed
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
          >
            <ProfileHero
              nickname={nickname}
              avatar={avatar}
              hasIdentity={hasIdentity}
              createdAt={createdAt}
              matchesCount={stats.played}
              bestScore={stats.bestScore}
              draftName={draftName}
              draftAvatar={draftAvatar}
              error={error}
              dirty={dirty}
              onNameChange={handleNameChange}
              onAvatarChange={handleAvatarChange}
              onSave={handleSave}
              onResetDraft={handleResetDraft}
            />
          </motion.div>

          {matches.length > 0 ? (
            <>
              <div className="mt-5">
                <ProfileStats stats={stats} matches={matches} />
              </div>
              <MatchHistory matches={matches} className="mt-5" />
            </>
          ) : (
            <EmptyState />
          )}

          {/* Utility footer row */}
          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-[20px] border border-white/[0.06] bg-white/[0.02] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <p className="text-[12px] leading-relaxed text-slate-500">
              Profile, stats and match history are stored in this browser only. Clearing them
              won&apos;t affect any room you&apos;re currently in.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/join-room"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[12px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
              >
                <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Join a room
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setResetOpen(true)}
                disabled={!hasIdentity && matches.length === 0}
                icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                className="rounded-full px-3 text-[12px] text-slate-400 hover:text-rose-200 disabled:opacity-35"
              >
                Reset profile
              </Button>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        size="sm"
        title="Clear local profile?"
        description="This deletes your nickname, avatar and match history from this browser. Any open rooms are not affected. This can't be undone."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="md" onClick={() => setResetOpen(false)}>
            Keep my profile
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleClearProfile}
            icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            className={cn('bg-rose-500/15')}
          >
            Clear everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function ProfileView() {
  const mounted = useMounted();
  if (!mounted) return <StageLoader label="Pulling up your profile…" />;
  return <ProfileScreen />;
}
