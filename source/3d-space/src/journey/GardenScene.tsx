import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { createRng, createSoftParticleTexture } from '../utils/proceduralTextures';
import {
  createCreamWallTexture,
  createNameplateTexture,
  createSkyTexture,
} from './journeyTextures';

interface GardenSceneProps {
  onEnterRoom: () => void;
  lowPower: boolean;
}

const CREAM = '#FBF4E7';
const CREAM_SOFT = '#FFFDF8';
const CLAY = '#DB8A64';
const CLAY_DARK = '#BE7350';
const CORAL = '#E8896F';
const SAGE = '#8FBE6E';
const SAGE_DARK = '#6E9C55';
const HEDGE_ALT = '#8DBB6A';
const WOOD = '#D2A05C';
const GOLD = '#F6D98F';
const BLUSH = '#F3CFCF';

/** Dreamy late-afternoon sky dome with a soft sun. */
const Sky: React.FC = () => {
  const tex = useMemo(() => createSkyTexture(), []);
  const sunTex = useMemo(() => createSoftParticleTexture('#FFF6DE'), []);
  return (
    <group>
      <mesh>
        <sphereGeometry args={[150, 32, 24]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} toneMapped={false} />
      </mesh>
      <sprite position={[-38, 46, -80]} scale={70}>
        <spriteMaterial map={sunTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.75} />
      </sprite>
    </group>
  );
};

