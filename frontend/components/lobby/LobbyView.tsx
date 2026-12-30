'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock3,
  Copy,
  Crown,
  DoorOpen,
  Gamepad2,
  Link2,
  LogOut,
  Pencil,
  Play,
  Plus,
  QrCode,
  Settings2,
  ShieldCheck,
  Shuffle,
  Smile,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { RealtimeConnectionPill } from '@/components/providers/RealtimeConnectionPill';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { InviteModal } from '@/components/lobby/InviteModal';
import { HostSettingsModal } from '@/components/lobby/HostSettingsModal';
import { GAMES } from '@/lib/game-catalog';
import { sanitizeName, validateName } from '@/lib/identity';
import { toast } from '@/lib/store/uiStore';
import { useProfileStore } from '@/lib/store/profileStore';
import { sendArenaCommand } from '@/lib/realtime/client';
import { copyText, formatRoomCode, makeInviteUrl, setJoinedRoomCode } from '@/lib/utils';
import type { Player, Room, RoomSettings } from '@/lib/types';
import { cn } from '@/lib/utils';

const easeOut = [0.22, 1, 0.36, 1] as const;

const GAME_ICONS = {
  'speed-quiz': Zap,
  'guess-emoji': Smile,
  'word-scramble': Shuffle,
} as const;

