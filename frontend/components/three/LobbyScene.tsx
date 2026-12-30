'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, MeshReflectorMaterial, RoundedBox, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { HoloCore } from './HoloCore';
import { createDiscGlowTexture } from './textures';

const FLOOR_Y = -1.55;

function LobbyCameraRig() {
  const target = useMemo(() => new THREE.Vector3(0, -0.22, 0), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const px = state.pointer.x || 0;
    const py = state.pointer.y || 0;
    const drift = Math.sin(state.clock.elapsedTime * 0.16) * 0.18;
    desired.set(px * 0.72 + drift, 5.35 + py * 0.28, 11.1 - py * 0.3);
    state.camera.position.lerp(desired, 1 - Math.exp(-2.4 * delta));
    look.set(target.x + px * 0.1, target.y - py * 0.08, target.z);
    state.camera.lookAt(look);
  });
  return null;
}

function SceneFitter({ children }: { children: React.ReactNode }) {
  const { width } = useThree((state) => state.viewport);
  const scale = THREE.MathUtils.clamp(width / 13.2, 0.82, 1.1);
  return (
    <group scale={scale} position={[0, 0.05, 0]}>
      {children}
    </group>
  );
}

function CommandTable() {
  const arcsOuter = useRef<THREE.Group>(null);
  const arcsInner = useRef<THREE.Group>(null);
  const orbitA = useRef<THREE.Mesh>(null);
  const orbitB = useRef<THREE.Group>(null);
  const orbitC = useRef<THREE.Group>(null);

  const radialLines = useMemo(
    () => Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2),
    [],
  );
  const rimTicks = useMemo(
    () => Array.from({ length: 32 }, (_, index) => (index / 32) * Math.PI * 2),
    [],
  );
  const arcSpecs = useMemo(
    () => [
      { start: 0, color: '#22D3EE' },
      { start: Math.PI / 2, color: '#8B5CF6' },
      { start: Math.PI, color: '#3B82F6' },
      { start: (Math.PI * 3) / 2, color: '#22D3EE' },
    ],
    [],
  );
  const innerArcs = useMemo(
    () => [
      { start: 0.3, color: '#A78BFA' },
      { start: Math.PI + 0.3, color: '#60A5FA' },
    ],
    [],
  );

  useFrame((_, delta) => {
    if (arcsOuter.current) arcsOuter.current.rotation.y += delta * 0.06;
    if (arcsInner.current) arcsInner.current.rotation.y -= delta * 0.085;
    if (orbitA.current) orbitA.current.rotation.z += delta * 0.14;
    if (orbitB.current) orbitB.current.rotation.y += delta * 0.22;
    if (orbitC.current) orbitC.current.rotation.y -= delta * 0.16;
  });

  return (
    <group>
      {/* base pedestal */}
      <mesh position={[0, -1.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.45, 1.55, 0.96, 64]} />
        <meshStandardMaterial color="#0B1124" metalness={0.88} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.36, 0.035, 10, 96]} />
        <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.78, 0.03, 10, 96]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>

      {/* table body */}
      <mesh position={[0, -0.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.34, 3.15, 0.52, 96]} />
        <meshStandardMaterial color="#10172C" metalness={0.86} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[3.28, 3.28, 0.09, 96]} />
        <meshPhysicalMaterial
          color="#141E3A"
          metalness={0.7}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* glass projection surface */}
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.04, 96]} />
        <meshPhysicalMaterial
          color="#0B1B3F"
          metalness={0.55}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.08}
          emissive="#0A1E4A"
          emissiveIntensity={0.85}
        />
      </mesh>
      <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.94, 3.03, 96]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.32} toneMapped={false} />
      </mesh>

      {/* rim glow */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.31, 0.058, 16, 140]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={2.1} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.02, 0.02, 10, 140]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.18, 0.022, 10, 140]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.3} toneMapped={false} />
      </mesh>

      {/* surface rings */}
      {[
        { r: 2.62, color: '#8B5CF6', y: 0.04 },
        { r: 1.9, color: '#3B82F6', y: 0.04 },
        { r: 1.05, color: '#22D3EE', y: 0.05 },
      ].map((ring) => (
        <mesh key={ring.r} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[ring.r, 0.018, 8, 120]} />
          <meshStandardMaterial color={ring.color} emissive={ring.color} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      ))}

      {/* radial grid lines */}
      {radialLines.map((angle, index) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * 2.02, 0.045, Math.sin(angle) * 2.02]}
          rotation={[0, Math.PI / 2 - angle, 0]}
        >
          <boxGeometry args={[0.014, 0.008, 1.96]} />
          <meshBasicMaterial
            color={index % 2 === 0 ? '#22D3EE' : '#8B5CF6'}
            transparent
            opacity={index % 2 === 0 ? 0.34 : 0.22}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* rim tick lights */}
      {rimTicks.map((angle, index) => {
        const r = 3.335;
        return (
          <mesh
            key={angle}
            position={[Math.cos(angle) * r, -0.32, Math.sin(angle) * r]}
            rotation={[0, Math.PI / 2 - angle, 0]}
          >
            <boxGeometry args={[0.02, index % 4 === 0 ? 0.24 : 0.12, 0.035]} />
            <meshBasicMaterial
              color={index % 4 === 0 ? '#22D3EE' : '#64748B'}
              transparent
              opacity={index % 4 === 0 ? 0.9 : 0.4}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* rotating holo arcs */}
      <group ref={arcsOuter} position={[0, 0.06, 0]}>
        {arcSpecs.map((arc, index) => (
          <group key={index} rotation={[0, arc.start, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.84, 0.022, 10, 44, Math.PI * 0.34]} />
              <meshStandardMaterial color={arc.color} emissive={arc.color} emissiveIntensity={2} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={arcsInner} position={[0, 0.065, 0]}>
        {innerArcs.map((arc, index) => (
          <group key={index} rotation={[0, arc.start, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.5, 0.022, 10, 48, Math.PI * 0.55]} />
              <meshStandardMaterial color={arc.color} emissive={arc.color} emissiveIntensity={1.9} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* emitter pad */}
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.74, 0.86, 0.18, 48]} />
        <meshStandardMaterial color="#111B35" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.205, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.71, 0.036, 12, 64]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.3} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.62, 0.68, 0.03, 40]} />
        <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={1.8} transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* hologram core rising from table */}
      <Float speed={1.2} rotationIntensity={0.14} floatIntensity={0.42} floatingRange={[-0.09, 0.11]}>
        <group position={[0, 1.42, 0]}>
          <HoloCore scale={0.78} />
        </group>
      </Float>

      {/* projection beam */}
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.56, 0.68, 1.15, 36, 1, true]} />
        <meshBasicMaterial
          color="#22D3EE"
          transparent
          opacity={0.07}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* thin orbit rings around the hologram */}
      <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.3} floatingRange={[-0.08, 0.08]}>
        <group position={[0, 1.42, 0]}>
          <mesh ref={orbitA} rotation={[1.5, 0.1, 0.2]}>
            <torusGeometry args={[2.15, 0.012, 8, 120]} />
            <meshStandardMaterial color="#60A5FA" emissive="#3B82F6" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
          <group ref={orbitB} rotation={[1.15, 0.45, 0.25]}>
            <mesh>
              <torusGeometry args={[1.72, 0.016, 8, 100, Math.PI * 1.2]} />
              <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.9} toneMapped={false} />
            </mesh>
          </group>
          <group ref={orbitC} rotation={[1.72, 0.8, -0.35]}>
            <mesh>
              <torusGeometry args={[1.95, 0.013, 8, 100, Math.PI * 0.9]} />
              <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.9} toneMapped={false} />
            </mesh>
          </group>
        </group>
      </Float>
    </group>
  );
}

