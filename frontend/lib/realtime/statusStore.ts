'use client';

import { create } from 'zustand';

export type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'offline';

interface RealtimeStatusState {
  status: RealtimeStatus;
  message: string;
  set: (status: RealtimeStatus, message?: string) => void;
}

export const useRealtimeStatus = create<RealtimeStatusState>((set) => ({
  status: 'idle',
  message: '',
  set: (status, message = '') => set({ status, message }),
}));
