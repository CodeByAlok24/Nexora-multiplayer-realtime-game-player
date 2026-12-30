'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Clock3,
  Crown,
  Info,
  Shuffle,
  Smile,
  Users,
  Zap,
} from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { RealtimeConnectionPill } from '@/components/providers/RealtimeConnectionPill';
import { GameStateSceneMount } from '@/components/three/SceneWrappers';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { useNow } from '@/hooks/useNow';
import { GAMES, type EmojiChallenge, type QuizChallenge, type ScrambleChallenge } from '@/lib/game-catalog';
import { compareTournamentPlayers } from '@/lib/room-logic';
import { sendArenaCommand } from '@/lib/realtime/client';
import { toast } from '@/lib/store/uiStore';
import type { GameId, Player, Room } from '@/lib/types';
import { clamp, cn, formatScore } from '@/lib/utils';
import { EmojiBoard } from './EmojiBoard';
import { QuizBoard } from './QuizBoard';
import { ScrambleBoard } from './ScrambleBoard';

const GAME_ICONS: Record<GameId, typeof Zap> = {
  'speed-quiz': Zap,
  'guess-emoji': Smile,
  'word-scramble': Shuffle,
};

const EASE = [0.22, 1, 0.36, 1] as const;

function Scoreboard({
  ranked,
  me,
  answers,
  pendingMeRound,
  roundIndex,
  rounds,
  answeredCount,
  totalPlayers,
}: {
  ranked: Player[];
  me: string;
  answers: Record<string, unknown>;
  pendingMeRound: number | null;
  roundIndex: number;
  rounds: number;
  answeredCount: number;
  totalPlayers: number;
}) {
  const pct = totalPlayers > 0 ? Math.round((Math.min(answeredCount, totalPlayers) / totalPlayers) * 100) : 0;

  return (
    <div className="glass-deep sticky top-5 overflow-hidden rounded-[26px]">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
          </span>
          <h2 className="font-display text-[14.5px] font-semibold tracking-[-0.02em] text-white">
            Live standings
          </h2>
        </div>
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          R{roundIndex + 1}/{rounds}
        </span>
      </div>

      <ol className="space-y-1 p-2.5" aria-label="Live standings">
        {ranked.map((item, index) => {
          const isMe = item.id === me;
          const locked = Boolean(answers[item.id]) || (isMe && pendingMeRound === roundIndex);
          return (
            <li
              key={item.id}
              className={cn(
                'relative flex items-center gap-2.5 rounded-[15px] border px-2.5 py-2.5 transition-colors',
                isMe
                  ? 'border-cyan-300/25 bg-cyan-400/[0.065]'
                  : 'border-transparent',
              )}
            >
              <span
                className={cn(
                  'w-4 shrink-0 text-center font-mono text-[11.5px] font-bold tabular-nums',
                  index === 0 && item.score > 0 ? 'text-amber-200' : 'text-slate-500',
                )}
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <AvatarBadge avatar={item.avatar} size="sm" glow={isMe} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-[13px] font-semibold text-white">
                  <span className="truncate">{item.name}</span>
                  {isMe && (
                    <span className="shrink-0 font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] text-cyan-300">
                      You
                    </span>
                  )}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-slate-500">
                  <span
                    className={cn(
                      'inline-block h-1.5 w-1.5 rounded-full',
                      locked ? 'bg-emerald-400' : 'animate-pulse bg-slate-500',
                    )}
                    aria-hidden="true"
                  />
                  {locked ? 'Answer locked' : 'Thinking…'}
                </p>
              </div>
              <span className="font-mono text-[14px] font-bold tabular-nums text-white">
                {formatScore(item.score)}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-white/[0.07] px-4 py-3.5">
        <div className="flex items-center justify-between text-[11.5px] text-slate-400">
          <span>Answers in</span>
          <span className="font-mono font-semibold text-slate-200">
            {Math.min(answeredCount, totalPlayers)}/{totalPlayers}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300 transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
          Correct answers score 100–150 pts based on speed. Wrong answers score 0.
        </p>
      </div>
    </div>
  );
}

export function GameView({
  room,
  me,
  player,
  isHost,
}: {
  room: Room;
  me: string;
  player: Player;
  isHost: boolean;
}) {
  const game = GAMES[room.settings.gameId];
  const GameIcon = GAME_ICONS[room.settings.gameId];
  const gameState = room.gameState;
  const roundIndex = gameState?.roundIndex ?? 0;
  const rounds = room.settings.rounds;
  const players = room.players;
  const answers = gameState?.answers ?? {};
  const now = useNow(Boolean(gameState), 100) + (gameState?.serverOffsetMs ?? 0);
  const reduced = useReducedMotion();

  const challenge = useMemo(() => {
    const item = gameState?.publicChallenge;
    if (!item) return null;
    if (item.type === 'quiz') return { ...item, correctIndex: -1 } as QuizChallenge;
    if (item.type === 'emoji') return { ...item, answer: '', accepted: [] } as EmojiChallenge;
    return { ...item, word: '' } as ScrambleChallenge;
  }, [gameState?.publicChallenge]);

  const [localLock, setLocalLock] = useState<{ roundIndex: number; value: string | number } | null>(null);
  const lockedRef = useRef<{ roundIndex: number; value: string | number } | null>(null);

  const myAnswer = gameState?.answers[me] ?? null;
  const pendingLock =
    localLock && gameState && localLock.roundIndex === gameState.roundIndex ? localLock : null;
  const answeredValue: string | number | null = myAnswer?.value ?? pendingLock?.value ?? null;

  const endsAt = gameState?.endsAt ?? 0;
  const durationMs = Math.max(1, room.settings.roundDuration * 1000);
  const countdown = Boolean(gameState) && now < (gameState?.startedAt ?? 0);
  const countdownSeconds = countdown ? Math.max(1, Math.ceil(((gameState?.startedAt ?? now) - now) / 1000)) : 0;
  const remainingMs = gameState ? Math.max(0, endsAt - now) : 0;
  const expired = Boolean(gameState) && now >= endsAt;
  const secondsLeft = countdown ? countdownSeconds : Math.ceil(remainingMs / 1000);
  const fraction = gameState ? clamp(remainingMs / durationMs, 0, 1) : 0;
  const urgent = Boolean(gameState) && !countdown && secondsLeft <= 5;
  const warning = Boolean(gameState) && !countdown && !urgent && secondsLeft <= 10;

  const answeredCount = useMemo(() => {
    if (!gameState) return 0;
    let count = Object.keys(gameState.answers).length;
    if (pendingLock && !gameState.answers[me]) count += 1;
    return Math.min(count, players.length);
  }, [gameState, pendingLock, me, players.length]);

  const ranked = useMemo(() => [...players].sort(compareTournamentPlayers), [players]);

  /** Lock locally for immediate feedback, then let the server validate and score it. */
  const submit = useCallback(
    async (value: string | number) => {
      const gs = gameState;
      if (!gs || answers[me]) return;
      if (lockedRef.current?.roundIndex === gs.roundIndex) return;
      const cleanValue = typeof value === 'string' ? value.trim() : value;
      if (typeof cleanValue === 'string' && cleanValue.length === 0) return;
      lockedRef.current = { roundIndex: gs.roundIndex, value: cleanValue };
      setLocalLock({ roundIndex: gs.roundIndex, value: cleanValue });
      try {
        await sendArenaCommand('answer:submit', { code: room.code, answer: { value: cleanValue, roundIndex: gs.roundIndex } });
      } catch (error) {
        lockedRef.current = null;
        setLocalLock(null);
        toast(error instanceof Error ? error.message : 'Your answer could not be submitted.', 'error');
      }
    },
    [room.code, me, gameState, answers],
  );

  useEffect(() => {
    lockedRef.current = null;
    setLocalLock(null);
  }, [roundIndex]);

  const roundKey = `${roundIndex}-${gameState?.challengeId ?? 'empty'}`;

  return (
    <div className="game-world game-world--match relative isolate flex min-h-dvh flex-col overflow-x-clip bg-[#070A16]">
      {/* Ambient backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-0 transition-[background] duration-700"
          style={{
            background: `radial-gradient(70% 55% at 50% -8%, rgba(${game.accentRgb}, 0.24), transparent 70%), radial-gradient(55% 50% at 100% 100%, rgba(139, 92, 246, 0.12), transparent 70%), radial-gradient(50% 45% at 0% 90%, rgba(34, 211, 238, 0.07), transparent 70%)`,
          }}
        />
        <div className="absolute inset-0 grid-bg opacity-20 [mask-image:radial-gradient(80%_70%_at_50%_0%,black,transparent)]" />
      </div>
      <GameStateSceneMount
        players={players.filter((item) => item.connected !== false).map((item) => item.color)}
        phase={countdown ? 'countdown' : urgent ? 'urgent' : answeredValue !== null ? 'locked' : 'playing'}
      />

      {/* HUD header */}
      <header className="relative z-20 border-b border-white/[0.06] bg-[#070A16]/85 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6">
          <div className="flex h-[58px] items-center justify-between gap-3 sm:h-[64px]">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <span className="inline-flex shrink-0 items-center gap-2" aria-label="Office Arena">
                <LogoMark className="h-7 w-7 sm:h-8 sm:w-8" />
                <span className="hidden font-display text-[16px] font-bold tracking-[-0.045em] text-white sm:inline">
                  Office<span className="text-white/50">Arena</span>
                </span>
              </span>
              <span className="hidden h-5 w-px bg-white/12 sm:block" aria-hidden="true" />
              <span
                className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: game.accentSoft }}
              >
                <GameIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{game.name}</span>
              </span>
              {isHost && (
                <span className="hidden items-center gap-1 rounded-full border border-amber-300/20 bg-amber-400/[0.08] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-amber-200 xl:inline-flex">
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  Host
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <RealtimeConnectionPill />
              <div className="flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.04] p-1 pr-3">
                <AvatarBadge avatar={player.avatar} size="xs" />
                <div className="min-w-0 leading-none">
                  <p className="max-w-[84px] truncate text-[12px] font-semibold text-white sm:max-w-[150px] sm:text-[13px]">
                    {player.name}
                  </p>
                  <p className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-400 sm:text-[9.5px]">
                    {formatScore(player.score)} pts
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pb-3 sm:gap-4">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: rounds }, (_, index) => {
                const done = index < roundIndex;
                const current = index === roundIndex;
                return (
                  <span
                    key={index}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      current ? 'w-6' : 'w-1.5',
                      done ? 'bg-cyan-300/80' : current ? 'bg-white' : 'bg-white/15',
                    )}
                  />
                );
              })}
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Round <span className="text-white">{roundIndex + 1}</span> / {rounds}
            </p>

            <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
              <span className="hidden items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 min-[430px]:inline-flex">
                <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                {Math.min(answeredCount, players.length)}/{players.length} in
              </span>
              <div
                role="timer"
                aria-label={countdown ? `Round starts in ${secondsLeft} seconds` : `${secondsLeft} seconds remaining`}
                className={cn(
                  'flex items-center gap-1.5 rounded-[12px] border px-2.5 py-1.5 transition-colors duration-300',
                  urgent
                    ? 'border-rose-400/45 bg-rose-500/[0.14] text-rose-100'
                    : warning
                      ? 'border-amber-300/35 bg-amber-400/[0.1] text-amber-100'
                      : 'border-cyan-300/25 bg-cyan-400/[0.07] text-cyan-50',
                )}
              >
                <Clock3
                  className={cn('h-4 w-4', urgent && !reduced && 'animate-pulse')}
                  aria-hidden="true"
                />
                <span className="font-mono text-[20px] font-bold leading-none tabular-nums tracking-[-0.02em] sm:text-[22px]">
                  {String(secondsLeft).padStart(2, '0')}
                </span>
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] opacity-70">
                  {countdown ? 'starts' : 'sec'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Round timer bar */}
        <div className="h-[3px] w-full bg-white/[0.05]" aria-hidden="true">
          <div
            className={cn(
              'h-full rounded-r-full transition-[width,background-color] duration-150 ease-linear',
              urgent
                ? 'bg-gradient-to-r from-rose-500 via-rose-400 to-amber-300'
                : warning
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-200'
                  : 'bg-gradient-to-r from-violet-500 via-blue-400 to-cyan-300',
            )}
            style={{ width: `${Math.max(0, Math.min(100, fraction * 100))}%` }}
          />
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 pb-6 pt-4 sm:px-6 sm:pt-5 lg:flex-row lg:gap-6">
        <section className="min-w-0 flex-1" aria-label="Current challenge">
          {/* Compact live strip (below desktop) */}
          <div className="mb-3.5 flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:hidden" aria-label="Players">
            {ranked.map((item) => {
              const isMe = item.id === me;
              const locked = Boolean(answers[item.id]) || (isMe && Boolean(pendingLock));
              return (
                <div
                  key={item.id}
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-2.5',
                    isMe
                      ? 'border-cyan-300/25 bg-cyan-400/[0.07]'
                      : 'border-white/[0.07] bg-white/[0.03]',
                  )}
                >
                  <AvatarBadge avatar={item.avatar} size="xs" glow={false} />
                  <span className="max-w-[76px] truncate text-[12px] font-semibold text-slate-200">
                    {item.name}
                  </span>
                  <span className="font-mono text-[11px] font-bold tabular-nums text-white">
                    {formatScore(item.score)}
                  </span>
                  <span
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded-full',
                      locked
                        ? 'bg-emerald-400 text-emerald-950'
                        : 'border border-white/15 text-transparent',
                    )}
                    aria-label={locked ? `${item.name} locked in` : `${item.name} is thinking`}
                  >
                    {locked && <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden="true" />}
                  </span>
                </div>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={roundKey}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.985 }}
              transition={{ duration: reduced ? 0.12 : 0.32, ease: EASE }}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <p
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: game.accentSoft }}
                >
                  // Round {roundIndex + 1} · {game.shortName}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <Zap className="h-3 w-3 text-amber-200" aria-hidden="true" />
                  100–150 pts<span className="hidden sm:inline"> · speed bonus</span>
                </span>
              </div>

              {countdown && (
                <p className="mb-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] px-3 py-2 text-center font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-100" role="status" aria-live="polite">
                  Arena activates in {countdownSeconds}… get ready
                </p>
              )}

              {!challenge || !gameState ? (
                <div className="glass-deep rounded-[26px] p-8 text-center">
                  <p className="font-display text-[20px] font-semibold text-white">
                    Loading this round&apos;s challenge…
                  </p>
                  <p className="mt-2 text-[13px] text-slate-400">
                    If this sticks, wait for the host to move things along.
                  </p>
                </div>
              ) : challenge.type === 'quiz' ? (
                <QuizBoard
                  challenge={challenge}
                  answeredValue={answeredValue}
                  expired={expired}
                  canAnswer={!countdown}
                  onAnswer={submit}
                  answeredCount={answeredCount}
                  totalPlayers={players.length}
                />
              ) : challenge.type === 'emoji' ? (
                <EmojiBoard
                  challenge={challenge}
                  answeredValue={answeredValue}
                  expired={expired}
                  canAnswer={!countdown}
                  onAnswer={submit}
                  answeredCount={answeredCount}
                  totalPlayers={players.length}
                />
              ) : (
                <ScrambleBoard
                  challenge={challenge}
                  answeredValue={answeredValue}
                  expired={expired}
                  canAnswer={!countdown}
                  onAnswer={submit}
                  answeredCount={answeredCount}
                  totalPlayers={players.length}
                />
              )}

              <p className="mt-4 flex items-start justify-center gap-1.5 px-2 text-center text-[11.5px] leading-relaxed text-slate-500">
                {isHost ? (
                  <>
                    <Crown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200/80" aria-hidden="true" />
                    <span>
                      You&apos;re hosting — the server closes this round at the deadline or when everyone locks in.
                    </span>
                  </>
                ) : (
                  <>
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                    <span>Faster correct answers earn a bigger speed bonus.</span>
                  </>
                )}
              </p>
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Desktop live standings */}
        <aside className="hidden w-[252px] shrink-0 lg:block xl:w-[282px]" aria-label="Live standings">
          <Scoreboard
            ranked={ranked}
            me={me}
            answers={answers}
            pendingMeRound={pendingLock ? pendingLock.roundIndex : null}
            roundIndex={roundIndex}
            rounds={rounds}
            answeredCount={answeredCount}
            totalPlayers={players.length}
          />
        </aside>
      </main>
    </div>
  );
}
