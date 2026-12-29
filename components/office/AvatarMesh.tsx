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
    <group position={[0, 0.02, 0.36]}>
      {[-1, 1].map((side) => {
        const x = side * 0.14;
        if (style === "happy") {
          return (
            <group key={side} position={[x, 0, 0]}>
              <mesh rotation={[0, 0, Math.PI * 0.12 * -side]}>
                <torusGeometry args={[0.055, 0.016, 8, 14, Math.PI]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              <mesh position={[0, 0.09, -0.01]} rotation={[0, 0, side * -0.1]}>
                <capsuleGeometry args={[0.012, 0.06, 4, 8]} />
                <meshBasicMaterial color={dark} />
              </mesh>
            </group>
          );
        }

        if (style === "sleepy") {
          return (
            <group key={side} position={[x, 0, 0]}>
              <mesh scale={[1.15, 0.55, 0.6]}>
                <sphereGeometry args={[0.052, 12, 10]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              <mesh position={[0, 0.045, 0.02]}>
                <boxGeometry args={[0.12, 0.024, 0.03]} />
                <meshBasicMaterial color={dark} />
              </mesh>
            </group>
          );
        }

        if (style === "sparkle") {
          return (
            <group key={side} position={[x, 0, 0]}>
              <mesh scale={[1, 1.2, 0.6]}>
                <sphereGeometry args={[0.062, 14, 12]} />
                <meshBasicMaterial color={dark} />
              </mesh>
              <mesh position={[0.02, 0.025, 0.036]}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshBasicMaterial color={white} />
              </mesh>
              <mesh position={[-0.018, -0.02, 0.034]}>
                <sphereGeometry args={[0.011, 8, 8]} />
                <meshBasicMaterial color={white} />
              </mesh>
              <mesh position={[0, 0.1, -0.01]} rotation={[0, 0, side * -0.14]}>
                <capsuleGeometry args={[0.011, 0.065, 4, 8]} />
                <meshBasicMaterial color={dark} />
              </mesh>
            </group>
          );
        }

        // classic & glasses
        return (
          <group key={side} position={[x, 0, 0]}>
            <mesh scale={[0.92, 1.08, 0.6]}>
              <sphereGeometry args={[0.05, 12, 10]} />
              <meshBasicMaterial color={dark} />
            </mesh>
            <mesh position={[0.016, 0.018, 0.03]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshBasicMaterial color={white} />
            </mesh>
            <mesh position={[0, 0.09, -0.01]} rotation={[0, 0, side * -0.08]}>
              <capsuleGeometry args={[0.012, 0.06, 4, 8]} />
              <meshBasicMaterial color={dark} />
            </mesh>
            {style === "glasses" && (
              <mesh position={[0, -0.004, 0.035]}>
                <torusGeometry args={[0.088, 0.014, 8, 18]} />
                <meshLambertMaterial color="#2a2835" />
              </mesh>
            )}
          </group>
        );
      })}
      {style === "glasses" && (
        <mesh position={[0, 0.005, 0.035]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.11, 8]} />
          <meshLambertMaterial color="#2a2835" />
        </mesh>
      )}
    </group>
  );
}

