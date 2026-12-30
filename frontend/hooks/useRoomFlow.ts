'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useRoomStore } from '@/lib/store/roomStore';
import { roomPath } from '@/lib/routes';
import { ensureGuestSession, getArenaSocket, toFrontendRoom, type ArenaSocket } from '@/lib/realtime/client';
import { useProfileStore } from '@/lib/store/profileStore';
import { useRealtimeStatus } from '@/lib/realtime/statusStore';
import { toast } from '@/lib/store/uiStore';

/**
 * Resolves the room for a tab, gating terms that depend on client-only identity.
 * `ready` is true once both mount and the per-tab player id are known.
 */
export function useRoomSession(code: string) {
  const nickname = useProfileStore((state) => state.nickname);
  const avatar = useProfileStore((state) => state.avatar);
  const [tabPlayerId, setTabPlayerId] = useState('');
  const [ready, setReady] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const previousPlayers = useRef<Map<string, { name: string; connected?: boolean }> | null>(null);
  const room = useRoomStore((state) => state.rooms[code]) ?? null;
  const setRealtimeStatus = useRealtimeStatus((state) => state.set);

  useEffect(() => {
    let active = true;
    let socket: ArenaSocket | null = null;
    let cleanup = () => undefined;
    const clearRoom = () => useRoomStore.getState().deleteRoomLocal(code);
    clearRoom();
    previousPlayers.current = null;
    setReady(false);
    setConnectionError(null);
    setRealtimeStatus('connecting', 'Connecting to your live arena…');

    void ensureGuestSession(nickname || 'Guest Player', avatar)
      .then(async (session) => {
        if (!active) return;
        setTabPlayerId(session.playerId);
        socket = await getArenaSocket(session);
        if (!active) return;

        const receiveSnapshot = (snapshot: Parameters<typeof toFrontendRoom>[0]) => {
          if (!active || snapshot.code !== code) return;
          const incoming = toFrontendRoom(snapshot);
          const local = useRoomStore.getState().rooms[code];
          if (!local || incoming.revision >= local.revision) {
            const previous = previousPlayers.current;
            const current = new Map(incoming.players.map((person) => [person.id, { name: person.name, connected: person.connected }]));
            if (previous) {
              for (const [id, person] of current) {
                const prior = previous.get(id);
                if (!prior) toast(`${person.name} joined the arena.`, 'default');
                else if (prior.connected === false && person.connected !== false) toast(`${person.name} reconnected.`, 'success');
                else if (prior.connected !== false && person.connected === false) toast(`${person.name} lost connection.`, 'default');
              }
              for (const [id, person] of previous) {
                if (!current.has(id)) toast(`${person.name} left the arena.`, 'default');
              }
            }
            previousPlayers.current = current;
            useRoomStore.getState().replaceRoom(incoming);
          }
          setConnectionError(null);
          setReady(true);
          setRealtimeStatus('connected');
        };
        const receiveClosed = (payload: { code: string; reason: string }) => {
          if (payload.code !== code) return;
          clearRoom();
          setConnectionError('This room has closed. Ask the host to open a new arena.');
          setReady(true);
          setRealtimeStatus('offline', 'This room has closed.');
        };
        const onConnect = () => {
          if (!socket) return;
          socket.emit('room:join', { code, avatar: session.avatar }, (result: { ok: boolean; data?: Parameters<typeof toFrontendRoom>[0]; error?: { message: string } }) => {
            if (!active) return;
            if (result.ok && result.data) receiveSnapshot(result.data);
            else {
              clearRoom();
              const message = result.error?.message ?? 'Could not join this room.';
              setConnectionError(message);
              setReady(true);
              setRealtimeStatus('offline', message);
            }
          });
        };
        const onDisconnect = () => {
          if (!active) return;
          setRealtimeStatus('reconnecting', 'Connection lost. Reconnecting to the arena…');
          if (!useRoomStore.getState().rooms[code]) setConnectionError('Connection lost. Reconnecting to the arena…');
        };
        const onConnectError = () => {
          if (!active) return;
          setRealtimeStatus('reconnecting', 'Could not reach the live arena. Retrying…');
          if (!useRoomStore.getState().rooms[code]) {
            setConnectionError('Could not reach the live arena. Check that the game server is online.');
            setReady(true);
          }
        };
        const onRoomError = (payload: { code: string; message: string }) => {
          if (payload.code !== code) return;
          setConnectionError(payload.message);
        };

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('connect_error', onConnectError);
        socket.on('room:snapshot', receiveSnapshot);
        socket.on('room:closed', receiveClosed);
        socket.on('room:error', onRoomError);
        if (socket.connected) onConnect();
        else socket.connect();

        cleanup = () => {
          socket?.off('connect', onConnect);
          socket?.off('disconnect', onDisconnect);
          socket?.off('connect_error', onConnectError);
          socket?.off('room:snapshot', receiveSnapshot);
          socket?.off('room:closed', receiveClosed);
          socket?.off('room:error', onRoomError);
        };
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Could not connect to Office Arena.';
        setConnectionError(message);
        setReady(true);
        setRealtimeStatus('offline', message);
      });

    return () => {
      active = false;
      cleanup();
    };
  }, [code, setRealtimeStatus]);
  const player = useMemo(
    () => room?.players.find((item) => item.id === tabPlayerId) ?? null,
    [room, tabPlayerId],
  );
  const isHost = Boolean(room && tabPlayerId && room.hostId === tabPlayerId);

  // Dynamic stage routes are client-gated, so Next's router scroll reset can be
  // skipped when the stage mounts after navigation. Land every stage at the top
  // so mobile players never open a lobby or board mid-scroll.
  useEffect(() => {
    if (!ready) return;
    if (window.scrollY !== 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [ready]);

  return { room, me: tabPlayerId, player, isHost, ready, connectionError };
}

/**
 * Whenever a room's status changes (start, round end, finish, rematch) every
 * participant is moved to the matching stage route.
 */
export function useAutoRoute(code: string, room: { status: Parameters<typeof roomPath>[1] } | null) {
  const router = useRouter();
  const pathname = usePathname();
  const status = room?.status;

  useEffect(() => {
    if (!code || !status) return;
    const target = roomPath(code, status);
    if (pathname !== target) {
      router.replace(target);
    }
  }, [code, status, pathname, router]);
}