/** Stepping-stone path from the garden gate to the porch. */
const PathStones: React.FC = () => {
  const stones = useMemo(() => {
    const rand = createRng(778);
    const list: Array<{ z: number; x: number; rot: number; w: number }> = [];
    for (let i = 0; i < 17; i++) {
      list.push({
        z: 1.1 + i * 1.02,
        x: Math.sin(i * 0.55) * 0.22,
        rot: (rand() - 0.5) * 0.22,
        w: 0.92 + rand() * 0.18,
      });
    }
    return list;
  }, []);

  return (
    <group>
      {stones.map((s, i) => (
        <mesh key={i} position={[s.x, 0.045, s.z]} rotation={[-Math.PI / 2, 0, s.rot]} receiveShadow>
          <circleGeometry args={[s.w * 0.62, 7]} />
          <meshStandardMaterial color={i % 3 === 0 ? '#E4D4BB' : '#DFCEB4'} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
};

/** Glowing chevrons that guide the visitor along the path. */
const PathArrows: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const matsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const count = 9;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    matsRef.current.forEach((mat, i) => {
      if (!mat) return;
      const wave = Math.sin(t * 2.0 - i * 0.55);
      const amount = Math.max(0, wave);
      mat.emissiveIntensity = 0.6 + amount * 1.6;
      mat.opacity = 0.55 + amount * 0.4;
    });
    if (groupRef.current) {
      const bob = Math.sin(t * 1.4) * 0.02;
      groupRef.current.position.y = bob;
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }, (_, i) => {
        const z = 3.2 + i * 1.55;
        const x = Math.sin((z - 1.1) / 1.02 * 0.55) * 0.22;
        return (
          <group key={i} position={[x, 0.11, z]}>
            <mesh rotation={[-Math.PI / 2, 0, Math.PI * 0.25]} position={[-0.28, 0, 0]}>
              <planeGeometry args={[0.72, 0.2]} />
              <meshStandardMaterial
                ref={(m) => {
                  if (m) matsRef.current[i * 2] = m;
                }}
                color="#E9A845"
                emissive="#FFB84D"
                emissiveIntensity={1.4}
                transparent
                toneMapped={false}
                roughness={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, -Math.PI * 0.25]} position={[0.28, 0, 0]}>
              <planeGeometry args={[0.72, 0.2]} />
              <meshStandardMaterial
                ref={(m) => {
                  if (m) matsRef.current[i * 2 + 1] = m;
                }}
                color="#E9A845"
                emissive="#FFB84D"
                emissiveIntensity={1.4}
                transparent
                toneMapped={false}
                roughness={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** A tree with a soft rounded canopy. */
const Tree: React.FC<{ position: [number, number, number]; scale?: number; seed: number }> = ({
  position,
  scale = 1,
  seed,
}) => {
  const blobs = useMemo(() => {
    const rand = createRng(seed);
    return [
      { p: [0, 2.5, 0], s: 1.15 },
      { p: [0.75, 2.1, 0.3], s: 0.86 },
      { p: [-0.7, 2.15, -0.25], s: 0.9 },
      { p: [0.15, 3.05, -0.4], s: 0.72 },
      { p: [-0.3, 1.85, 0.7], s: 0.66 },
    ].map((b) => ({
      p: [b.p[0] + (rand() - 0.5) * 0.28, b.p[1] + (rand() - 0.5) * 0.2, b.p[2] + (rand() - 0.5) * 0.28],
      s: b.s * (0.9 + rand() * 0.2),
    }));
  }, [seed]);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.19, 1.8, 10]} />
        <meshStandardMaterial color="#A97F55" roughness={0.95} />
      </mesh>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p as [number, number, number]} scale={b.s} castShadow>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? SAGE_DARK : SAGE}
            roughness={0.92}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
};

/** Round bush. */
const Bush: React.FC<{ position: [number, number, number]; scale?: number; tint?: string }> = ({
  position,
  scale = 1,
  tint = SAGE,
}) => (
  <mesh position={position} scale={scale} castShadow>
    <icosahedronGeometry args={[0.65, 1]} />
    <meshStandardMaterial color={tint} roughness={0.95} flatShading />
  </mesh>
);

/** Small flower cluster: stem + petals. */
const FlowerCluster: React.FC<{ position: [number, number, number]; seed: number; palette: string[] }> = ({
  position,
  seed,
  palette,
}) => {
  const flowers = useMemo(() => {
    const rand = createRng(seed);
    return Array.from({ length: 9 }, () => ({
      offset: [(rand() - 0.5) * 0.8, 0, (rand() - 0.5) * 0.8] as [number, number, number],
      height: 0.24 + rand() * 0.24,
      color: palette[Math.floor(rand() * palette.length)],
      size: 0.062 + rand() * 0.045,
    }));
  }, [seed, palette]);

  return (
    <group position={position}>
      {flowers.map((f, i) => (
        <group key={i} position={f.offset}>
          <mesh position={[0, f.height / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.012, f.height, 5]} />
            <meshStandardMaterial color="#7E9C6E" roughness={1} />
          </mesh>
          <mesh position={[0, f.height, 0]}>
            <sphereGeometry args={[f.size, 10, 8]} />
            <meshStandardMaterial color={f.color} roughness={0.75} emissive={f.color} emissiveIntensity={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Small garden fountain with a softly glowing water surface. */
const Fountain: React.FC = () => {
  const jetRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (jetRef.current) {
      jetRef.current.children.forEach((c, i) => {
        const p = (t * 0.55 + i * 0.17) % 1;
        c.position.y = 0.62 + p * 1.05;
        c.position.x = Math.sin(p * 7 + i) * 0.12 * (1 - p);
        c.position.z = Math.cos(p * 6 + i) * 0.12 * (1 - p);
        c.scale.setScalar(0.045 + p * 0.03);
      });
    }
    if (waterRef.current) {
      waterRef.current.emissiveIntensity = 0.18 + Math.sin(t * 1.2) * 0.05;
    }
  });

  return (
    <group position={[3.6, 0, 6.4]}>
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.25, 0.34, 32]} />
        <meshStandardMaterial color="#EFE2CC" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.075, 10, 36]} />
        <meshStandardMaterial color="#E4D4B8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.322, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 40]} />
        <meshStandardMaterial
          ref={waterRef}
          color="#BFE7FA"
          emissive="#7CC7E8"
          emissiveIntensity={0.3}
          roughness={0.12}
          metalness={0.35}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 0.4, 16]} />
        <meshStandardMaterial color="#EFE2CC" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.42, 0.32, 0.1, 24]} />
        <meshStandardMaterial color="#E9DBC4" roughness={0.8} />
      </mesh>
      <group ref={jetRef} position={[0, 0, 0]}>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="#EAF7FF" transparent opacity={0.75} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Very simple but charming cat. */
