'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function HoloCore({
  scale = 1,
  colorA = '#8B5CF6',
  colorB = '#22D3EE',
  colorC = '#3B82F6',
}: {
  scale?: number;
  colorA?: string;
  colorB?: string;
  colorC?: string;
}) {
  const core = useRef<THREE.Mesh>(null);
  const wire = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Group>(null);
  const ringC = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (core.current) {
      core.current.rotation.y += delta * 0.35;
      core.current.rotation.x = Math.sin(t * 0.4) * 0.18;
    }
    if (wire.current) {
      wire.current.rotation.y -= delta * 0.24;
      wire.current.rotation.z += delta * 0.1;
    }
    if (shell.current) {
      shell.current.rotation.y += delta * 0.16;
      shell.current.rotation.x -= delta * 0.07;
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.55;
    if (ringB.current) ringB.current.rotation.y += delta * 0.38;
    if (ringC.current) ringC.current.rotation.y -= delta * 0.28;
  });

  return (
    <group scale={scale}>
      {/* central energy crystal */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshPhysicalMaterial
          color="#C4B5FD"
          emissive={colorA}
          emissiveIntensity={2.15}
          roughness={0.12}
          metalness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.08}
          flatShading
        />
      </mesh>

      {/* outer wireframe cage */}
      <mesh ref={wire}>
        <icosahedronGeometry args={[0.86, 1]} />
        <meshBasicMaterial color={colorB} wireframe transparent opacity={0.42} toneMapped={false} />
      </mesh>

      {/* glassy crystal shell */}
      <mesh ref={shell}>
        <octahedronGeometry args={[1.08, 0]} />
        <meshPhysicalMaterial
          color="#A5B4FC"
          roughness={0.06}
          metalness={0.55}
          transparent
          opacity={0.13}
          clearcoat={1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[0.3, 0.4, 0.1]}>
        <octahedronGeometry args={[1.08, 0]} />
        <meshBasicMaterial color={colorB} wireframe transparent opacity={0.17} toneMapped={false} />
      </mesh>

      {/* orbital rings */}
      <group rotation={[1.18, 0.2, 0.1]}>
        <mesh ref={ringA}>
          <torusGeometry args={[1.32, 0.024, 12, 96]} />
          <meshStandardMaterial color={colorB} emissive={colorB} emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
        <mesh position={[1.32, 0, 0]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" emissive={colorB} emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      </group>

      <group ref={ringB} rotation={[1.5, 0.9, 0.45]}>
        <mesh>
          <torusGeometry args={[1.56, 0.018, 10, 96, Math.PI * 1.45]} />
          <meshStandardMaterial color={colorA} emissive={colorA} emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        <mesh position={[1.56, 0, 0]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      </group>

      <group ref={ringC} rotation={[-1.12, 0.45, -0.4]}>
        <mesh>
          <torusGeometry args={[1.76, 0.014, 10, 96, Math.PI * 1.15]} />
          <meshStandardMaterial color={colorC} emissive={colorC} emissiveIntensity={2.1} toneMapped={false} />
        </mesh>
      </group>

      <pointLight color={colorA} intensity={9} distance={6.5} decay={2} />
    </group>
  );
}
