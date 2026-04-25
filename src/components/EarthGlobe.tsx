import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, OrbitControls, useTexture, Html } from '@react-three/drei';
import * as THREE from 'three';
import { SpaceEvent } from '../types';
import { latLngToVector3 } from '../utils/astronomy';

// ─── Texture URLs ────────────────────────────────────────────────────────────
const EARTH_DAY = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg';
const EARTH_SPEC = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg';
const EARTH_NORM = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg';
const EARTH_CLOUDS = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png';

// ─── Event Marker ────────────────────────────────────────────────────────────
interface MarkerProps {
  event: SpaceEvent;
  isSelected: boolean;
  onHover: (event: SpaceEvent | null) => void;
  onClick: (event: SpaceEvent) => void;
}

function EventMarker({ event, isSelected, onHover, onClick }: MarkerProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const pulse1Ref = useRef<THREE.Mesh>(null);
  const pulse2Ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Unique offset per event for staggered animation
  const offset = useMemo(() => parseInt(event.id.slice(-4), 36) % 100 / 100, [event.id]);

  const pos = useMemo(
    () => latLngToVector3(event.lat, event.lng, 2.07),
    [event.lat, event.lng]
  );

  const BASE_RADIUS = isSelected ? 0.065 : 0.045;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + offset * Math.PI * 2;
    const active = isSelected || hovered;

    if (coreRef.current) {
      const s = BASE_RADIUS * (1 + (active ? 0.25 : 0.1) * Math.sin(t * 2.5));
      coreRef.current.scale.setScalar(s);
    }

    // Two offset pulse rings to create a nice expanding glow
    const speed = active ? 1.2 : 0.8;
    const p1 = (t * speed) % 1;
    const p2 = ((t * speed) + 0.5) % 1;

    if (pulse1Ref.current) {
      pulse1Ref.current.scale.setScalar(BASE_RADIUS * (1 + p1 * 3));
      (pulse1Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - p1) * 0.4;
    }
    if (pulse2Ref.current) {
      pulse2Ref.current.scale.setScalar(BASE_RADIUS * (1 + p2 * 3));
      (pulse2Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - p2) * 0.4;
    }
  });

  const color = new THREE.Color(event.color);

  return (
    <group position={pos}>
      {/* Pulsing halos */}
      <mesh ref={pulse1Ref}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={pulse2Ref}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.15} depthWrite={false} />
      </mesh>

      {/* Solid core — clickable */}
      <mesh
        ref={coreRef}
        onClick={(e) => { e.stopPropagation(); onClick(event); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); onHover(event); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); onHover(null); document.body.style.cursor = 'default'; }}
      >
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Tooltip */}
      {(hovered || isSelected) && (
        <Html distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(8,8,24,0.92)',
            border: `1px solid ${event.color}66`,
            borderRadius: 8,
            padding: '6px 10px',
            whiteSpace: 'nowrap',
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: 12,
            color: '#e8eaf6',
            backdropFilter: 'blur(10px)',
            boxShadow: `0 0 20px ${event.color}44`,
            transform: 'translateX(-50%) translateY(-140%)',
          }}>
            <span style={{ color: event.color, fontWeight: 600 }}>{event.name}</span>
            <br />
            <span style={{ color: '#8892b0', fontSize: 11 }}>{event.date}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// ─── Earth Sphere with Textures ──────────────────────────────────────────────
interface EarthSceneProps {
  events: SpaceEvent[];
  selectedEvent: SpaceEvent | null;
  onEventClick: (event: SpaceEvent) => void;
}

function EarthWithTextures({ events, selectedEvent, onEventClick }: EarthSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const [, setHoveredEvent] = useState<SpaceEvent | null>(null);

  const [dayMap, specMap, normMap] = useTexture([EARTH_DAY, EARTH_SPEC, EARTH_NORM]);
  const cloudMap = useTexture(EARTH_CLOUDS);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.04;
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.05;
  });

  return (
    <>
      {/* Earth + markers — rotate together */}
      <group ref={groupRef}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[2, 64, 64]} />
          <meshPhongMaterial
            map={dayMap}
            specularMap={specMap}
            normalMap={normMap}
            specular={new THREE.Color(0x444444)}
            shininess={20}
          />
        </mesh>

        {events.map((ev) => (
          <EventMarker
            key={ev.id}
            event={ev}
            isSelected={selectedEvent?.id === ev.id}
            onHover={setHoveredEvent}
            onClick={onEventClick}
          />
        ))}
      </group>

      {/* Clouds — slightly faster rotation */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[2.03, 64, 64]} />
        <meshPhongMaterial
          map={cloudMap}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>

      {/* Atmosphere layers */}
      {[
        { scale: 1.055, opacity: 0.05 },
        { scale: 1.09, opacity: 0.03 },
        { scale: 1.14, opacity: 0.015 },
      ].map(({ scale, opacity }, i) => (
        <mesh key={i} scale={[scale, scale, scale]}>
          <sphereGeometry args={[2, 32, 32]} />
          <meshBasicMaterial
            color={new THREE.Color(0.15, 0.45, 1.0)}
            transparent
            opacity={opacity}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

// Simple fallback Earth when textures fail
function EarthFallback({ events, selectedEvent, onEventClick }: EarthSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [, setHoveredEvent] = useState<SpaceEvent | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.04;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[2, 64, 64]} />
        <meshPhongMaterial color="#1a5f8a" emissive="#082035" specular="#222244" shininess={15} />
      </mesh>
      {/* Landmass suggestion — slightly different sphere tint */}
      <mesh>
        <sphereGeometry args={[2.001, 64, 64]} />
        <meshBasicMaterial color="#2a7a4a" transparent opacity={0.18} />
      </mesh>
      {events.map((ev) => (
        <EventMarker
          key={ev.id}
          event={ev}
          isSelected={selectedEvent?.id === ev.id}
          onHover={setHoveredEvent}
          onClick={onEventClick}
        />
      ))}
    </group>
  );
}

// Error boundary for texture loading
class TextureErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

// ─── Loading Overlay ─────────────────────────────────────────────────────────
function LoadingEarth() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.3;
  });
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2, 16, 16]} />
      <meshBasicMaterial color="#0a1a35" wireframe />
    </mesh>
  );
}


// ─── Public Component ─────────────────────────────────────────────────────────
interface EarthGlobeProps {
  events: SpaceEvent[];
  selectedEvent: SpaceEvent | null;
  onEventClick: (event: SpaceEvent) => void;
}

export function EarthGlobe({ events, selectedEvent, onEventClick }: EarthGlobeProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 1000 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      {/* Lighting */}
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 3, 5]} intensity={1.8} castShadow />
      <pointLight position={[-10, -5, -10]} intensity={0.1} color="#4488ff" />

      {/* Star field */}
      <Stars radius={350} depth={80} count={25000} factor={6} saturation={0.2} fade speed={0.5} />

      {/* Earth */}
      <TextureErrorBoundary
        fallback={
          <EarthFallback events={events} selectedEvent={selectedEvent} onEventClick={onEventClick} />
        }
      >
        <Suspense fallback={<LoadingEarth />}>
          <EarthWithTextures events={events} selectedEvent={selectedEvent} onEventClick={onEventClick} />
        </Suspense>
      </TextureErrorBoundary>

      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={12}
        enableDamping
        dampingFactor={0.05}
        autoRotate={false}
        makeDefault
      />
    </Canvas>
  );
}
