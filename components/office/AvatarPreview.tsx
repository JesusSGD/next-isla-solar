"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { AvatarConfig } from "@/lib/office/avatar";
import { AvatarMesh } from "./AvatarMesh";

function Turntable({ avatar }: { avatar: AvatarConfig }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.55;
    }
  });
  return (
    <group ref={group} position={[0, -1.16, 0]} scale={0.96}>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 28]} />
        <meshBasicMaterial color="#1f2a38" transparent opacity={0.18} />
      </mesh>
      <AvatarMesh avatar={avatar} />
    </group>
  );
}

export function AvatarPreview({ avatar }: { avatar: AvatarConfig }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.12, 4.45], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
    >
      <hemisphereLight color="#fffdf5" groundColor="#f7d6a8" intensity={1.7} />
      <directionalLight position={[3, 6, 5]} intensity={1.5} color="#fff7e6" />
      <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#cde6ff" />
      <Turntable avatar={avatar} />
    </Canvas>
  );
}
