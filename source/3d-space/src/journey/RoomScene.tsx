import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { createSoftParticleTexture } from '../utils/proceduralTextures';
import type { LoadedPhoto } from '../utils/photoManager';
import {
  createAbstractPhotoTexture,
  createCreamWallTexture,
  createFeltBoardTexture,
  createLightOakTexture,
  createPolaroidTexture,
  createResumeTexture,
} from './journeyTextures';

interface RoomSceneProps {
  onOpenPortfolio: () => void;
  lowPower: boolean;
  photos: LoadedPhoto[];
}

const WALL = '#FAECD7';
const OAK = '#E9D3AC';
const BLUSH = '#F6D2D2';
const SAGE = '#B9CDA8';
const GOLD = '#F6D98F';

/** Warm sunlight window on the left wall, with linen curtains and fairy lights. */
const Window: React.FC = () => {
  const bulbTex = useMemo(() => createSoftParticleTexture('#FFEBC2'), []);
  return (
    <group position={[-4.18, 1.78, -0.3]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <planeGeometry args={[1.62, 1.42]} />
        <meshStandardMaterial color="#FFF3D9" emissive="#FFE3B6" emissiveIntensity={0.85} roughness={0.3} />
      </mesh>
      {[
        { p: [0, 0.72, 0.02], s: [1.8, 0.09, 0.05] },
        { p: [0, -0.72, 0.02], s: [1.8, 0.09, 0.05] },
        { p: [-0.82, 0, 0.02], s: [0.09, 1.52, 0.05] },
        { p: [0.82, 0, 0.02], s: [0.09, 1.52, 0.05] },
        { p: [0, 0, 0.02], s: [0.05, 1.42, 0.04] },
        { p: [0, 0, 0.02], s: [1.62, 0.05, 0.04] },
      ].map((b, i) => (
        <mesh key={i} position={b.p as [number, number, number]} scale={b.s as [number, number, number]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#FFFBEF" roughness={0.6} />
        </mesh>
      ))}
      {/* Sill */}
      <mesh position={[0, -0.8, 0.14]}>
        <boxGeometry args={[1.9, 0.1, 0.34]} />
        <meshStandardMaterial color="#F3E6D1" roughness={0.8} />
      </mesh>
      {/* Curtains */}
      {[-1.02, 1.02].map((x) => (
        <mesh key={x} position={[x, 0, 0.22]} castShadow>
          <boxGeometry args={[0.34, 2.1, 0.1]} />
          <meshStandardMaterial color="#FBEFE0" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 1.12, 0.2]}>
        <cylinderGeometry args={[0.022, 0.022, 2.4, 8]} />
        <meshStandardMaterial color="#C9AE86" roughness={0.8} />
      </mesh>
      {/* Fairy lights along the curtain rod */}
      {Array.from({ length: 9 }, (_, i) => (
        <sprite key={i} position={[-1.0 + i * 0.25, 1.06 - Math.sin((i / 8) * Math.PI) * 0.12, 0.26]} scale={0.14}>
          <spriteMaterial map={bulbTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  );
};

/** A sagging strand of warm fairy lights strung across the room. */
const FairyStrand: React.FC<{ from: [number, number, number]; to: [number, number, number]; sag?: number; bulbs?: number }> = ({
  from,
  to,
  sag = 0.5,
  bulbs = 12,
}) => {
  const tex = useMemo(() => createSoftParticleTexture('#FFEBC2'), []);
  const bulbPositions = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    return Array.from({ length: bulbs }, (_, i) => {
      const t = (i + 0.5) / bulbs;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      return p;
    });
  }, [from, to, sag, bulbs]);

  return (
    <group>
      {bulbPositions.map((p, i) => (
        <sprite key={i} position={p} scale={0.12 + (i % 3) * 0.03}>
          <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.85} />
        </sprite>
      ))}
    </group>
  );
};

/** Ceramic mug with rising steam. */
const CoffeeMug: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const steamRef = useRef<THREE.Points>(null);
  const tex = useMemo(() => createSoftParticleTexture('#FFFCF2'), []);

  const geometry = useMemo(() => {
    const count = 28;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      seeds[i] = i / count;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, seeds, count };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pos = geometry.geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < geometry.count; i++) {
      const p = (geometry.seeds[i] + t * 0.16) % 1;
      pos.setXYZ(
        i,
        Math.sin(p * 8 + i * 1.7) * 0.018 * (0.4 + p),
        0.1 + p * 0.42,
        Math.cos(p * 7 + i * 2.1) * 0.018 * (0.4 + p),
      );
    }
    pos.needsUpdate = true;
    if (steamRef.current) {
      const mat = steamRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.3;
    }
  });

  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.052, 0.044, 0.1, 22, 1, false]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.046, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.049, 22]} />
        <meshStandardMaterial color="#8A5A3A" roughness={0.35} />
      </mesh>
      <mesh position={[0.058, 0.002, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.028, 0.008, 8, 18]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.35} />
      </mesh>
      {/* Saucer */}
      <mesh position={[0, -0.052, 0]}>
        <cylinderGeometry args={[0.1, 0.095, 0.012, 24]} />
        <meshStandardMaterial color="#FFF6E6" roughness={0.4} />
      </mesh>
      <points ref={steamRef} geometry={geometry.geo}>
        <pointsMaterial
          size={0.055}
          map={tex}
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

