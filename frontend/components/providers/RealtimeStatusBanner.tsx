'use client';

import { LoaderCircle, WifiOff } from 'lucide-react';
import { useRealtimeStatus } from '@/lib/realtime/statusStore';

export function RealtimeStatusBanner() {
  const { status, message } = useRealtimeStatus();
  if (status === 'idle' || status === 'connected') return null;
  const offline = status === 'offline';
  return (
    <div
      className="fixed inset-x-3 top-3 z-[100] mx-auto flex max-w-[520px] items-center justify-center gap-2 rounded-full border border-white/10 bg-[#0B1022]/95 px-4 py-2.5 text-center text-[12px] font-medium text-slate-200 shadow-2xl backdrop-blur-xl"
      role="status"
      aria-live="polite"
    >
      {offline ? <WifiOff className="h-3.5 w-3.5 text-rose-300" /> : <LoaderCircle className="h-3.5 w-3.5 animate-spin text-cyan-300" />}
      {message || (offline ? 'Arena connection unavailable.' : 'Reconnecting to the arena…')}
    </div>
  );
}
