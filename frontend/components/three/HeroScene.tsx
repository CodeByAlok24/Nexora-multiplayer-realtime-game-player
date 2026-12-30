'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { GAMES } from '@/lib/game-catalog';
import type { GameId } from '@/lib/types';
import { HoloCore } from './HoloCore';
import { PlayerBeacon } from './PlayerBeacon';
import { createDiscGlowTexture, createGameCardTexture } from './textures';

const CARD_LAYOUT: Array<{
  gameId: GameId;
  position: [number, number, number];
  rotation: [number, number, number];
  speed: number;
}> = [
  { gameId: 'speed-quiz', position: [-4.05, 1.95, 1.55], rotation: [-0.04, 0.5, 0.055], speed: 1.15 },
  { gameId: 'guess-emoji', position: [4.12, 2.35, 0.8], rotation: [0.02, -0.5, -0.05], speed: 1.0 },
  { gameId: 'word-scramble', position: [-2.15, 3.48, -1.5], rotation: [-0.1, 0.34, 0.02], speed: 0.9 },
];

const BEACONS: Array<{ angle: number; color: string }> = [
  { angle: 0.62, color: '#22D3EE' },
  { angle: 1.88, color: '#F472B6' },
  { angle: 3.14, color: '#A78BFA' },
  { angle: 4.4, color: '#60A5FA' },
  { angle: 5.66, color: '#34D399' },
];

export function ArenaCamera() {
  const target = useMemo(() => new THREE.Vector3(0, 0.35, 0), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const px = state.pointer.x || 0;
    const py = state.pointer.y || 0;
    const drift = Math.sin(state.clock.elapsedTime * 0.18) * 0.22;
    desired.set(px * 0.42 + drift, 3.35 + py * 0.16, 15.1 - py * 0.18);
    const alpha = 1 - Math.exp(-2.8 * delta);
    state.camera.position.lerp(desired, alpha);
    look.set(target.x + px * 0.07, target.y - py * 0.035, target.z);
    state.camera.lookAt(look);
  });
  return null;
}

function SceneFitter({ children }: { children: React.ReactNode }) {
  const { width, height } = useThree((state) => state.viewport);
  const scale = THREE.MathUtils.clamp(Math.min(width / 12.6, height / 10), 0.55, 1.12);
  return (
    <group scale={scale} position={[1.9, -0.12, 0]}>
      {children}
    </group>
  );
}

