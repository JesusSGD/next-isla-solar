"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ArrowLeftIcon, CheckIcon, Cross2Icon } from "@radix-ui/react-icons";
import { useRef, useState } from "react";
import * as THREE from "three";
import {
  OUTFITS,
  DEFAULT_AVATAR,
  type AvatarConfig,
  type OutfitGender,
  type OutfitId,
} from "@/lib/office/avatar";
import { AvatarMesh } from "./AvatarMesh";

const MANNEQUINS: {
  pos: [number, number, number];
  rotY: number;
  outfit: OutfitId;
}[] = [
  { pos: [-3.9, 0.25, -3.5], rotY: 0.45, outfit: "m-formal" },
  { pos: [-2.4, 0.25, -3.8], rotY: 0.2, outfit: "f-summer" },
  { pos: [3.8, 0.25, -3.4], rotY: -0.5, outfit: "f-street" },
  { pos: [4.2, 0.25, -1.6], rotY: -0.95, outfit: "m-casual" },
];

function ClothingRack({
  position,
  hovered,
  onHover,
  onClick,
  colors,
}: {
  position: [number, number, number];
  hovered: boolean;
  onHover: (v: boolean) => void;
  onClick: () => void;
  colors: string[];
}) {
  const brass = hovered ? "#ffd76b" : "#d8ae64";
  const wood = "#7d4f32";

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(false);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Base shelf */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.14, 0.78]} />
        <meshLambertMaterial color={wood} />
      </mesh>
      {/* Side vertical brass posts */}
      {[-1.12, 1.12].map((x) => (
        <mesh key={x} position={[x, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.95, 10]} />
          <meshLambertMaterial color={brass} />
        </mesh>
      ))}
      {/* Top hanging rod */}
      <mesh position={[0, 1.96, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, 2.34, 10]} />
        <meshLambertMaterial color={brass} />
      </mesh>
      {/* Top wooden sign bar */}
      <mesh position={[0, 2.18, 0]} castShadow>
        <boxGeometry args={[1.5, 0.24, 0.14]} />
        <meshLambertMaterial color={hovered ? "#d95b5b" : "#30284a"} />
      </mesh>
      {/* Hanging garments */}
      {colors.map((c, idx) => {
        const x = -0.82 + idx * 0.41;
        return (
          <group key={idx} position={[x, 1.38, 0]}>
            {/* Hanger hook */}
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
              <meshBasicMaterial color={brass} />
            </mesh>
            {/* Hanging shirt/dress */}
            <mesh castShadow>
              <boxGeometry args={[0.26, 0.88, 0.46]} />
              <meshLambertMaterial color={c} />
            </mesh>
          </group>
        );
      })}
      {/* Highlight floor ring when hovered */}
      <mesh position={[0, 0.02, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 1.0, 28]} />
        <meshBasicMaterial
          color={hovered ? "#ffce47" : "#f0a160"}
          transparent
          opacity={hovered ? 0.9 : 0.35}
        />
      </mesh>
    </group>
  );
}