function SeatPad({
  color,
  angle,
  index,
  filled,
}: {
  color: string | null;
  angle: number;
  index: number;
  filled: boolean;
}) {
  const glow = useMemo(() => (color ? createDiscGlowTexture(color) : null), [color]);
  const orb = useRef<THREE.Group>(null);
  const radius = 4.42;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  useEffect(() => () => glow?.dispose(), [glow]);

  useFrame((state) => {
    if (!orb.current) return;
    orb.current.position.y = 0.42 + Math.sin(state.clock.elapsedTime * 1.3 + index) * 0.05;
  });

  return (
    <group position={[x, FLOOR_Y, z]} rotation={[0, -Math.PI / 2 - angle, 0]}>
      <mesh position={[0, 0.035, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.36, 0.42, 0.07, 28]} />
        <meshStandardMaterial color="#0D1428" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.33, 0.024, 8, 36]} />
        {filled && color ? (
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.1} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#334155" emissive="#334155" emissiveIntensity={0.25} />
        )}
      </mesh>
      {filled && color && glow && (
        <>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshBasicMaterial
              map={glow}
              transparent
              opacity={0.42}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.2, 0.32, 1.08, 20, 1, true]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.06}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          <group ref={orb} position={[0, 0.42, 0]}>
            <mesh>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial color="#F8FAFC" emissive={color} emissiveIntensity={1.9} toneMapped={false} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.25, 0.014, 8, 32]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} toneMapped={false} />
            </mesh>
          </group>
        </>
      )}
    </group>
  );
}

