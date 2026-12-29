"use client";

import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import * as THREE from "three";
import {
  side,
  SHOP_DOOR,
  isShopDoor,
  tossMs,
  facing,
  open,
  position,
  seatAt,
  seats,
  type Tile,
  type Player,
} from "@/lib/office/world";
import type { SitePhase } from "@/utils/sgd-phase";
import { AvatarMesh } from "./AvatarMesh";
import { Mandarin } from "./Mandarin";
import { Power } from "./Power";
import { BoutiqueLogoSign, ProductionSet } from "./Screens";
import { IslandLighting } from "./IslandLighting";
import { buildIsland, type Block } from "./scenery";

const lightColors = {
  ring: "#88ffea",
  hearth: "#ff7624",
  tile: "#bfffea",
};
const { blocks, lights, glass } = buildIsland();
const dark = "#201e40";
const boxGeometry = new THREE.BoxGeometry();
const matte = new THREE.MeshLambertMaterial();
const bright = new THREE.MeshBasicMaterial();

const glazing = new THREE.MeshLambertMaterial({
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});
function Cubes({
  parts,
  material = matte,
}: {
  parts: Block[];
  material?: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const matrix = new THREE.Matrix4();
    parts.forEach(([x, y, z, w, h, d, color, turn = 0], i) => {
      matrix
        .makeRotationY(turn)
        .scale(new THREE.Vector3(w, h, d))
        .setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new THREE.Color(color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts]);
  return (
    <instancedMesh
      ref={ref}
      castShadow={material === matte}
      receiveShadow={material === matte}
      args={[boxGeometry, material, parts.length]}
    />
  );
}

export type Snapshot = { players: Player[]; offset: number };
type Props = Snapshot & {
  phase: SitePhase;
  fallback: string;
  me: string;
  reduced: boolean;
  move: (tile: Tile) => void;
  onEnterShop: () => void;
  onWalkToShop: () => void;
  zoom: number;
  reset: number;

  labels: RefObject<Map<string, HTMLDivElement>>;
};
function Avatar({ player, settings }: { player: Player; settings: Props }) {
  const root = useRef<THREE.Group>(null);
  const limbs = useRef<THREE.Group>(null);
  const point = useMemo(() => new THREE.Vector3(), []);
  // Start locked if mounted already standing on SHOP_DOOR (prevents exit flicker loop)
  const enteredDoorRef = useRef(true);
  const { labels, offset, reduced, me, onEnterShop } = settings;
  useFrame(({ camera, size }) => {
    const now = Date.now() + offset;
    const pose = position(player, now);
    const { x, z, walking, seat } = pose;
    if (me === player.id) {
      if (!walking && isShopDoor(pose.tile)) {
        if (!enteredDoorRef.current) {
          enteredDoorRef.current = true;
          onEnterShop();
        }
      } else if (walking || !isShopDoor(pose.tile)) {
        enteredDoorRef.current = false;
      }
    }
    const dancing = player.pose === "dance" && !walking && !seat;
    const waving = player.pose === "wave" && now - player.posed < 2500;
    const throwing = player.mandarin && now - player.mandarin.started < 290;
    const t = now * 0.01;
    const stride = reduced ? 0 : Math.sin(t * 1.396);
    const bounce = reduced
      ? 0
      : walking
        ? 0.102 * Math.abs(stride)
        : dancing
          ? 0.18 * Math.abs(Math.sin(t))
          : 0;
    const y = 0.074 + (seat ? 0.38 : 0) + bounce;
    root.current!.position.set(x, y, z);
    root.current!.rotation.y = dancing && !reduced ? t * 0.48 : facing(pose);
    for (let i = 0; i < 2; i++) {
      const arm = limbs.current!.children[i * 2];
      const leg = limbs.current!.children[i * 2 + 1];
      const sign = i ? 1 : -1;
      arm.rotation.z =
        sign *
        (waving && i
          ? 2.35 + (reduced ? 0 : 0.39 * Math.sin(t * 2))
          : dancing
            ? 1.42 + (reduced ? 0 : stride * 0.58)
            : 0.12);
      arm.rotation.x =
        throwing && !i ? -1.54 : walking ? sign * stride * 0.61 : 0;
      leg.rotation.x = seat
        ? -Math.PI / 2
        : walking
          ? -sign * stride * 0.69
          : dancing
            ? 0.36 * stride * sign
            : 0;
    }
    const label = labels.current.get(player.id);
    if (label) {
      point.set(x, y + 2.66, z).project(camera);
      label.style.visibility = Math.abs(point.x) > 1.02 ? "hidden" : "visible";
      const left = Math.min(
        size.width - 52,
        Math.max(52, ((1 + point.x) * size.width) / 2),
      );
      label.style.transform =
        "translate(" +
        left +
        "px," +
        ((1 - point.y) * size.height) / 2 +
        "px) translate(-50%,-100%)";
      label.dataset.tile = Math.round(x) + "," + Math.round(z);
      const toss = player.mandarin;
      label.dataset.throwing = String(!!toss && now - toss.started < tossMs);
      label.dataset.state = seat
        ? "seated"
        : walking
          ? "walking"
          : dancing
            ? "dance"
            : waving
              ? "wave"
              : "idle";
      const bubble = label.querySelector("span");
      if (bubble && player.speech) bubble.hidden = now >= player.speech.until;
    }
  });
  return (
    <group ref={root} scale={0.88}>
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.51, 24]} />
        <meshBasicMaterial color={dark} transparent opacity={0.22} />
      </mesh>
      {me === player.id && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.626, 24]} />
          <meshBasicMaterial color={lightColors.ring} />
        </mesh>
      )}
      <AvatarMesh avatar={player.avatar} limbsRef={limbs} />
    </group>
  );
}