const Cat: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const tailRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (tailRef.current) tailRef.current.rotation.z = Math.sin(t * 1.5) * 0.35;
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.6) * 0.28;
  });

  return (
    <group position={position} scale={1.0}>
      <mesh position={[0, 0.25, 0]} scale={[0.9, 0.95, 1.15]} castShadow>
        <sphereGeometry args={[0.23, 18, 14]} />
        <meshStandardMaterial color="#F7E3CC" roughness={0.9} />
      </mesh>
      <group ref={headRef} position={[0.16, 0.44, 0.04]}>
        <mesh castShadow>
          <sphereGeometry args={[0.17, 18, 14]} />
          <meshStandardMaterial color="#F9E9D6" roughness={0.9} />
        </mesh>
        <mesh position={[-0.07, 0.15, 0.02]} rotation={[0, 0, 0.15]}>
          <coneGeometry args={[0.06, 0.13, 4]} />
          <meshStandardMaterial color="#F3D8C0" roughness={0.9} />
        </mesh>
        <mesh position={[0.07, 0.15, 0.02]} rotation={[0, 0, -0.15]}>
          <coneGeometry args={[0.06, 0.13, 4]} />
          <meshStandardMaterial color="#F3D8C0" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 0.02, 0.03]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#6B5544" />
        </mesh>
        <mesh position={[0.15, 0.02, -0.05]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#6B5544" />
        </mesh>
      </group>
      <mesh ref={tailRef} position={[-0.22, 0.28, 0]} rotation={[0, 0, 0.6]}>
        <capsuleGeometry args={[0.035, 0.34, 6, 10]} />
        <meshStandardMaterial color="#F3D8C0" roughness={0.9} />
      </mesh>
      {[[0.1, 0.13], [0.1, -0.11], [-0.1, 0.13], [-0.1, -0.11]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.07, z]}>
          <cylinderGeometry args={[0.035, 0.035, 0.14, 8]} />
          <meshStandardMaterial color="#F9E9D6" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/** Golden puppy sitting by the path. */
const Dog: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.1) * 0.12;
      headRef.current.rotation.y = Math.sin(t * 0.45) * 0.2;
    }
    if (tailRef.current) tailRef.current.rotation.z = Math.sin(t * 5) * 0.4;
  });

  return (
    <group position={position} rotation={[0, 0.5, 0]} scale={1.25}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.24, 0.3, 8, 16]} />
        <meshStandardMaterial color="#E8C79B" roughness={0.95} />
      </mesh>
      <group ref={headRef} position={[0, 0.62, 0.16]}>
        <mesh castShadow>
          <sphereGeometry args={[0.21, 18, 16]} />
          <meshStandardMaterial color="#EED0A6" roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.04, 0.19]}>
          <sphereGeometry args={[0.09, 14, 12]} />
          <meshStandardMaterial color="#F7E4C6" roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.02, 0.275]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#6B5544" />
        </mesh>
        {[-1, 1].map((sign) => (
          <mesh key={sign} position={[sign * 0.2, 0.02, -0.02]} rotation={[0, 0, sign * 0.35]}>
            <capsuleGeometry args={[0.06, 0.12, 6, 10]} />
            <meshStandardMaterial color="#DBB47F" roughness={0.95} />
          </mesh>
        ))}
        {[-1, 1].map((sign) => (
          <mesh key={`eye${sign}`} position={[sign * 0.085, 0.06, 0.175]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshStandardMaterial color="#4A3B30" />
          </mesh>
        ))}
      </group>
      <mesh ref={tailRef} position={[0, 0.4, -0.28]} rotation={[0.9, 0, 0]}>
        <capsuleGeometry args={[0.05, 0.24, 6, 10]} />
        <meshStandardMaterial color="#DBB47F" roughness={0.95} />
      </mesh>
      {[[0.14, 0.14], [0.14, -0.14], [-0.14, 0.14], [-0.14, -0.14]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.12, z]}>
          <capsuleGeometry args={[0.06, 0.1, 6, 10]} />
          <meshStandardMaterial color="#EED0A6" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

/** Butterflies drifting above the flower beds. */
const Butterflies: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    groupRef.current?.children.forEach((butterfly, i) => {
      const speed = 0.32 + i * 0.09;
      const radius = 1.4 + i * 0.5;
      butterfly.position.set(
        Math.cos(t * speed + i * 2) * radius + (i % 2 === 0 ? 2.4 : -2.2),
        0.9 + Math.sin(t * 1.6 + i) * 0.28,
        5.5 + Math.sin(t * speed + i * 2) * radius * 0.7 + i * 1.6,
      );
      butterfly.rotation.y = t * speed + i;
      butterfly.children.forEach((wing, wi) => {
        wing.rotation.y = Math.sin(t * 12 + wi * Math.PI) * 0.75;
      });
    });
  });

  const palette = ['#F6D98F', '#F3CFCF', '#FFF3D6'];

  return (
    <group ref={groupRef}>
      {palette.map((color, i) => (
        <group key={i} scale={0.5}>
          <mesh position={[-0.11, 0, 0]}>
            <planeGeometry args={[0.22, 0.18]} />
            <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.95} />
          </mesh>
          <mesh position={[0.11, 0, 0]}>
            <planeGeometry args={[0.22, 0.18]} />
            <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** A cluster of tulip-style cone flowers in one vivid color. */
const TulipPatch: React.FC<{ position: [number, number, number]; color: string; seed: number }> = ({
  position,
  color,
  seed,
}) => {
  const tulips = useMemo(() => {
    const rand = createRng(seed);
    return Array.from({ length: 6 }, () => ({
      offset: [(rand() - 0.5) * 0.55, 0, (rand() - 0.5) * 0.55] as [number, number, number],
      height: 0.26 + rand() * 0.14,
      tilt: (rand() - 0.5) * 0.3,
    }));
  }, [seed]);

  return (
    <group position={position}>
      {tulips.map((t, i) => (
        <group key={i} position={t.offset} rotation={[t.tilt, 0, t.tilt]}>
          <mesh position={[0, t.height / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.012, t.height, 5]} />
            <meshStandardMaterial color="#6E9C55" roughness={1} />
          </mesh>
          <mesh position={[0, t.height + 0.045, 0]}>
            <coneGeometry args={[0.05, 0.13, 8]} />
            <meshStandardMaterial color={color} roughness={0.7} emissive={color} emissiveIntensity={0.14} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** White picket fence running along both sides of the garden. */
const PicketFence: React.FC = () => {
  const posts = useMemo(() => {
    const list: Array<{ x: number; z: number }> = [];
    for (let z = 2.6; z <= 15.0; z += 0.9) {
      list.push({ x: -4.7, z }, { x: 4.7, z });
    }
    return list;
  }, []);

  return (
    <group>
      {posts.map((p, i) => (
        <mesh key={i} position={[p.x, 0.36, p.z]} castShadow>
          <boxGeometry args={[0.09, 0.72, 0.09]} />
          <meshStandardMaterial color="#FFF8EC" roughness={0.8} />
        </mesh>
      ))}
      {[-4.7, 4.7].map((x) =>
        [0.26, 0.54].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, 8.8]} castShadow>
            <boxGeometry args={[0.06, 0.07, 12.6]} />
            <meshStandardMaterial color="#FFF8EC" roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  );
};

/** A coral mailbox waiting by the garden gate. */
const Mailbox: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.45, 0]} castShadow>
      <cylinderGeometry args={[0.035, 0.045, 0.9, 8]} />
      <meshStandardMaterial color="#C9AE86" roughness={0.85} />
    </mesh>
    <mesh position={[0, 1.0, 0]} castShadow>
      <boxGeometry args={[0.32, 0.24, 0.5]} />
      <meshStandardMaterial color={CORAL} roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.16, 0.16, 0.5, 14, 1, false, 0, Math.PI]} />
      <meshStandardMaterial color="#F2A18A" roughness={0.7} />
    </mesh>
    <mesh position={[0.2, 1.2, 0.08]} rotation={[0, 0, 0.4]}>
      <boxGeometry args={[0.04, 0.16, 0.02]} />
      <meshStandardMaterial color="#FFF8EC" roughness={0.6} />
    </mesh>
  </group>
);

/** Soft puffs of smoke drifting from the chimney. */
const ChimneySmoke: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => createSoftParticleTexture('#FFF6EA'), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    groupRef.current?.children.forEach((child, i) => {
      const p = (t * 0.1 + i / 6) % 1;
      child.position.set(Math.sin(p * 5 + i) * 0.18, p * 1.7, -3.4);
      child.scale.setScalar(0.22 + p * 0.5);
      const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      mat.opacity = (1 - p) * 0.4;
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 6 }, (_, i) => (
        <sprite key={i}>
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0.3} />
        </sprite>
      ))}
    </group>
  );
};

