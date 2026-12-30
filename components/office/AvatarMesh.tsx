"use client";

import { useMemo, type RefObject } from "react";
import * as THREE from "three";
import {
  DEFAULT_AVATAR,
  getBottom,
  getShoes,
  getTop,
  type AvatarConfig,
  type EyeStyleId,
  type HairStyleId,
} from "@/lib/office/avatar";
import { getRibbonHairGeometry } from "./hairGeometry";

function Eyes({ style }: { style: EyeStyleId }) {
  const dark = "#1d1a24";
  const white = "#ffffff";

  return (
    <group position={[0, 0.02, 0.355]}>
      {[-1, 1].map((side) => {
        const x = side * 0.135;
        // Horizontal slightly arched eyebrows (capsule defaults to Y axis, so rotate Z by PI/2)
        const brow = (
          <mesh
            position={[0, 0.095, -0.012]}
            rotation={[0, 0, Math.PI / 2 + side * -0.14]}
          >
            <capsuleGeometry args={[0.013, 0.065, 4, 8]} />
            <meshBasicMaterial color={dark} />
          </mesh>
        );

        if (style === "happy") {
          return (
            <group key={side} position={[x, 0, 0]}>
              <mesh position={[0, -0.015, 0.005]} rotation={[0, 0, 0]}>
                <torusGeometry args={[0.048, 0.015, 8, 16, Math.PI]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              {brow}
            </group>
          );
        }

        if (style === "sleepy") {
          return (
            <group key={side} position={[x, 0, 0]}>
              <mesh scale={[1.1, 0.52, 0.55]}>
                <sphereGeometry args={[0.048, 12, 10]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              <mesh position={[0, 0.032, 0.016]}>
                <boxGeometry args={[0.11, 0.022, 0.022]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              {brow}
            </group>
          );
        }

        if (style === "sparkle") {
          return (
            <group key={side} position={[x, 0, 0]}>
              <mesh scale={[0.96, 1.15, 0.55]}>
                <sphereGeometry args={[0.056, 14, 12]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              <mesh position={[0.018, 0.022, 0.03]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshBasicMaterial color={white} />
              </mesh>
              <mesh position={[-0.016, -0.018, 0.028]}>
                <sphereGeometry args={[0.01, 8, 8]} />
                <meshBasicMaterial color={white} />
              </mesh>
              {brow}
            </group>
          );
        }

        // classic & glasses
        return (
          <group key={side} position={[x, 0, 0]}>
            <mesh scale={[0.9, 1.05, 0.55]}>
              <sphereGeometry args={[0.046, 12, 10]} />
              <meshBasicMaterial color={dark} />
            </mesh>
            <mesh position={[0.014, 0.016, 0.025]}>
              <sphereGeometry args={[0.013, 8, 8]} />
              <meshBasicMaterial color={white} />
            </mesh>
            {brow}
            {style === "glasses" && (
              <mesh position={[0, -0.004, 0.032]}>
                <torusGeometry args={[0.082, 0.013, 8, 20]} />
                <meshLambertMaterial color="#2a2835" />
              </mesh>
            )}
          </group>
        );
      })}
      {style === "glasses" && (
        <mesh position={[0, 0.002, 0.032]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.011, 0.011, 0.105, 8]} />
          <meshLambertMaterial color="#2a2835" />
        </mesh>
      )}
    </group>
  );
}

/**
 * Snug scalp dome matching the head ellipsoid ([0.96, 1.06, 0.92] * 0.40).
 * In Three.js right-handed coords (+Z front, +Y up), NEGATIVE X rotation tilts
 * the +Y pole BACKWARD (-Z), keeping the front hairline high above the eyebrows
 * while covering the back of the head.
 */
function ScalpBase({
  color,
  tilt = -0.44,
  coverage = Math.PI * 0.5,
}: {
  color: string;
  tilt?: number;
  coverage?: number;
}) {
  // Apply ellipsoid scale OUTSIDE rotation so rotating the hemisphere never
  // tilts the shorter Z axis into the head's taller Y axis (zero clipping, zero gap).
  return (
    <group scale={[0.985, 1.085, 0.945]}>
      <mesh rotation={[tilt, 0, 0]} castShadow>
        <sphereGeometry args={[0.404, 24, 20, 0, Math.PI * 2, 0, coverage]} />
        <meshLambertMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Hair({ style, color }: { style: HairStyleId; color: string }) {
  const ribbonGeo = useMemo(
    () =>
      style === "side" || style === "bob" || style === "long"
        ? getRibbonHairGeometry(style)
        : null,
    [style],
  );

  if (style === "bald") return null;

  if (style === "short") {
    return (
      <group>
        <ScalpBase color={color} tilt={-0.44} coverage={Math.PI * 0.5} />
        {/* Tidy sideburns, generous open forehead */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.36, 0.08, -0.04]}
            scale={[0.4, 0.78, 0.52]}
            castShadow
          >
            <capsuleGeometry args={[0.08, 0.12, 6, 10]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
      </group>
    );
  }

  if (ribbonGeo) {
    return (
      <group>
        <ScalpBase
          color={color}
          tilt={style === "side" ? -0.38 : -0.45}
          coverage={Math.PI * 0.5}
        />
        <mesh geometry={ribbonGeo} dispose={null} castShadow>
          <meshLambertMaterial color={color} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (style === "curly") {
    const puffs: [number, number, number, number][] = [
      [0, 0.45, -0.01, 0.18],
      [-0.21, 0.39, 0.03, 0.17],
      [0.21, 0.39, 0.03, 0.17],
      [-0.33, 0.23, -0.06, 0.16],
      [0.33, 0.23, -0.06, 0.16],
      [0, 0.39, -0.21, 0.18],
      [-0.22, 0.25, -0.26, 0.17],
      [0.22, 0.25, -0.26, 0.17],
      [0, 0.09, -0.33, 0.18],
      [-0.12, 0.38, 0.14, 0.12],
      [0.12, 0.38, 0.14, 0.12],
    ];
    return (
      <group>
        <ScalpBase color={color} tilt={-0.45} coverage={Math.PI * 0.48} />
        {puffs.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 14, 12]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
      </group>
    );
  }

  // bun
  return (
    <group>
      <ScalpBase color={color} tilt={-0.46} coverage={Math.PI * 0.5} />
      {/* High bun sitting snugly on top-back */}
      <mesh position={[0, 0.49, -0.14]} scale={[1.05, 0.92, 1.05]} castShadow>
        <sphereGeometry args={[0.19, 16, 14]} />
        <meshLambertMaterial color={color} />
      </mesh>
      {/* Hair tie snugly wrapping base of bun */}
      <mesh position={[0, 0.4, -0.11]} rotation={[Math.PI / 2 - 0.32, 0, 0]}>
        <torusGeometry args={[0.14, 0.026, 8, 18]} />
        <meshLambertMaterial color="#f5d56e" />
      </mesh>
    </group>
  );
}

export function AvatarMesh({
  avatar,
  limbsRef,
  mannequin = false,
  topColorOverride,
}: {
  avatar?: AvatarConfig;
  limbsRef?: RefObject<THREE.Group | null>;
  mannequin?: boolean;
  topColorOverride?: string;
}) {
  const safeAvatar = avatar ?? DEFAULT_AVATAR;
  const baseTop = getTop(safeAvatar.top);
  const top = topColorOverride
    ? { ...baseTop, color: topColorOverride, sleeveColor: topColorOverride }
    : baseTop;
  const bottom = getBottom(safeAvatar.bottom);
  const shoes = getShoes(safeAvatar.shoes);
  const skin = mannequin ? "#ede4d8" : safeAvatar.skin;
  const sleeveColor = top.sleeveColor ?? top.color;
  const isDress = top.style === "dress";
  const isFullPants =
    !isDress &&
    (bottom.style === "pants" ||
      bottom.style === "cargo" ||
      bottom.style === "joggers");
  const isShorts = !isDress && bottom.style === "shorts";
  const isSkirt = !isDress && bottom.style === "skirt";

  return (
    <group>
      {/* HEAD GROUP (Habbo-inspired smooth rounded oval head) */}
      <group position={[0, 1.81, 0]}>
        {/* Neck */}
        <mesh position={[0, -0.43, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.125, 0.18, 14]} />
          <meshLambertMaterial color={skin} />
        </mesh>
        {/* Rounded head */}
        <mesh scale={[0.96, 1.06, 0.92]} castShadow>
          <sphereGeometry args={[0.4, 24, 20]} />
          <meshLambertMaterial color={skin} />
        </mesh>
        {/* Ears */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.37, -0.02, -0.02]}
            scale={[0.42, 0.68, 0.5]}
            castShadow
          >
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshLambertMaterial color={skin} />
          </mesh>
        ))}
        {/* Face (skip on mannequins) */}
        {!mannequin && (
          <>
            <Eyes style={safeAvatar.eyes} />
            {/* Small nose */}
            <mesh position={[0, -0.055, 0.374]} scale={[0.8, 0.72, 0.65]}>
              <sphereGeometry args={[0.032, 10, 8]} />
              <meshLambertMaterial color={skin} />
            </mesh>
            {/* Friendly centered smile */}
            <mesh position={[0, -0.145, 0.354]} rotation={[0.15, 0, Math.PI + 0.35]}>
              <torusGeometry args={[0.056, 0.013, 8, 16, Math.PI * 0.76]} />
              <meshBasicMaterial color="#59322c" />
            </mesh>
            {/* Subtle rosy cheeks */}
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.21, -0.075, 0.315]}>
                <sphereGeometry args={[0.036, 10, 8]} />
                <meshBasicMaterial color="#f29494" transparent opacity={0.32} />
              </mesh>
            ))}
            <Hair
              key={safeAvatar.hairStyle}
              style={safeAvatar.hairStyle}
              color={safeAvatar.hairColor}
            />
          </>
        )}
      </group>

      {/* TORSO */}
      <group position={[0, 1.0, 0]}>
        {/* Main rounded torso */}
        <mesh scale={[1.05, 1, 0.74]} castShadow>
          <cylinderGeometry args={[0.31, 0.29, 0.68, 18]} />
          <meshLambertMaterial color={top.color} />
        </mesh>
        {/* Rounded shoulders */}
        <mesh position={[0, 0.32, 0]} scale={[1.06, 0.45, 0.74]} castShadow>
          <sphereGeometry args={[0.31, 18, 12]} />
          <meshLambertMaterial color={top.color} />
        </mesh>
        {/* Top details */}
        {(top.style === "overshirt" ||
          top.style === "blazer" ||
          top.style === "jacket") && (
          <mesh position={[0, 0.02, 0.22]} castShadow>
            <boxGeometry args={[0.2, 0.56, 0.04]} />
            <meshLambertMaterial color={top.accentColor} />
          </mesh>
        )}
        {top.style === "varsity" && (
          <>
            {/* Center snap placket */}
            <mesh position={[0, 0.0, 0.225]} castShadow>
              <boxGeometry args={[0.075, 0.6, 0.035]} />
              <meshLambertMaterial color={top.accentColor} />
            </mesh>
            {/* Varsity collar trim */}
            <mesh position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.155, 0.038, 8, 16]} />
              <meshLambertMaterial color={top.accentColor} />
            </mesh>
            {/* Varsity hem band */}
            <mesh position={[0, -0.28, 0]} scale={[1.06, 1, 0.755]}>
              <cylinderGeometry args={[0.295, 0.295, 0.08, 18]} />
              <meshLambertMaterial color={top.accentColor} />
            </mesh>
          </>
        )}
        {top.style === "striped" &&
          [0.14, -0.02, -0.18].map((y) => (
            <mesh key={y} position={[0, y, 0]} scale={[1.06, 1, 0.75]}>
              <cylinderGeometry args={[0.312, 0.304, 0.072, 18]} />
              <meshLambertMaterial color={top.accentColor} />
            </mesh>
          ))}
        {top.style === "hoodie" && (
          <>
            <mesh position={[0, -0.14, 0.23]} scale={[1, 0.8, 0.5]} castShadow>
              <boxGeometry args={[0.36, 0.2, 0.08]} />
              <meshLambertMaterial color={top.color} />
            </mesh>
            <mesh position={[0, 0.28, -0.22]} scale={[1.1, 0.7, 0.7]} castShadow>
              <sphereGeometry args={[0.2, 12, 10]} />
              <meshLambertMaterial color={top.color} />
            </mesh>
            {[-0.07, 0.07].map((x) => (
              <mesh key={x} position={[x, 0.12, 0.24]}>
                <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
                <meshBasicMaterial color={top.accentColor} />
              </mesh>
            ))}
          </>
        )}
        {top.style === "shirt" && (
          <mesh position={[0, 0.26, 0.21]}>
            <boxGeometry args={[0.22, 0.08, 0.05]} />
            <meshLambertMaterial color={top.accentColor} />
          </mesh>
        )}
        {(top.style === "sweater" || top.style === "blouse") && (
          <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.15, 0.04, 8, 16]} />
            <meshLambertMaterial color={top.accentColor} />
          </mesh>
        )}
        {/* Waistband / belt / skirt / dress flare */}
        {isDress ? (
          <>
            <mesh position={[0, -0.32, 0]} scale={[1.05, 1, 0.82]} castShadow>
              <cylinderGeometry args={[0.28, 0.3, 0.08, 18]} />
              <meshLambertMaterial color={top.accentColor} />
            </mesh>
            <mesh position={[0, -0.5, 0]} scale={[1.08, 1, 0.86]} castShadow>
              <cylinderGeometry args={[0.29, 0.42, 0.38, 18]} />
              <meshLambertMaterial color={top.color} />
            </mesh>
          </>
        ) : isSkirt ? (
          <>
            <mesh position={[0, -0.32, 0]} scale={[1.05, 1, 0.82]} castShadow>
              <cylinderGeometry args={[0.28, 0.3, 0.08, 18]} />
              <meshLambertMaterial color={bottom.accentColor ?? bottom.color} />
            </mesh>
            <mesh position={[0, -0.5, 0]} scale={[1.08, 1, 0.86]} castShadow>
              <cylinderGeometry args={[0.29, 0.42, 0.38, 18]} />
              <meshLambertMaterial color={bottom.color} />
            </mesh>
          </>
        ) : (
          <mesh position={[0, -0.34, 0]} scale={[1.04, 1, 0.76]} castShadow>
            <cylinderGeometry args={[0.29, 0.29, 0.14, 18]} />
            <meshLambertMaterial color={bottom.color} />
          </mesh>
        )}
      </group>

      {/* LIMBS (ordered [leftArm, leftLeg, rightArm, rightLeg] for animation compatibility) */}
      <group ref={limbsRef}>
        {[-1, 1].flatMap((sign) => [
          <group key={"a" + sign} position={[sign * 0.4, 1.24, 0]}>
            {/* Upper sleeve */}
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.105, 0.18, 8, 12]} />
              <meshLambertMaterial color={sleeveColor} />
            </mesh>
            {/* Forearm */}
            <mesh position={[0, -0.36, 0]} castShadow>
              <capsuleGeometry args={[0.088, 0.18, 8, 12]} />
              <meshLambertMaterial
                color={top.shortSleeves ? skin : sleeveColor}
              />
            </mesh>
            {/* Rounded hand */}
            <mesh position={[0, -0.52, 0.01]} castShadow>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshLambertMaterial color={skin} />
            </mesh>
          </group>,
          <group key={"l" + sign} position={[sign * 0.15, 0.62, 0]}>
            {/* Upper leg */}
            <mesh position={[0, -0.16, 0]} castShadow>
              <capsuleGeometry args={[0.115, 0.2, 8, 12]} />
              <meshLambertMaterial
                color={isFullPants || isShorts ? bottom.color : skin}
              />
            </mesh>
            {/* Lower leg */}
            <mesh position={[0, -0.38, 0]} castShadow>
              <capsuleGeometry args={[0.102, 0.18, 8, 12]} />
              <meshLambertMaterial color={isFullPants ? bottom.color : skin} />
            </mesh>
            {/* Cargo side pockets */}
            {!isDress && bottom.style === "cargo" && (
              <mesh position={[sign * 0.11, -0.18, 0.01]} castShadow>
                <boxGeometry args={[0.042, 0.14, 0.11]} />
                <meshLambertMaterial
                  color={bottom.accentColor ?? bottom.color}
                />
              </mesh>
            )}
            {/* Jogger sporty side stripe */}
            {!isDress && bottom.style === "joggers" && (
              <mesh position={[sign * 0.108, -0.27, 0]}>
                <boxGeometry args={[0.022, 0.42, 0.034]} />
                <meshBasicMaterial color={bottom.accentColor ?? "#ffffff"} />
              </mesh>
            )}
            {/* Footwear */}
            {shoes.style === "sandal" ? (
              <group>
                {/* Bare foot */}
                <mesh
                  position={[0, -0.535, 0.055]}
                  scale={[0.96, 0.56, 1.38]}
                  castShadow
                >
                  <sphereGeometry args={[0.112, 12, 10]} />
                  <meshLambertMaterial color={skin} />
                </mesh>
                {/* Sandal sole */}
                <mesh
                  position={[0, -0.585, 0.058]}
                  scale={[1.02, 0.22, 1.46]}
                  castShadow
                >
                  <sphereGeometry args={[0.12, 12, 10]} />
                  <meshLambertMaterial color={shoes.soleColor ?? shoes.color} />
                </mesh>
                {/* Instep strap */}
                <mesh position={[0, -0.525, 0.095]} castShadow>
                  <boxGeometry args={[0.21, 0.04, 0.075]} />
                  <meshLambertMaterial color={shoes.color} />
                </mesh>
              </group>
            ) : (
              <group>
                {/* Boot ankle cuff */}
                {shoes.style === "boot" && (
                  <mesh position={[0, -0.44, 0]} castShadow>
                    <cylinderGeometry args={[0.112, 0.118, 0.18, 12]} />
                    <meshLambertMaterial color={shoes.color} />
                  </mesh>
                )}
                {/* Main shoe upper */}
                <mesh
                  position={[0, -0.535, 0.06]}
                  scale={[1, shoes.style === "loafer" ? 0.56 : 0.64, 1.45]}
                  castShadow
                >
                  <sphereGeometry args={[0.12, 12, 10]} />
                  <meshLambertMaterial color={shoes.color} />
                </mesh>
                {/* Contrasting sole */}
                <mesh
                  position={[0, -0.585, 0.06]}
                  scale={[1.03, 0.24, 1.48]}
                  castShadow
                >
                  <sphereGeometry args={[0.12, 12, 10]} />
                  <meshLambertMaterial color={shoes.soleColor ?? shoes.color} />
                </mesh>
              </group>
            )}
          </group>,
        ])}
      </group>
    </group>
  );
}
