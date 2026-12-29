"use client";

import type { RefObject } from "react";
import * as THREE from "three";
import {
  getOutfit,
  type AvatarConfig,
  type EyeStyleId,
  type HairStyleId,
} from "@/lib/office/avatar";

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
  tilt = -0.62,
  coverage = Math.PI * 0.48,
}: {
  color: string;
  tilt?: number;
  coverage?: number;
}) {
  return (
    <mesh
      position={[0, 0.035, -0.025]}
      rotation={[tilt, 0, 0]}
      scale={[1.03, 1.12, 0.99]}
      castShadow
    >
      <sphereGeometry args={[0.405, 22, 18, 0, Math.PI * 2, 0, coverage]} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}

function Hair({ style, color }: { style: HairStyleId; color: string }) {
  if (style === "bald") return null;

  if (style === "short") {
    return (
      <group>
        <ScalpBase color={color} tilt={-0.64} coverage={Math.PI * 0.48} />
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

  if (style === "side") {
    // Straight shoulder-length lob with full wispy bangs right to the eyebrows
    const bangStrands: [number, number, number, number, number][] = [
      [-0.22, 0.18, 0.28, 0.17, 0.16],
      [-0.13, 0.21, 0.325, 0.14, 0.06],
      [-0.045, 0.22, 0.345, 0.13, 0.02],
      [0.045, 0.22, 0.345, 0.13, -0.02],
      [0.13, 0.21, 0.325, 0.14, -0.06],
      [0.22, 0.18, 0.28, 0.17, -0.16],
    ];
    return (
      <group>
        <ScalpBase color={color} tilt={-0.45} coverage={Math.PI * 0.52} />
        {/* Individual straight/wispy bang strands down to the eyebrows */}
        {bangStrands.map(([x, y, z, len, rotZ], i) => (
          <mesh
            key={i}
            position={[x, y, z]}
            rotation={[-0.18, 0, rotZ]}
            scale={[0.85, 1, 0.52]}
            castShadow
          >
            <capsuleGeometry args={[0.056, len, 6, 10]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
        {/* Sleek shoulder-length side curtains framing the cheeks */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.35, -0.14, -0.04]}
            rotation={[0, 0, s * 0.06]}
            scale={[0.78, 1, 0.88]}
            castShadow
          >
            <capsuleGeometry args={[0.125, 0.46, 8, 14]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
        {/* Smooth shoulder-length back curtain */}
        <mesh
          position={[0, -0.15, -0.24]}
          scale={[1.25, 1, 0.66]}
          castShadow
        >
          <capsuleGeometry args={[0.25, 0.46, 10, 14]} />
          <meshLambertMaterial color={color} />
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
        <ScalpBase color={color} tilt={-0.62} coverage={Math.PI * 0.46} />
        {puffs.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 14, 12]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
      </group>
    );
  }

  if (style === "bob") {
    return (
      <group>
        <ScalpBase color={color} tilt={-0.63} coverage={Math.PI * 0.5} />
        {/* Clean parted cheek-framing bob sides with open forehead */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.34, -0.06, -0.07]}
            rotation={[0, 0, s * 0.08]}
            scale={[0.8, 1, 0.92]}
            castShadow
          >
            <capsuleGeometry args={[0.13, 0.34, 8, 14]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
        {/* Smooth back hair curtain */}
        <mesh
          position={[0, -0.09, -0.24]}
          scale={[1.22, 1, 0.68]}
          castShadow
        >
          <capsuleGeometry args={[0.25, 0.32, 10, 14]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
    );
  }

  if (style === "long") {
    return (
      <group>
        <ScalpBase color={color} tilt={-0.63} coverage={Math.PI * 0.5} />
        {/* Clean parted flowing side locks with open forehead */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.35, -0.24, -0.09]}
            rotation={[0, 0, s * 0.06]}
            scale={[0.78, 1, 0.88]}
            castShadow
          >
            <capsuleGeometry args={[0.125, 0.68, 8, 14]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
        {/* Long back cascade */}
        <mesh
          position={[0, -0.3, -0.25]}
          scale={[1.28, 1, 0.64]}
          castShadow
        >
          <capsuleGeometry args={[0.26, 0.72, 10, 14]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
    );
  }

  // bun
  return (
    <group>
      <ScalpBase color={color} tilt={-0.65} coverage={Math.PI * 0.5} />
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
}: {
  avatar: AvatarConfig;
  limbsRef?: RefObject<THREE.Group | null>;
  mannequin?: boolean;
}) {
  const outfit = getOutfit(avatar.outfit);
  const skin = mannequin ? "#ede4d8" : avatar.skin;
  const sleeveColor = outfit.topColor;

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
            <Eyes style={avatar.eyes} />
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
            <Hair style={avatar.hairStyle} color={avatar.hairColor} />
          </>
        )}
      </group>

      {/* TORSO */}
      <group position={[0, 1.0, 0]}>
        {/* Main rounded torso */}
        <mesh scale={[1.05, 1, 0.74]} castShadow>
          <cylinderGeometry args={[0.31, 0.29, 0.68, 18]} />
          <meshLambertMaterial color={outfit.topColor} />
        </mesh>
        {/* Rounded shoulders */}
        <mesh position={[0, 0.32, 0]} scale={[1.06, 0.45, 0.74]} castShadow>
          <sphereGeometry args={[0.31, 18, 12]} />
          <meshLambertMaterial color={outfit.topColor} />
        </mesh>
        {/* Outfit details */}
        {(outfit.topStyle === "overshirt" ||
          outfit.topStyle === "blazer" ||
          outfit.topStyle === "jacket") && (
          <mesh position={[0, 0.02, 0.22]} castShadow>
            <boxGeometry args={[0.2, 0.56, 0.04]} />
            <meshLambertMaterial color={outfit.accentColor} />
          </mesh>
        )}
        {outfit.topStyle === "hoodie" && (
          <>
            <mesh position={[0, -0.14, 0.23]} scale={[1, 0.8, 0.5]} castShadow>
              <boxGeometry args={[0.36, 0.2, 0.08]} />
              <meshLambertMaterial color={outfit.topColor} />
            </mesh>
            <mesh position={[0, 0.28, -0.22]} scale={[1.1, 0.7, 0.7]} castShadow>
              <sphereGeometry args={[0.2, 12, 10]} />
              <meshLambertMaterial color={outfit.topColor} />
            </mesh>
            {[-0.07, 0.07].map((x) => (
              <mesh key={x} position={[x, 0.12, 0.24]}>
                <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
                <meshBasicMaterial color={outfit.accentColor} />
              </mesh>
            ))}
          </>
        )}
        {outfit.topStyle === "shirt" && (
          <mesh position={[0, 0.26, 0.21]}>
            <boxGeometry args={[0.22, 0.08, 0.05]} />
            <meshLambertMaterial color={outfit.accentColor} />
          </mesh>
        )}
        {(outfit.topStyle === "sweater" || outfit.topStyle === "blouse") && (
          <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.15, 0.04, 8, 16]} />
            <meshLambertMaterial color={outfit.accentColor} />
          </mesh>
        )}
        {/* Waistband / belt / skirt / dress flare */}
        {outfit.bottomStyle === "dress" || outfit.bottomStyle === "skirt" ? (
          <>
            <mesh position={[0, -0.32, 0]} scale={[1.05, 1, 0.82]} castShadow>
              <cylinderGeometry args={[0.28, 0.3, 0.08, 18]} />
              <meshLambertMaterial color={outfit.accentColor} />
            </mesh>
            <mesh position={[0, -0.5, 0]} scale={[1.08, 1, 0.86]} castShadow>
              <cylinderGeometry args={[0.29, 0.42, 0.38, 18]} />
              <meshLambertMaterial color={outfit.bottomColor} />
            </mesh>
          </>
        ) : (
          <mesh position={[0, -0.34, 0]} scale={[1.04, 1, 0.76]} castShadow>
            <cylinderGeometry args={[0.29, 0.29, 0.14, 18]} />
            <meshLambertMaterial color={outfit.bottomColor} />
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
                color={outfit.shortSleeves ? skin : sleeveColor}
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
                color={
                  outfit.bottomStyle === "pants" ||
                  outfit.bottomStyle === "shorts"
                    ? outfit.bottomColor
                    : skin
                }
              />
            </mesh>
            {/* Lower leg */}
            <mesh position={[0, -0.38, 0]} castShadow>
              <capsuleGeometry args={[0.102, 0.18, 8, 12]} />
              <meshLambertMaterial
                color={
                  outfit.bottomStyle === "pants" ? outfit.bottomColor : skin
                }
              />
            </mesh>
            {/* Rounded shoe */}
            <mesh position={[0, -0.54, 0.06]} scale={[1, 0.65, 1.45]} castShadow>
              <sphereGeometry args={[0.12, 12, 10]} />
              <meshLambertMaterial color={outfit.shoeColor} />
            </mesh>
          </group>,
        ])}
      </group>
    </group>
  );
}