/** Warm bulb string between two points with a gentle catenary sag. */
const StringLights: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  sag?: number;
  bulbs?: number;
}> = ({ from, to, sag = 0.6, bulbs = 14 }) => {
  const fromV = useMemo(() => new THREE.Vector3(...from), [from]);
  const toV = useMemo(() => new THREE.Vector3(...to), [to]);
  const tex = useMemo(() => createSoftParticleTexture('#FFF0CE'), []);

  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const p = fromV.clone().lerp(toV, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      pts.push(p);
    }
    return pts;
  }, [fromV, toV, sag]);

  const bulbPositions = useMemo(() => {
    return Array.from({ length: bulbs }, (_, i) => {
      const t = (i + 0.5) / bulbs;
      const p = fromV.clone().lerp(toV, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      return p;
    });
  }, [fromV, toV, sag, bulbs]);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 32, 0.012, 5, false]} />
        <meshStandardMaterial color="#8C7A66" roughness={0.9} />
      </mesh>
      {bulbPositions.map((p, i) => (
        <sprite key={i} position={p} scale={0.26}>
          <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.95} />
        </sprite>
      ))}
    </group>
  );
};

/** The cream cottage at the end of the path. */
const Cottage: React.FC<{ onEnterRoom: () => void }> = ({ onEnterRoom }) => {
  const [hovered, setHovered] = React.useState(false);
  const wallTex = useMemo(() => createCreamWallTexture(), []);
  const plateTex = useMemo(() => createNameplateTexture('海雪的小屋'), []);

  const roofGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-3.95, 3.16);
    shape.lineTo(3.95, 3.16);
    shape.lineTo(0, 5.15);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 5.6, bevelEnabled: false });
    geo.translate(0, 0, -5.4);
    return geo;
  }, []);

  const windowFrame = (x: number, y: number) => (
    <group position={[x, y, 0.09]}>
      <mesh>
        <planeGeometry args={[1.0, 1.05]} />
        <meshStandardMaterial color="#FFE9BE" emissive="#FFD79A" emissiveIntensity={0.55} roughness={0.4} />
      </mesh>
      {[
        { p: [0, 0.53, 0.02], s: [1.12, 0.08, 0.06] },
        { p: [0, -0.53, 0.02], s: [1.12, 0.08, 0.06] },
        { p: [-0.52, 0, 0.02], s: [0.08, 1.12, 0.06] },
        { p: [0.52, 0, 0.02], s: [0.08, 1.12, 0.06] },
        { p: [0, 0, 0.02], s: [0.04, 1.05, 0.05] },
        { p: [0, 0, 0.02], s: [1.0, 0.04, 0.05] },
      ].map((b, i) => (
        <mesh key={i} position={b.p as [number, number, number]} scale={b.s as [number, number, number]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={CREAM_SOFT} roughness={0.7} />
        </mesh>
      ))}
      {/* Coral shutters */}
      {[-0.78, 0.78].map((sx) => (
        <group key={sx} position={[sx, 0, 0.01]}>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.2, 1.18, 0.05]} />
            <meshStandardMaterial color={CORAL} roughness={0.75} />
          </mesh>
          {[0.42, 0.14, -0.14, -0.42].map((ly) => (
            <mesh key={ly} position={[0, ly, 0.03]}>
              <boxGeometry args={[0.22, 0.025, 0.02]} />
              <meshStandardMaterial color="#D97459" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Window flower box */}
      <group position={[0, -0.68, 0.12]}>
        <mesh>
          <boxGeometry args={[1.05, 0.2, 0.22]} />
          <meshStandardMaterial color="#D8B183" roughness={0.9} />
        </mesh>
        {[-0.36, -0.12, 0.12, 0.36].map((bx, i) => (
          <mesh key={i} position={[bx, 0.14, 0]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? BLUSH : GOLD} roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );

  return (
    <group>
      {/* Main body */}
      <mesh position={[0, 1.58, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[7, 3.16, 5]} />
        <meshStandardMaterial map={wallTex} color={CREAM} roughness={0.93} />
      </mesh>

      {/* Roof prism */}
      <mesh geometry={roofGeo} castShadow>
        <meshStandardMaterial color={CLAY} roughness={0.85} />
      </mesh>
      {/* Ridge cap */}
      <mesh position={[0, 5.15, -2.6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 5.7, 10]} />
        <meshStandardMaterial color={CLAY_DARK} roughness={0.8} />
      </mesh>

      {/* Chimney */}
      <mesh position={[2.2, 4.35, -3.4]} castShadow>
        <boxGeometry args={[0.62, 1.7, 0.62]} />
        <meshStandardMaterial color="#E7D6BE" roughness={0.92} />
      </mesh>
      <mesh position={[2.2, 5.24, -3.4]}>
        <boxGeometry args={[0.74, 0.16, 0.74]} />
        <meshStandardMaterial color={CLAY_DARK} roughness={0.9} />
      </mesh>

      {/* Roof overhang shadow strip */}
      <mesh position={[0, 3.05, 0.06]}>
        <boxGeometry args={[7.3, 0.16, 0.36]} />
        <meshStandardMaterial color="#E3D2B8" roughness={0.9} />
      </mesh>

      {/* Door with arched top */}
      <group
        position={[0, 0, 0.06]}
        onClick={(e) => {
          e.stopPropagation();
          onEnterRoom();
        }}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 1.02, 0]} castShadow>
          <boxGeometry args={[1.12, 2.04, 0.12]} />
          <meshStandardMaterial color={WOOD} roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.12, 24, 1, false, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color={WOOD} roughness={0.78} />
        </mesh>
        {/* Door panels */}
        <mesh position={[0, 1.5, 0.072]}>
          <boxGeometry args={[0.78, 0.62, 0.014]} />
          <meshStandardMaterial color="#C08A4C" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.68, 0.072]}>
          <boxGeometry args={[0.78, 0.62, 0.014]} />
          <meshStandardMaterial color="#C08A4C" roughness={0.8} />
        </mesh>
        {/* Little wreath on the door */}
        <mesh position={[0, 1.5, 0.085]}>
          <torusGeometry args={[0.12, 0.032, 10, 24]} />
          <meshStandardMaterial color={SAGE_DARK} roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.37, 0.09]}>
          <boxGeometry args={[0.05, 0.09, 0.02]} />
          <meshStandardMaterial color={CORAL} roughness={0.7} />
        </mesh>
        <mesh position={[0.38, 1.02, 0.08]}>
          <sphereGeometry args={[0.055, 14, 12]} />
          <meshStandardMaterial color="#E9C57B" metalness={0.7} roughness={0.25} emissive="#C79A45" emissiveIntensity={hovered ? 0.8 : 0.15} />
        </mesh>
        {/* Door frame */}
        <mesh position={[0, 1.06, -0.02]}>
          <boxGeometry args={[1.3, 2.12, 0.06]} />
          <meshStandardMaterial color={CREAM_SOFT} roughness={0.8} />
        </mesh>
      </group>

      {/* Step mat */}
      <mesh position={[0, 0.03, 0.55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.5, 0.75]} />
        <meshStandardMaterial color="#E4D3B6" roughness={0.95} />
      </mesh>

      {/* Porch steps */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.09 + i * 0.02, 0.95 + i * 0.3]} castShadow receiveShadow>
          <boxGeometry args={[2.5 - i * 0.18, 0.18, 0.34]} />
          <meshStandardMaterial color="#EFE3CD" roughness={0.92} />
        </mesh>
      ))}

      {/* Striped canvas awning above the door */}
      <group position={[0, 2.72, 0.42]} rotation={[0.34, 0, 0]}>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[(i - 3) * 0.315, 0, 0]} castShadow>
            <boxGeometry args={[0.315, 0.1, 0.95]} />
            <meshStandardMaterial color={i % 2 === 0 ? GOLD : CORAL} roughness={0.85} />
          </mesh>
        ))}
      </group>
      {/* Awning trim */}
      <mesh position={[0, 2.56, 0.86]} rotation={[0.34, 0, 0]}>
        <boxGeometry args={[2.24, 0.09, 0.1]} />
        <meshStandardMaterial color="#FFFDF8" roughness={0.8} />
      </mesh>

      {/* Nameplate */}
      <mesh position={[0, 2.42, 0.19]}>
        <planeGeometry args={[1.24, 0.46]} />
        <meshStandardMaterial map={plateTex} roughness={0.7} transparent />
      </mesh>

      {windowFrame(-2.35, 1.75)}
      {windowFrame(2.35, 1.75)}

      {/* Side windows */}
      <mesh position={[-3.56, 1.75, -2.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.95, 0.95]} />
        <meshStandardMaterial color="#FFE9BE" emissive="#FFD79A" emissiveIntensity={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[3.56, 1.75, -2.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.95, 0.95]} />
        <meshStandardMaterial color="#FFE9BE" emissive="#FFD79A" emissiveIntensity={0.45} roughness={0.4} />
      </mesh>

      {/* Foundation */}
      <mesh position={[0, 0.08, -2.5]} receiveShadow>
        <boxGeometry args={[7.3, 0.3, 5.2]} />
        <meshStandardMaterial color="#DCCDB4" roughness={0.95} />
      </mesh>
    </group>
  );
};

