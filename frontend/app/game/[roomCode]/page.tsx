'use client';

import { useParams } from 'next/navigation';
import { GameView } from '@/components/game/GameView';
import {
  RoomMissing,
  RoomNotMember,
  RoomConnectionError,
  StageLoader,
  StageTransition,
} from '@/components/game/RoomAccessStates';
import { useAutoRoute, useRoomSession } from '@/hooks/useRoomFlow';

export default function GamePage() {
  const params = useParams<{ roomCode: string }>();
  const code = String(params?.roomCode ?? '');
  const { room, me, player, isHost, ready, connectionError } = useRoomSession(code);
  useAutoRoute(code, ready && room && player ? room : null);

  if (!ready) return <StageLoader label="Warming up the arena…" />;
  if (!room) return connectionError ? <RoomConnectionError message={connectionError} /> : <RoomMissing code={code} />;
  if (!player) return <RoomNotMember code={code} />;
  if (room.status !== 'playing' || !room.gameState) {
    return <StageTransition label="Cueing the next moment…" />;
  }
  return <GameView room={room} me={me} player={player} isHost={isHost} />;
}
