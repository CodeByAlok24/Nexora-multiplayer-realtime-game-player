'use client';

import { useParams } from 'next/navigation';
import { TournamentView } from '@/components/results/TournamentView';
import {
  RoomMissing,
  RoomNotMember,
  RoomConnectionError,
  StageLoader,
  StageTransition,
} from '@/components/game/RoomAccessStates';
import { useAutoRoute, useRoomSession } from '@/hooks/useRoomFlow';

export default function TournamentPage() {
  const params = useParams<{ roomCode: string }>();
  const code = String(params?.roomCode ?? '');
  const { room, me, player, isHost, ready, connectionError } = useRoomSession(code);
  useAutoRoute(code, ready && room && player ? room : null);

  if (!ready) return <StageLoader label="Crowning the champion…" />;
  if (!room) return connectionError ? <RoomConnectionError message={connectionError} /> : <RoomMissing code={code} />;
  if (!player) return <RoomNotMember code={code} />;
  if (room.status !== 'finished') {
    return <StageTransition label="Taking you to the next stage…" />;
  }
  return <TournamentView room={room} me={me} player={player} isHost={isHost} />;
}