/** Wooden desk with the felt photo board, coffee and the résumé sheet. */
const DeskCorner: React.FC<{ onOpenPortfolio: () => void; lowPower: boolean; photos: LoadedPhoto[] }> = ({
  onOpenPortfolio,
  photos,
}) => {
  const deskTex = useMemo(() => createLightOakTexture(2, 1), []);
  const feltTex = useMemo(() => createFeltBoardTexture(), []);
  const resumeTex = useMemo(() => createResumeTexture(), []);
  const [hovered, setHovered] = useState(false);
  const resumeGroupRef = useRef<THREE.Group>(null);

  // Felt board slots: real photos first (white-bordered prints), procedural polaroids fill the rest
  const slots = useMemo(
    () =>
      [
        { pos: [-0.72, 0.34, 0.02], rot: 0.09 },
        { pos: [-0.24, 0.4, 0.02], rot: -0.06 },
        { pos: [0.26, 0.35, 0.02], rot: 0.05 },
        { pos: [0.74, 0.39, 0.02], rot: -0.1 },
        { pos: [-0.5, -0.2, 0.02], rot: -0.05 },
        { pos: [0.02, -0.16, 0.02], rot: 0.07 },
        { pos: [0.56, -0.22, 0.02], rot: -0.04 },
      ].map((slot, i) => {
        const real = photos[i];
        return {
          ...slot,
          real: real ?? null,
          polaroidTex: real ? null : createPolaroidTexture([3, 8, 15, 21, 27, 34, 41][i], ['春日', '午后', '海风', '远方', '灯光', '小动物', '电影'][i]),
        };
      }),
    [photos],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (resumeGroupRef.current) {
      const target = hovered ? 1.055 : 1;
      resumeGroupRef.current.scale.lerp(new THREE.Vector3(target, target, target), 0.12);
      resumeGroupRef.current.position.y = 0.802 + Math.sin(t * 1.2) * 0.0015 + (hovered ? 0.008 : 0);
    }
  });

  return (
    <group>
      {/* Desk top */}
      <mesh position={[1.62, 0.76, -2.42]} castShadow receiveShadow>
        <boxGeometry args={[2.68, 0.07, 0.78]} />
        <meshStandardMaterial map={deskTex} color={OAK} roughness={0.72} />
      </mesh>
      {/* Desk legs */}
      {[
        [0.42, -2.1],
        [2.82, -2.1],
        [0.42, -2.74],
        [2.82, -2.74],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.37, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.03, 0.74, 10]} />
          <meshStandardMaterial color="#D9BE94" roughness={0.8} />
        </mesh>
      ))}
      {/* Drawer unit */}
      <RoundedBox position={[2.62, 0.42, -2.45]} args={[0.62, 0.62, 0.66]} radius={0.03} smoothness={3} castShadow>
        <meshStandardMaterial color="#F2E3C9" roughness={0.8} />
      </RoundedBox>
      <mesh position={[2.62, 0.56, -2.11]}>
        <sphereGeometry args={[0.028, 12, 10]} />
        <meshStandardMaterial color="#D8B675" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Felt photo board with wooden frame */}
      <group position={[1.62, 1.98, -2.76]}>
        <mesh>
          <planeGeometry args={[2.06, 1.3]} />
          <meshStandardMaterial map={feltTex} roughness={0.98} />
        </mesh>
        {[
          { p: [0, 0.68, 0.02], s: [2.16, 0.1, 0.05] },
          { p: [0, -0.68, 0.02], s: [2.16, 0.1, 0.05] },
          { p: [-1.03, 0, 0.02], s: [0.1, 1.36, 0.05] },
          { p: [1.03, 0, 0.02], s: [0.1, 1.36, 0.05] },
        ].map((frame, i) => (
          <mesh key={i} position={frame.p as [number, number, number]} scale={frame.s as [number, number, number]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#D7B489" roughness={0.75} />
          </mesh>
        ))}
        {slots.map((slot, i) => (
          <group key={i} position={slot.pos as [number, number, number]} rotation={[0, 0, slot.rot]}>
            {slot.real ? (
              <>
                {/* White-bordered photo print, cropped square to keep the grid tidy */}
                <mesh position={[0, 0, 0]}>
                  <planeGeometry args={[0.44, 0.5]} />
                  <meshStandardMaterial color="#FFFDF6" roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.005, 0.003]}>
                  <planeGeometry args={[0.38, 0.38]} />
                  <meshStandardMaterial map={slot.real.texture} roughness={0.6} />
                </mesh>
                {/* Push pin */}
                <mesh position={[0, 0.27, 0.01]}>
                  <sphereGeometry args={[0.016, 10, 8]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#E8896F' : '#F0C462'} roughness={0.5} />
                </mesh>
              </>
            ) : (
              <mesh>
                <planeGeometry args={[0.44, 0.52]} />
                <meshStandardMaterial map={slot.polaroidTex} roughness={0.85} />
              </mesh>
            )}
          </group>
        ))}
        {/* Little pinned notes */}
        <mesh position={[-0.88, -0.46, 0.03]} rotation={[0, 0, 0.06]}>
          <planeGeometry args={[0.2, 0.24]} />
          <meshStandardMaterial color="#FFF3D0" roughness={0.9} />
        </mesh>
      </group>

      <CoffeeMug position={[2.5, 0.855, -2.3]} />

      {/* Books */}
      {[
        { c: '#C9DCC0', p: [2.62, 0.83, -2.6], r: 0.06 },
        { c: '#F0CFC6', p: [2.62, 0.885, -2.6], r: -0.04 },
        { c: '#DBC7E4', p: [2.62, 0.94, -2.6], r: 0.02 },
      ].map((b, i) => (
        <mesh key={i} position={[b.p[0], b.p[1], b.p[2]]} rotation={[0, b.r, 0]} castShadow>
          <boxGeometry args={[0.36, 0.055, 0.26]} />
          <meshStandardMaterial color={b.c} roughness={0.85} />
        </mesh>
      ))}

      {/* Desk lamp */}
      <group position={[0.55, 0.79, -2.6]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.04, 18]} />
          <meshStandardMaterial color="#EEDFC6" roughness={0.6} />
        </mesh>
        <mesh position={[0.02, 0.22, 0.02]} rotation={[0, 0, -0.24]}>
          <cylinderGeometry args={[0.014, 0.016, 0.44, 8]} />
          <meshStandardMaterial color="#CBB18C" roughness={0.6} />
        </mesh>
        <mesh position={[0.14, 0.42, 0.06]} rotation={[0.5, 0, -0.5]}>
          <coneGeometry args={[0.12, 0.14, 18, 1, true]} />
          <meshStandardMaterial color="#F7EBD5" roughness={0.55} side={THREE.DoubleSide} emissive="#FFE2AC" emissiveIntensity={0.18} />
        </mesh>
        <pointLight position={[0.14, 0.36, 0.06]} color="#FFD79A" intensity={0.8} distance={3.4} decay={2} />
      </group>

      {/* The résumé sheet — click to open the collection museum */}
      <group
        ref={resumeGroupRef}
        position={[1.28, 0.802, -2.18]}
        rotation={[-0.3, 0.07, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenPortfolio();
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
        <mesh position={[0, 0.25, 0]}>
          <planeGeometry args={[0.36, 0.5]} />
          <meshStandardMaterial
            map={resumeTex}
            roughness={0.9}
            emissive="#FFE9C0"
            emissiveIntensity={hovered ? 0.4 : 0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Paper thickness */}
        <mesh position={[0, 0.25, -0.003]}>
          <planeGeometry args={[0.36, 0.5]} />
          <meshStandardMaterial color="#EDE2CF" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
        {/* Small wooden stand */}
        <mesh position={[0, 0.3, -0.03]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[0.2, 0.02, 0.02]} />
          <meshStandardMaterial color="#CBA97C" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.04, -0.02]}>
          <boxGeometry args={[0.26, 0.02, 0.06]} />
          <meshStandardMaterial color="#CBA97C" roughness={0.9} />
        </mesh>
      </group>

      {/* Pen */}
      <mesh position={[0.9, 0.8, -2.62]} rotation={[0, 0.5, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.24, 8]} />
        <meshStandardMaterial color="#7C8E9A" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Chair, tucked at the side so it never blocks the desk */}
      <group position={[-0.28, 0, -1.95]} rotation={[0, 0.62, 0]}>
        <RoundedBox position={[0, 0.45, 0]} args={[0.6, 0.1, 0.56]} radius={0.05} smoothness={3} castShadow>
          <meshStandardMaterial color="#F3E2C8" roughness={0.85} />
        </RoundedBox>
        <RoundedBox position={[0, 0.78, 0.26]} args={[0.6, 0.56, 0.1]} radius={0.05} smoothness={3} castShadow>
          <meshStandardMaterial color="#F7EAD6" roughness={0.85} />
        </RoundedBox>
        {[
          [0.24, 0.22],
          [-0.24, 0.22],
          [0.24, -0.22],
          [-0.24, -0.22],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.2, z]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.4, 8]} />
            <meshStandardMaterial color="#D7BC93" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Cozy bed with blush duvet, cream pillows and throw cushions. */
