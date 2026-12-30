'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Copy,
  Crown,
  LoaderCircle,
  RotateCcw,
  Shuffle,
  Smile,
  Sparkles,
  Trophy,
  Users,
  UserRound,
  Zap,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { Button } from '@/components/ui/Button';
import { PodiumStage, type StageEntry } from '@/components/results/PodiumStage';
import { RoundHistoryStrip } from '@/components/results/RoundHistoryStrip';
import { buildStandings, StandingsTable, type StandingsRow } from '@/components/results/StandingsTable';
import { fireConfetti } from '@/lib/confetti';
import {
  GAMES,
} from '@/lib/game-catalog';
import { getRoundRanking, getTournamentPodium } from '@/lib/room-logic';
import { toast } from '@/lib/store/uiStore';
import { sendArenaCommand } from '@/lib/realtime/client';
import { useRecordMatch } from '@/hooks/useRecordMatch';
import type { GameId, Player, Room, RoundResult } from '@/lib/types';
import {
  cn,
  copyText,
  formatResponseTime,
  formatRoomCode,
  formatScore,
  makeInviteUrl,
} from '@/lib/utils';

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

function roundTitle(round: RoundResult) {
  const challenge = round.publicChallenge;
  if (!challenge) return 'Challenge';
  if (challenge.type === 'quiz') return challenge.prompt;
  if (challenge.type === 'emoji') return `Decode ${challenge.parts.join(' ')}`;
  return `Unscramble ${challenge.scrambled.split('').join(' ')}`;
}

function buildResultText(room: Room, rows: StandingsRow[]) {
  const game = GAMES[room.settings.gameId];
  const champion = rows[0];
  const lines = [
    `Office Arena — ${game.name} final results`,
    `Room ${formatRoomCode(room.code)} · ${room.players.length} players · ${room.history.length} rounds`,
    '',
    ...rows.map(
      (row) =>
        `${row.rank}. ${row.player.name} — ${formatScore(row.player.score)} pts (${row.wins} ${
          row.wins === 1 ? 'round win' : 'round wins'
        }, ${row.accuracy}% accuracy)`,
    ),
  ];
  if (champion && champion.player.score > 0) {
    lines.push('', `Champion: ${champion.player.name} with ${formatScore(champion.player.score)} pts.`);
  }
  lines.push('', 'Played on Office Arena.');
  return lines.join('\n');
}

