"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BOX_SCENE_ASSET_MANIFEST } from "@/config/three-scene";
import type { BoxSceneState } from "@/config/three-scene";

type CandyBoxModelProps = {
  state: BoxSceneState;
  reducedMotion: boolean;
};

const { hinge } = BOX_SCENE_ASSET_MANIFEST;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function targetFromState(state: BoxSceneState): number {
  return state === "open" || state === "opening" ? 1 : 0;
}

export function CandyBoxModel({ state, reducedMotion }: CandyBoxModelProps) {
  const lidPivot = useRef<THREE.Group>(null);
  const progress = useRef(targetFromState(state));
  const target = useRef(targetFromState(state));

  useEffect(() => {
    target.current = targetFromState(state);
    if (reducedMotion) {
      progress.current = target.current;
      if (lidPivot.current) {
        const t = easeInOutCubic(progress.current);
        lidPivot.current.rotation.x = THREE.MathUtils.lerp(
          hinge.closedRadians,
          hinge.openRadians,
          t,
        );
      }
    }
  }, [state, reducedMotion]);

  const materials = useMemo(() => {
    const kraft = new THREE.MeshStandardMaterial({
      color: "#C4A078",
      roughness: 0.92,
      metalness: 0.0,
    });
    const kraftDark = new THREE.MeshStandardMaterial({
      color: "#B08960",
      roughness: 0.9,
      metalness: 0.0,
    });
    const interior = new THREE.MeshStandardMaterial({
      color: "#F5D6DD",
      roughness: 0.85,
      metalness: 0.0,
    });
    const ivory = new THREE.MeshStandardMaterial({
      color: "#FFF8EE",
      roughness: 0.78,
      metalness: 0.0,
    });
    const berry = new THREE.MeshStandardMaterial({
      color: "#781D38",
      roughness: 0.55,
      metalness: 0.08,
    });
    const amber = new THREE.MeshStandardMaterial({
      color: "#A85A2A",
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.92,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#F7EFE4",
      roughness: 0.15,
      metalness: 0.0,
      transmission: 0.45,
      thickness: 0.015,
      transparent: true,
      opacity: 0.92,
    });
    const cap = new THREE.MeshStandardMaterial({
      color: "#2A1A1E",
      roughness: 0.45,
      metalness: 0.15,
    });
    const linen = new THREE.MeshStandardMaterial({
      color: "#E6D5C2",
      roughness: 0.97,
      metalness: 0,
    });
    return { kraft, kraftDark, interior, ivory, berry, amber, glass, cap, linen };
  }, []);

  useFrame((_, delta) => {
    if (!lidPivot.current) return;

    if (!reducedMotion) {
      const speed = 1.15;
      const dir = Math.sign(target.current - progress.current);
      if (dir !== 0) {
        progress.current = THREE.MathUtils.clamp(
          progress.current + dir * speed * delta,
          0,
          1,
        );
      }
    } else {
      progress.current = target.current;
    }

    const t = easeInOutCubic(progress.current);
    lidPivot.current.rotation.x = THREE.MathUtils.lerp(
      hinge.closedRadians,
      hinge.openRadians,
      t,
    );
  });

  // Proportions chosen so contents sit fully under the closed lid.
  const W = 0.24;
  const D = 0.18;
  const H = 0.095;
  const T = 0.007;

  return (
    <group position={[0, 0, 0]}>
      <group name="Box_Base">
        <mesh position={[0, T / 2, 0]} castShadow receiveShadow material={materials.kraft}>
          <boxGeometry args={[W, T, D]} />
        </mesh>
        <mesh position={[0, H / 2, -D / 2 + T / 2]} castShadow material={materials.kraftDark}>
          <boxGeometry args={[W, H, T]} />
        </mesh>
        <mesh position={[0, H / 2, D / 2 - T / 2]} castShadow material={materials.kraft}>
          <boxGeometry args={[W, H, T]} />
        </mesh>
        <mesh position={[-W / 2 + T / 2, H / 2, 0]} castShadow material={materials.kraft}>
          <boxGeometry args={[T, H, D - T * 2]} />
        </mesh>
        <mesh position={[W / 2 - T / 2, H / 2, 0]} castShadow material={materials.kraft}>
          <boxGeometry args={[T, H, D - T * 2]} />
        </mesh>
        <mesh position={[0, T + 0.001, 0]} receiveShadow material={materials.interior}>
          <boxGeometry args={[W - T * 2.2, 0.002, D - T * 2.2]} />
        </mesh>
        <mesh
          name="Insert"
          position={[0, T + 0.01, 0]}
          material={materials.ivory}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[W - 0.028, 0.016, D - 0.028]} />
        </mesh>
      </group>

      <group ref={lidPivot} name="Box_Lid_Hinge" position={[0, H, -D / 2]}>
        <group name="Box_Lid" position={[0, 0, D / 2]}>
          <mesh castShadow receiveShadow material={materials.kraft} position={[0, T / 2, 0]}>
            <boxGeometry args={[W, T, D]} />
          </mesh>
          <mesh position={[0, -0.001, 0]} material={materials.interior}>
            <boxGeometry args={[W - 0.012, 0.0015, D - 0.012]} />
          </mesh>
          <mesh position={[0, T + 0.0015, 0.008]} material={materials.ivory}>
            <boxGeometry args={[0.11, 0.0012, 0.06]} />
          </mesh>
          <mesh position={[0, T + 0.0028, 0.008]} material={materials.berry}>
            <boxGeometry args={[0.055, 0.001, 0.01]} />
          </mesh>
        </group>
      </group>

      <group position={[0, T + 0.028, 0.01]}>
        <Jar
          name="Jar_01"
          position={[-0.055, 0, 0.02]}
          body={materials.amber}
          cap={materials.cap}
        />
        <Jar
          name="Jar_02"
          position={[0.0, 0, 0.02]}
          body={materials.amber}
          cap={materials.cap}
        />
        <Perfume
          name="Perfume_01"
          position={[0.06, 0, 0.01]}
          glass={materials.glass}
          cap={materials.cap}
        />
        <mesh
          name="Glove"
          position={[0, 0.004, -0.04]}
          rotation={[0.05, 0.25, 0.1]}
          material={materials.linen}
          castShadow
        >
          <boxGeometry args={[0.1, 0.01, 0.045]} />
        </mesh>
      </group>
    </group>
  );
}

function Jar({
  name,
  position,
  body,
  cap,
}: {
  name: string;
  position: [number, number, number];
  body: THREE.Material;
  cap: THREE.Material;
}) {
  return (
    <group name={name} position={position}>
      <mesh castShadow material={body} position={[0, 0.014, 0]}>
        <cylinderGeometry args={[0.016, 0.018, 0.028, 28]} />
      </mesh>
      <mesh castShadow material={cap} position={[0, 0.031, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.008, 28]} />
      </mesh>
    </group>
  );
}

function Perfume({
  name,
  position,
  glass,
  cap,
}: {
  name: string;
  position: [number, number, number];
  glass: THREE.Material;
  cap: THREE.Material;
}) {
  return (
    <group name={name} position={position}>
      <mesh castShadow material={glass} position={[0, 0.02, 0]}>
        <boxGeometry args={[0.018, 0.04, 0.014]} />
      </mesh>
      <mesh castShadow material={cap} position={[0, 0.044, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.01, 16]} />
      </mesh>
    </group>
  );
}
