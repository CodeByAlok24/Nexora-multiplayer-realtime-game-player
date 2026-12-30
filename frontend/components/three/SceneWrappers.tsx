'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { useState } from 'react';
import type { GameId } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useCanRender3D } from '@/hooks/useEnvironment';
import { LazyMount } from './LazyMount';
import type { PodiumEntry } from './PodiumScene';

export const TOKEN_POSTERS: Record<GameId, string> = {
  'speed-quiz': '/tokens/speed-quiz.webp',
  'guess-emoji': '/tokens/guess-emoji.webp',
  'word-scramble': '/tokens/word-scramble.webp',
};

const GameTokenScene = dynamic(() => import('./GameTokenScene'), { ssr: false });
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false });
const LobbyScene = dynamic(() => import('./LobbyScene'), { ssr: false });
const PreviewScene = dynamic(() => import('./PreviewScene'), { ssr: false });
const PodiumScene = dynamic(() => import('./PodiumScene'), { ssr: false });
const GameStateScene = dynamic(() => import('./GameStateScene'), { ssr: false });

export function TokenPoster({ gameId, className }: { gameId: GameId; className?: string }) {
  return (
    <img
      src={TOKEN_POSTERS[gameId]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('h-full w-full select-none object-contain', className)}
    />
  );
}

/** Small 3D illustration for a game card. Falls back to a static render on mobile. */
export function TokenVisual({
  gameId,
  className,
  posterClassName,
}: {
  gameId: GameId;
  className?: string;
  posterClassName?: string;
}) {
  const canRender = useCanRender3D(768);

  if (!canRender) {
    return <TokenPoster gameId={gameId} className={posterClassName} />;
  }

  return (
    <LazyMount
      className={cn('h-full w-full', className)}
      fallback={<TokenPoster gameId={gameId} className={posterClassName} />}
      rootMargin="320px"
    >
      <Suspense fallback={<TokenPoster gameId={gameId} className={posterClassName} />}>
        <GameTokenScene gameId={gameId} />
      </Suspense>
    </LazyMount>
  );
}

/** Full hero WebGL scene. Caller supplies a poster-backed container for fallback. */
export function HeroSceneMount({ className }: { className?: string }) {
  const canRender = useCanRender3D(1024);
  const [ready, setReady] = useState(false);
  if (!canRender) return null;
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)}>
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center transition-opacity duration-1000',
          ready ? 'opacity-0' : 'opacity-100',
        )}
        aria-hidden="true"
      >
        <div className="relative h-[min(62vw,480px)] w-[min(62vw,480px)] rounded-full border border-violet-300/10">
          <div className="absolute inset-[12%] animate-spin-slow rounded-full border border-cyan-300/15 border-t-cyan-200/70" />
          <div className="absolute inset-[27%] rounded-full border border-white/[0.08]" />
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-200 shadow-[0_0_24px_6px_rgba(34,211,238,0.38)]" />
        </div>
      </div>
      <Suspense fallback={null}>
        <div className={cn('absolute inset-0 transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}>
          <HeroScene onReady={() => setReady(true)} />
        </div>
      </Suspense>
    </div>
  );
}

export function LobbySceneMount({ seats }: { seats: Array<string | null> }) {
  return (
    <Suspense fallback={null}>
      <LobbyScene seats={seats} />
    </Suspense>
  );
}

export function GameStateSceneMount({
  players,
  phase,
}: {
  players: string[];
  phase: 'countdown' | 'playing' | 'locked' | 'urgent';
}) {
  const canRender = useCanRender3D(1024);
  if (!canRender) return null;
  return (
    <div className="pointer-events-none absolute right-[-150px] top-[100px] -z-0 hidden h-[560px] w-[560px] opacity-30 xl:block" aria-hidden="true">
      <Suspense fallback={null}>
        <GameStateScene players={players} phase={phase} />
      </Suspense>
    </div>
  );
}

export function PreviewSceneMount({ gameId }: { gameId: GameId }) {
  return (
    <Suspense fallback={null}>
      <PreviewScene gameId={gameId} />
    </Suspense>
  );
}

export function PodiumSceneMount({
  entries,
  mode,
}: {
  entries: PodiumEntry[];
  mode: 'round' | 'tournament';
}) {
  return (
    <Suspense fallback={null}>
      <PodiumScene entries={entries} mode={mode} />
    </Suspense>
  );
}
