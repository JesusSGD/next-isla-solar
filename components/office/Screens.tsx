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

/** iAgency logo mounted on the Boutique storefront roof signboard facing +X */
export function BoutiqueLogoSign() {
  const logo = useDisplay("/brand/iagency-logo.png");
  return (
    <group position={[4.26, 4.35, 23.1]} rotation={[0, Math.PI / 2, 0]}>
      {/* Sleek black signboard backing */}
      <mesh castShadow>
        <boxGeometry args={[3.55, 1.85, 0.22]} />
        <meshLambertMaterial color={0x14161c} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[3.38, 1.72, 0.03]} />
        <meshBasicMaterial color={0x000000} />
      </mesh>
      {logo && (
        <mesh position={[0, 0, 0.145]}>
          <planeGeometry args={[3.2, 1.68]} />
          <meshBasicMaterial map={logo} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** Film & Photo Production Set (cameras, studio softbox lights, boom, clapperboard) */
export function ProductionSet() {
  const dark = "#1a1c24";
  const metal = "#4b5263";
  const silver = "#cbd5e1";

  return (
    <group position={[14, 0, 1.35]} rotation={[0, 0.35, 0]}>
      {/* Studio Backdrop Arch / Truss Frame */}
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} position={[x, 1.65, -0.55]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 3.3, 10]} />
          <meshLambertMaterial color={dark} />
        </mesh>
      ))}
      <mesh position={[0, 3.25, -0.55]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 3.55, 10]} />
        <meshLambertMaterial color={dark} />
      </mesh>
      {/* Top Studio Spotlights hanging from truss */}
      {[-0.95, 0, 0.95].map((x) => (
        <group key={x} position={[x, 3.02, -0.45]} rotation={[0.45, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.22, 0.34, 10]} />
            <meshLambertMaterial color={dark} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.19, 0.19, 0.04, 10]} />
            <meshBasicMaterial color="#fff4c4" />
          </mesh>
        </group>
      ))}

      {/* Cinema Camera on Tripod (Center) */}
      <group position={[0, 0, 0.25]} rotation={[0, -0.15, 0]}>
        {/* Tripod legs */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
          <mesh
            key={i}
            position={[Math.sin(a) * 0.26, 0.62, Math.cos(a) * 0.26]}
            rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]}
            castShadow
          >
            <cylinderGeometry args={[0.032, 0.028, 1.35, 8]} />
            <meshLambertMaterial color={metal} />
          </mesh>
        ))}
        {/* Tripod head */}
        <mesh position={[0, 1.32, 0]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.32]} />
          <meshLambertMaterial color={dark} />
        </mesh>
        {/* Cinema camera body */}
        <mesh position={[0, 1.62, -0.05]} castShadow>
          <boxGeometry args={[0.52, 0.48, 0.78]} />
          <meshLambertMaterial color={dark} />
        </mesh>
        {/* Side silver accent plate */}
        <mesh position={[0.27, 1.62, -0.05]}>
          <boxGeometry args={[0.03, 0.3, 0.46]} />
          <meshLambertMaterial color={silver} />
        </mesh>
        {/* Red REC tally light */}
        <mesh position={[0.18, 1.88, 0.22]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#ff3b30" />
        </mesh>
        {/* Film reel / top handle & matte box lens */}
        <mesh position={[0, 1.98, -0.22]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.14, 16]} />
          <meshLambertMaterial color={metal} />
        </mesh>
        <mesh position={[0, 1.62, 0.48]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.36, 14]} />
          <meshLambertMaterial color="#272b36" />
        </mesh>
        {/* Matte box hood */}
        <mesh position={[0, 1.62, 0.72]} castShadow>
          <boxGeometry args={[0.52, 0.38, 0.18]} />
          <meshLambertMaterial color={dark} />
        </mesh>
        <mesh position={[0, 1.62, 0.78]}>
          <circleGeometry args={[0.14, 14]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* Left & Right Studio Softbox Lights on Stands */}
      {[
        { x: -1.55, z: 0.45, rotY: 0.55 },
        { x: 1.55, z: 0.45, rotY: -0.55 },
      ].map((s, idx) => (
        <group key={idx} position={[s.x, 0, s.z]} rotation={[0, s.rotY, 0]}>
          {/* Light stand base & pole */}
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.38, 0.12, 12]} />
            <meshLambertMaterial color={dark} />
          </mesh>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 2.0, 8]} />
            <meshLambertMaterial color={metal} />
          </mesh>
          {/* Softbox housing */}
          <group position={[0, 2.1, 0]} rotation={[0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.92, 0.72, 0.42]} />
              <meshLambertMaterial color={dark} />
            </mesh>
            {/* Glowing studio softbox diffuser */}
            <mesh position={[0, 0, 0.22]}>
              <planeGeometry args={[0.8, 0.6]} />
              <meshBasicMaterial color="#fff9df" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Clapperboard (Claqueta) resting on a small production crate */}
      <group position={[-0.85, 0, 0.75]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <boxGeometry args={[0.62, 0.52, 0.48]} />
          <meshLambertMaterial color="#2b2f3a" />
        </mesh>
        {/* Clapperboard slate */}
        <mesh position={[0, 0.72, 0]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.38, 0.05]} />
          <meshLambertMaterial color={dark} />
        </mesh>
        {/* Striped clapper top bar */}
        <mesh position={[0, 0.94, -0.02]} rotation={[-0.12, 0, 0.18]}>
          <boxGeometry args={[0.5, 0.08, 0.06]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Warm studio fill light */}
      <pointLight position={[0, 2.2, 1.1]} intensity={8} color="#fff2cc" distance={6.5} />
    </group>
  );
}
