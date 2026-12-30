'use client';

import { useParams } from 'next/navigation';
import { LobbyView } from '@/components/lobby/LobbyView';
import { RoomConnectionError, RoomMissing, RoomNotMember, StageLoader, StageTransition } from '@/components/game/RoomAccessStates';
import { useAutoRoute, useRoomSession } from '@/hooks/useRoomFlow';

export default function LobbyPage() {
  const params = useParams<{ roomCode: string }>();
  const code = String(params?.roomCode ?? '');
  const { room, me, player, isHost, ready, connectionError } = useRoomSession(code);
  useAutoRoute(code, ready && room && player ? room : null);

  if (!ready) return <StageLoader label="Opening the lobby…" />;
  if (!room) return connectionError ? <RoomConnectionError message={connectionError} /> : <RoomMissing code={code} />;
  if (!player) return <RoomNotMember code={code} />;
  if (room.status !== 'lobby') {
    return <StageTransition label="The arena is moving — taking you to the action…" />;
  }
  return <LobbyView room={room} me={me} player={player} isHost={isHost} />;
}
