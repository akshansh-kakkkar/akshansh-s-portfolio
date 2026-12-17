"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { shaderMaterial } from "@react-three/drei";
import { useMemo, useRef, useEffect } from "react";
import * as T from "three";

class Strand extends T.Curve<T.Vector3> {
  constructor(readonly index: number) {
    super();
  }
  getPoint(t: number) {
    const a = t * Math.PI * 2,
      s = Math.sin,
      c = Math.cos;
    if (this.index === 1)
      return new T.Vector3(2.5 * c(a), 1.7 * s(2 * a), 1.4 * s(a));
    if (this.index === 2)
      return new T.Vector3(2.25 * c(a), 2.25 * s(a), 1.35 * s(a * 4));
    return new T.Vector3(
      s(a) + 2 * s(2 * a),
      c(a) - 2 * c(2 * a),
      -1.24 * s(3 * a),
    );
  }
}
const Cobalt = shaderMaterial(
  {},
  `
 varying vec3 n; varying vec3 tangentDir; varying float phase; varying float shade;
 attribute float ao;attribute vec3 along;
 void main(){phase=uv.x*136.;shade=ao;n=normalMatrix*normal;tangentDir=normalMatrix*along;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,
  `
 varying vec3 n; varying vec3 tangentDir; varying float phase; varying float shade;
 void main(){
 float wave=phase*6.283185;
 float amount=1.-smoothstep(.24,.7,fwidth(phase));
 vec3 N=normalize(n+amount*normalize(tangentDir)*sin(wave)*.75);
 vec3 L=normalize(vec3(-.44,.76,.54));
 float diffuse=max(0.,dot(N,L));
 float gleam=pow(max(0.,dot(N,normalize(L+vec3(0,0,1)))),14.);
 float edge=pow(1.-abs(normalize(n).z),3.);
 float rib=mix(.83,.84+.16*cos(wave),amount);
 vec3 col=mix(vec3(.014,.019,.30),vec3(.095,.25,1.25),.32+.68*diffuse);
 col+=vec3(.42,.49,.64)*gleam+vec3(.17,.26,.52)*edge;
 col*=rib*shade;
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.046;
 gl_FragColor=vec4(col,1.);
 }`,
);
function Object3D({ index }: { index: number }) {
  const ref = useRef<T.Mesh>(null);
  const material = useMemo(() => new Cobalt(), []);
  useEffect(() => () => material.dispose(), [material]);
  const geo = useMemo(() => {
    const curve = new Strand(index),
      tube = new T.TubeGeometry(curve, 408, 0.84, 56, true);
    const ao = [],
      along = [],
      points = curve.getSpacedPoints(80);
    for (let i = 0; i <= 408; i++) {
      const center = curve.getPointAt(i / 408);
      let shadow = 0;
      for (const p of points)
        if (p.distanceTo(center) > 1.8)
          shadow +=
            Math.exp(-p.distanceTo(center) * 1.28) *
            (1 + Math.max(0, p.z - center.z));
      for (let j = 0; j <= 56; j++) {
        ao.push(Math.max(0.38, 1.19 - shadow * 0.25));
        along.push(...tube.tangents[i].toArray());
      }
    }
    tube.setAttribute("ao", new T.Float32BufferAttribute(ao, 1));
    tube.setAttribute("along", new T.Float32BufferAttribute(along, 3));
    tube.center();
    return tube;
  }, [index]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ pointer, clock }, dt) => {
    const o = ref.current!,
      t = clock.elapsedTime;
    o.rotation.x = T.MathUtils.damp(
      o.rotation.x,
      -0.22 - pointer.y * 0.44 + Math.sin(t * 0.65) * 0.09,
      5,
      dt,
    );
    o.rotation.y = T.MathUtils.damp(
      o.rotation.y,
      0.32 + pointer.x * 0.6 + Math.sin(t * 0.53) * 0.13,
      5,
      dt,
    );
    o.rotation.z = -0.36 + Math.sin(t * 0.36) * 0.12;
  });
  return (
    <mesh geometry={geo} ref={ref}>
      <primitive object={material} attach="material" />
    </mesh>
  );
}
export default function Sculpture({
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
      dpr={[1, 1.55]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 14], fov: 32 }}
      gl={{
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: process.env.NODE_ENV === "development",
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => ready(false), {
          once: true,
        });
        requestAnimationFrame(() => ready(true));
      }}
    >
      <Object3D index={index} />
    </Canvas>
  );
}
