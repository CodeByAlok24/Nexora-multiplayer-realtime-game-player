'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, MeshReflectorMaterial, RoundedBox, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { createGlowTexture, createNameplateTexture } from './textures';

export interface PodiumEntry {
  rank: number;
  name: string;
  score: number;
  color: string;
}

const SLOTS = [
  { rank: 2 as const, x: -2.28, height: 1.22, color: '#93C5FD' },
  { rank: 1 as const, x: 0, height: 1.78, color: '#FCD34D' },
  { rank: 3 as const, x: 2.28, height: 0.94, color: '#C4B5FD' },
];

function PodiumCamera() {
  const target = useMemo(() => new THREE.Vector3(0, 1.32, 0), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const px = state.pointer.x || 0;
    const py = state.pointer.y || 0;
    desired.set(px * 0.7, 2.9 + py * 0.25, 8.75);
    state.camera.position.lerp(desired, 1 - Math.exp(-2.6 * delta));
    look.set(target.x + px * 0.12, target.y - py * 0.06, target.z);
    state.camera.lookAt(look);
  });
  return null;
}

function Nameplate({
  rank,
  x,
  height,
  entry,
  mode,
}: {
  rank: number;
  x: number;
  height: number;
  entry: PodiumEntry | undefined;
  mode: 'round' | 'tournament';
}) {
  const color = entry?.color ?? '#64748B';
  const occupied = Boolean(entry);
  const label =
    rank === 1
      ? mode === 'tournament'
        ? 'TOURNAMENT CHAMPION'
        : 'ROUND MVP'
      : rank === 2
        ? '2ND PLACE'
        : '3RD PLACE';

  const texture = useMemo(
    () =>
      createNameplateTexture({
        rank,
        name: entry?.name ?? 'Waiting for a rival',
        score: entry?.score ?? 0,
        color,
        occupied,
        label: occupied ? label : 'OPEN SLOT',
      }),
    [rank, entry?.name, entry?.score, color, occupied, label],
  );

  useEffect(() => () => texture.dispose(), [texture]);

  const plateY = Math.max(0.56, height * 0.56);
  const plateHeight = 0.82;
  const plateWidth = plateHeight * (640 / 280);

  return (
    <mesh position={[x, plateY, 0.708]}>
      <planeGeometry args={[plateWidth, plateHeight]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

function PodiumBlock({
  rank,
  x,
  height,
  baseColor,
  entry,
  mode,
}: {
  rank: number;
  x: number;
  height: number;
  baseColor: string;
  entry?: PodiumEntry;
  mode: 'round' | 'tournament';
}) {
  const color = entry?.color ?? baseColor;
  const active = Boolean(entry);
  return (
    <group>
      <RoundedBox
        args={[2.06, height, 1.42]}
        radius={0.09}
        smoothness={4}
        position={[x, height / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#0E162B"
          metalness={0.82}
          roughness={0.24}
          clearcoat={0.75}
          clearcoatRoughness={0.2}
          emissive={active ? color : '#1E293B'}
          emissiveIntensity={active ? 0.1 : 0.02}
        />
      </RoundedBox>

      {/* illuminated top slab */}
      <RoundedBox
        args={[2.14, 0.14, 1.5]}
        radius={0.055}
        smoothness={4}
        position={[x, height + 0.025, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#17223E"
          metalness={0.78}
          roughness={0.18}
          clearcoat={1}
          emissive={active ? color : '#334155'}
          emissiveIntensity={active ? 0.34 : 0.08}
        />
      </RoundedBox>

      {/* glowing top edge */}
      <mesh position={[x, height - 0.035, 0.675]}>
        <boxGeometry args={[1.84, 0.032, 0.04]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 2.4 : 0.8}
          toneMapped={false}
        />
      </mesh>

      {/* vertical accent inlays */}
      <mesh position={[x - 0.955, height * 0.5, 0.686]}>
        <boxGeometry args={[0.022, height * 0.72, 0.022]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 1.3 : 0.35}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[x + 0.955, height * 0.5, 0.686]}>
        <boxGeometry args={[0.022, height * 0.72, 0.022]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 1.3 : 0.35}
          toneMapped={false}
        />
      </mesh>

      {/* base glow strip */}
      <mesh position={[x, 0.04, 0.7]}>
        <boxGeometry args={[2.0, 0.04, 0.025]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 1.6 : 0.5}
          toneMapped={false}
        />
      </mesh>

      <Nameplate rank={rank} x={x} height={height} entry={entry} mode={mode} />
    </group>
  );
}

function Crown({
  position,
  color,
  active,
  size = 1,
}: {
  position: [number, number, number];
  color: string;
  active: boolean;
  size?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const glow = useMemo(() => createGlowTexture(), []);
  useEffect(() => () => glow.dispose(), [glow]);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.position.y = position[1] + Math.sin(t * 1.4) * 0.08;
    group.current.rotation.y = t * 0.55;
  });

  return (
    <group ref={group} position={position}>
      <sprite scale={[2.0 * size, 2.0 * size, 1]}>
        <spriteMaterial
          map={glow}
          color={active ? color : '#64748B'}
          transparent
          opacity={active ? 0.36 : 0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <group scale={size}>
        {active ? (
          <>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.31, 0.24, 10, 1, true]} />
              <meshPhysicalMaterial
                color="#FDE68A"
                emissive="#F59E0B"
                emissiveIntensity={0.65}
                metalness={0.9}
                roughness={0.16}
                clearcoat={1}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.31, 0.032, 10, 48]} />
              <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={1.5} metalness={0.8} roughness={0.18} toneMapped={false} />
            </mesh>
            {Array.from({ length: 6 }, (_, index) => {
              const angle = (index / 6) * Math.PI * 2;
              return (
                <group key={index} position={[Math.cos(angle) * 0.275, 0.14, Math.sin(angle) * 0.275]}>
                  <mesh>
                    <coneGeometry args={[0.062, 0.21, 6]} />
                    <meshPhysicalMaterial
                      color="#FEF3C7"
                      emissive="#FBBF24"
                      emissiveIntensity={0.7}
                      metalness={0.85}
                      roughness={0.15}
                    />
                  </mesh>
                  <mesh position={[0, 0.13, 0]}>
                    <sphereGeometry args={[0.046, 12, 12]} />
                    <meshStandardMaterial color="#FFFFFF" emissive={color} emissiveIntensity={1.8} toneMapped={false} />
                  </mesh>
                </group>
              );
            })}
            <mesh position={[0, 0.06, 0]}>
              <octahedronGeometry args={[0.085, 0]} />
              <meshStandardMaterial color="#FFFFFF" emissive={color} emissiveIntensity={2.3} toneMapped={false} />
            </mesh>
          </>
        ) : (
          <>
            <mesh>
              <octahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color="#334155" emissive="#334155" emissiveIntensity={0.5} metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.26, 0.015, 8, 36]} />
              <meshStandardMaterial color="#475569" emissive="#475569" emissiveIntensity={0.3} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

function PodiumContents({ entries, mode }: { entries: PodiumEntry[]; mode: 'round' | 'tournament' }) {
  const byRank = useMemo(() => {
    const map = new Map<number, PodiumEntry>();
    entries.forEach((entry) => {
      if (entry.rank >= 1 && entry.rank <= 3) map.set(entry.rank, entry);
    });
    return map;
  }, [entries]);

  const winner = byRank.get(1);

  return (
    <>
      <color attach="background" args={['#070A16']} />
      <fog attach="fog" args={['#070A16', 12, 25]} />

      <ambientLight intensity={0.4} color="#B8C4FF" />
      <directionalLight
        position={[4, 8, 6]}
        intensity={2.6}
        color="#EEF2FF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-4.5, 3, 3]} intensity={34} distance={13} decay={2} color="#8B5CF6" />
      <pointLight position={[4.5, 2.6, 3]} intensity={28} distance={13} decay={2} color="#22D3EE" />
      <pointLight position={[0, 3.4, 1]} intensity={16} distance={8} decay={2} color="#FBBF24" />

      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4} color="#8B5CF6" position={[-6, 4, -4]} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={3.2} color="#22D3EE" position={[6, 2.6, -3]} scale={[6, 2.5, 1]} />
          <Lightformer form="ring" intensity={2.6} color="#FDE68A" position={[0, 8, -1]} scale={3} />
          <Lightformer form="rect" intensity={1.6} color="#F8FAFC" position={[0, 2, 8]} scale={[6, 2, 1]} />
        </group>
      </Environment>

      <PodiumCamera />

      {/* backdrop halo rings */}
      <mesh position={[0, 2.15, -4.6]} rotation={[0, 0, 0]}>
        <torusGeometry args={[3.5, 0.028, 10, 140]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.15, -4.8]}>
        <torusGeometry args={[4.35, 0.02, 10, 140, Math.PI * 1.4]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.15, -5.2]}>
        <torusGeometry args={[5.25, 0.014, 8, 140, Math.PI * 1.1]} />
        <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>

      {/* light shafts */}
      <mesh position={[0, 3.1, -0.4]}>
        <cylinderGeometry args={[0.7, 2.1, 6.6, 36, 1, true]} />
        <meshBasicMaterial
          color={winner ? winner.color : '#8B5CF6'}
          transparent
          opacity={0.04}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-2.28, 2.8, -0.3]}>
        <cylinderGeometry args={[0.5, 1.5, 5.8, 28, 1, true]} />
        <meshBasicMaterial
          color="#60A5FA"
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[2.28, 2.7, -0.3]}>
        <cylinderGeometry args={[0.5, 1.4, 5.6, 28, 1, true]} />
        <meshBasicMaterial
          color="#A78BFA"
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* reflective stage */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]} receiveShadow>
        <planeGeometry args={[60, 40]} />
        <MeshReflectorMaterial
          resolution={256}
          blur={[260, 90]}
          mixBlur={0.95}
          mixStrength={20}
          roughness={0.84}
          depthScale={1.15}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.4}
          color="#080D1D"
          metalness={0.72}
          mirror={0.48}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.55, 3.63, 96]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.28} toneMapped={false} />
      </mesh>

      {SLOTS.map((slot) => (
        <PodiumBlock
          key={slot.rank}
          rank={slot.rank}
          x={slot.x}
          height={slot.height}
          baseColor={slot.color}
          entry={byRank.get(slot.rank)}
          mode={mode}
        />
      ))}

      <Crown position={[0, 1.78 + 0.64, 0]} color={winner?.color ?? '#FBBF24'} active={Boolean(winner)} size={1} />
      <Crown position={[-2.28, 1.22 + 0.44, 0]} color="#93C5FD" active={Boolean(byRank.get(2))} size={0.6} />
      <Crown position={[2.28, 0.94 + 0.42, 0]} color="#C4B5FD" active={Boolean(byRank.get(3))} size={0.54} />

      <Sparkles count={34} scale={[6, 3.2, 3]} position={[0, 2.9, 0]} size={2.4} speed={0.2} opacity={0.55} color="#FDE68A" noise={0.4} />
      <Sparkles count={22} scale={[9, 4, 4]} position={[0, 2.2, -1]} size={2.8} speed={0.16} opacity={0.35} color="#818CF8" noise={0.3} />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.62} luminanceThreshold={0.74} luminanceSmoothing={0.25} radius={0.58} />
      </EffectComposer>
    </>
  );
}

export default function PodiumScene({
  entries,
  mode = 'round',
}: {
  entries: PodiumEntry[];
  mode?: 'round' | 'tournament';
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.55]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMappingExposure: 1.03 }}
      camera={{ fov: 34, position: [0, 2.9, 8.75], near: 0.1, far: 80 }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <PodiumContents entries={entries} mode={mode} />
      </Suspense>
    </Canvas>
  );
}
