'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import QRCode from 'qrcode';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  DoorOpen,
  KeyRound,
  LogIn,
  QrCode,
  ScanLine,
  ShieldCheck,
  Smartphone,
  UserRound,
  Users,
  WifiOff,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { AvatarPicker } from '@/components/room/AvatarPicker';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AVATARS, sanitizeName, suggestAvatar, validateName } from '@/lib/identity';
import { useProfileStore } from '@/lib/store/profileStore';
import { ArenaApiError, ensureGuestSession, getRoomRequest, joinRoomRequest } from '@/lib/realtime/client';
import { roomPath } from '@/lib/routes';
import { formatRoomCode, setJoinedRoomCode } from '@/lib/utils';
import { arenaWebUrl, cn } from '@/lib/utils';

const easeOut = [0.22, 1, 0.36, 1] as const;

function QRPreview() {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const url = arenaWebUrl('/join-room');
    QRCode.toDataURL(url, {
      width: 360,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#080B18', light: '#F8FAFC' },
    })
      .then((data) => {
        if (active) setSrc(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[248px]">
      <div
        className="pointer-events-none absolute -inset-6 rounded-[38px] bg-[radial-gradient(circle,rgba(34,211,238,0.2),transparent_68%)] blur-xl"
        aria-hidden="true"
      />
      <div className="relative overflow-hidden rounded-[30px] border border-white/12 bg-[linear-gradient(165deg,#141B36,#0B1022)] p-3 shadow-[0_36px_80px_-36px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.1)]">
        {/* phone top bar */}
        <div className="flex items-center justify-between px-2.5 pb-3 pt-1.5">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_rgba(34,211,238,0.5)]" />
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Camera
            </span>
          </span>
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-1 w-1 rounded-full bg-white/25" />
            <span className="h-1 w-1 rounded-full bg-white/25" />
            <span className="h-1 w-1 rounded-full bg-white/25" />
          </span>
        </div>

        {/* viewfinder */}
        <div className="relative overflow-hidden rounded-[22px] bg-[#070B18] p-4">
          <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-[16px] bg-[#F8FAFC] p-3">
            {src ? (
              <img src={src} alt="QR code that opens the Office Arena join page" className="h-full w-full object-contain" />
            ) : (
              <div className="grid h-full w-full grid-cols-8 gap-1 opacity-70" aria-hidden="true">
                {Array.from({ length: 64 }, (_, index) => (
                  <span
                    key={index}
                    className={cn('rounded-[2px]', index % 3 === 0 || index % 7 === 0 ? 'bg-[#0B1124]' : 'bg-transparent')}
                  />
                ))}
              </div>
            )}
            {/* scanner corners */}
            <span className="pointer-events-none absolute left-1.5 top-1.5 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-cyan-400" aria-hidden="true" />
            <span className="pointer-events-none absolute right-1.5 top-1.5 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-cyan-400" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-cyan-400" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-cyan-400" aria-hidden="true" />
            <span
              className="pointer-events-none absolute inset-x-2 top-2 h-[2px] animate-scan rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_14px_2px_rgba(34,211,238,0.7)]"
              aria-hidden="true"
            />
          </div>
          <div className="mt-3.5 flex items-center justify-between gap-2 px-1">
            <span className="truncate font-mono text-[9.5px] tracking-[0.04em] text-slate-500">
              officearena / join-room
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-cyan-300">
              <ScanLine className="h-3 w-3" aria-hidden="true" />
              Scanning
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const SCAN_STEPS = [
  {
    icon: QrCode,
    title: 'Host opens Invite in the lobby',
    text: 'Every lobby has a live QR code for its six-digit room.',
  },
  {
    icon: Camera,
    title: 'Point a phone camera at it',
    text: 'No app needed — the built-in camera app recognises the link.',
  },
  {
    icon: Smartphone,
    title: 'Tap the link and pick a name',
    text: 'You land here with the room code already filled in. Hit Join Arena.',
  },
];

export function JoinRoomExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get('code') ?? '').replace(/\D/g, '').slice(0, 6);

  const [digits, setDigits] = useState<string[]>(() => {
    const initial = Array.from({ length: 6 }, () => '');
    initialCode.split('').forEach((digit, index) => {
      initial[index] = digit;
    });
    return initial;
  });
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(0);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const cellRefs = useRef<Array<HTMLInputElement | null>>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const hydrated = useRef(false);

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

  const code = digits.join('');
  const codeComplete = code.length === 6;

  const codeHint = useMemo(() => {
    if (code.length === 0) return 'The six-digit code is on the host’s screen.';
    if (codeComplete) return `Room code entered: ${formatRoomCode(code)}`;
    return `${code.length} of 6 digits entered`;
  }, [code]);

  function setDigitAt(index: number, raw: string) {
    const numeric = raw.replace(/\D/g, '');
    if (!numeric) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }
    setDigits((prev) => {
      const next = [...prev];
      const chars = numeric.slice(0, 6 - index).split('');
      chars.forEach((char, offset) => {
        if (index + offset < 6) next[index + offset] = char;
      });
      return next;
    });
    if (codeError) setCodeError(null);
    if (formError) setFormError(null);
    const focusIndex = Math.min(5, index + numeric.length);
    if (numeric.length > 0) {
      window.requestAnimationFrame(() => {
        const target = cellRefs.current[focusIndex];
        target?.focus();
        target?.select();
      });
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      const prev = index - 1;
      setDigits((current) => {
        const next = [...current];
        next[prev] = '';
        return next;
      });
      cellRefs.current[prev]?.focus();
      return;
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      cellRefs.current[index - 1]?.focus();
      return;
    }
    if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault();
      cellRefs.current[index + 1]?.focus();
      return;
    }
    if (event.key === 'Delete') {
      setDigits((current) => {
        const next = [...current];
        next[index] = '';
        return next;
      });
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>, index: number) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6 - index);
    if (!pasted) return;
    event.preventDefault();
    setDigits((prev) => {
      const next = [...prev];
      // A fresh paste fills from the first box even if some digits are already present.
      const start = pasted.length >= 6 ? 0 : index;
      const slice = pasted.slice(0, 6 - start);
      slice.split('').forEach((char, offset) => {
        next[start + offset] = char;
      });
      return next;
    });
    if (codeError) setCodeError(null);
    if (formError) setFormError(null);
    const focusIndex = Math.min(5, (pasted.length >= 6 ? 0 : index) + pasted.length);
    window.requestAnimationFrame(() => {
      cellRefs.current[focusIndex]?.focus();
      cellRefs.current[focusIndex]?.select();
    });
  }

  async function handleJoin() {
    if (joining) return;
    setFormError(null);

    const cleanCode = digits.join('');
    if (cleanCode.length !== 6) {
      setCodeError('Enter all six digits of the room code.');
      const firstEmpty = digits.findIndex((digit) => !digit);
      cellRefs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
      return;
    }
    setCodeError(null);

    const cleanName = sanitizeName(nickname);
    const nameMessage = validateName(cleanName);
    if (nameMessage) {
      setNameError(nameMessage);
      nameRef.current?.focus();
      return;
    }
    setNameError(null);

    setJoining(true);
    try {
      const session = await ensureGuestSession(cleanName, avatar);
      const room = await getRoomRequest(session, cleanCode);
      const taken = new Set(room.players.map((item) => item.avatar));
      let finalAvatar = avatar;
      if (taken.has(finalAvatar) && room.players.length < AVATARS.length) {
        for (let step = 1; step <= AVATARS.length; step += 1) {
          const candidate = (avatar + step) % AVATARS.length;
          if (!taken.has(candidate)) { finalAvatar = candidate; break; }
        }
      }
      const joined = await joinRoomRequest(session, cleanCode, cleanName, finalAvatar);
      useProfileStore.getState().setIdentity(cleanName, finalAvatar);
      setJoinedRoomCode(cleanCode);
      router.push(roomPath(cleanCode, joined.status));
    } catch (error) {
      if (error instanceof ArenaApiError) {
        if (error.code === 'NICKNAME_TAKEN') {
          setNameError(`"${cleanName}" is already playing in this room. Add an initial or pick a new nickname.`);
          nameRef.current?.focus();
        } else if (['ROOM_NOT_FOUND', 'ROOM_FULL', 'ROOM_IN_PROGRESS', 'INVALID_ROOM_CODE'].includes(error.code)) {
          const message = error.code === 'ROOM_NOT_FOUND'
            ? `No live arena found for ${formatRoomCode(cleanCode)}. Check the digits or ask the host for a fresh code.`
            : error.code === 'ROOM_FULL'
              ? `Room ${formatRoomCode(cleanCode)} is full. Ask the host to open a larger arena.`
              : `Room ${formatRoomCode(cleanCode)} has already started or finished. Ask the host for a new room.`;
          setCodeError(message);
          cellRefs.current[0]?.focus();
        } else setFormError(error.message);
      } else setFormError('Could not connect to Office Arena. Check your connection and try again.');
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="game-world game-world--join relative min-h-dvh overflow-hidden bg-[#080B18]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-40 -top-10 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.13),transparent_65%)] blur-2xl" />
        <div className="absolute -left-32 top-[42%] h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.16),transparent_65%)] blur-2xl" />
        <div className="absolute inset-0 grid-bg opacity-25 [mask-image:radial-gradient(75%_60%_at_55%_15%,black,transparent)]" />
      </div>

      <AppHeader
        label="Join a room"
        right={
          <ButtonLink href="/create-room" variant="secondary" size="sm" className="h-10 rounded-full px-4 text-[12.5px]">
            <DoorOpen className="h-3.5 w-3.5 text-violet-200" aria-hidden="true" />
            Host a game
          </ButtonLink>
        }
      />

      <main id="main" className="container-wide relative pb-20 pt-9 sm:pt-12">
        <div className="mx-auto max-w-[720px] text-center">
          <p className="eyebrow">// Enter the arena</p>
          <h1 className="mt-3.5 font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-[50px]">
            Got a code? Step into{' '}
            <span className="bg-gradient-to-r from-cyan-200 via-blue-200 to-violet-200 bg-clip-text text-transparent">
              the arena.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-[500px] text-[15px] leading-[1.68] text-slate-400 sm:text-[16px]">
            Punch in the six digits from the host&apos;s screen, pick a nickname, and you&apos;re in the
            lobby in seconds.
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-[1120px] items-start gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-7">
          {/* Join form */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: easeOut }}
            className="glass-deep relative overflow-hidden rounded-[30px] p-5 sm:p-7 lg:p-8"
            aria-labelledby="join-form-title"
          >
            <div
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent"
              aria-hidden="true"
            />

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleJoin();
              }}
              noValidate
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="join-form-title" className="font-display text-[22px] font-semibold tracking-[-0.03em] text-white">
                    Your ticket in
                  </h2>
                  <p className="mt-1 text-[13px] text-slate-400">
                    No account, no download. Just the code and a name.
                  </p>
                </div>
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-cyan-300/25 bg-cyan-400/[0.08] text-cyan-200 sm:flex">
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              {/* Room code */}
              <div className="mt-7">
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <label htmlFor="join-code-0" className="text-[12.5px] font-semibold text-slate-200">
                    Room code
                  </label>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    6 digits
                  </span>
                </div>

                <div
                  className="grid grid-cols-6 gap-1.5 min-[390px]:gap-2 sm:gap-2.5"
                  role="group"
                  aria-label="Six-digit room code"
                  aria-describedby={codeError ? 'join-code-error' : 'join-code-hint'}
                >
                  {digits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(node) => {
                        cellRefs.current[index] = node;
                      }}
                      id={`join-code-${index}`}
                      name={`code-${index}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      maxLength={6}
                      value={digit}
                      placeholder="•"
                      aria-label={`Room code digit ${index + 1} of 6`}
                      aria-invalid={Boolean(codeError)}
                      onChange={(event) => setDigitAt(index, event.target.value)}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      onPaste={(event) => handlePaste(event, index)}
                      onFocus={(event) => event.target.select()}
                      className={cn(
                        'h-[58px] w-full min-w-0 rounded-[16px] border bg-[#070B18]/85 text-center font-mono text-[26px] font-bold leading-none text-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)] outline-none transition duration-150 placeholder:font-normal placeholder:text-slate-600 min-[390px]:h-[64px] min-[390px]:rounded-[18px] min-[390px]:text-[30px] sm:h-[76px] sm:text-[34px]',
                        digit ? 'border-cyan-300/45 shadow-[inset_0_2px_6px_rgba(0,0,0,0.45),0_0_26px_-12px_rgba(34,211,238,0.65)]' : 'border-white/[0.1]',
                        codeError ? 'border-rose-400/60' : '',
                        'focus:border-cyan-300/80 focus:bg-[#080D1E] focus:ring-4 focus:ring-cyan-300/15',
                      )}
                    />
                  ))}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {codeError ? (
                    <motion.p
                      key="code-error"
                      id="join-code-error"
                      role="alert"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-3 flex items-start gap-2 text-[12.5px] font-medium leading-relaxed text-rose-300"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      {codeError}
                    </motion.p>
                  ) : (
                    <motion.p
                      key="code-hint"
                      id="join-code-hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-3 flex items-center gap-2 text-[12px] text-slate-500"
                    >
                      <Check className={cn('h-3.5 w-3.5', codeComplete ? 'text-cyan-300' : 'text-slate-600')} aria-hidden="true" />
                      {codeHint}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="hairline my-6 sm:my-7" />

              {/* Nickname */}
              <div>
                <label htmlFor="join-nickname" className="mb-2 block text-[12.5px] font-semibold text-slate-200">
                  Nickname
                </label>
                <div className="relative">
                  <UserRound
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    ref={nameRef}
                    id="join-nickname"
                    name="nickname"
                    type="text"
                    value={nickname}
                    onChange={(event) => {
                      setNickname(event.target.value);
                      if (nameError) setNameError(null);
                      if (formError) setFormError(null);
                    }}
                    onBlur={() => {
                      if (nickname.trim().length > 0) setNameError(validateName(nickname));
                    }}
                    maxLength={20}
                    autoComplete="nickname"
                    placeholder="e.g. CoffeeFueled"
                    className="field-input pl-11"
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? 'join-name-error' : 'join-name-hint'}
                  />
                </div>
                {nameError ? (
                  <p id="join-name-error" role="alert" className="mt-2 text-[12.5px] font-medium text-rose-300">
                    {nameError}
                  </p>
                ) : (
                  <p id="join-name-hint" className="mt-2 text-[12px] text-slate-500">
                    Shown on the lobby roster and live leaderboard. 2–20 characters.
                  </p>
                )}
              </div>

              {/* Avatar */}
              <div className="mt-5">
                <p className="mb-2 text-[12px] font-semibold text-slate-400">Pick your avatar</p>
                <AvatarPicker value={avatar} onChange={setAvatar} name="join-avatar" />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mt-5 flex items-start gap-2 rounded-[14px] border border-rose-400/25 bg-rose-500/10 px-3.5 py-3 text-[12.5px] font-medium leading-relaxed text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {formError}
                </p>
              )}

              <Button
                type="submit"
                size="xl"
                full
                loading={joining}
                className="group mt-6 h-[58px] text-[16px]"
                icon={<LogIn className="h-[18px] w-[18px]" aria-hidden="true" />}
              >
                {joining ? 'Finding your seat…' : 'Join Arena'}
                {!joining && (
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                )}
              </Button>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11.5px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  Free to play
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <WifiOff className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  No download
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  2–12 players
                </span>
              </div>
            </form>
          </motion.section>

          {/* Scan + tips */}
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: easeOut }}
            className="relative overflow-hidden rounded-[30px] border border-white/[0.085] bg-[linear-gradient(165deg,#0E1530_0%,#090E1F_58%,#080C19_100%)] p-5 shadow-[0_40px_90px_-48px_rgba(0,0,0,0.95)] sm:p-7"
            aria-labelledby="scan-title"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_75%_8%,rgba(34,211,238,0.14),transparent_66%)]"
              aria-hidden="true"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Scan instead
                </p>
                <h2 id="scan-title" className="mt-1.5 font-display text-[22px] font-semibold tracking-[-0.03em] text-white">
                  Point. Scan. You&apos;re in.
                </h2>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.045] text-cyan-200">
                <ScanLine className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            </div>

            <div className="relative mt-6">
              <QRPreview />
            </div>

            <ol className="relative mt-7 space-y-3.5">
              {SCAN_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="flex gap-3">
                    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.04] text-slate-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-300 font-mono text-[9px] font-bold text-[#06121f]">
                        {index + 1}
                      </span>
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[13.5px] font-semibold leading-snug text-white">{step.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="relative mt-6 flex items-start gap-2.5 rounded-[15px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
              <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-violet-200" aria-hidden="true" />
              <p className="text-[12px] leading-relaxed text-slate-400">
                The code above opens this join desk. For a direct pass into a specific room, scan the{' '}
                <span className="font-semibold text-slate-200">Invite QR</span> shown in the host&apos;s lobby.
              </p>
            </div>
          </motion.aside>
        </div>
      </main>
    </div>
  );
}