function ShopInteriorWorld({
  avatar,
  onOpenRack,
  onExit,
}: {
  avatar: AvatarConfig;
  onOpenRack: (gender?: OutfitGender) => void;
  onExit: () => void;
}) {
  const [rackHover, setRackHover] = useState(false);
  const [exitHover, setExitHover] = useState(false);
  const playerRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (playerRef.current) {
      playerRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.55) * 0.35;
    }
  });

  return (
    <>
      <hemisphereLight color="#fffdf6" groundColor="#f3d2b0" intensity={1.75} />
      <directionalLight
        position={[8, 14, 10]}
        intensity={1.45}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 4.2, -1]} intensity={8} color="#ffe3b3" distance={14} />

      {/* Warm Boutique Floor */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[11.2, 0.2, 9.6]} />
        <meshLambertMaterial color="#e7c69e" />
      </mesh>
      {/* Decorative plank lines */}
      {[-4, -2, 0, 2, 4].map((z) => (
        <mesh key={z} position={[0, 0.005, z]} receiveShadow>
          <boxGeometry args={[11, 0.01, 0.05]} />
          <meshLambertMaterial color="#cfa77d" />
        </mesh>
      ))}
      {/* Soft center rug */}
      <mesh position={[0, 0.015, 0.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.25, 36]} />
        <meshLambertMaterial color="#f9efe0" />
      </mesh>
      <mesh position={[0, 0.012, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.18, 2.34, 36]} />
        <meshLambertMaterial color="#e09a73" />
      </mesh>

      {/* Back & Side Walls */}
      <mesh position={[0, 2.2, -4.7]} receiveShadow>
        <boxGeometry args={[11.2, 4.4, 0.25]} />
        <meshLambertMaterial color="#fff6e9" />
      </mesh>
      <mesh position={[-5.5, 2.2, 0]} receiveShadow>
        <boxGeometry args={[0.25, 4.4, 9.6]} />
        <meshLambertMaterial color="#f7ebda" />
      </mesh>
      {/* Wainscoting trim */}
      <mesh position={[0, 0.55, -4.55]}>
        <boxGeometry args={[11, 1.1, 0.08]} />
        <meshLambertMaterial color="#ebd7be" />
      </mesh>
      <mesh position={[-5.35, 0.55, 0]}>
        <boxGeometry args={[0.08, 1.1, 9.4]} />
        <meshLambertMaterial color="#ebd7be" />
      </mesh>

      {/* Full-length Mirror on Left Wall */}
      <group position={[-5.25, 1.65, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.65, 2.55, 0.1]} />
          <meshLambertMaterial color="#d8ae64" />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.42, 2.32]} />
          <meshBasicMaterial color="#d8f0f5" />
        </mesh>
      </group>

      {/* INTERACTIVE CLOTHING RACK (Center-Back) */}
      <ClothingRack
        position={[0.4, 0, -2.5]}
        hovered={rackHover}
        onHover={setRackHover}
        onClick={() => onOpenRack()}
        colors={["#2c3e73", "#4f7254", "#e86a53", "#a58ad9", "#f6bd54"]}
      />

      {/* DECORATION: Mannequins on wooden pedestals */}
      {MANNEQUINS.map((m, idx) => (
        <group key={idx} position={m.pos} rotation={[0, m.rotY, 0]}>
          <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.55, 0.62, 0.26, 20]} />
            <meshLambertMaterial color="#c99f72" />
          </mesh>
          <group scale={0.78}>
            <AvatarMesh
              avatar={{ ...DEFAULT_AVATAR, outfit: m.outfit }}
              mannequin
            />
          </group>
        </group>
      ))}

      {/* DECORATION: Cash Register Counter (Caja registradora) */}
      <group position={[3.6, 0, 2.0]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 1.12, 0.95]} />
          <meshLambertMaterial color="#8d5b3c" />
        </mesh>
        <mesh position={[0, 1.16, 0]} castShadow>
          <boxGeometry args={[2.42, 0.1, 1.06]} />
          <meshLambertMaterial color="#fff3e0" />
        </mesh>
        {/* Cash register + POS screen */}
        <mesh position={[-0.25, 1.38, 0.05]} castShadow>
          <boxGeometry args={[0.62, 0.34, 0.45]} />
          <meshLambertMaterial color="#2a2838" />
        </mesh>
        <mesh position={[-0.25, 1.56, -0.05]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.48, 0.32, 0.06]} />
          <meshBasicMaterial color="#7ce3d2" />
        </mesh>
        {/* Shopping bags */}
        <mesh position={[0.62, 1.42, 0.05]} castShadow>
          <boxGeometry args={[0.32, 0.42, 0.18]} />
          <meshLambertMaterial color="#e87b6c" />
        </mesh>
        <mesh position={[0.88, 1.38, -0.06]} castShadow>
          <boxGeometry args={[0.26, 0.34, 0.16]} />
          <meshLambertMaterial color="#f5c962" />
        </mesh>
      </group>

      {/* DECORATION: Lounge Chairs & Coffee Table (Sillas) */}
      {[
        { pos: [-3.8, 0, 2.0] as [number, number, number], rotY: 0.65, color: "#e59a87" },
        { pos: [-2.4, 0, 3.2] as [number, number, number], rotY: 0.2, color: "#88bfa8" },
      ].map((chair, i) => (
        <group key={i} position={chair.pos} rotation={[0, chair.rotY, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.24, 0.88]} />
            <meshLambertMaterial color={chair.color} />
          </mesh>
          <mesh position={[0, 0.72, -0.34]} castShadow>
            <boxGeometry args={[0.92, 0.68, 0.2]} />
            <meshLambertMaterial color={chair.color} />
          </mesh>
          {[-0.36, 0.36].flatMap((x) =>
            [-0.34, 0.34].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.12, z]}>
                <cylinderGeometry args={[0.04, 0.03, 0.24, 8]} />
                <meshLambertMaterial color="#6e442b" />
              </mesh>
            )),
          )}
        </group>
      ))}
      {/* Small round side table */}
      <group position={[-3.3, 0, 3.1]}>
        <mesh position={[0, 0.46, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.08, 18]} />
          <meshLambertMaterial color="#fff3e0" />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.46, 10]} />
          <meshLambertMaterial color="#d8ae64" />
        </mesh>
      </group>

      {/* Potted Plant */}
      <group position={[-4.6, 0, -3.8]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.24, 0.68, 14]} />
          <meshLambertMaterial color="#c97450" />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <sphereGeometry args={[0.52, 14, 12]} />
          <meshLambertMaterial color="#3c8257" />
        </mesh>
      </group>

      {/* Clickable Exit Welcome Mat */}
      <group
        position={[0.4, 0.02, 4.1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setExitHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setExitHover(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onExit();
        }}
      >
        <mesh receiveShadow>
          <boxGeometry args={[1.9, 0.05, 1.0]} />
          <meshLambertMaterial color={exitHover ? "#e86a53" : "#c85b4c"} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[1.65, 0.015, 0.78]} />
          <meshLambertMaterial color="#ffe4a8" />
        </mesh>
      </group>

      {/* Player Avatar Live Preview in Center of Boutique */}
      <group ref={playerRef} position={[0, 0.05, 0.7]} scale={1.08}>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.58, 24]} />
          <meshBasicMaterial color="#201e40" transparent opacity={0.18} />
        </mesh>
        <AvatarMesh avatar={avatar} />
      </group>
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
  const [genderTab, setGenderTab] = useState<OutfitGender>(
    avatar.outfit.startsWith("f-") ? "mujer" : "hombre",
  );

  const filteredOutfits = OUTFITS.filter((o) => o.gender === genderTab);

  return (
    <section
      className="relative h-dvh w-full overflow-hidden bg-gradient-to-b from-[#f7e5ce] via-[#edd2b3] to-[#dfc09d] text-[#241e6c]"
      aria-label="Boutique Solar — Tienda de ropa"
    >
      {/* Full 3D Boutique Canvas */}
      <div className="h-full w-full">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [9.5, 8.8, 10.5], fov: 36, near: 0.1, far: 80 }}
          gl={{ antialias: true }}
        >
          <ShopInteriorWorld
            avatar={avatar}
            onOpenRack={(g) => {
              if (g) setGenderTab(g);
              setPanelOpen(true);
            }}
            onExit={onExit}
          />
        </Canvas>
      </div>

      {/* Top-left Header + Back to Island button */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white/90 px-4 text-sm font-semibold text-[#241e6c] shadow-md backdrop-blur-md transition-colors hover:bg-white"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Salir a la isla</span>
        </button>
        <div className="hidden rounded-full bg-white/80 px-4 py-1.5 shadow-sm backdrop-blur-md sm:block">
          <span className="text-sm font-semibold">Boutique Solar</span>
          <span className="ml-2 text-xs opacity-75">
            Haz clic en el estante de ropa para probarte estilos
          </span>
        </div>
      </div>

      {/* Subtle Bottom Prompt when rack panel is closed */}
      {!panelOpen && (
        <div className="pointer-events-none absolute right-0 bottom-6 left-0 z-20 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#241e6c] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#31298a]"
          >
            <span>Abrir estante de ropa (8 estilos)</span>
          </button>
        </div>
      )}

      {/* Clothing Selection Panel (opened from the clothing rack) */}
      {panelOpen && (
        <aside className="absolute top-4 right-4 bottom-4 z-30 flex w-[min(22rem,calc(100%-2rem))] flex-col overflow-hidden rounded-3xl border border-black/10 bg-white/95 text-[#241e6c] shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-black/8 px-5 py-4">
            <div>
              <h2 className="text-base font-bold">Estante de ropa</h2>
              <p className="text-xs opacity-70">
                Elige un conjunto y míralo al instante
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Cerrar estante"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/5 hover:bg-black/10"
            >
              <Cross2Icon className="h-4 w-4" />
            </button>
          </div>

          {/* Gender Tabs: Hombre (4) / Mujer (4) */}
          <div className="grid grid-cols-2 gap-2 px-5 pt-4">
            {(["hombre", "mujer"] as const).map((tab) => {
              const active = genderTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setGenderTab(tab)}
                  className={`h-9 cursor-pointer rounded-xl text-sm font-semibold capitalize transition-colors ${
                    active
                      ? "bg-[#241e6c] text-white shadow-sm"
                      : "bg-black/5 text-[#241e6c] hover:bg-black/10"
                  }`}
                >
                  {tab} (4)
                </button>
              );
            })}
          </div>

          {/* Outfit Cards */}
          <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-5">
            {filteredOutfits.map((outfit) => {
              const selected = avatar.outfit === outfit.id;
              return (
                <button
                  key={outfit.id}
                  type="button"
                  onClick={() => onSelectOutfit(outfit.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                    selected
                      ? "border-[#241e6c] bg-[#241e6c]/8 ring-2 ring-[#241e6c]/20"
                      : "border-black/10 bg-white hover:border-black/25 hover:bg-black/[0.02]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">
                        {outfit.name}
                      </span>
                      {selected && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#241e6c] px-2 py-0.5 text-[10px] font-semibold text-white">
                          <CheckIcon className="h-3 w-3" /> Puesto
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug opacity-70">
                      {outfit.description}
                    </p>
                  </div>
                  {/* Color swatches preview */}
                  <div className="flex shrink-0 flex-col gap-1">
                    <span
                      className="h-4 w-7 rounded-md border border-black/15"
                      style={{ backgroundColor: outfit.topColor }}
                    />
                    <span
                      className="h-4 w-7 rounded-md border border-black/15"
                      style={{ backgroundColor: outfit.bottomColor }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-black/8 p-4">
            <button
              type="button"
              onClick={onExit}
              className="h-10 w-full cursor-pointer rounded-full bg-[#241e6c] text-sm font-semibold text-white transition-colors hover:bg-[#31298a]"
            >
              Listo, volver a la isla
            </button>
          </div>
        </aside>
      )}
    </section>
  );
}
