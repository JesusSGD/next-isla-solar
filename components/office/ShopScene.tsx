"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ArrowLeftIcon, CheckIcon, Cross2Icon } from "@radix-ui/react-icons";
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  DEFAULT_AVATAR,
  OUTFITS,
  getOutfit,
  type AvatarConfig,
  type OutfitGender,
  type OutfitId,
} from "@/lib/office/avatar";
import { AvatarMesh } from "./AvatarMesh";

const AvatarPreview = dynamic(
  () => import("./AvatarPreview").then((m) => m.AvatarPreview),
  { ssr: false },
);

type Tile = { x: number; z: number };

const SHOP_W = 16;
const SHOP_D = 14;
const STEP_MS = 210;
const SPAWN_TILE: Tile = { x: 7, z: 10 };
const MARKER_TILE: Tile = { x: 7, z: 4 };
const EXIT_TILE: Tile = { x: 7, z: 12 };

const sameTile = (a: Tile, b: Tile) => a.x === b.x && a.z === b.z;

function isBlocked(x: number, z: number): boolean {
  if (x < 1 || x > SHOP_W - 2 || z < 1 || z > SHOP_D - 2) return true;
  // Back wall featured display counter (z: 1..2, x: 5..10)
  if (z <= 2 && x >= 5 && x <= 10) return true;
  // Left wall sneaker shelves & clothing racks (x: 1..2, z: 2..9)
  if (x <= 2 && z >= 2 && z <= 9) return true;
  // Right wall clothing racks (x: 13..14, z: 2..7)
  if (x >= 13 && z >= 2 && z <= 7) return true;
  // Right checkout counter (Caja principal, x: 11..14, z: 9..11)
  if (x >= 11 && x <= 14 && z >= 9 && z <= 11) return true;
  // Center island sneaker/accessories counter (x: 6..9, z: 7..8)
  if (x >= 6 && x <= 9 && z >= 7 && z <= 8) return true;
  // Left VIP lounge seating & coffee table (x: 1..4, z: 10..12)
  if (x <= 4 && z >= 10 && z <= 12) return true;
  // Mannequin plinths
  if ((x === 4 && z === 3) || (x === 11 && z === 3)) return true;
  if ((x === 4 && z === 7) || (x === 11 && z === 6)) return true;
  return false;
}

function findShopPath(start: Tile, goal: Tile): Tile[] | null {
  if (isBlocked(goal.x, goal.z)) return null;
  const dist = (a: Tile, b: Tile) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
  const open = [{ tile: start, cost: 0, path: [start] }];
  const best = new Map<number, number>([[start.x * SHOP_D + start.z, 0]]);
  while (open.length) {
    open.sort(
      (a, b) => b.cost + dist(b.tile, goal) - (a.cost + dist(a.tile, goal)),
    );
    const cur = open.pop()!;
    if (sameTile(cur.tile, goal)) return cur.path;
    const nextCost = cur.cost + 1;
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cur.tile.x + dx;
      const nz = cur.tile.z + dz;
      const key = nx * SHOP_D + nz;
      if (isBlocked(nx, nz) || (best.get(key) ?? Infinity) <= nextCost) continue;
      best.set(key, nextCost);
      open.push({
        tile: { x: nx, z: nz },
        cost: nextCost,
        path: [...cur.path, { x: nx, z: nz }],
      });
    }
  }
  return null;
}

type WalkState = {
  path: Tile[];
  started: number;
};

function sampleWalk(walk: WalkState, now: number) {
  const progress = Math.min(
    walk.path.length - 1,
    Math.max(0, (now - walk.started) / STEP_MS),
  );
  const index = Math.floor(progress);
  const tile = walk.path[index];
  const next = walk.path[index + 1];
  const from = next ? tile : walk.path[index - 1];
  const to = next ?? tile;
  const angle = from ? Math.atan2(to.x - from.x, to.z - from.z) : Math.PI;
  return {
    x: tile.x + (to.x - tile.x) * (progress - index),
    z: tile.z + (to.z - tile.z) * (progress - index),
    angle,
    walking: !!next,
    tile,
    next,
    index,
  };
}

function IsoCamera({ zoom }: { zoom: number }) {
  const { camera, size, gl } = useThree();
  const pan = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const { width, height } = size;
    const canvas = gl.domElement;
    camera.position.set(7.5 + 20, 18, 6.5 + 20);
    camera.lookAt(7.5, 1.1, 6.5);
    camera.zoom = Math.min(width / 23, height / 19) * zoom;

    const offset = pan.current;
    function applyView(lens: THREE.OrthographicCamera) {
      lens.setViewOffset(
        width,
        height,
        -offset.x * lens.zoom,
        -offset.y * lens.zoom,
        width,
        height,
      );
      lens.updateMatrixWorld();
    }
    applyView(camera);

    let drag:
      | { id: number; x: number; y: number; sx: number; sy: number }
      | undefined;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        sx: offset.x,
        sy: offset.y,
      };
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      offset.x = THREE.MathUtils.clamp(drag.sx + dx / camera.zoom, -8, 8);
      offset.y = THREE.MathUtils.clamp(drag.sy + dy / camera.zoom, -7, 7);
      applyView(camera);
    };
    const up = (e: PointerEvent) => {
      if (drag?.id === e.pointerId) drag = undefined;
    };
    const click = (e: MouseEvent) => {
      if (moved) e.stopImmediatePropagation();
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", up);
    canvas.addEventListener("click", click, true);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("click", click, true);
    };
  }, [camera, gl, size, zoom]);

  return null;
}