function Weather({ reduced }: { reduced: boolean }) {
  const flame = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    flame.current!.scale.y = 1 + 0.14 * Math.sin(t * 11);
  });
  return (
    <>
      <pointLight
        position={[18.9, 1.1, 3.28]}
        intensity={19}
        color={lightColors.hearth}
        distance={6}
      />
      <group ref={flame} position={[18.87, 0.44, 2.75]}>
        {[-2, -1, 0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[i * 0.28, 0.25, 0]}
            rotation={[0, 0, -i * 0.145]}
          >
            <boxGeometry args={[0.27, i % 2 ? 0.94 : 0.62, 0.3]} />
            <meshBasicMaterial color={i % 2 ? "#ff9227" : "#ffda49"} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function frameRoom(
  camera: THREE.OrthographicCamera,
  width: number,
  height: number,
  zoom: number,
) {
  camera.position.set(16 + 28, 23.5, 16 + 28);
  camera.lookAt(16, 1.65, 16);
  camera.zoom = Math.min(width / 38, height / 32) * zoom;
}
function Lens({ zoom }: { zoom: number }) {
  const { camera, size, gl } = useThree();
  const pan = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const { width, height } = size;
    const canvas = gl.domElement;
    frameRoom(camera, width, height, zoom);
    const offset = pan.current;
    function view(lens: THREE.OrthographicCamera) {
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
    view(camera);
    let drag:
      | { id: number; x: number; y: number; startX: number; startY: number }
      | undefined;
    let moved = false;
    const start = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        startX: offset.x,
        startY: offset.y,
      };
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true;
      offset.x = THREE.MathUtils.clamp(drag.startX + dx / camera.zoom, -15, 15);
      offset.y = THREE.MathUtils.clamp(drag.startY + dy / camera.zoom, -13, 13);
      view(camera);
    };
    const end = (e: PointerEvent) => {
      if (drag?.id === e.pointerId) drag = undefined;
    };
    const click = (e: MouseEvent) => {
      if (moved) e.stopImmediatePropagation();
    };
    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", end);
    canvas.addEventListener("click", click, true);
    return () => {
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", end);
      canvas.removeEventListener("click", click, true);
    };
  }, [camera, gl, size, zoom]);
  return null;
}