export function FloatingPlatform() {
  const arcs = useRef<THREE.Group>(null);
  const ticks = useMemo(
    () =>
      Array.from({ length: 48 }, (_, index) => {
        const angle = (index / 48) * Math.PI * 2;
        return {
          angle,
          major: index % 4 === 0,
          color: index % 8 === 0 ? '#22D3EE' : index % 4 === 0 ? '#A78BFA' : '#64748B',
        };
      }),
    [],
  );
  const arcSpecs = useMemo(
    () => [
      { start: 0.0, color: '#22D3EE' },
      { start: Math.PI * 0.5, color: '#8B5CF6' },
      { start: Math.PI, color: '#3B82F6' },
      { start: Math.PI * 1.5, color: '#22D3EE' },
    ],
    [],
  );

  useFrame((_, delta) => {
    if (arcs.current) arcs.current.rotation.y += delta * 0.055;
  });

  return (
    <group>
      {/* main floating disc */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[4.3, 4.08, 0.46, 96]} />
        <meshStandardMaterial color="#0D1429" metalness={0.86} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.255, 0]} receiveShadow>
        <cylinderGeometry args={[4.05, 4.05, 0.075, 96]} />
        <meshPhysicalMaterial
          color="#111A33"
          metalness={0.72}
          roughness={0.17}
          clearcoat={1}
          clearcoatRoughness={0.14}
        />
      </mesh>
      {/* inner arena floor */}
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[1.5, 3.3, 96]} />
        <meshStandardMaterial
          color="#0A1226"
          metalness={0.78}
          roughness={0.2}
          emissive="#0A1730"
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0, 0.302, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.5, 64]} />
        <meshPhysicalMaterial
          color="#101B36"
          metalness={0.7}
          roughness={0.12}
          clearcoat={1}
          emissive="#1E2A5A"
          emissiveIntensity={0.55}
        />
      </mesh>

      {/* outer neon rim */}
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.24, 0.062, 16, 140]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={2.15} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.18, 0.022, 10, 140]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>

      {/* concentric holographic rings */}
      <NeonRing radius={3.94} color="#22D3EE" />
      <NeonRing radius={2.58} color="#8B5CF6" thickness={0.022} intensity={1.6} />
      <NeonRing radius={1.56} color="#60A5FA" thickness={0.032} intensity={1.8} position={[0, 0.325, 0]} />

      {/* rotating segmented arcs */}
      <group ref={arcs} position={[0, 0.34, 0]}>
        {arcSpecs.map((arc, index) => (
          <group key={arc.color + index} rotation={[0, arc.start, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[3.42, 0.036, 10, 48, Math.PI * 0.34]} />
              <meshStandardMaterial color={arc.color} emissive={arc.color} emissiveIntensity={2.3} toneMapped={false} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
              <torusGeometry args={[2.08, 0.02, 8, 36, Math.PI * 0.22]} />
              <meshStandardMaterial color="#E0E7FF" emissive="#A5B4FC" emissiveIntensity={1.8} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* dial ticks */}
      {ticks.map((tick, index) => {
        const radius = tick.major ? 3.82 : 3.72;
        return (
          <mesh
            key={index}
            position={[Math.cos(tick.angle) * radius, 0.342, Math.sin(tick.angle) * radius]}
            rotation={[0, Math.PI / 2 - tick.angle, 0]}
          >
            <boxGeometry args={[tick.major ? 0.034 : 0.018, 0.012, tick.major ? 0.26 : 0.12]} />
            <meshStandardMaterial
              color={tick.color}
              emissive={tick.color}
              emissiveIntensity={tick.major ? 1.5 : 0.55}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* rim pylons */}
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 4.03;
        const color = index % 2 === 0 ? '#22D3EE' : '#8B5CF6';
        return (
          <group key={index} position={[Math.cos(angle) * r, 0.28, Math.sin(angle) * r]} rotation={[0, -angle, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.24, 0.28, 0.3]} />
              <meshStandardMaterial color="#141D37" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.16, 0]}>
              <boxGeometry args={[0.18, 0.04, 0.22]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* anti-gravity understructure */}
      <mesh castShadow position={[0, -0.92, 0]}>
        <cylinderGeometry args={[3.42, 1.05, 1.42, 64, 1]} />
        <meshStandardMaterial color="#0B1124" metalness={0.88} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.15, 0.035, 10, 100]} />
        <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.15, 0.032, 10, 96]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.82, 0.075, 16, 64]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.9, 0]}>
        <cylinderGeometry args={[0.64, 0.36, 0.3, 32]} />
        <meshStandardMaterial color="#0E1730" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.75, 0]}>
        <cylinderGeometry args={[0.78, 0.42, 0.42, 32, 1, true]} />
        <meshBasicMaterial
          color="#22D3EE"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export function NeonRing({
  radius,
  color,
  position = [0, 0.33, 0],
  thickness = 0.02,
  intensity = 1.5,
}: {
  radius: number;
  color: string;
  position?: [number, number, number];
  thickness?: number;
  intensity?: number;
}) {
  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, thickness, 10, 120]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
    </mesh>
  );
}

