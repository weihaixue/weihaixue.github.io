import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createRng, createSoftParticleTexture } from '../utils/proceduralTextures';
import { createNebulaTexture } from './journeyTextures';

interface UniverseProps {
  onEnter: () => void;
  lowPower: boolean;
}

/** Deep space backdrop: a shell of stars, drifting nebula clouds and a few companion stars. */
const Starfield: React.FC<{ count: number }> = ({ count }) => {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => createSoftParticleTexture('#FFF7E8'), []);

  const geometry = useMemo(() => {
    const rand = createRng(31415);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const warm = new THREE.Color('#FFE7C4');
    const cool = new THREE.Color('#CFE2FF');
    const white = new THREE.Color('#FFFDF6');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Spherical shell so stars surround the viewer evenly
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const radius = 26 + rand() * 88;
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.72;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;

      const pick = rand();
      tmp.copy(pick > 0.72 ? warm : pick > 0.45 ? cool : white);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;

      sizes[i] = 0.18 + Math.pow(rand(), 2.4) * 1.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [count]);

  const material = useMemo(() => {
    return new THREE.PointsMaterial({
      size: 0.9,
      map: texture,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
  }, [texture]);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.008;
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} />
    </group>
  );
};

/** Soft nebula clouds, layered far behind the star field. */
const Nebulae: React.FC = () => {
  const sprites = useMemo(
    () => [
      { pos: [-34, 12, -58], scale: 66, inner: 'rgba(255,206,150,0.30)', outer: 'rgba(168,104,72,0.10)' },
      { pos: [40, -16, -64], scale: 74, inner: 'rgba(178,198,255,0.22)', outer: 'rgba(84,96,168,0.08)' },
      { pos: [8, 26, -78], scale: 82, inner: 'rgba(255,226,190,0.18)', outer: 'rgba(150,120,110,0.06)' },
      { pos: [-46, -20, -40], scale: 54, inner: 'rgba(196,226,210,0.16)', outer: 'rgba(80,120,104,0.05)' },
    ],
    [],
  );

  const textures = useMemo(
    () => sprites.map((s) => createNebulaTexture(s.inner, s.outer)),
    [sprites],
  );

  return (
    <group>
      {sprites.map((s, i) => (
        <sprite key={i} position={s.pos as [number, number, number]} scale={s.scale}>
          <spriteMaterial
            map={textures[i]}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.6}
          />
        </sprite>
      ))}
    </group>
  );
};

/** The brightest star — the visitor's own little universe. Click to dive in. */
const HeroStar: React.FC<{ onEnter: () => void }> = ({ onEnter }) => {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = React.useState(false);

  const glowTex = useMemo(() => createSoftParticleTexture('#FFFDF4'), []);
  const ringTex = useMemo(() => createSoftParticleTexture('#FFE2B4'), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 1.6) * 0.045;
    if (groupRef.current) groupRef.current.scale.setScalar(pulse * (hovered ? 1.06 : 1));
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.12;
      haloRef.current.rotation.x = Math.sin(t * 0.2) * 0.16;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 10 + Math.sin(t * 1.6) * 2.4;
    }
  });

  return (
    <group ref={groupRef}>
      <pointLight ref={lightRef} color="#FFD9A2" intensity={10} distance={34} decay={2} />
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onEnter();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.34, 40, 40]} />
        <meshBasicMaterial color="#FFF9E8" />
      </mesh>

      {/* Layered glow sprites */}
      <group ref={haloRef}>
        <sprite scale={2.7}>
          <spriteMaterial map={ringTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.32} />
        </sprite>
        <sprite scale={1.35}>
          <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.66} />
        </sprite>
        <sprite scale={0.8}>
          <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9} />
        </sprite>
        {/* Four-point starburst */}
        <sprite scale={[3.3, 0.26, 1]}>
          <spriteMaterial map={ringTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.4} />
        </sprite>
        <sprite scale={[0.26, 3.1, 1]}>
          <spriteMaterial map={ringTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.34} />
        </sprite>
      </group>
    </group>
  );
};

/** Small distant stars orbiting the hero star, echoing "everyone has their own universe". */
const CompanionStars: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => createSoftParticleTexture('#FFF6E4'), []);

  const stars = useMemo(() => {
    const rand = createRng(2027);
    return Array.from({ length: 7 }, (_, i) => {
      const radius = 2.4 + rand() * 3.4;
      return {
        radius,
        angle: (i / 7) * Math.PI * 2 + rand() * 0.6,
        y: (rand() - 0.5) * 2.6,
        speed: 0.05 + rand() * 0.06,
        scale: 0.1 + rand() * 0.14,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const s = stars[i];
      const a = s.angle + t * s.speed;
      child.position.set(Math.cos(a) * s.radius, s.y + Math.sin(t * 0.5 + i) * 0.16, Math.sin(a) * s.radius * 0.7);
    });
  });

  return (
    <group ref={groupRef}>
      {stars.map((s, i) => (
        <sprite key={i} scale={s.scale}>
          <spriteMaterial
            map={texture}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.55 + (i % 3) * 0.12}
          />
        </sprite>
      ))}
    </group>
  );
};

export const Universe: React.FC<UniverseProps> = ({ onEnter, lowPower }) => {
  return (
    <>
      <color attach="background" args={['#050409']} />
      <fog attach="fog" args={['#050409', 90, 190]} />
      <ambientLight intensity={0.4} color="#dfe8ff" />
      <Starfield count={lowPower ? 900 : 2600} />
      <Nebulae />
      <CompanionStars />
      <HeroStar onEnter={onEnter} />
    </>
  );
};
