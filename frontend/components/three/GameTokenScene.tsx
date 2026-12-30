'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import type { GameId } from '@/lib/types';
import { GameTokenStage } from './GameTokenModels';

export default function GameTokenScene({ gameId }: { gameId: GameId }) {
  return (
    <Canvas
      dpr={[1, 1.65]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 34, position: [0, 0.15, 4.75], near: 0.1, far: 40 }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <GameTokenStage gameId={gameId} />
      </Suspense>
    </Canvas>
  );
}
