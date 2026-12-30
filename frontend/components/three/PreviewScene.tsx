'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { GAMES } from '@/lib/game-catalog';
import type { GameId } from '@/lib/types';
import { GameTokenModel } from './GameTokenModels';
import { createDiscGlowTexture, createGlowTexture } from './textures';

function PreviewCamera() {
  useFrame((state, delta) => {
    const px = state.pointer.x || 0;
    const py = state.pointer.y || 0;
    const targetX = px * 0.55;
    const targetY = 0.85 + py * 0.25;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 3, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 3, delta);
    state.camera.lookAt(0, -0.12, 0);
  });
  return null;
}

function Pedestal({ accent, accentSoft }: { accent: string; accentSoft: string }) {
  const arcs = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Mesh>(null);
  const floorGlow = useMemo(() => createDiscGlowTexture(accent), [accent]);
  const tokenGlow = useMemo(() => createGlowTexture(), []);
  const beams = useMemo(
    () => [
      { start: 0, color: accent },
      { start: Math.PI * 0.66, color: accentSoft },
      { start: Math.PI * 1.33, color: '#3B82F6' },
    ],
    [accent, accentSoft],
  );

  useEffect(() => {
    return () => {
      floorGlow.dispose();
      tokenGlow.dispose();
    };
  }, [floorGlow, tokenGlow]);

  useFrame((_, delta) => {
    if (arcs.current) arcs.current.rotation.y += delta * 0.12;
    if (outer.current) outer.current.rotation.z += delta * 0.16;
  });

  return (
    <group>
      {/* base */}
      <mesh position={[0, -1.48, 0]}>
        <cylinderGeometry args={[0.86, 1.12, 0.34, 48]} />
        <meshStandardMaterial color="#0C1226" metalness={0.86} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.12, 0]}>
        <cylinderGeometry args={[1.56, 1.28, 0.42, 64]} />
        <meshStandardMaterial color="#101830" metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.88, 0]}>
        <cylinderGeometry args={[1.4, 1.4, 0.09, 64]} />
        <meshPhysicalMaterial color="#172442" metalness={0.62} roughness={0.14} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>

      {/* rim lights */}
      <mesh position={[0, -1.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.035, 12, 96]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.0} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.38, 0.026, 10, 96]} />
        <meshStandardMaterial color={accentSoft} emissive={accentSoft} emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.02, 0.02, 8, 80]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>

      {/* rotating holo arcs on platform */}
      <group ref={arcs} position={[0, -0.78, 0]}>
        {beams.map((beam, index) => (
          <group key={index} rotation={[0, beam.start, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.22, 0.018, 8, 42, Math.PI * 0.38]} />
              <meshStandardMaterial color={beam.color} emissive={beam.color} emissiveIntensity={2.1} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* floor glow */}
      <mesh position={[0, -0.825, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, 3.8]} />
        <meshBasicMaterial
          map={floorGlow}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* glow behind the floating token */}
      <mesh position={[0, 0.42, -0.75]} scale={[4.2, 4.2, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={tokenGlow}
          color={accent}
          transparent
          opacity={0.24}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* vertical halo arc */}
      <mesh ref={outer} position={[0, 0.3, -0.25]} rotation={[0, 0, 0.45]}>
        <torusGeometry args={[1.84, 0.024, 10, 120, Math.PI * 1.38]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.9} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.3, -0.3]} rotation={[0.25, 0.1, -1.1]}>
        <torusGeometry args={[2.05, 0.016, 8, 120, Math.PI * 0.9]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>

      {/* projection beam */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.58, 1.0, 1.45, 32, 1, true]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.065}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function PreviewContents({ gameId }: { gameId: GameId }) {
  const game = GAMES[gameId];
  return (
    <>
      <ambientLight intensity={0.55} color="#C7D2FE" />
      <directionalLight position={[3.5, 5, 5]} intensity={2.6} color="#F8FAFC" />
      <pointLight position={[-3.2, 1.2, 2.4]} intensity={26} distance={10} decay={2} color={game.accent} />
      <pointLight position={[3.2, 0.6, 1.8]} intensity={20} distance={9} decay={2} color={game.accentSoft} />
      <pointLight position={[0, -1, 3]} intensity={9} distance={6} decay={2} color="#8B5CF6" />

      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4} color={game.accent} position={[-5, 3, -3]} scale={[6, 2.5, 1]} />
          <Lightformer form="rect" intensity={3.4} color={game.accentSoft} position={[5, 2, -3]} scale={[5, 2, 1]} />
          <Lightformer form="ring" intensity={2.6} color="#F8FAFC" position={[0, 6, -2]} scale={3} />
        </group>
      </Environment>

      <PreviewCamera />

      <group position={[0, -0.08, 0]} scale={0.92}>
        <Pedestal accent={game.accent} accentSoft={game.accentSoft} />
        <Float speed={1.35} rotationIntensity={0.22} floatIntensity={0.6} floatingRange={[-0.1, 0.12]}>
          <group position={[0, 0.46, 0]} scale={0.98}>
            <GameTokenModel gameId={gameId} />
          </group>
        </Float>
        <Sparkles count={26} scale={[5, 4, 3]} position={[0, 0.6, 0]} size={2.4} speed={0.22} opacity={0.5} color={game.accentSoft} noise={0.4} />
      </group>
    </>
  );
}

export default function PreviewScene({ gameId }: { gameId: GameId }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 36, position: [0, 0.85, 5.5], near: 0.1, far: 60 }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <PreviewContents gameId={gameId} />
      </Suspense>
    </Canvas>
  );
}