/** GTA-style glowing pulsing yellow cylindrical marker + bobbing arrow */
function GtaYellowMarker({
  position,
  onClick,
}: {
  position: [number, number, number];
  onClick: () => void;
}) {
  const beamRef = useRef<THREE.Mesh>(null);
  const arrowRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.24 + Math.sin(t * 3.5) * 0.08;
    }
    if (arrowRef.current) {
      arrowRef.current.position.y = 2.05 + Math.sin(t * 4) * 0.16;
      arrowRef.current.rotation.y = t * 1.6;
    }
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.5) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Bright GTA yellow ground ring */}
      <mesh
        ref={ringRef}
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.42, 0.62, 32]} />
        <meshBasicMaterial color="#ffe02e" transparent opacity={0.95} />
      </mesh>
      {/* Inner yellow disc */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshBasicMaterial color="#ffd000" transparent opacity={0.32} />
      </mesh>
      {/* Translucent vertical light cylinder */}
      <mesh ref={beamRef} position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.52, 0.56, 1.65, 28, 1, true]} />
        <meshBasicMaterial
          color="#ffe02e"
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Floating bobbing yellow pointer cone (GTA style) */}
      <group ref={arrowRef} position={[0, 2.05, 0]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.24, 0.42, 4]} />
          <meshBasicMaterial color="#ffe02e" />
        </mesh>
      </group>
      <pointLight position={[0, 0.8, 0]} intensity={4} color="#ffe047" distance={4.5} />
    </group>
  );
}

/** Sleek matte-black & chrome clothing rack */
function ModernRack({
  position,
  rotationY = 0,
  garmentColors,
}: {
  position: [number, number, number];
  rotationY?: number;
  garmentColors: string[];
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Matte black base plinth */}
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.14, 0.68]} />
        <meshLambertMaterial color="#18191e" />
      </mesh>
      {/* Chrome upright frame */}
      {[-1.02, 1.02].map((x) => (
        <mesh key={x} position={[x, 1.02, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 1.9, 10]} />
          <meshLambertMaterial color="#d4d8e0" />
        </mesh>
      ))}
      <mesh position={[0, 1.94, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 2.1, 10]} />
        <meshLambertMaterial color="#d4d8e0" />
      </mesh>
      {/* Hanging garments */}
      {garmentColors.map((c, idx) => {
        const x = -0.76 + idx * 0.38;
        return (
          <group key={idx} position={[x, 1.38, 0]}>
            <mesh position={[0, 0.44, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.18, 6]} />
              <meshBasicMaterial color="#d4d8e0" />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.24, 0.86, 0.42]} />
              <meshLambertMaterial color={c} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Sculpted 3D athletic sneaker with chunky sole, toe box, collar & 3 side stripes (oriented along X; rotate Y by PI/2 for wall side-profile) */
function DisplaySneaker({
  position,
  rotationY = 0,
  color,
  stripeColor = "#ffffff",
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  color: string;
  stripeColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Chunky curved white athletic midsole */}
      <mesh position={[0, 0.045, 0]} castShadow>
        <boxGeometry args={[0.48, 0.09, 0.2]} />
        <meshLambertMaterial color="#f8fafc" />
      </mesh>
      {/* Rounded toe sole tip */}
      <mesh position={[0.24, 0.055, 0]} scale={[0.7, 0.75, 0.96]}>
        <sphereGeometry args={[0.095, 10, 8]} />
        <meshLambertMaterial color="#f8fafc" />
      </mesh>
      {/* Main sneaker upper body */}
      <mesh position={[-0.04, 0.145, 0]} castShadow>
        <boxGeometry args={[0.36, 0.14, 0.18]} />
        <meshLambertMaterial color={color} />
      </mesh>
      {/* Rounded sloping toe box */}
      <mesh position={[0.17, 0.115, 0]} scale={[1.25, 0.75, 0.92]} castShadow>
        <sphereGeometry args={[0.092, 12, 10]} />
        <meshLambertMaterial color={color} />
      </mesh>
      {/* Raised ankle collar & heel tab */}
      <mesh position={[-0.17, 0.23, 0]} castShadow>
        <boxGeometry args={[0.13, 0.1, 0.17]} />
        <meshLambertMaterial color={color} />
      </mesh>
      {/* Dark interior ankle opening */}
      <mesh position={[-0.14, 0.265, 0]}>
        <boxGeometry args={[0.1, 0.04, 0.12]} />
        <meshBasicMaterial color="#181a22" />
      </mesh>
      {/* White laces / tongue accent */}
      <mesh position={[0.04, 0.215, 0]} rotation={[0, 0, -0.45]}>
        <boxGeometry args={[0.16, 0.03, 0.11]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Iconic 3 angled side stripes on both outer & inner faces */}
      {[-1, 1].map((side) =>
        [-0.05, 0.015, 0.08].map((dx, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[dx, 0.145, side * 0.094]}
            rotation={[0, 0, -0.32]}
          >
            <boxGeometry args={[0.032, 0.12, 0.012]} />
            <meshBasicMaterial color={stripeColor} />
          </mesh>
        )),
      )}
    </group>
  );
}

