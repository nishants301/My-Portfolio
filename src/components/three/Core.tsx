"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * The computational core.
 *
 * A layered procedural artifact rather than a planet: a shader-shaded inner
 * shell, a wireframe cage, three inclined orbital rings carrying instanced
 * nodes, chords drawn between nodes, and a sparse particle halo.
 *
 * Everything is generated in code — no models are downloaded. Geometry counts
 * scale down on low-core devices, and the whole scene is mounted only when it
 * is both visible and supported (see CoreScene).
 */

const fresnelVert = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying float vNoise;

  void main() {
    vec3 p = position;

    // Layered trig displacement. Cheap next to real noise, and at this
    // amplitude the difference is not visible.
    float t = uTime * 0.35;
    float n =
        sin(p.x * 3.1 + t) * 0.5
      + sin(p.y * 2.7 - t * 1.2) * 0.35
      + sin(p.z * 3.4 + t * 0.9) * 0.3;
    vNoise = n;

    // The shell tightens as the visitor scrolls away from the hero.
    p += normal * n * (0.06 - uScroll * 0.03);

    vec4 world = modelMatrix * vec4(p, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fresnelFrag = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uRim;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying float vNoise;

  void main() {
    // Rim light: the accent only ever appears at grazing angles, which is what
    // keeps a single saturated colour from taking over the frame.
    float f = pow(1.0 - clamp(dot(normalize(vNormalW), normalize(vViewDir)), 0.0, 1.0), 4.2);
    vec3 col = mix(uBase, uRim, f * 0.5);
    // Faint interior structure so the body is not a dead silhouette.
    col += uRim * max(vNoise, 0.0) * 0.012;
    gl_FragColor = vec4(col, 0.72);
  }
`;

type Props = { quality: "high" | "low"; scrollRef: React.MutableRefObject<number> };

export default function Core({ quality, scrollRef }: Props) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const cage = useRef<THREE.LineSegments>(null);
  const rings = useRef<THREE.Group>(null);
  const nodes = useRef<THREE.InstancedMesh>(null);
  const halo = useRef<THREE.Points>(null);

  const { viewport } = useThree();
  const pointer = useRef(new THREE.Vector2());
  const target = useRef(new THREE.Vector2());

  const NODE_COUNT = quality === "high" ? 36 : 18;
  const HALO_COUNT = quality === "high" ? 900 : 350;
  const DETAIL = quality === "high" ? 2 : 1;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uBase: { value: new THREE.Color("#0c0c08") },
      uRim: { value: new THREE.Color("#c8f751") },
    }),
    []
  );

  // Orbit definitions: radius, inclination, speed.
  const orbits = useMemo(
    () => [
      { r: 1.72, tilt: 0.0, speed: 0.22 },
      { r: 2.08, tilt: 1.1, speed: -0.16 },
      { r: 2.42, tilt: -0.7, speed: 0.12 },
    ],
    []
  );

  /** Node placement, precomputed so the frame loop only writes matrices. */
  const nodePlan = useMemo(
    () =>
      Array.from({ length: NODE_COUNT }, (_, i) => {
        const o = orbits[i % orbits.length];
        return { orbit: o, phase: (i / NODE_COUNT) * Math.PI * 2 * 3, scale: 0.035 + Math.random() * 0.045 };
      }),
    [NODE_COUNT, orbits]
  );

  const haloGeom = useMemo(() => {
    const pos = new Float32Array(HALO_COUNT * 3);
    for (let i = 0; i < HALO_COUNT; i++) {
      // Shell distribution, biased outward so the centre stays readable.
      const r = 2.7 + Math.pow(Math.random(), 0.6) * 2.6;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      pos[i * 3 + 1] = Math.cos(ph) * r * 0.7;
      pos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [HALO_COUNT]);

  const cageGeom = useMemo(
    () => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.46, 1)),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scroll = scrollRef.current;

    uniforms.uTime.value = t;
    uniforms.uScroll.value = scroll;

    // Pointer parallax, damped. Rotation only — moving the camera fights the
    // scroll-linked composition.
    target.current.set(state.pointer.x, state.pointer.y);
    pointer.current.lerp(target.current, 1 - Math.pow(0.0015, d));

    if (group.current) {
      group.current.rotation.y += d * 0.12;
      group.current.rotation.x = pointer.current.y * 0.18;
      group.current.rotation.z = pointer.current.x * 0.08;
      // Scroll pulls the whole artifact back and up, handing off to the page.
      group.current.position.z = -scroll * 3.2;
      group.current.position.y = scroll * 0.9;
      const s = 1 - scroll * 0.18;
      group.current.scale.setScalar(Math.max(0.4, s));
    }

    if (cage.current) cage.current.rotation.y -= d * 0.3;
    if (halo.current) halo.current.rotation.y += d * 0.04;

    if (rings.current) {
      rings.current.children.forEach((ring, i) => {
        ring.rotation.z += d * orbits[i % orbits.length].speed * 0.5;
      });
    }

    // Walk the nodes around their orbits.
    if (nodes.current) {
      nodePlan.forEach((n, i) => {
        const a = n.phase + t * n.orbit.speed;
        const x = Math.cos(a) * n.orbit.r;
        const z = Math.sin(a) * n.orbit.r;
        dummy.position.set(x, Math.sin(a * 1.5) * Math.sin(n.orbit.tilt) * n.orbit.r * 0.35, z);
        dummy.rotation.set(0, -a, n.orbit.tilt);
        dummy.scale.setScalar(n.scale);
        dummy.updateMatrix();
        nodes.current!.setMatrixAt(i, dummy.matrix);
      });
      nodes.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Keep the artifact proportional on narrow viewports.
  const fit = Math.min(1, viewport.width / 9);

  return (
    <group ref={group} scale={fit}>
      {/* Lighting: one key, one accent rim, low ambient. */}
      <ambientLight intensity={0.18} />
      <directionalLight position={[4, 6, 4]} intensity={0.75} color="#fff6e2" />
      <pointLight position={[-5, -2, -4]} intensity={0.8} color="#c8f751" distance={12} />

      {/* Inner shell */}
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.25, DETAIL]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={fresnelVert}
          fragmentShader={fresnelFrag}
          transparent
        />
      </mesh>

      {/* Wireframe cage */}
      <lineSegments ref={cage} geometry={cageGeom}>
        <lineBasicMaterial color="#c8f751" transparent opacity={0.3} />
      </lineSegments>

      {/* Orbital rings */}
      <group ref={rings}>
        {orbits.map((o, i) => (
          <mesh key={i} rotation={[Math.PI / 2 + o.tilt, 0, 0]}>
            <torusGeometry args={[o.r, 0.004, 3, 128]} />
            <meshBasicMaterial
              color="#f2efe8"
              transparent
              opacity={i === 0 ? 0.2 : 0.11}
            />
          </mesh>
        ))}
      </group>

      {/* Instanced orbiting nodes */}
      <instancedMesh ref={nodes} args={[undefined, undefined, NODE_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#e8e4d8"
          emissive="#c8f751"
          emissiveIntensity={0.35}
          roughness={0.35}
          metalness={0.6}
        />
      </instancedMesh>

      {/* Particle halo */}
      <points ref={halo} geometry={haloGeom}>
        <pointsMaterial
          size={0.022}
          color="#f2efe8"
          transparent
          opacity={0.5}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
