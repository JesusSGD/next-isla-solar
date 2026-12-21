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
  center,
  side,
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
import { Mandarin } from "./Mandarin";
import { Power } from "./Power";
import { HelmetScreen, Beacon } from "./Screens";
import { IslandLighting } from "./IslandLighting";
import { buildIsland, type Block } from "./scenery";

const lightColors = {
  ring: "#88ffea",
  tree: "#ffc13a",
  hearth: "#ff7624",
  tile: "#bfffea",
};
const { blocks, lights, glass } = buildIsland();
const shirts = ["#4015ca", "#018880", "#f15c40", "#de9a36"];
const cream = "#fff9ee",
  brass = "#debc7a",
  cyan = "#58f9ff",
  dark = "#201e40";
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

function costume(color: string) {
  const body: Block[] = [
    [0, 0.84, 0, 0.72, 0.67, 0.49, cream],
    [0, 0.62, 0, 0.78, 0.13, 0.55, dark],
    [0, 0.65, 0.29, 0.22, 0.14, 0.08, brass],
    [0, 0.94, 0.26, 0.41, 0.29, 0.065, color],
    [0, 0.98, 0.303, 0.23, 0.045, 0.02, cyan],
    [0, 1.18, 0, 0.79, 0.16, 0.62, "#e54b45"],
    [0.27, 1, 0.32, 0.12, 0.32, 0.09, "#d4304a"],
    [0, 0.98, -0.36, 0.64, 0.71, 0.38, dark],
    [0, 0.96, -0.5, 0.54, 0.55, 0.23, color],
  ];
  const helmet: Block[] = [
    [0, 0, -0.055, 1.31, 1.25, 1.01, cream],
    [0, 0, -0.04, 1.14, 1.37, 0.92, cream],
    [0, 0, 0.465, 1.23, 1.21, 0.17, dark],
    [0, 0, 0.543, 1.12, 1.12, 0.047, "#347293"],
    [0, 0.676, 0.1, 0.52, 0.09, 0.45, color],
    [0, -0.63, 0.37, 0.53, 0.074, 0.21, dark],
    [0, -0.623, 0.486, 0.25, 0.043, 0.03, cyan],
    [0, 0.02, -0.57, 0.86, 0.57, 0.08, "#abbcd4"],
    [0, 0, -0.62, 0.74, 0.25, 0.045, color],
    [-0.53, 0.77, -0.13, 0.064, 0.5, 0.069, dark],
    [-0.53, 1.037, -0.13, 0.165, 0.165, 0.165, brass],
  ];
  for (const s of [-1, 1]) {
    helmet.push(
      [s * 0.69, 0, -0.035, 0.15, 0.72, 0.62, dark],
      [s * 0.78, 0, -0.036, 0.09, 0.56, 0.5, color],
      [s * 0.839, 0, -0.036, 0.049, 0.28, 0.25, cyan],
      [s * 0.707, 0.02, 0.28, 0.075, 0.16, 0.08, brass],
    );
    for (const j of [-1, 1])
      helmet.push([s * 0.495, j * 0.495, 0.593, 0.064, 0.064, 0.035, dark]);
  }
  const arm: Block[] = [
    [0, -0.19, 0, 0.254, 0.42, 0.33, cream],
    [0, -0.1, 0, 0.28, 0.18, 0.37, color],
    [0, -0.398, 0, 0.266, 0.097, 0.344, brass],
    [0, -0.532, 0.038, 0.252, 0.21, 0.29, dark],
    [0, -0.529, 0.145, 0.25, 0.152, 0.17, cream],
  ];
  const leg: Block[] = [
    [0, -0.15, 0, 0.288, 0.336, 0.38, cream],
    [0, -0.341, 0.028, 0.305, 0.122, 0.44, color],
    [0, -0.421, 0.054, 0.32, 0.177, 0.469, dark],
    [0, -0.49, 0.054, 0.32, 0.061, 0.473, brass],
  ];
  return { body, helmet, arm, leg };
}
export type Snapshot = { players: Player[]; offset: number };
type Props = Snapshot & {
  phase: SitePhase;
  fallback: string;
  me: string;
  snow: boolean;
  reduced: boolean;
  move: (tile: Tile) => void;
  zoom: number;
  reset: number;

  labels: RefObject<Map<string, HTMLDivElement>>;
};
function Avatar({ player, settings }: { player: Player; settings: Props }) {
  const root = useRef<THREE.Group>(null);
  const limbs = useRef<THREE.Group>(null);
  const point = useMemo(() => new THREE.Vector3(), []);
  const outfit = useMemo(() => costume(shirts[player.shirt]), [player.shirt]);
  const { labels, offset, reduced, me } = settings;
  useFrame(({ camera, size }) => {
    const now = Date.now() + offset;
    const pose = position(player, now);
    const { x, z, walking, seat } = pose;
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
      <Cubes parts={outfit.body} />
      <group position={[0, 1.945, 0]} rotation={[-0.31, 0, 0]}>
        <Cubes parts={outfit.helmet} />
        <HelmetScreen src={player.photo} />
      </group>
      <group ref={limbs}>
        {[-1, 1].flatMap((sign) => [
          <group key={"a" + sign} position={[sign * 0.481, 1.1, 0]}>
            <Cubes parts={outfit.arm} />
          </group>,
          <group key={"l" + sign} position={[sign * 0.16, 0.51, 0]}>
            <Cubes parts={outfit.leg} />
          </group>,
        ])}
      </group>
    </group>
  );
}

function Weather({ snow, reduced }: { snow: boolean; reduced: boolean }) {
  const flakes = useRef<THREE.Points>(null);
  const flame = useRef<THREE.Group>(null);
  const points = useMemo(
    () =>
      Float32Array.from({ length: 1350 }, (_, i) =>
        i % 3 === 1
          ? (i * 17.7) % 12
          : ((Math.sin(i * 153.9) * 772) % 20) + center,
      ),
    [],
  );
  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    if (flakes.current) {
      const attribute = flakes.current.geometry.getAttribute("position");
      for (let i = 0; i < attribute.count; i++)
        attribute.setY(
          i,
          12 - ((i * 17.7 + t * (0.58 + (i % 7) * 0.064)) % 12),
        );
      attribute.needsUpdate = true;
      flakes.current.position.x = 0.3 * Math.sin(t);
    }
    flame.current!.scale.y = 1 + 0.14 * Math.sin(t * 11);
  });
  return (
    <>
      {snow && !reduced && (
        <points ref={flakes} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[points, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color={cream}
            size={2.2}
            sizeAttenuation={false}
            transparent
            opacity={0.82}
          />
        </points>
      )}
      <pointLight
        position={[10.71, 3, 2.9]}
        intensity={6}
        color={lightColors.tree}
        distance={6}
      />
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
  camera.position.set(center + 24, 20.55, center + 24);
  camera.lookAt(center, 1.65, center);
  camera.zoom = Math.min(width / 33, height / 28) * zoom;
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

function Floor({ move }: Pick<Props, "move">) {
  const [cursor, setCursor] = useState<Tile>();
  function target(e: ThreeEvent<MouseEvent>) {
    return { x: Math.round(e.point.x), z: Math.round(e.point.z) };
  }
  return (
    <>
      <mesh
        position={[center, 0.08, center]}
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
        <planeGeometry args={[side, side]} />
        <meshBasicMaterial visible={false} />
      </mesh>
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
      camera={{ near: 0.1, far: 90 }}
      fallback={<span role="alert">{props.fallback}</span>}
    >
      <Lens key={props.reset} zoom={props.zoom} />
      <IslandLighting phase={props.phase} />
      <Cubes parts={blocks} />
      <Cubes parts={lights} material={bright} />
      <Cubes parts={glass} material={glazing} />
      <Power reduced={props.reduced} />
      <Beacon />
      <Weather snow={props.snow} reduced={props.reduced} />
      <Floor move={props.move} />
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
