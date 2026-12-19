import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

export type JourneyPhase = 'star' | 'warp' | 'garden' | 'room';

interface JourneyCameraProps {
  phase: JourneyPhase;
  progress: React.MutableRefObject<number>;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * A single-take camera that carries the visitor through every act:
 * orbit the hero star -> dive into it -> descend to the garden gate -> walk the path -> arrive at the desk.
 */
export const JourneyCamera: React.FC<JourneyCameraProps> = ({ phase, progress }) => {
  const { camera } = useThree();
  const posRef = useRef(new THREE.Vector3());
  const targetRef = useRef(new THREE.Vector3(0, 0, 0));
  const fovRef = useRef(39);
  const warpStartRef = useRef(new THREE.Vector3(0, 0.4, 7.4));

  // Reset the pose immediately when the act changes so there is never a stale frame
  useEffect(() => {
    targetRef.current.set(0, 0, 0);
    if (phase === 'star' || phase === 'warp') {
      posRef.current.set(0, 0.4, 7.4);
      fovRef.current = 39;
      if (phase === 'warp') warpStartRef.current.copy(camera.position);
    } else if (phase === 'garden') {
      posRef.current.set(0, 7.6, 24);
      targetRef.current.set(0, 1.9, 0);
      fovRef.current = 44;
    } else {
      posRef.current.set(0.8, 1.66, 3.3);
      targetRef.current.set(0.25, 1.5, -1.85);
      fovRef.current = 42;
    }
  }, [phase]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progress.current;

    if (phase === 'star') {
      const angle = t * 0.075 + 0.6;
      const radius = 7.3;
      posRef.current.set(Math.sin(angle) * radius, 0.55 + Math.sin(t * 0.24) * 0.42, Math.cos(angle) * radius);
      targetRef.current.set(0, 0, 0);
      fovRef.current = 39;
    } else if (phase === 'warp') {
      // Accelerating dive: the star grows until it swallows the whole frame
      const k = Math.min(1, Math.max(0, p));
      const eased = k * k * k * 0.6 + k * 0.4;
      posRef.current.lerpVectors(warpStartRef.current, new THREE.Vector3(0, 0.02, 0.28), eased);
      targetRef.current.set(0, 0, 0);
      fovRef.current = 39 + eased * 28;
    } else if (phase === 'garden') {
      if (p < 0.16) {
        const k = easeInOut(p / 0.16);
        posRef.current.set(
          THREE.MathUtils.lerp(0, 0, k),
          THREE.MathUtils.lerp(7.6, 1.72, k),
          THREE.MathUtils.lerp(24, 16.2, k),
        );
        targetRef.current.set(0, THREE.MathUtils.lerp(1.9, 1.72, k), 0);
        fovRef.current = THREE.MathUtils.lerp(44, 52, k);
      } else {
        const k = (p - 0.16) / 0.84;
        const z = THREE.MathUtils.lerp(16.2, 2.45, k);
        const sway = Math.sin(k * Math.PI * 3.1) * 0.11;
        posRef.current.set(sway, 1.6 + Math.sin(t * 2.4) * 0.012, z);
        targetRef.current.set(sway * 0.4, 1.5 + (1 - k) * 0.22, 0.1);
        fovRef.current = 52;
      }
    } else {
      const k = easeInOut(Math.min(1, Math.max(0, p)));
      posRef.current.set(
        THREE.MathUtils.lerp(0.8, 1.6, k),
        THREE.MathUtils.lerp(1.66, 1.32, k) + Math.sin(t * 0.7) * 0.006,
        THREE.MathUtils.lerp(3.3, 0.62, k),
      );
      targetRef.current.set(
        THREE.MathUtils.lerp(0.25, 1.34, k),
        THREE.MathUtils.lerp(1.5, 1.02, k),
        THREE.MathUtils.lerp(-1.85, -2.72, k),
      );
      fovRef.current = 42;
    }

    camera.position.copy(posRef.current);
    camera.lookAt(targetRef.current);
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fovRef.current) > 0.01) {
      camera.fov = fovRef.current;
      camera.updateProjectionMatrix();
    }
  });

  return null;
};
