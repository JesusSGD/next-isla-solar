"use client";
import * as THREE from "three";
import { falls } from "./terrain";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

function Turbine({
  x,
  z,
  h,
  reduced,
}: {
  x: number;
  z: number;
  h: number;
  reduced: boolean;
}) {
  const rotor = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!reduced) rotor.current!.rotation.z = clock.elapsedTime * 0.42 + x;
  });
  return (
    <group position={[x, 0, z]} rotation={[0, 0.52, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.21, h, 8]} />
        <meshLambertMaterial color={0xfef6dc} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.27, 0.37, 0.8, 8]} />
        <meshLambertMaterial color={0x156d63} />
      </mesh>
      <mesh position={[0, h, 0]}>
        <boxGeometry args={[0.49, 0.43, 0.89]} />
        <meshLambertMaterial color={0xfff8e4} />
      </mesh>
      <group position={[0, h, 0.49]} ref={rotor}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh position={[0, 0.97, 0]} rotation={[0, 0.19, 0]} castShadow>
              <cylinderGeometry args={[0.074, 0.202, 1.78, 4]} />
              <meshLambertMaterial color={0xfff7dd} />
            </mesh>
            <mesh position={[0, 1.89, 0]}>
              <boxGeometry args={[0.126, 0.24, 0.115]} />
              <meshLambertMaterial color={0xf59237} />
            </mesh>
          </group>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.29, 0.34, 8]} />
          <meshLambertMaterial color={0xee9131} />
        </mesh>
      </group>
    </group>
  );
}

function Falls({
  x,
  z,
  angle,
  reduced,
}: {
  x: number;
  z: number;
  angle: number;
  reduced: boolean;
}) {
  const foam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!reduced)
      foam.current!.children.forEach((drop, i) => {
        const distance = (clock.elapsedTime * 0.73 + i * 0.382) % 1;
        drop.position.y = -0.1 - 4.87 * distance * distance;
      });
  });
  return (
    <group ref={foam} position={[x, 0, z]} rotation={[0, angle, 0]}>
      {Array.from({ length: 17 }, (_, i) => (
        <mesh key={i} position={[0.78 * Math.sin(i * 3.55), -i * 0.18, 0.18]}>
          <boxGeometry args={[0.056, 0.14 + 0.14 * (i % 3), 0.036]} />
          <meshBasicMaterial color={0xdcffff} />
        </mesh>
      ))}
    </group>
  );
}

export function Power({ reduced }: { reduced: boolean }) {
  return (
    <>
      <Turbine x={0.54} z={19.8} h={6.8} reduced={reduced} />
      <Turbine x={24.55} z={4.65} h={7.43} reduced={reduced} />
      {falls.map((fall) => (
        <Falls key={fall.x} {...fall} reduced={reduced} />
      ))}
    </>
  );
}
