'use client';

import { LoaderCircle, Radio, WifiOff } from 'lucide-react';
import { useRealtimeStatus } from '@/lib/realtime/statusStore';

export function RealtimeConnectionPill() {
  const status = useRealtimeStatus((state) => state.status);
  if (status === 'idle') return null;

  const connected = status === 'connected';
  const offline = status === 'offline';
  const label = connected
    ? 'Live · connected'
    : offline
      ? 'Connection lost'
      : status === 'connecting'
        ? 'Connecting…'
        : 'Reconnecting…';

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] sm:px-3 sm:text-[10px] ${
        connected
          ? 'border-emerald-300/25 bg-emerald-400/[0.09] text-emerald-200'
          : offline
            ? 'border-rose-300/25 bg-rose-400/[0.09] text-rose-200'
            : 'border-amber-300/25 bg-amber-400/[0.09] text-amber-100'
      }`}
    >
      {connected ? (
        <Radio className="h-3.5 w-3.5" aria-hidden="true" />
      ) : offline ? (
        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      )}
      <span className="hidden min-[390px]:inline">{label}</span>
      <span className="min-[390px]:hidden">{connected ? 'Live' : offline ? 'Offline' : 'Linking'}</span>
    </span>
  );
}
