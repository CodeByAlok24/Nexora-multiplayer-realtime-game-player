'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock3,
  Gamepad2,
  KeyRound,
  Sparkles,
  Trophy,
  UserRound,
  Users,
  Zap,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { AvatarPicker } from '@/components/room/AvatarPicker';
import { GamePicker } from '@/components/room/GamePicker';
import { SegmentedChoice, Stepper } from '@/components/room/SettingControls';
import { Button } from '@/components/ui/Button';
import { TokenPoster } from '@/components/three/SceneWrappers';
import { PreviewSceneMount } from '@/components/three/SceneWrappers';
import { useCanRender3D } from '@/hooks/useEnvironment';
import { DURATION_CHOICES, GAME_IDS, GAMES, MAX_PLAYERS, MIN_PLAYERS, ROUND_CHOICES } from '@/lib/game-catalog';
import { sanitizeName, suggestAvatar, validateName } from '@/lib/identity';
import { useProfileStore } from '@/lib/store/profileStore';
import { setJoinedRoomCode } from '@/lib/utils';
import { createRoomRequest, ensureGuestSession } from '@/lib/realtime/client';
import type { GameId, RoomSettings } from '@/lib/types';

const easeOut = [0.22, 1, 0.36, 1] as const;

function PreviewPanel({ gameId, settings }: { gameId: GameId; settings: RoomSettings }) {
  const game = GAMES[gameId];
  const canRender = useCanRender3D(1024);

  return (
    <aside className="hidden lg:block">
      <div className="glass-deep sticky top-[94px] overflow-hidden rounded-[30px] p-3.5">
        <div className="relative h-[380px] overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#070A16] xl:h-[420px]">
          <div
            className="pointer-events-none absolute inset-0 transition-all duration-700"
            style={{
              background: `radial-gradient(75% 75% at 50% 58%, rgba(${game.accentRgb}, 0.24), transparent 70%), radial-gradient(55% 55% at 50% 20%, rgba(139,92,246,0.12), transparent 70%)`,
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 dot-bg opacity-25 [mask-image:radial-gradient(65%_65%_at_50%_55%,black,transparent)]"
            aria-hidden="true"
          />
          <div className="absolute inset-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={gameId}
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -8 }}
                transition={{ duration: 0.4, ease: easeOut }}
                className="absolute inset-0"
              >
                {canRender ? (
                  <PreviewSceneMount gameId={gameId} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-8">
                    <TokenPoster gameId={gameId} className="max-h-[300px] max-w-[300px]" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080C1B]/75 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-slate-200">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
              </span>
              Holo preview
            </span>
            <span className="rounded-full border border-white/10 bg-[#080C1B]/75 px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Game {game.index} / 03
            </span>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070A16] via-[#070A16]/60 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div>
              <p
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: game.accentSoft }}
              >
                {game.tagline}
              </p>
              <p className="mt-1 font-display text-[25px] font-semibold tracking-[-0.035em] text-white">
                {game.name}
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              {game.difficulty}
            </span>
          </div>
        </div>

        <div className="px-2 pb-2 pt-5 sm:px-3">
          <p className="text-[14px] leading-[1.65] text-slate-400">{game.howTo}</p>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { icon: Trophy, label: `${settings.rounds} rounds` },
              { icon: Clock3, label: `${settings.roundDuration}s each` },
              { icon: Users, label: `Up to ${settings.maxPlayers}` },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-[13px] border border-white/[0.07] bg-white/[0.028] px-2.5 py-2.5"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="truncate text-[11.5px] font-semibold text-slate-300">{item.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2.5 rounded-[14px] border border-violet-400/15 bg-violet-500/[0.07] px-3.5 py-3">
            <Sparkles className="h-4 w-4 shrink-0 text-violet-200" aria-hidden="true" />
            <p className="text-[12px] leading-snug text-violet-100/80">
              This exact arena opens as your lobby — share the code and watch teammates take their seats.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function CreateRoomExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const gameParam = searchParams.get('game');
  const roundsParam = Number(searchParams.get('rounds'));
  const modeParam = searchParams.get('mode');

  const initialGame: GameId = GAME_IDS.includes(gameParam as GameId)
    ? (gameParam as GameId)
    : 'speed-quiz';
  const initialRounds = ROUND_CHOICES.includes(roundsParam)
    ? roundsParam
    : modeParam === 'tournament'
      ? 7
      : 5;

  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(0);
  const [gameId, setGameId] = useState<GameId>(initialGame);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [rounds, setRounds] = useState(initialRounds);
  const [roundDuration, setRoundDuration] = useState(30);
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const hydrated = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const profile = useProfileStore.getState();
    if (profile.hasIdentity) {
      setNickname(profile.nickname);
      setAvatar(profile.avatar);
    } else {
      setAvatar(suggestAvatar(''));
    }
  }, []);

  const settings: RoomSettings = useMemo(
    () => ({ gameId, maxPlayers, rounds, roundDuration }),
    [gameId, maxPlayers, rounds, roundDuration],
  );

  const game = GAMES[gameId];
  const estimatedMinutes = Math.max(1, Math.round((rounds * (roundDuration + 7)) / 60));

  async function handleCreate() {
    if (creating) return;
    const clean = sanitizeName(nickname);
    const message = validateName(clean);
    if (message) {
      setNameError(message);
      nameRef.current?.focus();
      return;
    }
    setNameError(null);
    setFormError(null);
    setCreating(true);

    try {
      const session = await ensureGuestSession(clean, avatar);
      const room = await createRoomRequest(session, { nickname: clean, avatar, settings });
      useProfileStore.getState().setIdentity(clean, avatar);
      setJoinedRoomCode(room.code);
      router.push(`/room/${room.code}`);
    } catch (error) {
      setCreating(false);
      setFormError(error instanceof Error ? error.message : 'We could not open the room. Check your connection and try again.');
    }
  }

  return (
    <div className="game-world game-world--create relative min-h-dvh overflow-hidden bg-[#080B18]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-40 top-10 h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.16),transparent_65%)] blur-2xl" />
        <div className="absolute -right-32 top-[38%] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.09),transparent_65%)] blur-2xl" />
        <div className="absolute inset-0 grid-bg opacity-25 [mask-image:radial-gradient(75%_60%_at_40%_20%,black,transparent)]" />
      </div>

      <AppHeader
        label="Create a room"
        right={
          <a
            href="/join-room"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-[12.5px] font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
          >
            <KeyRound className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span className="hidden min-[420px]:inline">Join with a code</span>
            <span className="min-[420px]:hidden">Join</span>
          </a>
        }
      />

      <main id="main" className="container-wide relative pb-20 pt-9 sm:pt-12">
        <div className="max-w-[680px]">
          <p className="eyebrow">// Host a game</p>
          <h1 className="mt-3.5 font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-[48px] lg:text-[52px]">
            Set the stage for the next{' '}
            <span className="bg-gradient-to-r from-violet-200 via-blue-200 to-cyan-200 bg-clip-text text-transparent">
              break.
            </span>
          </h1>
          <p className="mt-4 max-w-[520px] text-[15px] leading-[1.68] text-slate-400 sm:text-[16px]">
            Pick a game, tune the format, and open a room. In about thirty seconds you&apos;ll have a code
            your whole team can jump into.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] xl:gap-8">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: easeOut }}
            className="glass-deep relative overflow-hidden rounded-[30px] p-5 sm:p-7 lg:p-8"
            aria-labelledby="room-setup-title"
          >
            <div
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
              aria-hidden="true"
            />
            <h2 id="room-setup-title" className="sr-only">
              Room setup
            </h2>

            {/* 1 — Player tag */}
            <fieldset>
              <legend className="flex w-full items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] font-mono text-[10px] font-bold text-cyan-300">
                  1
                </span>
                <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white">
                  Your player tag
                </span>
              </legend>

              <div className="mt-4">
                <label htmlFor="host-nickname" className="mb-2 block text-[12px] font-semibold text-slate-400">
                  Nickname
                </label>
                <div className="relative">
                  <UserRound
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    ref={nameRef}
                    id="host-nickname"
                    name="nickname"
                    type="text"
                    value={nickname}
                    onChange={(event) => {
                      setNickname(event.target.value);
                      if (nameError) setNameError(null);
                    }}
                    onBlur={() => {
                      if (nickname.trim().length > 0) setNameError(validateName(nickname));
                    }}
                    maxLength={20}
                    autoComplete="nickname"
                    placeholder="e.g. QuizMaster 3000"
                    className="field-input pl-11"
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? 'host-nickname-error' : 'host-nickname-hint'}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] font-medium text-slate-600 sm:block">
                    {sanitizeName(nickname).length}/20
                  </span>
                </div>
                {nameError ? (
                  <p id="host-nickname-error" role="alert" className="mt-2 text-[12.5px] font-medium text-rose-300">
                    {nameError}
                  </p>
                ) : (
                  <p id="host-nickname-hint" className="mt-2 text-[12px] text-slate-500">
                    2–20 characters. This is what the leaderboard will call you.
                  </p>
                )}
              </div>

              <div className="mt-4">
                <p className="mb-2 text-[12px] font-semibold text-slate-400">Avatar</p>
                <AvatarPicker value={avatar} onChange={setAvatar} name="host-avatar" />
              </div>
            </fieldset>

            <div className="hairline my-6 sm:my-7" />

            {/* 2 — Game */}
            <fieldset>
              <legend className="flex w-full items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] font-mono text-[10px] font-bold text-cyan-300">
                  2
                </span>
                <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white">
                  Choose your game
                </span>
              </legend>
              <div className="mt-4">
                <GamePicker value={gameId} onChange={setGameId} name="room-game" />
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={gameId}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="mt-3.5 flex items-start gap-2.5 rounded-[15px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3"
                >
                  <Gamepad2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: game.accentSoft }} aria-hidden="true" />
                  <p className="text-[12.5px] leading-relaxed text-slate-400">
                    <span className="font-semibold text-slate-200">{game.name}:</span> {game.howTo}
                  </p>
                </motion.div>
              </AnimatePresence>
            </fieldset>

            <div className="hairline my-6 sm:my-7" />

            {/* 3 — Format */}
            <fieldset>
              <legend className="flex w-full items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] font-mono text-[10px] font-bold text-cyan-300">
                  3
                </span>
                <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white">
                  Tune the format
                </span>
              </legend>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p id="max-players-label" className="mb-2.5 text-[12px] font-semibold text-slate-400">
                    Max players
                  </p>
                  <Stepper
                    value={maxPlayers}
                    min={MIN_PLAYERS}
                    max={MAX_PLAYERS}
                    onChange={setMaxPlayers}
                    label="max players"
                  />
                  <p className="mt-2.5 text-[12px] text-slate-500">
                    Room for up to {maxPlayers} players. You can start with fewer.
                  </p>
                </div>

                <div>
                  <p className="mb-2.5 text-[12px] font-semibold text-slate-400">Round timer</p>
                  <SegmentedChoice
                    name="room-duration"
                    value={roundDuration}
                    onChange={setRoundDuration}
                    columns={4}
                    size="sm"
                    ariaLabel="Seconds per round"
                    options={DURATION_CHOICES.map((seconds) => ({
                      value: seconds,
                      label: `${seconds}s`,
                    }))}
                  />
                  <p className="mt-2.5 text-[12px] text-slate-500">
                    Faster answers earn a bigger speed bonus.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2.5 text-[12px] font-semibold text-slate-400">Number of rounds</p>
                <SegmentedChoice
                  name="room-rounds"
                  value={rounds}
                  onChange={setRounds}
                  columns={3}
                  ariaLabel="Number of rounds"
                  options={[
                    { value: 3, label: '3 rounds', hint: 'Quick break' },
                    { value: 5, label: '5 rounds', hint: 'Standard' },
                    { value: 7, label: '7 rounds', hint: 'Office cup' },
                  ]}
                />
              </div>
            </fieldset>

            <div className="hairline my-6 sm:my-7" />

            {/* Summary + CTA */}
            <div className="rounded-[20px] border border-white/[0.08] bg-[#070B18]/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-[13px] border"
                    style={{
                      color: game.accentSoft,
                      borderColor: `${game.accent}55`,
                      background: `${game.accent}1a`,
                    }}
                  >
                    <Trophy className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-white">
                      {game.shortName} · {rounds} rounds
                    </p>
                    <p className="mt-0.5 text-[12px] text-slate-400">
                      {roundDuration}s per round · up to {maxPlayers} players · about {estimatedMinutes} min
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" aria-hidden="true" />
                  Ready
                </span>
              </div>

              {formError && (
                <p role="alert" className="mt-4 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-200">
                  {formError}
                </p>
              )}

              <Button
                size="xl"
                full
                loading={creating}
                onClick={handleCreate}
                className="group mt-4 h-[58px] text-[16px]"
                icon={<Zap className="h-[18px] w-[18px]" aria-hidden="true" />}
              >
                Create Room
                {!creating && (
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                )}
              </Button>
              <p className="mt-3 flex items-center justify-center gap-2 text-center text-[12px] text-slate-500">
                <Check className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                You&apos;ll get a 6-digit code and QR to share with your team.
              </p>
            </div>
          </motion.section>

          <PreviewPanel gameId={gameId} settings={settings} />
        </div>
      </main>
    </div>
  );
}