/** iAgency brand logo mounted seamlessly on the obsidian flagship feature wall */
function AgencyWallLogo({
  position,
}: {
  position: [number, number, number];
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let map: THREE.Texture | undefined;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (!active) return;
      map = new THREE.Texture(img);
      map.colorSpace = THREE.SRGBColorSpace;
      map.magFilter = THREE.LinearFilter;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.anisotropy = 4;
      map.needsUpdate = true;
      setTexture(map);
    };
    img.src = "/brand/iagency-logo.png";
    return () => {
      active = false;
      img.onload = null;
      map?.dispose();
    };
  }, []);

  if (!texture) return null;
  return (
    <mesh position={position}>
      <planeGeometry args={[4.4, 2.3]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function WalkableShopAvatar({
  avatar,
  walkRef,
  onArriveTile,
}: {
  avatar: AvatarConfig;
  walkRef: React.MutableRefObject<WalkState>;
  onArriveTile: (tile: Tile) => void;
}) {
  const root = useRef<THREE.Group>(null);
  const limbs = useRef<THREE.Group>(null);
  const lastReportedRef = useRef<string>("");

  useFrame(() => {
    const now = Date.now();
    const pose = sampleWalk(walkRef.current, now);
    const t = now * 0.01;
    const stride = Math.sin(t * 1.45);
    const bounce = pose.walking ? 0.095 * Math.abs(stride) : 0;

    if (root.current) {
      root.current.position.set(pose.x, 0.06 + bounce, pose.z);
      root.current.rotation.y = pose.angle;
    }
    if (limbs.current && limbs.current.children.length >= 4) {
      for (let i = 0; i < 2; i++) {
        const arm = limbs.current.children[i * 2];
        const leg = limbs.current.children[i * 2 + 1];
        const sign = i ? 1 : -1;
        arm.rotation.z = sign * 0.12;
        arm.rotation.x = pose.walking ? sign * stride * 0.6 : 0;
        leg.rotation.x = pose.walking ? -sign * stride * 0.68 : 0;
      }
    }

    if (!pose.walking) {
      const key = `${pose.tile.x},${pose.tile.z}`;
      if (lastReportedRef.current !== key) {
        lastReportedRef.current = key;
        onArriveTile(pose.tile);
      }
    } else {
      lastReportedRef.current = "";
    }
  });

  return (
    <group ref={root} scale={0.92}>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial color="#111318" transparent opacity={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.54, 0.61, 24]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <AvatarMesh avatar={avatar} limbsRef={limbs} />
    </group>
  );
}

const MANNEQUINS: {
  pos: [number, number, number];
  rotY: number;
  outfit: OutfitId;
}[] = [
  { pos: [4, 0.28, 3], rotY: 0.45, outfit: "m-street" },
  { pos: [11, 0.28, 3], rotY: -0.45, outfit: "f-street" },
  { pos: [4, 0.28, 7], rotY: 0.7, outfit: "f-chic" },
  { pos: [11, 0.28, 6], rotY: -0.8, outfit: "m-formal" },
];

function FlagshipStoreWorld({
  avatar,
  walkRef,
  onWalkTo,
  onArriveTile,
  onMarkerClick,
  onExitClick,
  zoom,
}: {
  avatar: AvatarConfig;
  walkRef: React.MutableRefObject<WalkState>;
  onWalkTo: (tile: Tile) => void;
  onArriveTile: (tile: Tile) => void;
  onMarkerClick: () => void;
  onExitClick: () => void;
  zoom: number;
}) {
  const [cursor, setCursor] = useState<Tile>();

  const targetTile = (e: ThreeEvent<MouseEvent>): Tile => ({
    x: Math.round(e.point.x),
    z: Math.round(e.point.z),
  });

  return (
    <>
      <IsoCamera zoom={zoom} />
      <hemisphereLight color="#ffffff" groundColor="#d7dce4" intensity={1.65} />
      <directionalLight
        position={[18, 24, 16]}
        intensity={1.35}
        color="#fffaf2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <pointLight position={[7.5, 4.8, 3]} intensity={9} color="#ffffff" distance={15} />
      <pointLight position={[7.5, 4.2, 8.5]} intensity={7} color="#f5f8ff" distance={14} />

      {/* Polished Architectural Concrete / Terrazzo Flagship Floor */}
      <mesh position={[7.5, -0.15, 6.5]} receiveShadow>
        <boxGeometry args={[SHOP_W + 0.6, 0.3, SHOP_D + 0.6]} />
        <meshLambertMaterial color="#e6e9ef" />
      </mesh>
      {/* Subtle Architectural Floor Grid Lines & Runway Accent */}
      <mesh position={[7.5, 0.008, 6.5]} receiveShadow>
        <boxGeometry args={[3.4, 0.012, SHOP_D - 1.2]} />
        <meshLambertMaterial color="#d8dde6" />
      </mesh>
      {/* Bold Adidas-style 3-stripe floor inlay leading to main wardrobe counter */}
      {[-0.45, 0, 0.45].map((dx) => (
        <mesh key={dx} position={[7 + dx, 0.016, 5.4]} receiveShadow>
          <boxGeometry args={[0.14, 0.01, 2.2]} />
          <meshBasicMaterial color="#16181f" />
        </mesh>
      ))}
      {/* Black perimeter floor trim */}
      <mesh position={[7.5, 0.012, 0.25]}>
        <boxGeometry args={[SHOP_W, 0.02, 0.4]} />
        <meshLambertMaterial color="#16181f" />
      </mesh>
      <mesh position={[0.25, 0.012, 6.5]}>
        <boxGeometry args={[0.4, 0.02, SHOP_D]} />
        <meshLambertMaterial color="#16181f" />
      </mesh>

      {/* BACK WALL (North, z = 0) — Matte Obsidian Flagship Accent + White Panels */}
      <mesh position={[7.5, 2.35, 0.1]} receiveShadow>
        <boxGeometry args={[SHOP_W + 0.4, 4.7, 0.35]} />
        <meshLambertMaterial color="#f6f7fa" />
      </mesh>
      {/* Center Obsidian Feature Wall behind Main Wardrobe Counter */}
      <mesh position={[7.5, 2.35, 0.32]} receiveShadow>
        <boxGeometry args={[6.8, 4.3, 0.16]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      {/* iAgency Logo on Black Feature Wall */}
      <AgencyWallLogo position={[7.5, 2.75, 0.43]} />
      {/* Glowing Neon Light Tubes flanking the Black iAgency Feature Wall */}
      {[4.02, 10.98].map((x) => (
        <group key={x} position={[x, 2.35, 0.36]}>
          {/* Dark mounting channel */}
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[0.16, 4.2, 0.06]} />
            <meshLambertMaterial color="#111318" />
          </mesh>
          {/* Bright inner light-blue neon tube */}
          <mesh position={[0, 0, 0.03]}>
            <cylinderGeometry args={[0.045, 0.045, 4.05, 12]} />
            <meshBasicMaterial color="#38e8ff" />
          </mesh>
          {/* Translucent outer neon bloom halo */}
          <mesh position={[0, 0, 0.03]}>
            <cylinderGeometry args={[0.11, 0.11, 4.08, 12]} />
            <meshBasicMaterial
              color="#7df3ff"
              transparent
              opacity={0.3}
              depthWrite={false}
            />
          </mesh>
          <pointLight position={[0, 0, 0.45]} intensity={6} color="#38e8ff" distance={5.8} />
        </group>
      ))}

      {/* LEFT WALL (West, x = 0) — Sneaker Wall & Illuminated Shelving */}
      <mesh position={[0.1, 2.35, 6.5]} receiveShadow>
        <boxGeometry args={[0.35, 4.7, SHOP_D + 0.4]} />
        <meshLambertMaterial color="#eef0f5" />
      </mesh>
      {/* Left Wall Sneaker Display Panel (z: 2.5..8.5) — crisp white backdrop */}
      <mesh position={[0.36, 2.1, 5.5]} receiveShadow>
        <boxGeometry args={[0.14, 3.6, 6.4]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      {/* 3 tiers of glowing sneaker shelves + colorful sneaker boxes */}
      {[1.1, 1.9, 2.7].map((y, row) => (
        <group key={row}>
          <mesh position={[0.62, y, 5.5]} castShadow>
            <boxGeometry args={[0.5, 0.07, 5.8]} />
            <meshLambertMaterial color="#181a22" />
          </mesh>
          <mesh position={[0.45, y + 0.04, 5.5]}>
            <boxGeometry args={[0.05, 0.04, 5.7]} />
            <meshBasicMaterial color="#fff7cc" />
          </mesh>
          {[3.1, 4.05, 5.0, 5.95, 6.9, 7.85].map((z, col) => {
            const palette: [string, string][] = [
              ["#ffffff", "#181a22"],
              ["#ff6b35", "#181a22"],
              ["#2563eb", "#ffffff"],
              ["#14b8a6", "#ffffff"],
              ["#181a22", "#ffffff"],
              ["#f59e0b", "#181a22"],
            ];
            const [bodyColor, stripeColor] =
              palette[(row * 2 + col) % palette.length];
            return (
              <DisplaySneaker
                key={z}
                position={[0.65, y + 0.035, z]}
                rotationY={Math.PI / 2}
                color={bodyColor}
                stripeColor={stripeColor}
                scale={1.08}
              />
            );
          })}
        </group>
      ))}
      {/* Full-length Flagship Standing Dressing Mirror in Top-Left Corner (replaces old window-like mirror + top planter) */}
      <group position={[1.15, 0, 1.35]} rotation={[0, Math.PI / 4, 0]}>
        {/* Matte black & brass weighted stand base */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.16, 0.72]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        {/* Outer sleek black mirror frame */}
        <mesh position={[0, 1.72, 0]} castShadow>
          <boxGeometry args={[1.46, 3.12, 0.12]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        {/* Subtle warm-white LED inner border */}
        <mesh position={[0, 1.72, 0.052]}>
          <boxGeometry args={[1.34, 2.98, 0.03]} />
          <meshBasicMaterial color="#fff8e1" />
        </mesh>
        {/* Reflective metallic silver-gray mirror glass (reads clearly as mirror, not a blue window) */}
        <mesh position={[0, 1.72, 0.072]}>
          <planeGeometry args={[1.22, 2.86]} />
          <meshStandardMaterial
            color="#d8dde4"
            metalness={0.85}
            roughness={0.12}
          />
        </mesh>
        {/* Subtle diagonal glass sheen reflection streaks */}
        <mesh position={[-0.18, 2.25, 0.078]} rotation={[0, 0, -0.55]}>
          <planeGeometry args={[0.14, 1.15]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.45} />
        </mesh>
        <mesh position={[0.16, 1.25, 0.078]} rotation={[0, 0, -0.55]}>
          <planeGeometry args={[0.08, 0.85]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.32} />
        </mesh>
      </group>

      {/* FEATURED MAIN WARDROBE COUNTER (North, x: 5..10, z: 1.5..2.3) */}
      <group position={[7.5, 0, 1.9]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 1.04, 1.1]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        <mesh position={[0, 1.08, 0]} castShadow>
          <boxGeometry args={[5.55, 0.09, 1.2]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        {/* Illuminated LED strip under counter top */}
        <mesh position={[0, 0.99, 0.56]}>
          <boxGeometry args={[5.2, 0.05, 0.04]} />
          <meshBasicMaterial color="#ffe047" />
        </mesh>
        {/* Folded apparel stacks on counter */}
        {[-1.7, -0.6, 0.6, 1.7].map((dx, i) => {
          const stackColors = ["#2c3e73", "#e86a53", "#a58ad9", "#4f7254"];
          return (
            <group key={dx} position={[dx, 1.24, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.72, 0.22, 0.55]} />
                <meshLambertMaterial color={stackColors[i]} />
              </mesh>
              <mesh position={[0, 0.16, 0]} castShadow>
                <boxGeometry args={[0.64, 0.12, 0.48]} />
                <meshLambertMaterial color="#f8fafc" />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* GTA-STYLE YELLOW MARKER right in front of the Featured Wardrobe Counter */}
      <GtaYellowMarker
        position={[MARKER_TILE.x, 0, MARKER_TILE.z]}
        onClick={onMarkerClick}
      />

      {/* CENTER ISLAND SHOWCASE COUNTER (x: 6..9, z: 7..8) */}
      <group position={[7.5, 0, 7.5]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.9, 1.5]} />
          <meshLambertMaterial color="#1c1f28" />
        </mesh>
        <mesh position={[0, 0.94, 0]} castShadow>
          <boxGeometry args={[3.5, 0.08, 1.6]} />
          <meshLambertMaterial color="#f8fafc" />
        </mesh>
        {/* Glass display vitrine */}
        <mesh position={[0, 1.32, 0]}>
          <boxGeometry args={[3.1, 0.68, 1.25]} />
          <meshLambertMaterial
            color="#cbeeff"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
        {/* Featured sculpted sneakers inside vitrine */}
        {[
          { dx: -0.95, color: "#14161c", stripe: "#ffffff" },
          { dx: 0, color: "#ff6b35", stripe: "#181a22" },
          { dx: 0.95, color: "#2563eb", stripe: "#ffffff" },
        ].map((item) => (
          <group key={item.dx} position={[item.dx, 1.0, 0]}>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.32, 0.34, 0.08, 16]} />
              <meshLambertMaterial color="#d8ae64" />
            </mesh>
            <DisplaySneaker
              position={[0, 0.08, 0]}
              rotationY={0.25}
              color={item.color}
              stripeColor={item.stripe}
              scale={1.15}
            />
          </group>
        ))}
      </group>

      {/* RIGHT WALL CLOTHING RACKS (x = 13.6, z = 3.2 & z = 6.2) */}
      <ModernRack
        position={[13.6, 0, 3.3]}
        rotationY={Math.PI / 2}
        garmentColors={["#2c3e73", "#4f7254", "#2b2d3a", "#e86a53", "#ffffff"]}
      />
      <ModernRack
        position={[13.6, 0, 6.3]}
        rotationY={Math.PI / 2}
        garmentColors={["#a58ad9", "#272530", "#f6bd54", "#c8674b", "#f08cb0"]}
      />
      {/* Left-front clothing rack (x = 1.9, z = 4.0 & z = 7.5) */}
      <ModernRack
        position={[2.0, 0, 4.2]}
        rotationY={Math.PI / 2}
        garmentColors={["#16181f", "#f8fafc", "#38bdf8", "#2c3e73", "#c8a97e"]}
      />

      {/* MAIN CHECKOUT COUNTER — Caja Registradora (Right-Front, x: 11.5..14, z: 9.5..11) */}
      <group position={[12.6, 0, 10.1]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 1.12, 1.4]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        <mesh position={[0, 1.16, 0]} castShadow>
          <boxGeometry args={[2.92, 0.1, 1.52]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        {/* 3 white stripes on counter front */}
        {[-0.35, 0, 0.35].map((dx) => (
          <mesh key={dx} position={[dx, 0.56, 0.72]}>
            <boxGeometry args={[0.12, 0.78, 0.03]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
        {/* Dual sleek POS terminals */}
        {[-0.65, 0.45].map((dx) => (
          <group key={dx} position={[dx, 1.38, -0.05]}>
            <mesh castShadow>
              <boxGeometry args={[0.55, 0.3, 0.38]} />
              <meshLambertMaterial color="#252834" />
            </mesh>
            <mesh position={[0, 0.22, -0.06]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[0.48, 0.3, 0.05]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        ))}
        {/* Designer shopping bags */}
        <mesh position={[1.1, 1.42, 0.2]} castShadow>
          <boxGeometry args={[0.3, 0.44, 0.18]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        <mesh position={[1.1, 1.42, 0.3]}>
          <boxGeometry args={[0.18, 0.2, 0.02]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* VIP FITTING LOUNGE (Left-Front, x: 1.5..4, z: 10..12) */}
      <group position={[2.6, 0, 11.1]}>
        {/* Dark charcoal designer rug */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.4, 2.4]} />
          <meshLambertMaterial color="#252936" />
        </mesh>
        {/* Two sleek leather lounge chairs */}
        {[
          { x: -0.95, z: -0.45, rotY: 0.45 },
          { x: 0.55, z: -0.6, rotY: -0.25 },
        ].map((c, i) => (
          <group key={i} position={[c.x, 0, c.z]} rotation={[0, c.rotY, 0]}>
            <mesh position={[0, 0.32, 0]} castShadow>
              <boxGeometry args={[0.92, 0.26, 0.88]} />
              <meshLambertMaterial color="#f1f5f9" />
            </mesh>
            <mesh position={[0, 0.72, -0.34]} castShadow>
              <boxGeometry args={[0.92, 0.66, 0.2]} />
              <meshLambertMaterial color="#f1f5f9" />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.8, 0.16, 0.76]} />
              <meshLambertMaterial color="#16181f" />
            </mesh>
          </group>
        ))}
        {/* Low matte-black coffee table */}
        <mesh position={[-0.1, 0.34, 0.45]} castShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.08, 22]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        <mesh position={[-0.1, 0.17, 0.45]}>
          <cylinderGeometry args={[0.1, 0.14, 0.34, 12]} />
          <meshLambertMaterial color="#d4d8e0" />
        </mesh>
      </group>

      {/* RIGHT-BACK CORNER: Wall-Mounted Security Camera (CCTV) */}
      <group position={[14.5, 3.75, 0.65]} rotation={[0.38, -0.78, 0]}>
        {/* Wall mount bracket */}
        <mesh position={[0, 0.14, -0.32]} castShadow>
          <boxGeometry args={[0.24, 0.24, 0.12]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        <mesh position={[0, 0.08, -0.18]} rotation={[0.4, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.32, 8]} />
          <meshLambertMaterial color="#2b2f3a" />
        </mesh>
        {/* CCTV camera housing */}
        <mesh position={[0, 0, 0.12]} castShadow>
          <boxGeometry args={[0.28, 0.24, 0.56]} />
          <meshLambertMaterial color="#f8fafc" />
        </mesh>
        {/* Top visor hood */}
        <mesh position={[0, 0.13, 0.18]}>
          <boxGeometry args={[0.3, 0.04, 0.64]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        {/* Dark glass lens front */}
        <mesh position={[0, -0.01, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.04, 14]} />
          <meshBasicMaterial color="#111318" />
        </mesh>
        {/* Red recording LED */}
        <mesh position={[0.09, 0.07, 0.41]}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshBasicMaterial color="#ff2d20" />
        </mesh>
      </group>

      {/* STORE CLERK NPC (Vendedor con sudadera atendiendo la caja) */}
      <group position={[12.5, 0.05, 9.0]} rotation={[0, 0.2, 0]} scale={0.92}>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 22]} />
          <meshBasicMaterial color="#111318" transparent opacity={0.2} />
        </mesh>
        <AvatarMesh
          avatar={{
            skin: "#e2ab7e",
            eyes: "happy",
            hairStyle: "short",
            hairColor: "#211e28",
            outfit: "m-street",
          }}
          topColorOverride="#16181f"
        />
      </group>

      {/* 4 FLAGSHIP MANNEQUINS ON BLACK & GOLD PLINTHS */}
      {MANNEQUINS.map((m, idx) => (
        <group key={idx} position={m.pos} rotation={[0, m.rotY, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.52, 0.56, 0.28, 24]} />
            <meshLambertMaterial color="#16181f" />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.53, 0.53, 0.03, 24]} />
            <meshBasicMaterial color="#d8ae64" />
          </mesh>
          <group scale={0.82}>
            <AvatarMesh
              avatar={{ ...DEFAULT_AVATAR, outfit: m.outfit }}
              mannequin
            />
          </group>
        </group>
      ))}

      {/* EXIT DOOR MAT (South Entrance, x = 7, z = 12) */}
      <group
        position={[EXIT_TILE.x, 0.02, EXIT_TILE.z]}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onExitClick();
        }}
      >
        <mesh receiveShadow>
          <boxGeometry args={[2.1, 0.05, 1.05]} />
          <meshLambertMaterial color="#16181f" />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[1.8, 0.015, 0.78]} />
          <meshLambertMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* WALKABLE FLOOR HITPLANE */}
      <mesh
        position={[7.5, 0.02, 6.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={(e) => {
          const tile = targetTile(e);
          setCursor(!isBlocked(tile.x, tile.z) ? tile : undefined);
        }}
        onPointerOut={() => setCursor(undefined)}
        onClick={(e) => {
          if (e.delta < 6) {
            const tile = targetTile(e);
            if (!isBlocked(tile.x, tile.z)) onWalkTo(tile);
          }
        }}
      >
        <planeGeometry args={[SHOP_W, SHOP_D]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Tile hover cursor */}
      {cursor && (
        <mesh position={[cursor.x, 0.04, cursor.z]}>
          <boxGeometry args={[0.92, 0.02, 0.92]} />
          <meshBasicMaterial
            color={sameTile(cursor, MARKER_TILE) ? "#ffe02e" : "#38bdf8"}
            transparent
            opacity={0.42}
          />
        </mesh>
      )}

      {/* WALKABLE PLAYER AVATAR */}
      <WalkableShopAvatar
        avatar={avatar}
        walkRef={walkRef}
        onArriveTile={onArriveTile}
      />
    </>
  );
}

export function ShopScene({
  avatar,
  onSelectOutfit,
  onExit,
}: {
  avatar: AvatarConfig;
  onSelectOutfit: (outfit: OutfitId) => void;
  onExit: () => void;
}) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [previewOutfit, setPreviewOutfit] = useState<OutfitId>(avatar.outfit);
  const [genderTab, setGenderTab] = useState<OutfitGender>(
    avatar.outfit.startsWith("f-") ? "mujer" : "hombre",
  );
  const [zoom, setZoom] = useState(1);

  const walkRef = useRef<WalkState>({
    path: [SPAWN_TILE],
    started: Date.now(),
  });
  const markerLockedRef = useRef(false);

  const filteredOutfits = useMemo(
    () => OUTFITS.filter((o) => o.gender === genderTab),
    [genderTab],
  );
  const previewAvatar = useMemo(
    () => ({ ...avatar, outfit: previewOutfit }),
    [avatar, previewOutfit],
  );
  const previewSpec = getOutfit(previewOutfit);

  function walkTo(goal: Tile) {
    const now = Date.now();
    const cur = sampleWalk(walkRef.current, now);
    const origin = cur.next ?? cur.tile;
    const path = findShopPath(origin, goal);
    if (!path) return;
    walkRef.current = {
      path: cur.next ? [cur.tile, ...path] : path,
      started: cur.next ? walkRef.current.started + cur.index * STEP_MS : now,
    };
  }

  function openWardrobe() {
    setPreviewOutfit(avatar.outfit);
    setGenderTab(avatar.outfit.startsWith("f-") ? "mujer" : "hombre");
    setPanelOpen(true);
  }

  function handleArriveTile(tile: Tile) {
    if (sameTile(tile, EXIT_TILE)) {
      onExit();
      return;
    }
    const nearMarker =
      Math.abs(tile.x - MARKER_TILE.x) <= 1 &&
      Math.abs(tile.z - MARKER_TILE.z) <= 1;
    if (nearMarker) {
      if (!markerLockedRef.current) {
        markerLockedRef.current = true;
        openWardrobe();
      }
    } else {
      markerLockedRef.current = false;
    }
  }

  // Arrow keys walking inside store
  useEffect(() => {
    if (panelOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      const steps: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      const step = steps[e.key];
      if (!step) return;
      e.preventDefault();
      if (e.repeat) return;
      const cur = sampleWalk(walkRef.current, Date.now());
      const origin = cur.next ?? cur.tile;
      walkTo({ x: origin.x + step[0], z: origin.z + step[1] });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panelOpen]);

  return (
    <section
      className="relative h-dvh w-full overflow-hidden bg-gradient-to-b from-[#161923] via-[#1f2433] to-[#2b3142] text-white"
      aria-label="Flagship Store — Tienda de ropa"
    >
      {/* Full Isometric 3D Flagship Store Canvas */}
      <div className="h-full w-full">
        <Canvas
          orthographic
          flat
          shadows="percentage"
          dpr={[1, 1.5]}
          camera={{ near: 0.1, far: 120 }}
          gl={{ antialias: true }}
        >
          <FlagshipStoreWorld
            avatar={avatar}
            walkRef={walkRef}
            onWalkTo={walkTo}
            onArriveTile={handleArriveTile}
            onMarkerClick={() => {
              markerLockedRef.current = false;
              const cur = sampleWalk(walkRef.current, Date.now()).tile;
              if (
                Math.abs(cur.x - MARKER_TILE.x) <= 1 &&
                Math.abs(cur.z - MARKER_TILE.z) <= 1
              ) {
                openWardrobe();
              } else {
                walkTo(MARKER_TILE);
              }
            }}
            onExitClick={() => walkTo(EXIT_TILE)}
            zoom={zoom}
          />
        </Canvas>
      </div>

      {/* Top-Left HUD: Exit + Flagship Title */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-black/75 px-4 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-black"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Salir a la isla</span>
        </button>
        <div className="hidden rounded-full border border-white/15 bg-black/65 px-4 py-1.5 backdrop-blur-md sm:block">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-white">
            SOLAR ORIGINALS
          </span>
          <span className="ml-2.5 text-xs text-white/75">
            Camina hasta el marcador amarillo para abrir el vestidor
          </span>
        </div>
      </div>

      {/* Bottom-Right Zoom Controls */}
      <div className="absolute right-4 bottom-4 z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/70 text-base font-bold text-white backdrop-blur-md hover:bg-black"
          aria-label="Acercar"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/70 text-base font-bold text-white backdrop-blur-md hover:bg-black"
          aria-label="Alejar"
        >
          −
        </button>
      </div>

      {/* Full Wardrobe Modal with Live 3D Outfit Preview (triggered by GTA yellow marker) */}
      {panelOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="grid max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#12141b] text-white shadow-2xl md:grid-cols-[1fr_1.2fr] md:overflow-hidden">
            {/* Left: Live 3D Preview of Selected Outfit */}
            <div className="relative flex min-h-72 flex-col items-center justify-between bg-gradient-to-b from-[#1d2230] via-[#252b3d] to-[#151822] p-6 md:min-h-[520px]">
              <div className="flex w-full items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-widest uppercase text-[#ffe02e]">
                    SOLAR ORIGINALS · PROBADOR
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight">
                    {previewSpec.name}
                  </h2>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium capitalize">
                  {previewSpec.gender}
                </span>
              </div>

              <div className="h-64 w-full md:h-80">
                <AvatarPreview avatar={previewAvatar} />
              </div>

              <p className="text-center text-xs text-white/75">
                {previewSpec.description}
              </p>
            </div>

            {/* Right: Outfit Selector (4 Hombre + 4 Mujer) */}
            <div className="flex flex-col overflow-hidden bg-[#161923]">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <h3 className="text-base font-bold">Selecciona tu estilo</h3>
                  <p className="text-xs text-white/65">
                    Haz clic en cualquier prenda para ver la vista previa 3D
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Cerrar vestidor"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <Cross2Icon className="h-4 w-4" />
                </button>
              </div>

              {/* Gender Tabs */}
              <div className="grid grid-cols-2 gap-2 px-6 pt-4">
                {(["hombre", "mujer"] as const).map((tab) => {
                  const active = genderTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setGenderTab(tab)}
                      className={`h-10 cursor-pointer rounded-xl text-sm font-bold capitalize transition-colors ${
                        active
                          ? "bg-[#ffe02e] text-black shadow-md"
                          : "bg-white/10 text-white hover:bg-white/15"
                      }`}
                    >
                      {tab} (4)
                    </button>
                  );
                })}
              </div>

              {/* Outfit Cards */}
              <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-6">
                {filteredOutfits.map((outfit) => {
                  const isPreview = previewOutfit === outfit.id;
                  const isEquipped = avatar.outfit === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => {
                        setPreviewOutfit(outfit.id);
                        onSelectOutfit(outfit.id);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        isPreview
                          ? "border-[#ffe02e] bg-white/12 ring-1 ring-[#ffe02e]/60"
                          : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {outfit.name}
                          </span>
                          {isEquipped && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe02e] px-2 py-0.5 text-[10px] font-bold text-black">
                              <CheckIcon className="h-3 w-3" /> Equipado
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-white/65">
                          {outfit.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col gap-1">
                        <span
                          className="h-4 w-8 rounded-md border border-white/20"
                          style={{ backgroundColor: outfit.topColor }}
                        />
                        <span
                          className="h-4 w-8 rounded-md border border-white/20"
                          style={{ backgroundColor: outfit.bottomColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 border-t border-white/10 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="h-11 flex-1 cursor-pointer rounded-full bg-[#ffe02e] px-5 text-sm font-bold text-black transition-colors hover:bg-[#ffea66]"
                >
                  Seguir en la tienda
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="h-11 cursor-pointer rounded-full border border-white/20 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Salir a la isla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