function RoomCodePlate({
  code,
  onCopy,
}: {
  code: string;
  onCopy: () => void;
}) {
  return (
    <div className="flex flex-col items-center">
      <p className="mb-2.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.24em] text-cyan-200/90">
        Room code · floating pass
      </p>
      <div className="relative">
        <div
          className="pointer-events-none absolute -inset-5 rounded-[34px] bg-[radial-gradient(closest-side,rgba(34,211,238,0.22),transparent_75%)] blur-xl"
          aria-hidden="true"
        />
        <div className="glass-deep relative flex items-center gap-2 rounded-[22px] p-2 shadow-[0_24px_60px_-24px_rgba(34,211,238,0.5),inset_0_1px_0_rgba(255,255,255,0.1)] sm:gap-2.5">
          <div className="flex items-center gap-1.5 sm:gap-2" role="group" aria-label={`Room code ${formatRoomCode(code)}`}>
            {code.split('').map((digit, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="flex h-[46px] w-[34px] items-center justify-center rounded-[12px] border border-white/[0.1] bg-[#070B18]/85 font-mono text-[24px] font-bold leading-none text-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.45),0_0_22px_-12px_rgba(34,211,238,0.7)] min-[390px]:h-[52px] min-[390px]:w-[38px] min-[390px]:text-[27px] sm:h-[58px] sm:w-[46px] sm:rounded-[15px] sm:text-[31px]"
              >
                {digit}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={onCopy}
            aria-label="Copy room code"
            title="Copy room code"
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px] border border-cyan-300/25 bg-cyan-400/[0.09] text-cyan-100 transition hover:border-cyan-300/50 hover:bg-cyan-400/[0.16] active:scale-95 sm:h-[58px] sm:w-[52px] sm:rounded-[15px]"
          >
            <Copy className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function RosterCard({
  room,
  connectedCount,
  me,
  onRenameOpen,
  onInviteOpen,
}: {
  room: Room;
  connectedCount: number;
  me: string;
  onRenameOpen: () => void;
  onInviteOpen: () => void;
}) {
  const openSeats = Math.max(0, room.settings.maxPlayers - room.players.length);
  const ordered = useMemo(
    () => [...room.players].sort((a, b) => a.joinedAt - b.joinedAt),
    [room.players],
  );

  return (
    <section
      aria-labelledby="roster-title"
      className="glass-deep w-full overflow-hidden rounded-[26px] lg:max-w-[326px]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-violet-300/25 bg-violet-400/[0.1] text-violet-200">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="roster-title" className="font-display text-[16px] font-semibold tracking-[-0.02em] text-white">
              Players in the arena
            </h2>
            <p className="mt-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Live roster · join order
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/20 bg-cyan-400/[0.08] px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
          </span>
          {connectedCount} live · {room.players.length}/{room.settings.maxPlayers}
        </span>
      </div>

      <div className="max-h-[330px] overflow-y-auto p-3 no-scrollbar lg:max-h-[calc(100dvh-250px)]">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1" aria-live="polite">
          <AnimatePresence initial={false}>
            {ordered.map((player: Player, index) => {
              const isYou = player.id === me;
              return (
                <motion.li
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 24, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.7 }}
                  className={cn(
                    'relative flex items-center gap-3 overflow-hidden rounded-[16px] border px-2.5 py-2.5',
                    isYou
                      ? 'border-cyan-300/25 bg-cyan-400/[0.065]'
                      : 'border-white/[0.075] bg-white/[0.03]',
                  )}
                >
                  <span
                    className="absolute inset-y-2 left-0 w-[3px] rounded-r-full"
                    style={{ backgroundColor: player.color, boxShadow: `0 0 12px ${player.color}99` }}
                    aria-hidden="true"
                  />
                  <AvatarBadge avatar={player.avatar} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[13.5px] font-semibold text-white">{player.name}</p>
                      {isYou && (
                        <span className="shrink-0 rounded-md border border-cyan-300/25 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] text-cyan-200">
                          You
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-slate-500">
                      <span>Seat {String(index + 1).padStart(2, '0')}</span>
                      {player.isHost ? (
                        <span className="inline-flex items-center gap-1 text-amber-200/90">
                          <Crown className="h-3 w-3" aria-hidden="true" />
                          Host
                        </span>
                      ) : (
                        <span className={player.connected === false ? 'text-amber-300' : 'text-emerald-300/80'}>
                          {player.connected === false ? 'Reconnecting' : 'Connected'}
                        </span>
                      )}
                    </div>
                  </div>
                  {isYou && (
                    <button
                      type="button"
                      onClick={onRenameOpen}
                      aria-label="Change your nickname"
                      title="Change nickname"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        {openSeats > 0 && (
          <button
            type="button"
            onClick={onInviteOpen}
            className="mt-2 flex w-full items-center gap-3 rounded-[16px] border border-dashed border-white/[0.13] bg-white/[0.015] px-3 py-3 text-left transition hover:border-cyan-300/35 hover:bg-cyan-400/[0.045]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-dashed border-white/20 text-slate-500">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-semibold text-slate-300">
                {openSeats} open {openSeats === 1 ? 'seat' : 'seats'}
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-500">Tap to share the code or QR</span>
            </span>
            <UserPlus className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

export function LobbyView({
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
  const game = GAMES[room.settings.gameId];
  const GameIcon = GAME_ICONS[room.settings.gameId];

  const [inviteOpen, setInviteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [renameValue, setRenameValue] = useState(player.name);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const host = room.players.find((item) => item.id === room.hostId) ?? room.players[0];
  const connectedCount = room.players.filter((item) => item.connected !== false).length;
  const openSeats = Math.max(0, room.settings.maxPlayers - room.players.length);

  async function handleCopyCode() {
    const ok = await copyText(room.code);
    if (ok) toast('Room code copied', 'success');
    else toast('Could not copy — read the code aloud instead.', 'error');
  }

  async function handleCopyLink() {
    const ok = await copyText(makeInviteUrl(room.code));
    if (ok) toast('Invite link copied', 'success');
    else toast('Could not copy the link. Try the QR instead.', 'error');
  }

  async function handleStart() {
    if (starting) return;
    setStarting(true);
    try {
      await sendArenaCommand('game:start', { code: room.code });
    } catch (error) {
      setStarting(false);
      toast(error instanceof Error ? error.message : 'The game could not start. Try again.', 'error');
    }
  }

  async function handleSaveSettings(next: RoomSettings) {
    try {
      await sendArenaCommand('room:settings', { code: room.code, settings: next });
      setSettingsOpen(false);
      toast('Arena settings updated', 'success');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Those settings could not be saved.', 'error');
    }
  }

  function openRename() {
    setRenameValue(player.name);
    setRenameError(null);
    setRenameOpen(true);
  }

  async function handleRename() {
    const clean = sanitizeName(renameValue);
    const message = validateName(clean);
    if (message) {
      setRenameError(message);
      return;
    }
    if (clean === player.name) {
      setRenameOpen(false);
      return;
    }
    try {
      await sendArenaCommand('player:rename', { code: room.code, nickname: clean });
      useProfileStore.getState().setIdentity(clean, player.avatar);
      setRenameOpen(false);
      toast('Nickname updated', 'success');
    } catch (error) {
      setRenameError(error instanceof Error ? error.message : 'That nickname is already taken in this arena. Try another.');
    }
  }

  async function handleLeave() {
    try {
      await sendArenaCommand('room:leave', { code: room.code });
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not leave the room cleanly.', 'error');
    }
    setJoinedRoomCode(null);
    setLeaveOpen(false);
    router.push('/');
  }

  return (
    <div className="game-world game-world--lobby relative isolate min-h-dvh overflow-hidden bg-[#070A16] lg:h-dvh">
      {/* Backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=88"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-65"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,10,22,0.88)_0%,rgba(7,10,22,0.48)_38%,rgba(7,10,22,0.48)_62%,rgba(7,10,22,0.88)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(105%_90%_at_50%_46%,transparent_34%,rgba(5,8,18,0.58)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070A16]/90 via-[#070A16]/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#070A16] via-[#070A16]/65 to-transparent" />
      </div>

      <AppHeader
        overlay
        brandHref={null}
        label={`${game.name} · Lobby`}
        right={
          <div className="flex items-center gap-2">
            <RealtimeConnectionPill />
            <button
              type="button"
              onClick={() => setLeaveOpen(true)}
              aria-label="Leave room"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-[12.5px] font-semibold text-slate-200 transition hover:border-rose-400/35 hover:bg-rose-500/10 hover:text-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden min-[400px]:inline">Leave</span>
            </button>
          </div>
        }
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1480px] flex-1 flex-col px-4 pb-5 pt-[84px] sm:px-6 lg:h-dvh lg:min-h-0 lg:px-8 lg:pb-5 xl:px-10">
        <div className="flex flex-1 flex-col gap-4 lg:grid lg:h-full lg:min-h-0 lg:grid-cols-[minmax(268px,326px)_minmax(0,1fr)_minmax(268px,326px)] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-x-6 lg:gap-y-3">
          {/* Floating room code */}
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: easeOut }}
            className="flex flex-col items-center lg:col-start-2 lg:row-start-1 lg:self-start lg:justify-self-center"
          >
            <RoomCodePlate code={room.code} onCopy={() => void handleCopyCode()} />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11.5px] font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0A0F20]/75 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-200">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
                </span>
                <motion.span key={connectedCount} initial={{ scale: 1.35, color: '#67E8F9' }} animate={{ scale: 1, color: '#E2E8F0' }}>
                  {connectedCount}
                </motion.span>
                / {room.settings.maxPlayers} in lobby
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0A0F20]/75 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                <Crown className="h-3 w-3 text-amber-200" aria-hidden="true" />
                {isHost ? 'You are hosting' : `${host?.name ?? 'Host'} is hosting`}
              </span>
            </div>
          </motion.div>

          {/* Roster */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: easeOut }}
            className="lg:col-start-3 lg:row-start-1 lg:row-span-2 lg:justify-self-end"
          >
            <RosterCard
              room={room}
              connectedCount={connectedCount}
              me={me}
              onRenameOpen={openRename}
              onInviteOpen={() => setInviteOpen(true)}
            />
          </motion.div>

          {/* Game info + share */}
          <motion.aside
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: easeOut }}
            className="flex w-full flex-col gap-3 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:max-w-[326px]"
          >
            <div className="glass-deep overflow-hidden rounded-[26px]">
              <div
                className="h-[3px] w-full"
                style={{ background: `linear-gradient(90deg, ${game.accent}, ${game.accentSoft}, transparent)` }}
                aria-hidden="true"
              />
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: game.accentSoft }}>
                    Selected game
                  </p>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    {game.index} / 03
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3.5">
                  <span
                    className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[16px] border"
                    style={{
                      color: game.accentSoft,
                      borderColor: `${game.accent}66`,
                      background: `linear-gradient(160deg, ${game.accent}30, rgba(10,15,32,0.9))`,
                      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 14px 30px -18px ${game.accent}`,
                    }}
                  >
                    <GameIcon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-[23px] font-semibold leading-tight tracking-[-0.035em] text-white">
                      {game.name}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-slate-400">{game.tagline}</p>
                  </div>
                </div>

                <p className="mt-4 text-[12.5px] leading-[1.65] text-slate-400">{game.description}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[game.difficulty, game.duration, game.mode === 'Choice' ? 'Multiple choice' : 'Type answers'].map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-300"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-4">
                  {[
                    { icon: Trophy, label: 'Rounds', value: String(room.settings.rounds) },
                    { icon: Clock3, label: 'Per round', value: `${room.settings.roundDuration}s` },
                    { icon: Users, label: 'Live players', value: `${connectedCount}/${room.settings.maxPlayers}` },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="rounded-[13px] border border-white/[0.06] bg-white/[0.025] px-2.5 py-2.5">
                        <Icon className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <p className="mt-2 font-display text-[18px] font-semibold leading-none tracking-[-0.03em] text-white">
                          {item.value}
                        </p>
                        <p className="mt-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          {item.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Share panel — desktop */}
            <div className="glass-deep hidden rounded-[22px] p-4 lg:block">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border border-cyan-300/25 bg-cyan-400/[0.08] text-cyan-200">
                  <QrCode className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-white">Fill the remaining seats</p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-slate-400">
                    {openSeats > 0
                      ? `${openSeats} ${openSeats === 1 ? 'spot is' : 'spots are'} still open. Drop the link or show the QR.`
                      : 'The arena is full. Anyone you invite will cheer from the lobby.'}
                  </p>
                </div>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleCopyLink()}
                  icon={<Link2 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />}
                >
                  Copy link
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setInviteOpen(true)}
                  icon={<QrCode className="h-3.5 w-3.5 text-violet-200" aria-hidden="true" />}
                >
                  Show QR
                </Button>
              </div>
            </div>
          </motion.aside>

          {/* Action bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: easeOut }}
            className="mt-auto pb-[max(0px,env(safe-area-inset-bottom))] lg:col-start-2 lg:row-start-3 lg:mt-0 lg:self-end lg:justify-self-center"
          >
            {isHost ? (
              <div className="flex flex-col items-center gap-2.5">
                <div className="glass-deep flex w-full flex-wrap items-center justify-center gap-2 rounded-[24px] border-cyan-300/20 p-2.5 shadow-[0_24px_70px_-26px_rgba(34,211,238,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] sm:w-auto">
                  <Button
                    size="xl"
                    loading={starting}
                    disabled={connectedCount < 2}
                    onClick={handleStart}
                    className="group h-[54px] min-w-[200px] flex-1 px-8 text-[16px] sm:flex-none"
                    icon={
                      !starting ? (
                        <span className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-white/20">
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        </span>
                      ) : undefined
                    }
                  >
                    Start Game
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => setInviteOpen(true)}
                    aria-label="Invite players"
                    title="Invite players"
                    className="h-[54px] w-[54px] rounded-[16px]"
                  >
                    <QrCode className="h-5 w-5 text-cyan-200" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => setSettingsOpen(true)}
                    aria-label="Arena settings"
                    title="Arena settings"
                    className="h-[54px] w-[54px] rounded-[16px]"
                  >
                    <Settings2 className="h-5 w-5 text-slate-200" aria-hidden="true" />
                  </Button>
                </div>
                <p className="max-w-[420px] text-center text-[11.5px] leading-relaxed text-slate-400">
                  {connectedCount < 2 ? (
                    <>
                      <Sparkles className="mr-1 inline h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                      At least two connected players are needed to start.
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      You&apos;re hosting. Start when the crew is in — late arrivals wait for the next lobby.
                    </>
                  )}
                </p>
              </div>
            ) : (
              <div className="glass-deep flex w-full flex-col items-stretch gap-2 rounded-[24px] p-2.5 sm:w-auto sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 px-2.5 py-2">
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                    <span className="absolute inset-0 rounded-full border border-white/12" />
                    <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-300/80 [animation-duration:1.4s]" />
                    <Zap className="h-3.5 w-3.5 text-cyan-200" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-white">
                      Waiting for {host?.name ?? 'the host'} to start…
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-400">
                      You&apos;re checked in. Keep this screen open.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={openRename}
                    icon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                    className="flex-1 sm:flex-none"
                  >
                    Nickname
                  </Button>
                  <Button
                    variant="danger"
                    size="md"
                    onClick={() => setLeaveOpen(true)}
                    icon={<DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                    className="flex-1 sm:flex-none"
                  >
                    Leave
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} code={room.code} gameName={game.name} />

      <HostSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        room={room}
        onSave={handleSaveSettings}
      />

      {/* Rename modal */}
      <Modal
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        title="Change nickname"
        description="Pick something the leaderboard will remember. 2–20 characters."
        size="sm"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleRename();
          }}
          noValidate
        >
          <label htmlFor="lobby-rename" className="mb-2 block text-[12px] font-semibold text-slate-400">
            Nickname
          </label>
          <input
            id="lobby-rename"
            type="text"
            value={renameValue}
            onChange={(event) => {
              setRenameValue(event.target.value);
              if (renameError) setRenameError(null);
            }}
            maxLength={20}
            autoComplete="nickname"
            className="field-input"
            aria-invalid={Boolean(renameError)}
            aria-describedby={renameError ? 'lobby-rename-error' : undefined}
          />
          {renameError && (
            <p id="lobby-rename-error" role="alert" className="mt-2 text-[12.5px] font-medium text-rose-300">
              {renameError}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <Button type="button" variant="ghost" size="md" onClick={() => setRenameOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" size="md" className="flex-1" icon={<Check className="h-4 w-4" aria-hidden="true" />}>
              Save name
            </Button>
          </div>
        </form>
      </Modal>

      {/* Leave confirm */}
      <Modal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title={isHost ? 'Close your hosting seat?' : 'Leave this arena?'}
        description={
          isHost
            ? room.players.length > 1
              ? 'The next player in the lobby will take over as host and keep the room alive.'
              : 'You are the only player here, so the room will close.'
            : 'You can hop back in while the lobby is still open, as long as a seat remains.'
        }
        size="sm"
      >
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="md" onClick={() => setLeaveOpen(false)} className="sm:min-w-[120px]">
            Stay in lobby
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleLeave}
            icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
            className="sm:min-w-[140px]"
          >
            {isHost ? (room.players.length > 1 ? 'Leave & hand over' : 'Close room') : 'Leave arena'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