const Bed: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const woodTex = useMemo(() => createLightOakTexture(1, 2), []);
  return (
    <group position={position}>
      {/* Headboard */}
      <RoundedBox position={[0, 0.72, -1.12]} args={[2.1, 1.1, 0.1]} radius={0.05} smoothness={3} castShadow>
        <meshStandardMaterial map={woodTex} color="#E6CDA6" roughness={0.8} />
      </RoundedBox>
      {/* Frame */}
      <RoundedBox position={[0, 0.26, 0]} args={[2.06, 0.24, 2.16]} radius={0.04} smoothness={3} castShadow>
        <meshStandardMaterial map={woodTex} color="#DFC49C" roughness={0.82} />
      </RoundedBox>
      {/* Mattress */}
      <RoundedBox position={[0, 0.42, 0]} args={[1.98, 0.18, 2.08]} radius={0.07} smoothness={4} castShadow>
        <meshStandardMaterial color="#FFFBF2" roughness={0.95} />
      </RoundedBox>
      {/* Duvet */}
      <RoundedBox position={[0, 0.54, 0.12]} args={[2.02, 0.2, 1.82]} radius={0.09} smoothness={4} castShadow>
        <meshStandardMaterial color={BLUSH} roughness={0.96} />
      </RoundedBox>
      {/* Duvet fold */}
      <RoundedBox position={[0, 0.62, -0.62]} args={[2.02, 0.14, 0.5]} radius={0.06} smoothness={3}>
        <meshStandardMaterial color="#FBE4E0" roughness={0.96} />
      </RoundedBox>
      {/* Pillows */}
      {[-0.52, 0.52].map((x) => (
        <RoundedBox
          key={x}
          position={[x, 0.62, -0.78]}
          args={[0.82, 0.18, 0.46]}
          radius={0.08}
          smoothness={4}
          rotation={[0, x > 0 ? -0.06 : 0.06, 0]}
          castShadow
        >
          <meshStandardMaterial color="#FFFDF6" roughness={0.95} />
        </RoundedBox>
      ))}
      {/* Throw cushions */}
      <RoundedBox position={[-0.55, 0.68, -0.5]} args={[0.42, 0.14, 0.4]} radius={0.07} smoothness={3} rotation={[0, 0.12, 0]}>
        <meshStandardMaterial color={GOLD} roughness={0.95} />
      </RoundedBox>
      <RoundedBox position={[0.52, 0.68, -0.44]} args={[0.4, 0.14, 0.38]} radius={0.07} smoothness={3} rotation={[0, -0.1, 0]}>
        <meshStandardMaterial color={SAGE} roughness={0.95} />
      </RoundedBox>
      {/* Throw blanket */}
      <RoundedBox position={[0, 0.6, 0.86]} args={[2.04, 0.12, 0.34]} radius={0.05} smoothness={3}>
        <meshStandardMaterial color={SAGE} roughness={0.97} />
      </RoundedBox>
    </group>
  );
};