/** A lamp post that spills warm light onto the path. */
const LampPost: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const bulbTex = useMemo(() => createSoftParticleTexture('#FFE6B8'), []);
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 2.2, 8]} />
        <meshStandardMaterial color="#8E7C64" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.26, 0]}>
        <sphereGeometry args={[0.15, 16, 12]} />
        <meshStandardMaterial color="#FFF1D2" emissive="#FFD79A" emissiveIntensity={1.6} roughness={0.4} />
      </mesh>
      <sprite position={[0, 2.26, 0]} scale={1.6}>
        <spriteMaterial map={bulbTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.7} />
      </sprite>
      <pointLight position={[0, 2.2, 0]} color="#FFD9A0" intensity={4} distance={7} decay={2} />
    </group>
  );
};

export const GardenScene: React.FC<GardenSceneProps> = ({ onEnterRoom, lowPower }) => {
  const treeCount = lowPower ? 3 : 5;

  const patches = React.useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const rand = createRng(500 + i);
        return {
          p: [(rand() - 0.5) * 40, (rand() - 0.5) * 40] as [number, number],
          s: 2.4 + rand() * 4,
          c: i % 2 === 0 ? '#ABCF8C' : '#BFDC9E',
        };
      }),
    [],
  );

  return (
    <>
      <fog attach="fog" args={['#E9F1DE', 46, 118]} />
      <ambientLight intensity={0.32} color="#FFF3E0" />
      <hemisphereLight args={['#FFE9C9', '#BFCDA8', 0.58]} />
      <directionalLight
        position={[14, 20, 12]}
        intensity={2.05}
        color="#FFF0D6"
        castShadow
        shadow-mapSize-width={lowPower ? 1024 : 2048}
        shadow-mapSize-height={lowPower ? 1024 : 2048}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
      />
      <directionalLight position={[-10, 8, -8]} intensity={0.32} color="#CFE0F2" />

      <Sky />

      {/* Lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#B7D493" roughness={0.98} />
      </mesh>
      {/* Soft lawn patches */}
      {patches.map((patch, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[patch.p[0], 0.012, patch.p[1]]} receiveShadow>
          <circleGeometry args={[patch.s, 20]} />
          <meshStandardMaterial color={patch.c} roughness={1} />
        </mesh>
      ))}

      <PathStones />
      <PathArrows />

      <Cottage onEnterRoom={onEnterRoom} />

      {/* Hedges lining the path */}
      {[3.4, 5.2, 7.0, 8.8, 10.6, 12.4, 14.2].map((z, i) => (
        <group key={z}>
          <RoundedBox
            position={[-2.72, 0.3, z]}
            args={[1.5, 0.62, 1.5]}
            radius={0.22}
            smoothness={3}
            castShadow
            scale={[1, 0.92 + (i % 3) * 0.06, 1]}
          >
            <meshStandardMaterial color={i % 2 === 0 ? SAGE_DARK : HEDGE_ALT} roughness={0.95} />
          </RoundedBox>
          <RoundedBox position={[2.72, 0.3, z]} args={[1.5, 0.62, 1.5]} radius={0.22} smoothness={3} castShadow>
            <meshStandardMaterial color={i % 2 === 0 ? HEDGE_ALT : SAGE_DARK} roughness={0.95} />
          </RoundedBox>
        </group>
      ))}

      {/* Trees */}
      <Tree position={[-6.2, 0, 6.5]} scale={1.25} seed={11} />
      <Tree position={[6.8, 0, 2.2]} scale={1.1} seed={22} />
      <Tree position={[-7.4, 0, -2.5]} scale={1.4} seed={33} />
      <Tree position={[7.6, 0, 11.5]} scale={1.2} seed={44} />
      {treeCount > 3 && <Tree position={[-4.8, 0, 15.5]} scale={1.05} seed={55} />}
      {treeCount > 4 && <Tree position={[4.9, 0, 17.5]} scale={1.15} seed={66} />}

      <Bush position={[-4.2, 0.4, 2.2]} scale={1.1} />
      <Bush position={[4.3, 0.4, 3.6]} scale={0.9} tint="#9CB98D" />
      <Bush position={[-4.4, 0.35, 9.4]} scale={0.85} tint="#A7C296" />
      <Bush position={[4.6, 0.45, 13.6]} scale={1.0} />
      <Bush position={[-5.6, 0.4, 12.2]} scale={0.75} tint="#9CB98D" />
      <Bush position={[5.2, 0.35, 8.8]} scale={0.7} />

      <FlowerCluster position={[-1.5, 0, 2.6]} seed={101} palette={[BLUSH, '#FFF0CE', '#F6D98F']} />
      <FlowerCluster position={[1.6, 0, 4.4]} seed={102} palette={['#D9C7EC', BLUSH, '#FFF3D6']} />
      <FlowerCluster position={[-1.7, 0, 6.6]} seed={103} palette={[GOLD, '#FFF0CE', '#F7C8C8']} />
      <FlowerCluster position={[1.7, 0, 9.2]} seed={104} palette={['#C7DDF0', '#FFF3D6', BLUSH]} />
      <FlowerCluster position={[-1.6, 0, 11.6]} seed={105} palette={[BLUSH, GOLD, '#FFFFFF']} />
      <FlowerCluster position={[1.6, 0, 13.8]} seed={106} palette={['#F7C8C8', '#FFF0CE', '#D9C7EC']} />
      <FlowerCluster position={[2.3, 0, 1.7]} seed={107} palette={[CORAL, GOLD, '#FFF3D6']} />
      <FlowerCluster position={[-2.25, 0, 14.6]} seed={108} palette={['#D9C7EC', BLUSH, '#FFF0CE']} />

      {/* Tulip patches in vivid colors */}
      <TulipPatch position={[2.5, 0, 7.7]} color="#E8896F" seed={201} />
      <TulipPatch position={[-2.55, 0, 10.9]} color="#F2C14E" seed={202} />
      <TulipPatch position={[2.55, 0, 13.4]} color="#C79BE0" seed={203} />
      <TulipPatch position={[-2.45, 0, 4.1]} color="#FFF3D6" seed={204} />
      <TulipPatch position={[2.45, 0, 10.0]} color="#F3A0B8" seed={205} />

      <Fountain />
      <Cat position={[1.35, 0, 5.1]} />
      <Dog position={[-1.5, 0, 7.6]} />
      <Butterflies />
      <ChimneySmoke />

      <LampPost position={[-2.0, 0, 9.8]} />
      <LampPost position={[2.05, 0, 12.6]} />

      <PicketFence />
      <Mailbox position={[3.7, 0, 15.5]} />

      {/* String lights: eaves -> posts */}
      <StringLights from={[-3.2, 3.0, 0.1]} to={[-2.0, 2.5, 9.8]} sag={0.85} bulbs={16} />
      <StringLights from={[3.2, 3.0, 0.1]} to={[2.05, 2.5, 12.6]} sag={1.0} bulbs={18} />
      <StringLights from={[-2.72, 0.62, 16.4]} to={[2.72, 0.62, 16.4]} sag={0.35} bulbs={10} />

      {/* Garden gate posts */}
      <mesh position={[-2.1, 0.75, 16.6]} castShadow>
        <boxGeometry args={[0.26, 1.5, 0.26]} />
        <meshStandardMaterial color="#EFE1C8" roughness={0.92} />
      </mesh>
      <mesh position={[2.1, 0.75, 16.6]} castShadow>
        <boxGeometry args={[0.26, 1.5, 0.26]} />
        <meshStandardMaterial color="#EFE1C8" roughness={0.92} />
      </mesh>
    </>
  );
};