function Hair({ style, color }: { style: HairStyleId; color: string }) {
  if (style === "bald") return null;

  if (style === "short") {
    return (
      <group>
        <mesh position={[0, 0.14, -0.02]} scale={[1.04, 0.85, 1.03]} castShadow>
          <sphereGeometry args={[0.42, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshLambertMaterial color={color} />
        </mesh>
        <mesh position={[0, 0.34, 0.18]} rotation={[0.25, 0, 0]} scale={[1.1, 0.48, 0.65]} castShadow>
          <sphereGeometry args={[0.28, 14, 10]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
    );
  }

  if (style === "side") {
    return (
      <group>
        <mesh position={[0, 0.14, -0.03]} scale={[1.06, 0.88, 1.04]} castShadow>
          <sphereGeometry args={[0.42, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          <meshLambertMaterial color={color} />
        </mesh>
        <mesh position={[-0.1, 0.29, 0.25]} rotation={[0.2, 0.2, -0.25]} scale={[1.2, 0.55, 0.7]} castShadow>
          <sphereGeometry args={[0.26, 14, 12]} />
          <meshLambertMaterial color={color} />
        </mesh>
        <mesh position={[0.22, 0.18, 0.18]} rotation={[0, 0, -0.3]} scale={[0.6, 0.9, 0.6]} castShadow>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
    );
  }

  if (style === "curly") {
    const puffs: [number, number, number, number][] = [
      [0, 0.44, 0.04, 0.22],
      [-0.24, 0.36, 0.08, 0.2],
      [0.24, 0.36, 0.08, 0.2],
      [-0.34, 0.18, -0.04, 0.19],
      [0.34, 0.18, -0.04, 0.19],
      [0, 0.38, -0.22, 0.22],
      [-0.22, 0.24, -0.28, 0.2],
      [0.22, 0.24, -0.28, 0.2],
      [0, 0.1, -0.34, 0.21],
      [-0.14, 0.36, 0.26, 0.16],
      [0.14, 0.36, 0.26, 0.16],
    ];
    return (
      <group>
        {puffs.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 12, 10]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
      </group>
    );
  }

  if (style === "bob") {
    return (
      <group>
        <mesh position={[0, 0.14, -0.03]} scale={[1.08, 0.95, 1.07]} castShadow>
          <sphereGeometry args={[0.43, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
          <meshLambertMaterial color={color} />
        </mesh>
        <mesh position={[0, 0.32, 0.22]} scale={[1.15, 0.45, 0.6]} castShadow>
          <sphereGeometry args={[0.29, 14, 10]} />
          <meshLambertMaterial color={color} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.36, -0.06, -0.02]} castShadow>
            <capsuleGeometry args={[0.14, 0.38, 8, 12]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
        <mesh position={[0, -0.06, -0.28]} scale={[1.25, 1, 0.72]} castShadow>
          <capsuleGeometry args={[0.26, 0.34, 8, 12]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
    );
  }

  if (style === "long") {
    return (
      <group>
        <mesh position={[0, 0.14, -0.03]} scale={[1.08, 0.95, 1.07]} castShadow>
          <sphereGeometry args={[0.43, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
          <meshLambertMaterial color={color} />
        </mesh>
        <mesh position={[0, 0.32, 0.22]} scale={[1.15, 0.45, 0.6]} castShadow>
          <sphereGeometry args={[0.29, 14, 10]} />
          <meshLambertMaterial color={color} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.35, -0.24, -0.04]} castShadow>
            <capsuleGeometry args={[0.13, 0.72, 8, 12]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
        <mesh position={[0, -0.28, -0.29]} scale={[1.3, 1, 0.68]} castShadow>
          <capsuleGeometry args={[0.27, 0.78, 8, 12]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
    );
  }

  // bun
  return (
    <group>
      <mesh position={[0, 0.14, -0.02]} scale={[1.05, 0.9, 1.05]} castShadow>
        <sphereGeometry args={[0.42, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.66]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.56, -0.14]} castShadow>
        <sphereGeometry args={[0.22, 14, 12]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.42, -0.12]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.15, 0.028, 8, 16]} />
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
      <group position={[0, 1.78, 0]}>
        {/* Neck */}
        <mesh position={[0, -0.42, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.18, 12]} />
          <meshLambertMaterial color={skin} />
        </mesh>
        {/* Rounded head */}
        <mesh scale={[0.96, 1.08, 0.92]} castShadow>
          <sphereGeometry args={[0.41, 20, 18]} />
          <meshLambertMaterial color={skin} />
        </mesh>
        {/* Ears */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.39, -0.02, -0.02]} scale={[0.45, 0.75, 0.55]} castShadow>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshLambertMaterial color={skin} />
          </mesh>
        ))}
        {/* Face (skip on mannequins) */}
        {!mannequin && (
          <>
            <Eyes style={avatar.eyes} />
            {/* Small nose */}
            <mesh position={[0, -0.055, 0.385]} scale={[0.8, 0.9, 0.7]}>
              <sphereGeometry args={[0.036, 10, 8]} />
              <meshLambertMaterial color={skin} />
            </mesh>
            {/* Friendly smile */}
            <mesh position={[0, -0.15, 0.355]} rotation={[0.15, 0, Math.PI]}>
              <torusGeometry args={[0.068, 0.014, 8, 14, Math.PI * 0.85]} />
              <meshBasicMaterial color="#59322c" />
            </mesh>
            {/* Subtle rosy cheeks */}
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.21, -0.08, 0.33]}>
                <sphereGeometry args={[0.038, 10, 8]} />
                <meshBasicMaterial color="#f29494" transparent opacity={0.35} />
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