/** Expandable breakdown of one round's answers and points. */
function RoundResultCard({
  round,
  room,
  me,
  defaultOpen,
}: {
  round: RoundResult;
  room: Room;
  me: string;
  defaultOpen: boolean;
}) {
  const game = GAMES[round.gameId];
  const GameIcon = GAME_ICONS[round.gameId];
  const challenge = round.publicChallenge;
  const answer = round.answerLabel ?? null;
  const ranked = getRoundRanking(round, room.players);
  const topPoints = round.results.reduce((max, result) => Math.max(max, result.points), 0);
  const singleWinner =
    round.winnerIds.length === 1
      ? room.players.find((player) => player.id === round.winnerIds[0]) ?? null
      : null;

  return (
    <details
      open={defaultOpen}
      className="group rounded-[18px] border border-white/[0.07] bg-white/[0.022] transition-colors open:border-white/[0.11] open:bg-white/[0.035]"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 outline-none transition-colors hover:bg-white/[0.025] focus-visible:ring-2 focus-visible:ring-cyan-300/70 [&::-webkit-details-marker]:hidden">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border font-mono text-[12px] font-bold"
          style={{
            color: game.accentSoft,
            borderColor: `${game.accent}55`,
            background: `${game.accent}1f`,
          }}
        >
          {round.roundNumber}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold leading-snug text-white">
            <span className="truncate">{roundTitle(round)}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-slate-500">
            <GameIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            {game.name} ·{' '}
            {singleWinner
              ? `${singleWinner.name} won`
              : round.winnerIds.length > 1
                ? `Tie between ${round.winnerIds.length} players`
                : 'No winner'}
            {topPoints > 0 ? ` · top +${topPoints}` : ''}
          </p>
        </div>
        {singleWinner && <AvatarBadge avatar={singleWinner.avatar} size="xs" glow={false} />}
        <ChevronDown
          className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="border-t border-white/[0.06] px-3 pb-3.5 pt-3">
        {challenge && answer && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[13px] border border-white/[0.06] bg-[#070B18]/70 px-3 py-2 text-[12px]">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Answer
            </span>
            <span className="font-semibold text-white">
              {challenge.type === 'emoji' ? `${challenge.parts.join(' ')} = ` : ''}
              {answer}
            </span>
            {challenge.type === 'quiz' && (
              <span className="min-w-0 flex-1 truncate text-slate-500">— {challenge.prompt}</span>
            )}
            {challenge.type === 'scramble' && (
              <span className="min-w-0 flex-1 truncate text-slate-500">— {challenge.hint}</span>
            )}
          </div>
        )}

        <ol className="mt-2.5 space-y-1">
          {ranked.map(({ player: p, result: r, rank }) => {
            const isMe = r.playerId === me;
            const display = r.answer === null ? 'No answer' : challenge?.type === 'quiz' && typeof r.answer === 'number' ? challenge.options[r.answer] ?? '—' : String(r.answer);
            return (
              <li
                key={r.playerId}
                className={cn(
                  'flex items-center gap-2.5 rounded-[11px] px-2 py-1.5 text-[12px]',
                  isMe && 'bg-cyan-400/[0.06]',
                )}
              >
                <span className="w-4 shrink-0 text-center font-mono text-[10.5px] font-bold tabular-nums text-slate-500">
                  {rank}
                </span>
                <AvatarBadge avatar={p?.avatar ?? 0} size="xs" glow={false} />
                <span className="min-w-0 flex-1 truncate font-medium text-slate-200">
                  {p?.name ?? 'Player'}
                </span>
                <span
                  className={cn(
                    'hidden max-w-[170px] truncate text-[11px] sm:block',
                    r.correct ? 'text-emerald-300' : 'text-slate-500',
                  )}
                >
                  {r.correct
                    ? `Correct · ${formatResponseTime(r.responseMs)}`
                    : r.answer !== null
                      ? `“${truncateText(display, 20)}”`
                      : 'No answer'}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  {r.correct && <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />}
                  <span
                    className={cn(
                      'w-11 text-right font-mono text-[12px] font-bold tabular-nums',
                      r.points > 0 ? 'text-white' : 'text-slate-600',
                    )}
                  >
                    +{r.points}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </details>
  );
}

export function TournamentView({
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
  const reduced = useReducedMotion();
  const game = GAMES[room.settings.gameId];
  const rounds = room.settings.rounds;

  const [restarting, setRestarting] = useState(false);
  const [copied, setCopied] = useState(false);
  const firedRef = useRef<string | null>(null);

  useRecordMatch(room, me);

  const standings = useMemo(
    () => buildStandings(room.players, room.history),
    [room.players, room.history],
  );
  const podium = useMemo<StageEntry[]>(
    () =>
      getTournamentPodium(room.players, room.history).map((entry) => ({
        ...entry,
        avatar: entry.avatar,
      })),
    [room.players, room.history],
  );

  const championRow = standings[0] ?? null;
  const champion = championRow?.player ?? null;
  const hasScores = Boolean(champion && champion.score > 0);
  const iAmChampion = Boolean(champion && champion.id === me && hasScores);
  const tiedOnPoints = Boolean(
    hasScores && standings[1] && standings[1].player.score === champion?.score,
  );
  const myStanding = standings.find((row) => row.player.id === me) ?? null;
  const hostName = room.players.find((item) => item.id === room.hostId)?.name ?? 'the host';
  const confettiKey = `${room.code}:${room.finishedAt ?? 0}`;

  // Champion celebration — one tasteful multi-burst on arrival.
  useEffect(() => {
    if (!hasScores) return;
    if (firedRef.current === confettiKey) return;
    firedRef.current = confettiKey;
    const timer = window.setTimeout(() => {
      void fireConfetti('champion');
    }, 520);
    return () => window.clearTimeout(timer);
  }, [hasScores, confettiKey]);

  if (!champion || !championRow || room.history.length === 0) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#080B18] px-6 text-center">
        <div>
          <p className="font-display text-[22px] font-semibold text-white">No results yet.</p>
          <p className="mt-2 text-[13.5px] text-slate-400">
            This room hasn&apos;t finished a tournament. Head back home to start one.
          </p>
          <Button className="mt-5" onClick={() => router.push('/')}>
            Back to home
          </Button>
        </div>
      </div>
    );
  }

  async function handleCopy() {
    const ok = await copyText(buildResultText(room, standings));
    if (ok) {
      setCopied(true);
      toast('Result copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      toast('Copy failed — try selecting the standings manually.', 'error');
    }
  }

  function handlePlayAgain() {
    if (restarting) return;
    setRestarting(true);
    void sendArenaCommand('game:rematch', { code: room.code })
      .catch((error) => toast(error instanceof Error ? error.message : 'Could not reopen the lobby.', 'error'))
      .finally(() => setRestarting(false));
  }

  let headline: React.ReactNode;
  let subline: string;
  if (iAmChampion) {
    headline = (
      <>
        You are the{' '}
        <span className="bg-gradient-to-r from-amber-100 via-amber-200 to-cyan-200 bg-clip-text text-transparent">
          office champion!
        </span>
      </>
    );
    subline = `You held the top spot with ${formatScore(champion.score)} pts, ${championRow.wins} ${
      championRow.wins === 1 ? 'round win' : 'round wins'
    } and ${championRow.accuracy}% accuracy. Print the screenshot for the group chat.`;
  } else if (hasScores) {
    headline = (
      <>
        <span className="bg-gradient-to-r from-amber-100 via-amber-200 to-cyan-200 bg-clip-text text-transparent">
          {champion.name}
        </span>{' '}
        takes the crown!
      </>
    );
    subline = `${champion.name} finished on ${formatScore(champion.score)} pts after ${room.history.length} ${
      room.history.length === 1 ? 'round' : 'rounds'
    }${tiedOnPoints ? ', edging it on the tiebreaker' : ''}. ${
      myStanding
        ? `You finished ${ordinal(myStanding.rank)} of ${room.players.length} with ${formatScore(myStanding.player.score)} pts.`
        : ''
    }`.trim();
  } else {
    headline = 'A bruiser of a match — nobody scored.';
    subline = `Not a single correct answer across ${room.history.length} ${
      room.history.length === 1 ? 'round' : 'rounds'
    } — legendary in its own way. Run it back with a friendlier room.`;
  }

  return (
    <div className="game-world game-world--tournament relative min-h-dvh overflow-x-clip bg-[#080B18]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(65%_42%_at_50%_0%,rgba(251,191,36,0.14),transparent_70%),radial-gradient(45%_40%_at_6%_35%,rgba(139,92,246,0.16),transparent_70%),radial-gradient(45%_40%_at_94%_35%,rgba(34,211,238,0.12),transparent_70%)]" />
        <div className="absolute inset-0 grid-bg opacity-20 [mask-image:radial-gradient(80%_55%_at_50%_0%,black,transparent)]" />
      </div>

      <AppHeader
        label={`${game.name} · Final results`}
        right={
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />
            Room <span className="text-slate-100">{formatRoomCode(room.code)}</span>
          </span>
        }
      />

      <main id="main" className="relative z-10 pb-36">
        {/* Champion announcement */}
        <section className="container-wide pt-8 text-center sm:pt-11" aria-labelledby="champion-headline">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                Tournament complete
              </span>
              <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                {rounds} rounds · {room.players.length} players · {game.name}
              </span>
            </div>

            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.12 }}
              className="relative mx-auto mt-5 flex h-[68px] w-[68px] items-center justify-center"
            >
              <span
                className={cn(
                  'absolute inset-0 rounded-[24px] blur-xl',
                  hasScores ? 'bg-amber-400/30' : 'bg-violet-500/30',
                )}
                aria-hidden="true"
              />
              <span
                className={cn(
                  'relative flex h-[64px] w-[64px] items-center justify-center rounded-[22px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]',
                  hasScores
                    ? 'border-amber-300/40 bg-[linear-gradient(160deg,rgba(251,191,36,0.32),rgba(12,17,36,0.92))] text-amber-200 shadow-[0_22px_50px_-22px_rgba(251,191,36,0.85)]'
                    : 'border-violet-300/30 bg-[linear-gradient(160deg,rgba(139,92,246,0.3),rgba(12,17,36,0.92))] text-violet-200',
                )}
                aria-hidden="true"
              >
                {hasScores ? <Crown className="h-7 w-7" /> : <Sparkles className="h-7 w-7" />}
              </span>
            </motion.div>

            <h1
              id="champion-headline"
              className="mx-auto mt-4 max-w-[920px] text-balance font-display text-[34px] font-semibold leading-[1.03] tracking-[-0.045em] text-white sm:text-[48px] lg:text-[56px]"
            >
              {headline}
            </h1>
            <p className="mx-auto mt-3.5 max-w-[640px] text-[15px] leading-[1.65] text-slate-400 sm:text-[16px]">
              {subline}
            </p>

            {myStanding && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold',
                    iAmChampion
                      ? 'border-amber-300/35 bg-amber-400/[0.12] text-amber-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-200',
                  )}
                >
                  {iAmChampion ? (
                    <Crown className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
                  ) : (
                    <Trophy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  )}
                  You finished {ordinal(myStanding.rank)} of {room.players.length}
                  <span className="font-mono text-[11px] text-slate-400">
                    · {formatScore(myStanding.player.score)} pts
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-semibold text-slate-300">
                  <Zap className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  {myStanding.wins} round {myStanding.wins === 1 ? 'win' : 'wins'} ·{' '}
                  {myStanding.accuracy}% accuracy
                </span>
              </div>
            )}
          </motion.div>
        </section>

        {/* Podium stage */}
        <div className="container-wide mt-7 max-w-[1180px] lg:mt-8">
          <PodiumStage entries={podium} mode="tournament" />
        </div>

        <div className="container-wide mt-5 grid max-w-[1180px] items-start gap-5 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          {/* Final standings */}
          <section
            className="glass-deep overflow-hidden rounded-[26px]"
            aria-labelledby="final-standings-title"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-4 sm:px-5">
              <div>
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Full time
                </p>
                <h2
                  id="final-standings-title"
                  className="mt-1 font-display text-[19px] font-semibold tracking-[-0.025em] text-white"
                >
                  Final standings
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                {room.players.length} players
              </span>
            </div>
            <StandingsTable rows={standings} me={me} detailed delayBase={0.25} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-3.5 text-[11.5px] text-slate-500 sm:px-5">
              <span>Ties break on round wins, then accuracy, then average speed.</span>
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 transition hover:text-cyan-200"
              >
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                View your profile
              </Link>
            </div>
          </section>

          {/* Timeline + round-by-round */}
          <div className="flex min-w-0 flex-col gap-5">
            <div className="glass-deep rounded-[26px] p-4 sm:p-5">
              <RoundHistoryStrip room={room} wrap />
            </div>

            <section
              className="glass-deep rounded-[26px] p-4 sm:p-5"
              aria-labelledby="round-results-title"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-violet-300">
                    Every point, every round
                  </p>
                  <h2
                    id="round-results-title"
                    className="mt-1 font-display text-[18px] font-semibold tracking-[-0.025em] text-white"
                  >
                    Round-by-round results
                  </h2>
                </div>
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Tap to expand
                </span>
              </div>

              <div className="mt-3.5 space-y-2">
                {[...room.history]
                  .sort((a, b) => b.roundNumber - a.roundNumber)
                  .map((round, index) => (
                    <RoundResultCard
                      key={round.roundNumber}
                      round={round}
                      room={room}
                      me={me}
                      defaultOpen={index === 0}
                    />
                  ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 sm:px-6 sm:pb-[max(16px,env(safe-area-inset-bottom))]">
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 -top-8 bg-gradient-to-t from-[#080B18] via-[#080B18]/80 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[820px]">
          <div className="glass-deep flex flex-col gap-2.5 rounded-[24px] border-white/12 p-3 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.95)] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pl-5">
            {isHost ? (
              <>
                <div className="flex min-w-0 items-center gap-3 px-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.04] text-amber-200">
                    <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-white">
                      Rematch, anyone?
                    </p>
                    <p className="mt-0.5 hidden truncate text-[11.5px] text-slate-400 sm:block">
                      Resets the scoreboard and keeps everyone in the lobby. Copy the result first
                      if you want bragging-rights receipts.
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => void handleCopy()}
                    icon={
                      copied ? (
                        <Check className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4 text-slate-300" aria-hidden="true" />
                      )
                    }
                    className="h-[54px] flex-1 rounded-[17px] px-4 sm:flex-none"
                  >
                    {copied ? 'Copied' : 'Copy result'}
                  </Button>
                  <Button
                    size="xl"
                    loading={restarting}
                    onClick={handlePlayAgain}
                    icon={
                      !restarting ? (
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      ) : undefined
                    }
                    className="h-[54px] flex-1 rounded-[17px] px-6 text-[15.5px] sm:flex-none sm:min-w-[168px]"
                  >
                    Play Again
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex min-w-0 flex-1 items-center gap-3 px-2 py-1">
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                    <span className="absolute inset-0 rounded-full border border-white/10" aria-hidden="true" />
                    <span
                      className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-amber-300/80"
                      aria-hidden="true"
                    />
                    <LoaderCircle className="hidden h-4 w-4" aria-hidden="true" />
                    <Trophy className="h-4 w-4 text-amber-200" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 text-left">
                    <p className="text-[13.5px] font-semibold text-white">
                      Waiting for {hostName} to set up a rematch…
                    </p>
                    <p className="mt-0.5 hidden text-[11.5px] text-slate-400 sm:block">
                      Your stats are saved to this browser&apos;s profile. The room reopens
                      automatically when the host hits Play Again.
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-400 sm:hidden">
                      Saved to your profile. Room reopens when the host restarts.
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => void handleCopy()}
                  icon={
                    copied ? (
                      <Check className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 text-slate-300" aria-hidden="true" />
                    )
                  }
                  className="h-[52px] w-full shrink-0 rounded-[17px] px-5 sm:w-auto"
                >
                  {copied ? 'Copied' : 'Copy result'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
