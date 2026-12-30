'use client';

import { useParams } from 'next/navigation';
import { ResultsView } from '@/components/results/ResultsView';
import {
  RoomMissing,
  RoomNotMember,
  RoomConnectionError,
  StageLoader,
  StageTransition,
} from '@/components/game/RoomAccessStates';
import { useAutoRoute, useRoomSession } from '@/hooks/useRoomFlow';

export default function ResultsPage() {
  const params = useParams<{ roomCode: string }>();
  const code = String(params?.roomCode ?? '');
  const { room, me, player, isHost, ready, connectionError } = useRoomSession(code);
  useAutoRoute(code, ready && room && player ? room : null);

  if (!ready) return <StageLoader label="Tallying the scores…" />;
  if (!room) return connectionError ? <RoomConnectionError message={connectionError} /> : <RoomMissing code={code} />;
  if (!player) return <RoomNotMember code={code} />;
  if (room.status !== 'results' || room.history.length === 0) {
    return <StageTransition label="Rolling out the podium…" />;
  }
  return <ResultsView room={room} me={me} player={player} isHost={isHost} />;
}
