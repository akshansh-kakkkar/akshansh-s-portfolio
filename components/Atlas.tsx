"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils, Vector3, type Group } from "three";
import { mesh } from "topojson-client";
import type { Topology } from "topojson-specification";
import raw from "world-atlas/land-110m.json";
const world = raw as unknown as Topology;
const rad = Math.PI / 180;
function xyz(lat: number, lon: number, r: number) {
  return new Vector3(
    Math.sin(lon * rad) * Math.cos(lat * rad),
    Math.sin(lat * rad),
    Math.cos(lon * rad) * Math.cos(lat * rad),
  ).multiplyScalar(r);
}
const points: number[] = [];
for (const line of mesh(world).coordinates) {
  for (let j = 1; j < line.length; j++)
    for (const [x, y] of [line[j - 1], line[j]])
      points.push(...xyz(y, x, 1.008).toArray());
}
const coast = new Float32Array(points);
export type Place = { title: string; lat: number; lon: number };
function Earth({ places, index }: { places: Place[]; index: number }) {
  const globe = useRef<Group>(null),
    latitude = useRef<Group>(null);
  useFrame(({ pointer }, dt) => {
    if (!globe.current || !latitude.current) return;
    const active = places[index];
    globe.current.rotation.y = MathUtils.damp(
      globe.current.rotation.y,
      -active.lon * rad + pointer.x * 0.52,
      4,
      dt,
    );
    latitude.current.rotation.x = MathUtils.damp(
      latitude.current.rotation.x,
      active.lat * rad - pointer.y * 0.35,
      4,
      dt,
    );
  });
  return (
    <group ref={latitude}>
      <group ref={globe}>
        <mesh>
          <sphereGeometry args={[1, 64, 40]} />
          <meshStandardMaterial color="#284b56" roughness={1} />
        </mesh>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[coast, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#ffedbe" />
        </lineSegments>
        {places.map(({ lat, lon }, i) => (
          <mesh key={i} position={xyz(lat, lon, 1.02)}>
            <sphereGeometry args={[i === index ? 0.045 : 0.024, 18, 12]} />
            <meshBasicMaterial color={i === index ? "#ff5020" : "#ffdb70"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
export default function Atlas({
  places,
  index,
  active,
  ready,
}: {
  places: Place[];
  index: number;
  active: boolean;
  ready: (ok: boolean) => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 43 }}
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => ready(false), {
          once: true,
        });
        ready(true);
      }}
    >
      <ambientLight intensity={1.4} />
      <directionalLight intensity={3} position={[-4, 4, 3]} />
      <Earth places={places} index={index} />
    </Canvas>
  );
}