/** Small warm bedside lamp. */
const BedsideLamp: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.05, 0]}>
      <cylinderGeometry args={[0.07, 0.09, 0.1, 14]} />
      <meshStandardMaterial color="#EEDFC6" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.14, 8]} />
      <meshStandardMaterial color="#CBB18C" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.05, 0.09, 0.14, 16, 1, true]} />
      <meshStandardMaterial color="#FBE8CC" roughness={0.6} side={THREE.DoubleSide} emissive="#FFD9A4" emissiveIntensity={0.7} />
    </mesh>
    <pointLight position={[0, 0.3, 0]} color="#FFD9A8" intensity={0.9} distance={2.6} decay={2} />
  </group>
);

/** Potted plant in the corner. */
const Plant: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const leaves = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return {
        pos: [Math.cos(a) * 0.12, 0.34 + (i % 3) * 0.09, Math.sin(a) * 0.12] as [number, number, number],
        rot: [Math.sin(a) * 0.6, a, Math.cos(a) * 0.7] as [number, number, number],
        scale: 0.75 + (i % 4) * 0.12,
      };
    });
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.3, 16]} />
        <meshStandardMaterial color="#E3CBAE" roughness={0.9} />
      </mesh>
      {leaves.map((leaf, i) => (
        <mesh key={i} position={leaf.pos} rotation={leaf.rot} scale={leaf.scale} castShadow>
          <planeGeometry args={[0.13, 0.34]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#93AF84' : '#A6C095'} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

/** Small framed prints hung above the bed. */
const GalleryFrames: React.FC = () => {
  const frames = useMemo(
    () => [
      { x: -3.2, seed: 77, tint: '#F3CFCF' },
      { x: -2.52, seed: 78, tint: '#C9DCC0' },
      { x: -1.84, seed: 79, tint: '#F6D98F' },
    ],
    [],
  );
  const textures = useMemo(() => frames.map((f) => createAbstractPhotoTexture(f.seed)), [frames]);

  return (
    <group>
      {frames.map((f, i) => (
        <group key={i} position={[f.x, 2.16, -3.37]}>
          <mesh>
            <boxGeometry args={[0.4, 0.48, 0.03]} />
            <meshStandardMaterial color="#FFFDF6" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.32, 0.4]} />
            <meshStandardMaterial map={textures[i]} color={f.tint} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Floating dust motes catching the window light. */
const DustMotes: React.FC<{ count: number }> = ({ count }) => {
  const ref = useRef<THREE.Points>(null);
  const tex = useMemo(() => createSoftParticleTexture('#FFF3DA'), []);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.4 - 0.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = Math.sin(t * 0.06) * 0.12;
    ref.current.position.y = Math.sin(t * 0.22) * 0.08;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.022}
        map={tex}
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};

export const RoomScene: React.FC<RoomSceneProps> = ({ onOpenPortfolio, lowPower, photos }) => {
  const wallTex = useMemo(() => createCreamWallTexture(), []);
  const floorTex = useMemo(() => createLightOakTexture(4, 4), []);

  return (
    <>
      <color attach="background" args={['#F7E8CF']} />
      <fog attach="fog" args={['#F7E8CF', 11, 24]} />

      <ambientLight intensity={0.32} color="#FFE9CF" />
      <hemisphereLight args={['#FFE3C0', '#D6BFA0', 0.5]} />
      <directionalLight
        position={[-5.5, 4.4, 2.4]}
        intensity={1.05}
        color="#FFDFB8"
        castShadow
        shadow-mapSize-width={lowPower ? 1024 : 2048}
        shadow-mapSize-height={lowPower ? 1024 : 2048}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0008}
      />
      <pointLight position={[0, 2.6, -0.4]} color="#FFE7C2" intensity={1.5} distance={8} decay={2} />
      <pointLight position={[-2.3, 1.5, -1.8]} color="#FFD9A8" intensity={0.9} distance={4} decay={2} />

      {/* Shell — room widened to 8.8 x 7.2, ceiling raised to 3.3 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} receiveShadow>
        <planeGeometry args={[8.8, 7.2]} />
        <meshStandardMaterial map={floorTex} color="#F5E2C0" roughness={0.58} />
      </mesh>
      <mesh position={[0, 1.65, -3.4]} receiveShadow>
        <planeGeometry args={[8.8, 3.3]} />
        <meshStandardMaterial map={wallTex} color={WALL} roughness={0.96} />
      </mesh>
      <mesh position={[-4.3, 1.65, 0.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7.2, 3.3]} />
        <meshStandardMaterial map={wallTex} color={WALL} roughness={0.96} />
      </mesh>
      <mesh position={[4.3, 1.65, 0.2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7.2, 3.3]} />
        <meshStandardMaterial map={wallTex} color={WALL} roughness={0.96} />
      </mesh>
      <mesh position={[0, 3.3, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 7.2]} />
        <meshStandardMaterial color="#FFFBF2" roughness={1} />
      </mesh>
      {/* Skirting boards */}
      <mesh position={[0, 0.06, -3.36]}>
        <boxGeometry args={[8.8, 0.12, 0.05]} />
        <meshStandardMaterial color="#FFFCF4" roughness={0.8} />
      </mesh>

      {/* Rug */}
      <RoundedBox position={[0.5, 0.012, -1.3]} args={[3.5, 0.02, 2.7]} radius={0.12} smoothness={3} receiveShadow>
        <meshStandardMaterial color="#F5E3CE" roughness={0.98} />
      </RoundedBox>
      <RoundedBox position={[0.5, 0.022, -1.3]} args={[3.1, 0.012, 2.3]} radius={0.1} smoothness={3}>
        <meshStandardMaterial color="#F8D6D9" roughness={0.98} />
      </RoundedBox>

      <Window />
      <GalleryFrames />

      {/* Pendant light */}
      <group position={[0.2, 3.3, -0.9]}>
        <mesh position={[0, -0.28, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.56, 6]} />
          <meshStandardMaterial color="#B9A184" />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <sphereGeometry args={[0.15, 20, 16]} />
          <meshStandardMaterial color="#FFF6E2" emissive="#FFDCA4" emissiveIntensity={1.5} roughness={0.4} />
        </mesh>
        <pointLight position={[0, -0.6, 0]} color="#FFDCA4" intensity={1.2} distance={5} decay={2} />
      </group>

      {/* Fairy lights strung across the room */}
      <FairyStrand from={[-3.9, 2.92, -1.3]} to={[3.9, 2.92, -1.3]} sag={0.5} bulbs={14} />

      <Bed position={[-2.5, 0, -2.0]} />

      {/* Small bedside table with a book and a warm lamp */}
      <RoundedBox position={[-1.02, 0.3, -2.98]} args={[0.5, 0.6, 0.5]} radius={0.05} smoothness={3} castShadow>
        <meshStandardMaterial color="#F2E3C9" roughness={0.85} />
      </RoundedBox>
      <mesh position={[-1.02, 0.68, -2.98]} rotation={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.26, 0.09, 0.2]} />
        <meshStandardMaterial color="#D8C4E0" roughness={0.9} />
      </mesh>
      <BedsideLamp position={[-1.02, 0.6, -2.9]} />

      {/* Desk pushed back to give the room more air */}
      <group position={[0, 0, -0.45]}>
        <DeskCorner onOpenPortfolio={onOpenPortfolio} lowPower={lowPower} photos={photos} />
      </group>

      <Plant position={[3.6, 0, -1.1]} />
      <Plant position={[-3.95, 0, 1.7]} />

      {/* Reading nook cushion by the window */}
      <RoundedBox position={[-3.7, 0.18, 0.9]} args={[0.7, 0.24, 0.7]} radius={0.1} smoothness={3} rotation={[0, 0.4, 0]} castShadow>
        <meshStandardMaterial color="#F6D2D2" roughness={0.95} />
      </RoundedBox>

      <DustMotes count={lowPower ? 70 : 170} />
    </>
  );
};
