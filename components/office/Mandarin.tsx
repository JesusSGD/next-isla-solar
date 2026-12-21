"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { flightMs, splashMs, type Toss } from "@/lib/office/world";

export function Mandarin({
  toss,
  offset,
  reduced,
}: {
  toss: Toss;
  offset: number;
  reduced: boolean;
}) {
  const fruit = useRef<Group>(null);
  const sparks = useRef<Group>(null);
  const { from, to, started } = toss;
  const height = 0.23;
  useFrame(() => {
    const elapsed = Date.now() + offset - started;
    const t = reduced ? 1 : Math.min(1, Math.max(0, elapsed / flightMs));
    const flight = fruit.current!;
    flight.visible = elapsed >= 0 && elapsed < flightMs;
    if (flight.visible) {
      const y =
        1.36 + (height - 1.36) * t + 13 * (flightMs / 1000) ** 2 * t * (1 - t);
      flight.position.set(
        from.x + (to.x - from.x) * t,
        y,
        from.z + (to.z - from.z) * t,
      );
      flight.rotation.z = t * Math.PI * 2;
    }
    const impact = (elapsed - flightMs) / splashMs;
    sparks.current!.visible = impact >= 0 && impact < 1;
    if (sparks.current!.visible) {
      sparks.current!.children.forEach((piece, i) => {
        const a = i * 2.4;
        const u = reduced ? 0.28 : impact;
        piece.position.set(
          Math.sin(a) * u,
          1.8 * u - 2.2 * u * u,
          Math.cos(a) * u,
        );
        piece.scale.setScalar(1 - impact);
      });
    }
  });
  return (
    <>
      <group ref={fruit} visible={false}>
        <mesh>
          <boxGeometry args={[0.62, 0.43, 0.53]} />
          <meshBasicMaterial color={0xff870d} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.47, 0.55, 0.57]} />
          <meshBasicMaterial color={0xffaf13} />
        </mesh>
        <mesh position={[0.13, 0.33, 0]} rotation={[0, 0, 0.45]}>
          <boxGeometry args={[0.37, 0.13, 0.17]} />
          <meshBasicMaterial color={0x76bb30} />
        </mesh>
      </group>
      <group ref={sparks} position={[to.x, height, to.z]} visible={false}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} rotation={[i, 0, i]}>
            <boxGeometry args={[0.2, 0.23, 0.17]} />
            <meshBasicMaterial color={i % 2 ? "#ff921c" : "#ffda49"} />
          </mesh>
        ))}
      </group>
    </>
  );
}
