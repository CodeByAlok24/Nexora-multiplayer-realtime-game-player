'use client';

import { create } from 'zustand';
import type { Room } from '@/lib/types';

/**
 * Ephemeral render cache for snapshots received from the authoritative server.
 * It is deliberately not persisted and contains no room creation, scoring, or
 * challenge-selection actions.
 */
interface RoomStore {
  rooms: Record<string, Room>;
  replaceRoom: (room: Room) => void;
  deleteRoomLocal: (code: string) => void;
}

export const useRoomStore = create<RoomStore>((set) => ({
  rooms: {},
  replaceRoom: (room) => set((state) => ({ rooms: { ...state.rooms, [room.code]: room } })),
  deleteRoomLocal: (code) => set((state) => {
    const rooms = { ...state.rooms };
    delete rooms[code];
    return { rooms };
  }),
}));
