"use client";

import * as THREE from "three";
import { useMemo } from "react";
import type { SitePhase } from "@/utils/sgd-phase";
import { lanterns } from "./terrain";

type Lighting = {
  sky: string;
  ground: string;
  ambient: number;
  sun: string;
  intensity: number;
  position: [number, number, number];
  lamps: number;
};

const lighting: Record<SitePhase, Lighting> = {
  manana: {
    sky: "#fffbea",
    ground: "#ffdda7",
    ambient: 2.08,
    sun: "#ffdda1",
    intensity: 2.41,
    position: [-2, 22, 34],
    lamps: 0,
  },
  tarde: {
    sky: "#f5fff5",
    ground: "#ffe5cc",
    ambient: 1.97,
    sun: "#fff2de",
    intensity: 1.97,
    position: [26, 31, 17],
    lamps: 0,
  },
  sunset: {
    sky: "#ffc3c9",
    ground: "#b798ed",
    ambient: 1.33,
    sun: "#ff9a4b",
    intensity: 3.12,
    position: [37, 16, 2],
    lamps: 0.49,
  },
  noche: {
    sky: "#96abff",
    ground: "#a780dc",
    ambient: 0.99,
    sun: "#8dbaff",
    intensity: 0.86,
    position: [28, 26, 9],
    lamps: 1,
  },
};

function lampTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const distance =
      Math.hypot((i % size) - 31.5, Math.floor(i / size) - 31.5) / 32;
    data.set(
      [255, 255, 255, 255 * Math.pow(Math.max(0, 1 - distance), 3)],
      i * 4,
    );
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const halo = lampTexture();

export function IslandLighting({ phase }: { phase: SitePhase }) {
  const light = lighting[phase];
  const target = useMemo(() => {
    const center = new THREE.Object3D();
    center.position.set(13, 0, 13);
    return center;
  }, []);
  return (
    <>
      <primitive object={target} />
      <hemisphereLight
        color={light.sky}
        groundColor={light.ground}
        intensity={light.ambient}
      />
      <directionalLight
        position={light.position}
        target={target}
        color={light.sun}
        intensity={light.intensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-normalBias={0.045}
        shadow-bias={-0.0003}
      />
      <pointLight
        color={0xffbc60}
        position={[13, 2.6, 21.5]}
        intensity={light.lamps * 10}
        distance={5.6}
      />
      {light.lamps > 0 &&
        lanterns.map(([x, z]) => (
          <group key={x + "-" + z} position={[x, 0, z]}>
            <sprite position={[0, 1.35, 0]} scale={[2.65, 2.65, 1]}>
              <spriteMaterial
                color={0xffac39}
                map={halo}
                opacity={0.87 * light.lamps}
                transparent
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.071, 0]}>
              <planeGeometry args={[3.8, 3.8]} />
              <meshBasicMaterial
                color={0xffac46}
                map={halo}
                opacity={0.62 * light.lamps}
                transparent
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
    </>
  );
}
