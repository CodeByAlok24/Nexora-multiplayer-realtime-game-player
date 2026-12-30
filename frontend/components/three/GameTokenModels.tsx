'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { GameId } from '@/lib/types';

function BoltModel({ scale = 1 }: { scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const pts: Array<[number, number]> = [
      [0.22, 1.05],
      [-0.55, 0.02],
      [-0.08, 0.02],
      [-0.24, -1.05],
      [0.56, -0.08],
      [0.08, -0.08],
    ];
    shape.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.25,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.055,
      bevelThickness: 0.055,
      curveSegments: 8,
    });
    geo.center();
    return geo;
  }, []);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.55 + 0.15;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.06;
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.35;
    if (ringB.current) ringB.current.rotation.z -= delta * 0.22;
  });

  return (
    <group scale={scale}>
      <group ref={group}>
        <mesh geometry={geometry} castShadow>
          <meshPhysicalMaterial
            color="#7DD3FC"
            emissive="#22D3EE"
            emissiveIntensity={0.95}
            metalness={0.35}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
        <mesh geometry={geometry} scale={1.045} position={[0, 0, -0.04]}>
          <meshBasicMaterial color="#3B82F6" transparent opacity={0.25} />
        </mesh>
      </group>
      <mesh ref={ringA} rotation={[1.15, 0.25, 0.2]}>
        <torusGeometry args={[1.05, 0.032, 12, 72]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.9} toneMapped={false} />
      </mesh>
      <mesh ref={ringB} rotation={[1.45, -0.35, -0.55]}>
        <torusGeometry args={[1.26, 0.018, 10, 72, Math.PI * 1.32]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh position={[0.88, 0.42, 0.32]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#A78BFA" emissive="#8B5CF6" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <mesh position={[-0.92, -0.35, 0.2]}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial color="#93C5FD" emissive="#3B82F6" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

function EmojiModel({ scale = 1 }: { scale?: number }) {
  const face = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (face.current) {
      face.current.rotation.y = Math.sin(t * 0.65) * 0.42;
      face.current.rotation.x = Math.sin(t * 0.45) * 0.06;
      face.current.position.y = Math.sin(t * 1.15) * 0.06;
    }
    if (ring.current) {
      ring.current.rotation.z += delta * 0.18;
      ring.current.rotation.x = 1.08 + Math.sin(t * 0.4) * 0.08;
    }
  });

  const smileArc = Math.PI * 0.72;
  const smileRotation = Math.PI * 1.5 - smileArc / 2;

  return (
    <group scale={scale}>
      <group ref={face}>
        <mesh castShadow>
          <sphereGeometry args={[0.78, 48, 48]} />
          <meshPhysicalMaterial
            color="#FDE047"
            emissive="#F59E0B"
            emissiveIntensity={0.14}
            roughness={0.2}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.12}
          />
        </mesh>
        {/* eyes */}
        <mesh position={[-0.25, 0.16, 0.7]} scale={[0.74, 1.12, 0.32]}>
          <sphereGeometry args={[0.1, 20, 20]} />
          <meshPhysicalMaterial color="#14132E" roughness={0.12} clearcoat={1} />
        </mesh>
        <mesh position={[0.25, 0.16, 0.7]} scale={[0.74, 1.12, 0.32]}>
          <sphereGeometry args={[0.1, 20, 20]} />
          <meshPhysicalMaterial color="#14132E" roughness={0.12} clearcoat={1} />
        </mesh>
        {/* eye sparkles */}
        <mesh position={[-0.225, 0.2, 0.735]}>
          <sphereGeometry args={[0.024, 10, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.275, 0.2, 0.735]}>
          <sphereGeometry args={[0.024, 10, 10]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {/* smile */}
        <mesh position={[0, -0.17, 0.725]} rotation={[0, 0, smileRotation]} scale={[1, 1, 0.55]}>
          <torusGeometry args={[0.29, 0.052, 12, 48, smileArc]} />
          <meshPhysicalMaterial color="#14132E" roughness={0.15} clearcoat={1} />
        </mesh>
        {/* rosy cheeks */}
        <mesh position={[-0.46, -0.06, 0.61]} rotation={[0, -0.72, 0]} scale={[1, 0.72, 0.18]}>
          <sphereGeometry args={[0.12, 20, 20]} />
          <meshBasicMaterial color="#FB7185" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.46, -0.06, 0.61]} rotation={[0, 0.72, 0]} scale={[1, 0.72, 0.18]}>
          <sphereGeometry args={[0.12, 20, 20]} />
          <meshBasicMaterial color="#FB7185" transparent opacity={0.55} />
        </mesh>
      </group>

      <group ref={ring}>
        <mesh>
          <torusGeometry args={[1.08, 0.03, 12, 80]} />
          <meshStandardMaterial color="#A78BFA" emissive="#8B5CF6" emissiveIntensity={1.9} toneMapped={false} />
        </mesh>
        <mesh position={[1.08, 0, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#F9A8D4" emissive="#F472B6" emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
        <mesh position={[-1.08, 0, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function makeLetterTexture(letter: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 168px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 140);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function ScrambleModel({ scale = 1 }: { scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const letters = useMemo(
    () =>
      [
        { char: 'W', color: '#7C5CF6', pos: [-0.64, 0.06, 0.06] as [number, number, number], rot: [-0.08, 0.42, 0.1] as [number, number, number] },
        { char: 'O', color: '#3B82F6', pos: [0.02, 0.44, -0.16] as [number, number, number], rot: [0.05, -0.18, -0.07] as [number, number, number] },
        { char: 'R', color: '#0EA5C9', pos: [0.64, -0.04, 0.14] as [number, number, number], rot: [0.1, -0.5, 0.08] as [number, number, number] },
      ].map((item) => ({ ...item, texture: makeLetterTexture(item.char) })),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.55) * 0.42 - 0.1;
      group.current.position.y = Math.sin(t * 1.05) * 0.055;
    }
    if (ring.current) ring.current.rotation.z -= delta * 0.28;
  });

  return (
    <group scale={scale}>
      <group ref={group}>
        {letters.map((item) => (
          <group key={item.char} position={item.pos} rotation={item.rot}>
            <RoundedBox args={[0.7, 0.7, 0.7]} radius={0.11} smoothness={4} castShadow>
              <meshPhysicalMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={0.24}
                roughness={0.2}
                metalness={0.3}
                clearcoat={1}
                clearcoatRoughness={0.12}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.356]}>
              <planeGeometry args={[0.56, 0.56]} />
              <meshBasicMaterial map={item.texture} transparent depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.356]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.56, 0.56]} />
              <meshBasicMaterial map={item.texture} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh ref={ring} rotation={[1.22, 0.2, 0.15]}>
        <torusGeometry args={[1.22, 0.026, 12, 80, Math.PI * 1.55]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <mesh position={[-1.0, 0.55, 0.25]}>
        <tetrahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function GameTokenModel({ gameId, scale = 1 }: { gameId: GameId; scale?: number }) {
  if (gameId === 'speed-quiz') return <BoltModel scale={scale} />;
  if (gameId === 'guess-emoji') return <EmojiModel scale={scale} />;
  return <ScrambleModel scale={scale} />;
}

/** Miniature token scene used by game cards. Fits inside a transparent canvas. */
export function GameTokenStage({ gameId }: { gameId: GameId }) {
  const accent = gameId === 'speed-quiz' ? '#3B82F6' : gameId === 'guess-emoji' ? '#8B5CF6' : '#22D3EE';
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={3.2} color="#F8FAFC" />
      <pointLight position={[-3, -1, 3]} intensity={12} color={accent} distance={8} decay={2} />
      <pointLight position={[3, 1, 2]} intensity={7} color="#22D3EE" distance={8} decay={2} />
      <Float speed={1.3} rotationIntensity={0.16} floatIntensity={0.35} floatingRange={[-0.08, 0.1]}>
        <GameTokenModel gameId={gameId} scale={1.04} />
      </Float>
    </>
  );
}
