'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock3,
  Crown,
  Play,
  Shuffle,
  Smile,
  Sparkles,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { PodiumStage, type StageEntry } from '@/components/results/PodiumStage';
import { RoundHistoryStrip } from '@/components/results/RoundHistoryStrip';
import { buildStandings, StandingsTable } from '@/components/results/StandingsTable';
import { fireConfetti } from '@/lib/confetti';
import {
  GAMES,
  getSpeedTier,
} from '@/lib/game-catalog';
import { getRoundRanking } from '@/lib/room-logic';
import { toast } from '@/lib/store/uiStore';
import { sendArenaCommand } from '@/lib/realtime/client';
import { useRecordMatch } from '@/hooks/useRecordMatch';
import type { GameId, Player, Room, RoundResult } from '@/lib/types';
import { cn, formatResponseTime, formatRoomCode } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

const GAME_ICONS: Record<GameId, typeof Zap> = {
  'speed-quiz': Zap,
  'guess-emoji': Smile,
  'word-scramble': Shuffle,
};

function ordinal(value: number) {
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

function truncateText(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Reveal card: what the correct answer was and how the room did. */
function CorrectAnswerCard({
  round,
  challenge,
  answer,
}: {
  round: RoundResult;
  challenge: NonNullable<RoundResult['publicChallenge']>;
  answer: string;
}) {
  const game = GAMES[round.gameId];
  const correctCount = round.results.filter((result) => result.correct).length;
  const total = round.results.length;

  return (
    <section
      className="glass-deep relative overflow-hidden rounded-[26px] p-5 sm:p-6"
      aria-labelledby="correct-answer-title"
    >
      <div
        className="pointer-events-none absolute inset-x-8 top-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${game.accentSoft}, transparent)` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full blur-3xl"
        style={{ background: `rgba(${game.accentRgb}, 0.18)` }}
        aria-hidden="true"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: game.accentSoft }}
        >
          The correct answer
        </p>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          {game.name} · Round {round.roundNumber}
        </span>
      </div>

      <h2 id="correct-answer-title" className="sr-only">
        Correct answer reveal
      </h2>

      <div className="relative mt-4">
        {challenge.type === 'quiz' ? (
          <div>
            <p className="text-[13.5px] leading-relaxed text-slate-400">{challenge.prompt}</p>
            <p className="mt-2 font-display text-[24px] font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[28px]">
              {answer}
            </p>
          </div>
        ) : challenge.type === 'emoji' ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="flex items-center gap-2 text-[34px] leading-none sm:text-[40px]">
              {challenge.parts.map((part, index) => (
                <span
                  key={`${challenge.id}-part-${index}`}
                  className="flex h-[58px] w-[58px] items-center justify-center rounded-[18px] border border-white/[0.1] bg-white/[0.045] sm:h-[64px] sm:w-[64px]"
                  aria-hidden="true"
                >
                  {part}
                </span>
              ))}
              <span className="px-0.5 font-display text-[24px] font-semibold text-slate-500" aria-hidden="true">
                =
              </span>
            </div>
            <p className="font-display text-[24px] font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[28px]">
              {answer}
            </p>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="rounded-[12px] border border-cyan-300/25 bg-cyan-400/10 px-3 py-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.22em] text-cyan-100">
                {challenge.scrambled.split('').join(' ')}
              </span>
              <ArrowRight className="hidden h-4 w-4 text-slate-600 sm:block" aria-hidden="true" />
              <span className="font-display text-[24px] font-semibold uppercase leading-tight tracking-[0.06em] text-white sm:text-[28px]">
                {answer}
              </span>
            </div>
            <p className="mt-2.5 flex items-start gap-1.5 text-[12.5px] leading-relaxed text-slate-400">
              <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              Hint: {challenge.hint}
            </p>
          </div>
        )}
      </div>

      <div className="relative mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-3.5 text-[12px] text-slate-400">
        <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        {correctCount === 0 ? (
          <span>Nobody in the room got this one.</span>
        ) : correctCount === total ? (
          <span>Clean sweep — all {total} players nailed it.</span>
        ) : (
          <span>
            <span className="font-semibold text-slate-200">
              {correctCount} of {total}
            </span>{' '}
            players got it right.
          </span>
        )}
      </div>
    </section>
  );
}

