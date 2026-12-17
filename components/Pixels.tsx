"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Instances, Instance } from "@react-three/drei";
import { useRef } from "react";
import { MathUtils, type Group } from "three";
export const designs = [
  ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
  ["0001000", "0011100", "1111111", "0111110", "0110110", "0100010"],
  ["0100010", "0010100", "0111110", "1101011", "1111111", "0100010"],
];
function Bits({ index }: { index: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ pointer, clock }, dt) => {
    const g = ref.current!,
      t = clock.elapsedTime;
    g.rotation.y = MathUtils.damp(
      g.rotation.y,
      -0.28 + pointer.x * 0.8 + Math.sin(t * 1.4) * 0.25,
      6,
      dt,
    );
    g.rotation.x = MathUtils.damp(g.rotation.x, 0.14 - pointer.y * 0.6, 6, dt);
    g.scale.setScalar(1 + Math.sin(t * 3.6) * 0.04);
  });
  return (
    <group ref={ref}>
      <Instances limit={42}>
        <boxGeometry args={[1.003, 1.003, 1.45]} />
        <meshStandardMaterial
          color={["#ff3c17", "#ffb807", "#538655"][index]}
        />
        {designs[index].flatMap((row, y) =>
          [...row].map((v, x) =>
            v === "1" ? (
              <Instance key={y * 7 + x} position={[x - 3, 2.5 - y, 0]} />
            ) : null,
          ),
        )}
      </Instances>
    </group>
  );
}
export default function Pixels({
  index,
  active,
  ready,
}: {
  index: number;
  active: boolean;
  ready: (ok: boolean) => void;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 12], fov: 43 }}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => ready(false), {
          once: true,
        });
        ready(true);
      }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[-2, 5, 6]} intensity={3} />
      <Bits index={index} />
    </Canvas>
  );
}
