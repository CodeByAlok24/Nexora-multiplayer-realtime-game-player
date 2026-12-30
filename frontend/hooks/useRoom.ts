'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRoomStore } from '@/lib/store/roomStore';
import { getPlayerId } from '@/lib/utils';
import type { Room } from '@/lib/types';

export function useTabPlayerId() {
  const [id, setId] = useState('');
  useEffect(() => {
    setId(getPlayerId());
  }, []);
  return id;
}

export function useRoom(code: string) {
  const room = useRoomStore((state) => state.rooms[code]) as Room | undefined;
  const tabPlayerId = useTabPlayerId();
  const player = useMemo(
    () => room?.players.find((item) => item.id === tabPlayerId) ?? null,
    [room, tabPlayerId],
  );
  return {
    room: room ?? null,
    me: tabPlayerId,
    player,
    isHost: Boolean(room && tabPlayerId && room.hostId === tabPlayerId),
  };
}