/** GTA-style glowing yellow entrance beacon at the Boutique door */
function ShopDoorMarker({
  onClick,
  reduced,
}: {
  onClick: () => void;
  reduced: boolean;
}) {
  const beamRef = useRef<THREE.Mesh>(null);
  const arrowRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.24 + Math.sin(t * 3.5) * 0.08;
    }
    if (arrowRef.current) {
      arrowRef.current.position.y = 2.0 + Math.sin(t * 4) * 0.16;
      arrowRef.current.rotation.y = t * 1.6;
    }
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.5) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group
      position={[SHOP_DOOR.x, 0.08, SHOP_DOOR.z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 6) onClick();
      }}
    >
      <mesh
        ref={ringRef}
        position={[0, 0.025, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.42, 0.62, 32]} />
        <meshBasicMaterial color="#ffe02e" transparent opacity={0.95} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshBasicMaterial color="#ffd000" transparent opacity={0.32} />
      </mesh>
      <mesh ref={beamRef} position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.5, 0.54, 1.65, 28, 1, true]} />
        <meshBasicMaterial
          color="#ffe02e"
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <group ref={arrowRef} position={[0, 2.0, 0]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.24, 0.42, 4]} />
          <meshBasicMaterial color="#ffe02e" />
        </mesh>
      </group>
      <pointLight
        position={[0, 0.9, 0]}
        intensity={4}
        color="#ffe047"
        distance={4.5}
      />
    </group>
  );
}

function Floor({
  move,
  onWalkToShop,
  reduced,
}: Pick<Props, "move" | "onWalkToShop" | "reduced">) {
  const [cursor, setCursor] = useState<Tile>();
  function target(e: ThreeEvent<MouseEvent>) {
    return { x: Math.round(e.point.x), z: Math.round(e.point.z) };
  }
  return (
    <>
      <mesh
        position={[side / 2, 0.08, side / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={(e) => {
          const tile = target(e);
          setCursor(open(tile) ? tile : undefined);
        }}
        onPointerOut={() => setCursor(undefined)}
        onClick={(e) => {
          if (e.delta < 6) move(target(e));
        }}
      >
        <planeGeometry args={[side + 4, side + 4]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {/* Interactive Boutique building hitbox — walks player to yellow GTA marker */}
      <mesh
        position={[2.1, 2.0, 23.1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 6) onWalkToShop();
        }}
      >
        <boxGeometry args={[4.8, 4.2, 5.4]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {/* GTA-style glowing yellow marker at the Boutique entrance */}
      <ShopDoorMarker onClick={onWalkToShop} reduced={reduced} />
      {seats.map(({ x, z }) => (
        <mesh
          key={x + "-" + z}
          position={[x, 0.73, z]}
          onPointerMove={(e) => {
            e.stopPropagation();
            setCursor({ x, z });
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta < 6) move({ x, z });
          }}
        >
          <boxGeometry args={[0.94, 1.44, 0.94]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      ))}
      {cursor && (
        <mesh position={[cursor.x, seatAt(cursor) ? 0.81 : 0.082, cursor.z]}>
          <boxGeometry args={[0.97, 0.029, 0.97]} />
          <meshBasicMaterial
            transparent
            opacity={0.46}
            color={lightColors.tile}
          />
        </mesh>
      )}
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      orthographic
      flat
      shadows="percentage"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ near: 0.1, far: 120 }}
      fallback={<span role="alert">{props.fallback}</span>}
    >
      <Lens key={props.reset} zoom={props.zoom} />
      <IslandLighting phase={props.phase} />
      <Cubes parts={blocks} />
      <Cubes parts={lights} material={bright} />
      <Cubes parts={glass} material={glazing} />
      <Power reduced={props.reduced} />
      <ProductionSet />
      <BoutiqueLogoSign />
      <Weather reduced={props.reduced} />
      <Floor
        move={props.move}
        onWalkToShop={props.onWalkToShop}
        reduced={props.reduced}
      />
      {props.players.map(
        (player) =>
          player.mandarin && (
            <Mandarin
              key={player.id}
              toss={player.mandarin}
              offset={props.offset}
              reduced={props.reduced}
            />
          ),
      )}
      {props.players.map((player) => (
        <Avatar key={player.id} player={player} settings={props} />
      ))}
    </Canvas>
  );
}
