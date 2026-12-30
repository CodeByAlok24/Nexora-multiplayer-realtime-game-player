'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

type Phase = 'countdown' | 'playing' | 'locked' | 'urgent';

function LiveArena({ players, phase }: { players: string[]; phase: Phase }) {
  const core = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const color = phase === 'countdown' ? '#fbbf24' : phase === 'urgent' ? '#fb7185' : phase === 'locked' ? '#22d3ee' : '#8b5cf6';
  const seats = useMemo(() => players.slice(0, 12).map((playerColor, index, list) => {
    const angle = (index / Math.max(list.length, 1)) * Math.PI * 2;
    return { position: [Math.cos(angle) * 3.2, 0.5, Math.sin(angle) * 3.2] as [number, number, number], color: playerColor };
  }), [players]);

  useFrame((state, delta) => {
    if (core.current) {
      core.current.rotation.y += delta * (phase === 'urgent' ? 0.65 : 0.22);
      core.current.position.y = 0.9 + Math.sin(state.clock.elapsedTime * 1.2) * 0.08;
    }
    if (ring.current) ring.current.rotation.z += delta * (phase === 'urgent' ? 0.45 : 0.16);
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <pointLight color={color} intensity={phase === 'urgent' || phase === 'countdown' ? 10 : 5} distance={9} position={[0, 2.5, 0]} />
      <directionalLight position={[3, 7, 4]} intensity={1.6} color="#dbeafe" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
        <cylinderGeometry args={[3.8, 4.1, 0.3, 96]} />
        <meshStandardMaterial color="#0c1328" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <torusGeometry args={[3.55, 0.045, 10, 128]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={phase === 'urgent' || phase === 'countdown' ? 2.5 : 1.25} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]}>
        <torusGeometry args={[2.7, 0.018, 8, 96]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      <group ref={core} position={[0, 0.9, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshPhysicalMaterial color="#c4b5fd" emissive={color} emissiveIntensity={1.4} metalness={0.24} roughness={0.15} clearcoat={1} />
        </mesh>
        <mesh rotation={[0.9, 0.2, 0.4]}>
          <torusGeometry args={[1.05, 0.025, 8, 80]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.62} />
        </mesh>
      </group>
      {seats.map((seat, index) => (
        <group key={`${index}-${seat.color}`} position={seat.position}>
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color={seat.color} emissive={seat.color} emissiveIntensity={0.65} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
            <torusGeometry args={[0.3, 0.02, 7, 24]} />
            <meshBasicMaterial color={seat.color} transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function GameStateScene({ players, phase }: { players: string[]; phase: Phase }) {
  return (
    <Canvas
      camera={{ position: [0, 6.8, 9.5], fov: 42 }}
      dpr={[1, 1.25]}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      aria-hidden="true"
    >
      <LiveArena players={players} phase={phase} />
    </Canvas>
  );
}
