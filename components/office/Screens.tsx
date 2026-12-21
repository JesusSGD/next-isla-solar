"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";

function useDisplay(src?: string) {
  const [loaded, setLoaded] = useState<{
    url: string;
    texture: THREE.Texture;
  }>();
  useEffect(() => {
    if (!src) return;
    let active = true;
    let texture: THREE.Texture | undefined;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (!active) return;
      const map = new THREE.Texture(img);
      map.colorSpace = THREE.SRGBColorSpace;
      map.magFilter = THREE.LinearFilter;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.anisotropy = 4;
      map.needsUpdate = true;
      texture = map;
      setLoaded({ url: src, texture: map });
    };
    img.src = src;
    return () => {
      active = false;
      img.onload = null;
      texture?.dispose();
    };
  }, [src]);
  return src && loaded?.url === src ? loaded.texture : null;
}

export function HelmetScreen({ src }: { src?: string }) {
  const map = useDisplay(src);
  return map ? (
    <mesh position={[0, 0, 0.582]}>
      <planeGeometry args={[1.04, 1.04]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  ) : null;
}

export function Beacon() {
  const logo = useDisplay("/brand/somos-gente-digital.png");
  return (
    <group position={[14, 3.11, 1.1]} rotation={[0, 0.4, 0]} scale={1.24}>
      <mesh castShadow>
        <boxGeometry args={[3.46, 2.39, 0.29]} />
        <meshLambertMaterial color={0xffe3aa} />
      </mesh>
      <mesh position={[0, 0, 0.161]}>
        <boxGeometry args={[3.29, 2.22, 0.045]} />
        <meshBasicMaterial color={0x4015ca} />
      </mesh>
      {logo && (
        <mesh position={[0, 0, 0.19]}>
          <planeGeometry args={[3.32, 3.32]} />
          <meshBasicMaterial transparent map={logo} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
