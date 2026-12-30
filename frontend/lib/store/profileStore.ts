'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { sanitizeName } from '../identity';
import type { MatchRecord } from '../types';

interface ProfileState {
  nickname: string;
  avatar: number;
  hasIdentity: boolean;
  createdAt: number;
  matches: MatchRecord[];
  setIdentity: (nickname: string, avatar: number) => void;
  setAvatar: (avatar: number) => void;
  recordMatch: (match: MatchRecord) => void;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      nickname: '',
      avatar: 0,
      hasIdentity: false,
      createdAt: Date.now(),
      matches: [],
      setIdentity: (nickname, avatar) =>
        set((state) => ({
          nickname: sanitizeName(nickname),
          avatar: ((avatar % 10) + 10) % 10,
          hasIdentity: sanitizeName(nickname).length >= 2,
          createdAt: state.hasIdentity ? state.createdAt : Date.now(),
        })),
      setAvatar: (avatar) => set({ avatar: ((avatar % 10) + 10) % 10 }),
      recordMatch: (match) => {
        if (get().matches.some((item) => item.id === match.id)) return;
        set((state) => ({ matches: [match, ...state.matches].slice(0, 30) }));
      },
      clearProfile: () =>
        set({ nickname: '', avatar: 0, hasIdentity: false, createdAt: Date.now(), matches: [] }),
    }),
    {
      name: 'office-arena-profile-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        nickname: state.nickname,
        avatar: state.avatar,
        hasIdentity: state.hasIdentity,
        createdAt: state.createdAt,
        matches: state.matches,
      }),
    },
  ),
);
