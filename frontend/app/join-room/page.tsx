import type { Metadata } from 'next';
import { Suspense } from 'react';
import { JoinRoomExperience } from '@/components/room/JoinRoomExperience';
import { StageLoader } from '@/components/game/RoomAccessStates';

export const metadata: Metadata = {
  title: 'Join a Room',
  description: 'Enter a six-digit room code and a nickname to jump into a live Office Arena lobby.',
};

export default function JoinRoomPage() {
  return (
    <Suspense fallback={<StageLoader label="Opening the join desk…" />}>
      <JoinRoomExperience />
    </Suspense>
  );
}