export function ResultsView({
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
  const router = useRouter();
  const rounds = room.settings.rounds;
  const game = GAMES[room.settings.gameId];
  const GameIcon = GAME_ICONS[room.settings.gameId];
  const round = room.history[room.history.length - 1] ?? null;

  const [advancing, setAdvancing] = useState(false);
  const firedRef = useRef<string | null>(null);

  useRecordMatch(room, me);

  const ranked = useMemo(
    () => (round ? getRoundRanking(round, room.players) : []),
    [round, room.players],
  );
  const overall = useMemo(
    () => buildStandings(room.players, room.history),
    [room.players, room.history],
  );
  const podium = useMemo<StageEntry[]>(
    () =>
      ranked.slice(0, 3).map((row) => ({
        rank: row.rank,
        name: row.player?.name ?? 'Player',
        color: row.player?.color ?? '#8B5CF6',
        avatar: row.player?.avatar ?? 0,
        score: row.result.points,
      })),
    [ranked],
  );

  const roundKey = round ? `${room.code}:${room.settings.gameId}:${round.roundNumber}:${round.startedAt}` : '';

  // One tasteful burst when a round winner is revealed.
  useEffect(() => {
    if (!round || round.winnerIds.length === 0) return;
    if (firedRef.current === roundKey) return;
    firedRef.current = roundKey;
    const timer = window.setTimeout(() => {
      void fireConfetti(round.winnerIds.includes(me) ? 'podium' : 'round');
    }, 420);
    return () => window.clearTimeout(timer);
  }, [round, roundKey, me]);

  if (!round) {
    return null;
  }

  const isFinalRound = round.roundNumber >= rounds;
  const challenge = round.publicChallenge;
  const answer = round.answerLabel ?? null;

  const durationMs = room.settings.roundDuration * 1000;
  const winners = ranked.filter((row) => round.winnerIds.includes(row.result.playerId));
  const soleWinner = winners.length === 1 ? winners[0] : null;
  const iWon = round.winnerIds.includes(me);
  const topPoints = round.results.reduce((max, result) => Math.max(max, result.points), 0);
  const myRow = ranked.find((row) => row.result.playerId === me) ?? null;
  const hostName = room.players.find((item) => item.id === room.hostId)?.name ?? 'the host';

  let headline: string;
  let subline: string;
  if (soleWinner) {
    headline = iWon
      ? `You take Round ${round.roundNumber}!`
      : `${soleWinner.player?.name ?? 'Player'} takes Round ${round.roundNumber}!`;
    subline = `${soleWinner.player?.name ?? 'Player'} led the pack with ${soleWinner.result.points} pts${
      soleWinner.result.responseMs !== null
        ? ` in ${formatResponseTime(soleWinner.result.responseMs)}`
        : ''
    }.${isFinalRound ? ' The final standings are locked in.' : ' Next round is loading up.'}`;
  } else if (winners.length > 1) {
    headline = winners.length === 2 ? "It's a photo finish!" : 'What a tie!';
    subline = `${winners
      .map((row) => row.player?.name ?? 'Player')
      .join(', ')} split the top score at ${topPoints} pts. Bragging rights stay shared — for now.`;
  } else {
    headline = 'Nobody cracked that one.';
    subline = `A full-room stump${answer ? ` — the answer was “${answer}”` : ''}. Shake it off and go again.`;
  }

  const topOverall = overall.slice(0, 5);
  const myOverall = overall.find((row) => row.player.id === me) ?? null;
  const overallRows =
    myOverall && myOverall.rank > 5 ? [...topOverall, myOverall] : topOverall;

  function handleAdvance() {
    if (advancing || !round) return;
    setAdvancing(true);
    void sendArenaCommand('round:advance', { code: room.code })
      .catch((error) => toast(error instanceof Error ? error.message : 'Could not advance the round.', 'error'))
      .finally(() => setAdvancing(false));
  }

  return (
    <div className="game-world game-world--results relative min-h-dvh overflow-x-clip bg-[#080B18]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(70% 45% at 50% 0%, rgba(${game.accentRgb}, 0.16), transparent 70%), radial-gradient(45% 40% at 100% 30%, rgba(139, 92, 246, 0.1), transparent 70%), radial-gradient(45% 40% at 0% 55%, rgba(34, 211, 238, 0.07), transparent 70%)`,
          }}
        />
        <div className="absolute inset-0 grid-bg opacity-20 [mask-image:radial-gradient(80%_55%_at_50%_0%,black,transparent)]" />
      </div>

      <AppHeader
        label={`${game.name} · Round results`}
        right={
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: game.accentSoft }}
              aria-hidden="true"
            />
            Room <span className="text-slate-100">{formatRoomCode(room.code)}</span>
          </span>
        }
      />

      <main id="main" className="relative z-10 pb-36">
        {/* Winner announcement */}
        <section className="container-wide pt-8 text-center sm:pt-11" aria-labelledby="round-headline">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                {isFinalRound ? 'Final round' : 'Round complete'} · {round.roundNumber} of {rounds}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: game.accentSoft }}>
                <GameIcon className="h-3 w-3" aria-hidden="true" />
                {game.shortName}
              </span>
            </div>

            <h1
              id="round-headline"
              className={cn(
                'mx-auto mt-4 max-w-[900px] text-balance font-display text-[34px] font-semibold leading-[1.03] tracking-[-0.045em] sm:text-[46px] lg:text-[54px]',
                iWon
                  ? 'bg-gradient-to-r from-amber-100 via-amber-200 to-cyan-200 bg-clip-text text-transparent'
                  : 'text-white',
              )}
            >
              {headline}
            </h1>
            <p className="mx-auto mt-3.5 max-w-[620px] text-[15px] leading-[1.65] text-slate-400 sm:text-[16px]">
              {subline}
            </p>

            {myRow && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold',
                    myRow.result.correct
                      ? 'border-emerald-400/30 bg-emerald-500/[0.09] text-emerald-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300',
                  )}
                >
                  {myRow.result.correct ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : myRow.result.answer !== null ? (
                    <X className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                  ) : (
                    <Clock3 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  )}
                  {myRow.result.correct
                    ? `You scored +${myRow.result.points} pts`
                    : myRow.result.answer !== null
                      ? 'You missed this one'
                      : 'No answer this round'}
                  {myRow.result.correct && myRow.result.responseMs !== null && (
                    <span className="text-emerald-200/70">
                      · {formatResponseTime(myRow.result.responseMs)}
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-semibold text-slate-300">
                  <Trophy className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
                  {ordinal(myRow.rank)} place this round
                </span>
              </div>
            )}
          </motion.div>
        </section>

        <div className="container-wide mt-7 grid max-w-[1360px] items-start gap-5 lg:mt-9 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] xl:gap-6">
          {/* Left column */}
          <div className="flex min-w-0 flex-col gap-5">
            <PodiumStage entries={podium} mode="round" />

            {challenge && answer && (
              <CorrectAnswerCard round={round} challenge={challenge} answer={answer} />
            )}
          </div>

          {/* Right column */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Round leaderboard */}
            <section
              className="glass-deep overflow-hidden rounded-[26px]"
              aria-labelledby="round-board-title"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
                <div>
                  <p
                    className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: game.accentSoft }}
                  >
                    Round {round.roundNumber} scores
                  </p>
                  <h2
                    id="round-board-title"
                    className="mt-1 font-display text-[18px] font-semibold tracking-[-0.025em] text-white"
                  >
                    This round&apos;s table
                  </h2>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {room.players.length}
                </span>
              </div>

              <ol>
                {ranked.map((row, index) => {
                  const p = row.player;
                  const r = row.result;
                  const isMe = r.playerId === me;
                  const earned = r.points > 0;
                  const display = r.answer === null ? 'No answer' : challenge?.type === 'quiz' && typeof r.answer === 'number' ? challenge.options[r.answer] ?? '—' : String(r.answer);
                  return (
                    <li
                      key={r.playerId}
                      className={cn(
                        'relative grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/[0.045] px-4 py-3 last:border-0 sm:px-5',
                        isMe && 'bg-cyan-400/[0.055]',
                      )}
                    >
                      {isMe && (
                        <span
                          className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-[10px] border font-mono text-[11.5px] font-bold tabular-nums',
                          earned && row.rank === 1
                            ? 'border-amber-300/40 bg-amber-400/[0.16] text-amber-200'
                            : 'border-white/[0.08] bg-white/[0.035] text-slate-400',
                        )}
                        aria-label={`Rank ${row.rank}`}
                      >
                        {row.rank}
                      </span>

                      <div className="flex min-w-0 items-center gap-2.5">
                        <AvatarBadge avatar={p?.avatar ?? 0} size="sm" glow={isMe} />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white">
                            <span className="truncate">{p?.name ?? 'Player'}</span>
                            {isMe && (
                              <span className="shrink-0 rounded-md border border-cyan-300/25 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-cyan-200">
                                You
                              </span>
                            )}
                            {p?.isHost && (
                              <Crown
                                className="h-3.5 w-3.5 shrink-0 text-amber-200/80"
                                aria-label="Host"
                              />
                            )}
                          </p>
                          <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px]">
                            {r.correct ? (
                              <>
                                <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  Correct
                                </span>
                                <span className="text-slate-500">
                                  {formatResponseTime(r.responseMs)} ·{' '}
                                  {r.responseMs !== null
                                    ? getSpeedTier(r.responseMs, durationMs)
                                    : 'Steady'}
                                </span>
                              </>
                            ) : r.answer !== null ? (
                              <span className="inline-flex min-w-0 items-center gap-1 text-rose-300/90">
                                <X className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span className="truncate" title={display}>
                                  {truncateText(display, 24)}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-500">
                                <Clock3 className="h-3 w-3" aria-hidden="true" />
                                No answer
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <AnimatedNumber
                          value={r.points}
                          delay={index * 0.07}
                          className={cn(
                            'font-mono text-[16px] font-bold tabular-nums sm:text-[17px]',
                            earned ? 'text-white' : 'text-slate-500',
                          )}
                        />
                        <span className="ml-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          pts
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* Overall standings */}
            <section
              className="glass-deep overflow-hidden rounded-[26px]"
              aria-labelledby="overall-board-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-4 sm:px-5">
                <div>
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                    Overall
                  </p>
                  <h2
                    id="overall-board-title"
                    className="mt-1 font-display text-[18px] font-semibold tracking-[-0.025em] text-white"
                  >
                    Road to the podium
                  </h2>
                </div>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  After round {round.roundNumber} of {rounds}
                </span>
              </div>
              <StandingsTable rows={overallRows} me={me} delayBase={0.18} />
              {myOverall && myOverall.rank > 5 && (
                <p className="border-t border-white/[0.06] px-4 py-2.5 text-[11px] text-slate-500 sm:px-5">
                  Showing the top 5 plus your row. The full table unlocks on the final podium.
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Round-by-round timeline */}
        <div className="container-wide mt-5 max-w-[1360px] sm:mt-6">
          <div className="glass-deep rounded-[26px] p-4 sm:p-5">
            <RoundHistoryStrip room={room} activeRound={round.roundNumber} />
          </div>
        </div>
      </main>

      {/* Action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 sm:px-6 sm:pb-[max(16px,env(safe-area-inset-bottom))]">
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 -top-8 bg-gradient-to-t from-[#080B18] via-[#080B18]/80 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[780px]">
          <div className="glass-deep flex flex-col gap-2.5 rounded-[24px] border-white/12 p-3 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.95)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pl-5">
            {isHost ? (
              <>
                <div className="flex min-w-0 items-center gap-3 px-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.04] text-cyan-200">
                    {isFinalRound ? (
                      <Trophy className="h-[18px] w-[18px]" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-[18px] w-[18px] fill-current" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-white">
                      {isFinalRound
                        ? 'That was the final round'
                        : `Round ${round.roundNumber + 1} is up next`}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] text-slate-400">
                      {isFinalRound
                        ? 'Crown the champion and reveal the final podium.'
                        : `${room.settings.roundDuration}s · starts for everyone the moment you hit go.`}
                    </p>
                  </div>
                </div>
                <Button
                  size="xl"
                  loading={advancing && isHost}
                  disabled={!isHost}
                  onClick={handleAdvance}
                  className="group h-[54px] w-full shrink-0 rounded-[17px] px-7 text-[15.5px] sm:w-auto sm:min-w-[224px]"
                  icon={
                    !advancing && isHost ? (
                      isFinalRound ? (
                        <Trophy className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      )
                    ) : undefined
                  }
                >
                  {isHost ? (isFinalRound ? 'See Final Results' : `Start Round ${round.roundNumber + 1}`) : 'Waiting for host…'}
                  {!advancing && isHost && (
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  )}
                </Button>
              </>
            ) : (
              <div className="flex w-full items-center gap-3 px-2 py-1.5">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                  <span className="absolute inset-0 rounded-full border border-white/10" aria-hidden="true" />
                  <span
                    className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-300/80"
                    aria-hidden="true"
                  />
                  <Sparkles className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                </span>
                <div className="min-w-0 text-left">
                  <p className="text-[13.5px] font-semibold text-white">
                    Waiting for {hostName} to{' '}
                    {isFinalRound ? 'reveal the final results' : `start Round ${round.roundNumber + 1}`}…
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-slate-400">
                    This screen advances automatically. Keep the tab open.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