export function HolographicCore() {
  return (
    <Float speed={1.25} rotationIntensity={0.16} floatIntensity={0.55} floatingRange={[-0.12, 0.14]}>
      <group position={[0, 2.08, 0]}>
        <HoloCore scale={0.9} />
        <mesh position={[0, -1.1, 0]}>
          <coneGeometry args={[0.85, 1.3, 32, 1, true]} />
          <meshBasicMaterial
            color="#22D3EE"
            transparent
            opacity={0.055}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingGameCard({
  gameId,
  position,
  rotation,
  speed,
}: {
  gameId: GameId;
  position: [number, number, number];
  rotation: [number, number, number];
  speed: number;
}) {
  const game = GAMES[gameId];
  const texture = useMemo(() => createGameCardTexture(gameId), [gameId]);
  const glow = useMemo(() => createDiscGlowTexture(game.accent), [game.accent]);

  useEffect(() => {
    return () => {
      texture.dispose();
      glow.dispose();
    };
  }, [texture, glow]);

  return (
    <Float speed={speed} rotationIntensity={0.22} floatIntensity={0.55} floatingRange={[-0.14, 0.16]}>
      <group position={position} rotation={rotation}>
        {/* soft rim halo behind the card */}
        <mesh position={[0, 0, -0.09]} scale={[3.1, 2.2, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={glow}
            transparent
            opacity={0.32}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <RoundedBox args={[1.96, 1.23, 0.065]} radius={0.09} smoothness={4} castShadow>
          <meshPhysicalMaterial
            color="#0D1428"
            emissive={game.accent}
            emissiveIntensity={0.2}
            metalness={0.65}
            roughness={0.26}
            clearcoat={0.8}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[1.88, 1.175]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </Float>
  );
}

export function FloatingGeometry() {
  const knot = useRef<THREE.Mesh>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (knot.current) {
      knot.current.rotation.x += delta * 0.22;
      knot.current.rotation.y += delta * 0.16;
    }
    if (crystal.current) {
      crystal.current.rotation.y -= delta * 0.35;
      crystal.current.rotation.x += delta * 0.12;
    }
    if (orbit.current) orbit.current.rotation.y += delta * 0.1;
  });

  return (
    <group>
      <Float speed={1.1} rotationIntensity={0.25} floatIntensity={0.7} floatingRange={[-0.2, 0.24]}>
        <mesh ref={knot} position={[-5.05, 0.1, -0.9]} scale={0.95} castShadow>
          <torusKnotGeometry args={[0.42, 0.125, 84, 14]} />
          <meshPhysicalMaterial
            color="#6D4AE6"
            emissive="#8B5CF6"
            emissiveIntensity={0.65}
            metalness={0.72}
            roughness={0.2}
            clearcoat={1}
          />
        </mesh>
      </Float>

      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8} floatingRange={[-0.22, 0.22]}>
        <group position={[5.02, 0.05, 0.15]}>
          <mesh ref={crystal} castShadow>
            <octahedronGeometry args={[0.38, 0]} />
            <meshPhysicalMaterial
              color="#67E8F9"
              emissive="#22D3EE"
              emissiveIntensity={1.3}
              metalness={0.3}
              roughness={0.12}
              clearcoat={1}
            />
          </mesh>
          <mesh scale={1.35}>
            <icosahedronGeometry args={[0.38, 0]} />
            <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.28} toneMapped={false} />
          </mesh>
        </group>
      </Float>

      <Float speed={1.25} rotationIntensity={0.5} floatIntensity={0.6} floatingRange={[-0.2, 0.2]}>
        <mesh position={[-3.4, -1.85, 1.2]} rotation={[0.5, 0.2, 0.3]} castShadow>
          <torusGeometry args={[0.36, 0.12, 20, 48]} />
          <meshPhysicalMaterial color="#3B82F6" metalness={0.82} roughness={0.2} clearcoat={1} emissive="#1D4ED8" emissiveIntensity={0.4} />
        </mesh>
      </Float>

      <Float speed={1.05} rotationIntensity={0.5} floatIntensity={0.8} floatingRange={[-0.22, 0.2]}>
        <mesh position={[3.35, -1.95, 1.0]} rotation={[0.2, 0.5, 0.1]} castShadow>
          <dodecahedronGeometry args={[0.3, 0]} />
          <meshPhysicalMaterial color="#3D4D79" metalness={0.9} roughness={0.22} clearcoat={0.6} emissive="#8B5CF6" emissiveIntensity={0.2} flatShading />
        </mesh>
      </Float>

      <Float speed={1.6} rotationIntensity={0.6} floatIntensity={0.7} floatingRange={[-0.15, 0.15]}>
        <mesh position={[1.35, 4.05, 1.35]} rotation={[0.4, 0.2, 0.5]}>
          <tetrahedronGeometry args={[0.22, 0]} />
          <meshPhysicalMaterial color="#A78BFA" emissive="#8B5CF6" emissiveIntensity={0.9} metalness={0.4} roughness={0.15} clearcoat={1} />
        </mesh>
      </Float>

      <group ref={orbit} position={[0, -0.9, 0]}>
        <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.5}>
          <mesh position={[-4.45, -0.75, 0.75]} rotation={[0.7, 0.4, 0.3]} castShadow>
            <icosahedronGeometry args={[0.24, 0]} />
            <meshPhysicalMaterial color="#1E293B" metalness={0.9} roughness={0.24} emissive="#22D3EE" emissiveIntensity={0.35} flatShading />
          </mesh>
          <mesh position={[4.35, 1.4, -1.2]} rotation={[0.2, 0.7, 0.4]}>
            <boxGeometry args={[0.32, 0.32, 0.32]} />
            <meshPhysicalMaterial color="#334155" metalness={0.85} roughness={0.22} emissive="#3B82F6" emissiveIntensity={0.4} />
          </mesh>
        </Float>
      </group>
    </group>
  );
}