function RoomShell() {
  const columns = useMemo(
    () => [25, 62, 118, 155, 205, 245, 295, 335].map((deg) => (deg * Math.PI) / 180),
    [],
  );
  return (
    <group>
      {/* distant hall columns */}
      {columns.map((angle, index) => {
        const r = 8.6;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        return (
          <group key={angle} position={[x, 2.15, z]} rotation={[0, -angle, 0]}>
            <mesh>
              <boxGeometry args={[1.05, 9.2, 1.05]} />
              <meshStandardMaterial color="#080E1E" metalness={0.75} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0, 0.535]}>
              <boxGeometry args={[0.06, 6.4, 0.02]} />
              <meshStandardMaterial
                color={index % 2 === 0 ? '#8B5CF6' : '#22D3EE'}
                emissive={index % 2 === 0 ? '#8B5CF6' : '#22D3EE'}
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 2.6, 0.54]}>
              <boxGeometry args={[0.7, 0.05, 0.025]} />
              <meshStandardMaterial color="#A78BFA" emissive="#8B5CF6" emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
            <mesh position={[0, -2.6, 0.54]}>
              <boxGeometry args={[0.7, 0.05, 0.025]} />
              <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* overhead halo rings */}
      <mesh position={[0, 6.25, -0.8]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.1, 0.07, 12, 140]} />
        <meshStandardMaterial color="#3B3270" emissive="#8B5CF6" emissiveIntensity={1.25} toneMapped={false} />
      </mesh>
      <mesh position={[0, 5.72, -0.8]} rotation={[Math.PI / 2, 0.05, 0]}>
        <torusGeometry args={[4.7, 0.035, 10, 120, Math.PI * 1.45]} />
        <meshStandardMaterial color="#155E75" emissive="#22D3EE" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        const r = 6.1;
        return (
          <mesh key={index} position={[Math.cos(angle) * r, 6.25, -0.8 + Math.sin(angle) * r]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.18, 12]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        );
      })}

      {/* volumetric light shafts */}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[4.6, 3.2, 9.2, 48, 1, true]} />
        <meshBasicMaterial
          color="#7C5CF6"
          transparent
          opacity={0.028}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-3.2, 1.2, -2.3]}>
        <cylinderGeometry args={[0.4, 1.7, 8.4, 32, 1, true]} />
        <meshBasicMaterial
          color="#22D3EE"
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[3.4, 1.2, -2.0]}>
        <cylinderGeometry args={[0.4, 1.5, 8.4, 32, 1, true]} />
        <meshBasicMaterial
          color="#8B5CF6"
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function LobbyContents({ seats }: { seats: Array<string | null> }) {
  return (
    <>
      <color attach="background" args={['#070A16']} />
      <fog attach="fog" args={['#070A16', 15, 30]} />

      <ambientLight intensity={0.38} color="#B8C4FF" />
      <directionalLight
        position={[4, 8, 6]}
        intensity={2.5}
        color="#E0E7FF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-5, 2.6, 3.5]} intensity={45} distance={16} decay={2} color="#8B5CF6" />
      <pointLight position={[5.5, 2.2, 2.8]} intensity={36} distance={15} decay={2} color="#22D3EE" />
      <pointLight position={[0, 3.4, -1]} intensity={28} distance={10} decay={2} color="#3B82F6" />

      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4} color="#8B5CF6" position={[-6, 4, -4]} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={3.5} color="#22D3EE" position={[6, 2.5, -3]} scale={[7, 2.5, 1]} />
          <Lightformer form="ring" intensity={2.6} color="#E0E7FF" position={[0, 8, -2]} scale={3.5} />
        </group>
      </Environment>

      <LobbyCameraRig />

      <SceneFitter>
        <RoomShell />

        {/* reflective hall floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <MeshReflectorMaterial
            resolution={256}
            blur={[260, 90]}
            mixBlur={0.95}
            mixStrength={22}
            roughness={0.84}
            depthScale={1.15}
            minDepthThreshold={0.45}
            maxDepthThreshold={1.4}
            color="#080D1D"
            metalness={0.72}
            mirror={0.5}
          />
        </mesh>

        {/* circular stage ring under the table */}
        <mesh position={[0, FLOOR_Y + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.72, 3.82, 120]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.34} toneMapped={false} />
        </mesh>
        <mesh position={[0, FLOOR_Y + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.7, 96]} />
          <meshStandardMaterial color="#0A1020" metalness={0.85} roughness={0.34} />
        </mesh>

        <CommandTable />

        {seats.map((color, index) => (
          <SeatPad
            key={index}
            index={index}
            angle={(index / Math.max(seats.length, 1)) * Math.PI * 2 - Math.PI / 2}
            color={color}
            filled={Boolean(color)}
          />
        ))}

        <Sparkles count={44} scale={[15, 7, 9]} position={[0, 1.6, 0]} size={2.1} speed={0.18} opacity={0.42} color="#818CF8" noise={0.4} />
        <Sparkles count={18} scale={[12, 5, 8]} position={[0, 1.2, 0]} size={3} speed={0.14} opacity={0.35} color="#22D3EE" noise={0.3} />
      </SceneFitter>

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.66} luminanceThreshold={0.74} luminanceSmoothing={0.25} radius={0.6} />
      </EffectComposer>
    </>
  );
}

export default function LobbyScene({ seats = [] }: { seats?: Array<string | null> }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.55]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMappingExposure: 1.03 }}
      camera={{ fov: 38, position: [0, 5.35, 11.1], near: 0.1, far: 80 }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <LobbyContents seats={seats} />
      </Suspense>
    </Canvas>
  );
}
