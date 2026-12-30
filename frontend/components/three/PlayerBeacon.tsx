'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createDiscGlowTexture } from './textures';

export function PlayerBeacon({
  color,
  position,
  rotationY = 0,
  phase = 0,
  scale = 1,
}: {
  color: string;
  position: [number, number, number];
  rotationY?: number;
  phase?: number;
  scale?: number;
}) {
  const avatar = useRef<THREE.Group>(null);
  const glowTexture = useMemo(() => createDiscGlowTexture(color), [color]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!avatar.current) return;
    avatar.current.position.y = 0.09 + Math.sin(t * 1.25 + phase) * 0.055;
    avatar.current.rotation.y = Math.sin(t * 0.55 + phase) * 0.16;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* pedestal */}
      <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.5, 0.11, 32]} />
        <meshStandardMaterial color="#0D1428" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.118, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.41, 0.022, 10, 48]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.9} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.35, 1.35]} />
        <meshBasicMaterial
          map={glowTexture}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* projection cone */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 0.86, 24, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.065}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* holo avatar */}
      <group ref={avatar}>
        <mesh position={[0, 0.63, 0]} castShadow>
          <capsuleGeometry args={[0.205, 0.4, 10, 20]} />
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.38}
            roughness={0.2}
            metalness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.12}
            transparent
            opacity={0.94}
          />
        </mesh>
        {/* head */}
        <mesh position={[0, 1.14, 0]} castShadow>
          <sphereGeometry args={[0.235, 32, 24]} />
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.48}
            roughness={0.16}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {/* visor */}
        <mesh position={[0, 1.165, 0.135]} scale={[1, 0.52, 0.6]}>
          <sphereGeometry args={[0.17, 24, 16]} />
          <meshPhysicalMaterial color="#070B17" roughness={0.06} metalness={0.7} clearcoat={1} />
        </mesh>
        {/* halo */}
        <mesh position={[0, 1.47, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.235, 0.021, 10, 40]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
        {/* collar */}
        <mesh position={[0, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.018, 8, 36]} />
          <meshStandardMaterial color="#F8FAFC" emissive={color} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* chest light */}
        <mesh position={[0, 0.68, 0.2]}>
          <octahedronGeometry args={[0.06, 0]} />
          <meshStandardMaterial color="#FFFFFF" emissive={color} emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