export function ParticleField() {
  return (
    <>
      <Sparkles count={52} scale={[14, 8, 8]} size={2} speed={0.16} opacity={0.42} color="#818CF8" noise={0.5} />
      <Sparkles count={18} scale={[12, 6, 6]} size={2.8} speed={0.12} opacity={0.3} color="#22D3EE" noise={0.4} />
    </>
  );
}

export function ArenaScene() {
  return (
    <>
      <color attach="background" args={['#070A16']} />
      <fog attach="fog" args={['#070A16', 18, 34]} />

      <ambientLight intensity={0.36} color="#B8C4FF" />
      <directionalLight
        position={[5, 9, 6]}
        intensity={2.7}
        color="#E0E7FF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0003}
      />
      <pointLight position={[-5.5, 2.2, 3]} intensity={18} distance={15} decay={2} color="#8B5CF6" />
      <pointLight position={[5.5, 2.6, 3.5]} intensity={16} distance={14} decay={2} color="#22D3EE" />
      <pointLight position={[0, -2.8, 4.5]} intensity={8} distance={12} decay={2} color="#3B82F6" />

      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4} color="#8B5CF6" position={[-6, 4, -4]} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={3.4} color="#22D3EE" position={[7, 2, -3]} scale={[6, 2, 1]} />
          <Lightformer form="ring" intensity={2.2} color="#3B82F6" position={[0, 8, -5]} scale={4} />
          <Lightformer form="rect" intensity={1.4} color="#F8FAFC" position={[0, -2, 7]} scale={[10, 2, 1]} />
        </group>
      </Environment>

      <ArenaCamera />

      <SceneFitter>
        {/* distant orbital arcs */}
        <mesh rotation={[1.18, 0.1, 0.25]} position={[0, 1.5, -4.2]}>
          <torusGeometry args={[8.9, 0.014, 8, 180]} />
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.22} toneMapped={false} />
        </mesh>
        <mesh rotation={[1.32, -0.18, -0.35]} position={[0, 1.1, -5.2]}>
          <torusGeometry args={[10.6, 0.012, 8, 180, Math.PI * 1.7]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.15} toneMapped={false} />
        </mesh>

        <FloatingPlatform />

        <HolographicCore />

        {BEACONS.map((beacon, index) => {
          const radius = 2.88;
          const x = Math.cos(beacon.angle) * radius;
          const z = Math.sin(beacon.angle) * radius;
          return (
            <PlayerBeacon
              key={beacon.color}
              color={beacon.color}
              position={[x, 0.3, z]}
              rotationY={-Math.PI / 2 - beacon.angle}
              phase={index * 1.3}
              scale={0.95}
            />
          );
        })}

        {CARD_LAYOUT.map((card) => (
          <FloatingGameCard key={card.gameId} {...card} />
        ))}

        <FloatingGeometry />
        <ParticleField />
      </SceneFitter>

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.5} luminanceThreshold={0.76} luminanceSmoothing={0.24} radius={0.58} />
      </EffectComposer>
    </>
  );
}

export default function HeroScene({ onReady }: { onReady?: () => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.65]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMappingExposure: 1.04 }}
      camera={{ fov: 34, position: [0, 3.35, 15.1], near: 0.1, far: 90 }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
      onCreated={() => onReady?.()}
    >
      <Suspense fallback={null}>
        <ArenaScene />
      </Suspense>
    </Canvas>
  );
}
