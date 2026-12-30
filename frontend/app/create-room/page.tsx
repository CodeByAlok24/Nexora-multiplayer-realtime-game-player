import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CreateRoomExperience } from '@/components/room/CreateRoomExperience';
import { StageLoader } from '@/components/game/RoomAccessStates';

export const metadata: Metadata = {
  title: 'Create a Room',
  description: 'Pick a game, tune the format and open a live Office Arena room for your team.',
};

export default function CreateRoomPage() {
  return (
    <Suspense fallback={<StageLoader label="Preparing the host console…" />}>
      <CreateRoomExperience />
    </Suspense>
  );
}
