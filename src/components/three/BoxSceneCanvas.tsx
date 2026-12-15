"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Suspense, useEffect } from "react";
import { CandyBoxModel } from "@/components/three/CandyBoxModel";
import { BOX_SCENE_ASSET_MANIFEST } from "@/config/three-scene";
import type { BoxSceneState } from "@/config/three-scene";

type BoxSceneCanvasProps = {
  state: BoxSceneState;
  reducedMotion: boolean;
};

function CameraRig({ state }: { state: BoxSceneState }) {
  const { camera, invalidate } = useThree();
  const open = state === "open" || state === "opening";
  const cam = open
    ? BOX_SCENE_ASSET_MANIFEST.cameras.open
    : BOX_SCENE_ASSET_MANIFEST.cameras.closed;

  useEffect(() => {
    camera.position.set(...cam.position);
    camera.lookAt(...cam.target);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, cam.position, cam.target, invalidate, state]);

  return null;
}

export function BoxSceneCanvas({ state, reducedMotion }: BoxSceneCanvasProps) {
  const cam = BOX_SCENE_ASSET_MANIFEST.cameras.closed;

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{
        position: cam.position,
        fov: 32,
        near: 0.01,
        far: 20,
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor("#F8F3E9");
        camera.lookAt(...cam.target);
      }}
      style={{ touchAction: "pan-y", background: "#F8F3E9" }}
      frameloop={
        reducedMotion || state === "closed" || state === "open"
          ? "demand"
          : "always"
      }
      onPointerMissed={() => undefined}
    >
      <color attach="background" args={["#F8F3E9"]} />
      <CameraRig state={state} />
      <ambientLight intensity={0.7} />
      <directionalLight
        castShadow
        position={[1.4, 2.6, 1.6]}
        intensity={1.55}
        shadow-mapSize={[1024, 1024]}
        color="#FFF4E6"
      />
      <directionalLight position={[-1.6, 1.4, -1]} intensity={0.4} color="#D58FA3" />
      <directionalLight position={[0.4, 1.1, 2.2]} intensity={0.35} color="#FFFDF8" />

      <Suspense fallback={null}>
        <CandyBoxModel state={state} reducedMotion={reducedMotion} />
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.28}
          scale={1.4}
          blur={2.6}
          far={0.9}
          color="#35242A"
        />
      </Suspense>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[0.7, 64]} />
        <meshStandardMaterial color="#F3EBDD" roughness={0.97} metalness={0} />
      </mesh>
    </Canvas>
  );
}
