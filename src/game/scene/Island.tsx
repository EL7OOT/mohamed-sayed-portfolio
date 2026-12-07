import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useNavStore } from "@/game/state";
import {
  buildTerrainGeometry,
  noise2,
  terrainHeight,
  ISLAND_TOP_RADIUS,
  PLATEAU_HEIGHTS,
} from "./Terrain";
import { makeRockTexture } from "./textures";
import type { Quality } from "./World";

/** Deterministic RNG so scatter placement is identical on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Glowing energy vein between two points on the island underside. */
function Vein({
  from,
  to,
  color,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
}) {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const l = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
    return { mid: a.clone().add(b).multiplyScalar(0.5), quat: q, len: l };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.035, 0.05, len, 5]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.55}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

const VEINS: Array<{
  from: [number, number, number];
  to: [number, number, number];
  color: string;
}> = [
  { from: [5.5, -1.4, 0.4], to: [0.9, -12.8, 0.6], color: "#5ea0ff" },
  { from: [-3.2, -1.6, 4.6], to: [-0.6, -11.8, 0.9], color: "#9a7bff" },
  { from: [1.4, -1.6, -5.2], to: [0.4, -12.4, -0.7], color: "#67e8f9" },
];

/** Jagged rock cone forming the island's underside. */
function buildUndersideGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(ISLAND_TOP_RADIUS + 0.1, 13.5, 11, 7);
  geo.rotateX(Math.PI); // apex down
  geo.translate(0, -7.55, 0); // base rim just under the terrain edge
  const pos = geo.attributes["position"] as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.05) continue;
    const a = Math.atan2(z, x);
    const f = 1 + (noise2(a * 1.4 + 3.1, y * 0.35) - 0.5) * 0.42;
    pos.setX(i, x * f);
    pos.setZ(i, z * f);
    pos.setY(i, y + (noise2(a * 2.2, y * 0.5 + 9) - 0.5) * 0.5);
  }
  geo.computeVertexNormals();
  return geo;
}

/** A small floating island: rocky top plateau with a tapered underside. */
function Islet({
  position,
  scale = 1,
  tex,
  bob = true,
}: {
  position: [number, number, number];
  scale?: number;
  tex: THREE.Texture;
  bob?: boolean;
}) {
  const g = useRef<THREE.Group>(null);
  const phase = useMemo(() => noise2(position[0], position[2]) * Math.PI * 2, [position]);

  useFrame((state) => {
    if (!bob || useNavStore.getState().reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (g.current) {
      g.current.position.y = position[1] + Math.sin(t * 0.35 + phase) * 0.3;
      g.current.rotation.y = Math.sin(t * 0.15 + phase) * 0.05;
    }
  });

  return (
    <group ref={g} position={position} scale={scale}>
      <mesh>
        <cylinderGeometry args={[2.3, 1.5, 0.9, 9, 1]} />
        <meshStandardMaterial map={tex} flatShading roughness={0.95} metalness={0.05} />
      </mesh>
      <mesh position={[0, -1.4, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[1.55, 2.4, 8]} />
        <meshStandardMaterial map={tex} flatShading roughness={1} />
      </mesh>
      {/* Surface detail: boulder + relay beacon */}
      <mesh position={[0.9, 0.75, 0.4]} rotation={[0.4, 0.9, 0.2]} scale={0.55}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial map={tex} flatShading roughness={1} />
      </mesh>
      <mesh position={[-0.8, 0.95, -0.3]}>
        <cylinderGeometry args={[0.06, 0.06, 1.1, 5]} />
        <meshStandardMaterial color="#0e1526" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[-0.8, 1.55, -0.3]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshBasicMaterial color="#67e8f9" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Distant background island: reads as a silhouette through the fog. */
function FarIsland({
  position,
  scale,
}: {
  position: [number, number, number];
  scale: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <cylinderGeometry args={[5.5, 3.4, 1.6, 8, 1]} />
        <meshStandardMaterial color="#141a2c" roughness={1} />
      </mesh>
      <mesh position={[0, -3.4, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[3.5, 6.4, 8]} />
        <meshStandardMaterial color="#101627" roughness={1} />
      </mesh>
      <mesh position={[0, 1.4, 0]} rotation-y={0.7} scale={1.8}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#141a2c" flatShading roughness={1} />
      </mesh>
    </group>
  );
}

/** Fixed, deterministic scatter of debris rocks drifting below. */
const DEBRIS: Array<[number, number, number, number]> = [
  [-15, -4.5, 7, 1.5],
  [14, -6, -8, 1.2],
  [-10, -8, -11, 1.9],
  [11, -2.5, 12, 1.0],
  [-17, 2, -4, 0.8],
  [7, -10, -13, 1.4],
  [-19, -7.5, 9, 2.3],
  [18, -9, -4, 1.7],
  [-6, -11.5, 15, 1.3],
  [4, -7, -17, 2.1],
  [-14, -10, -6, 1.1],
  [15, -4.5, 5, 0.9],
];

/** Edge light pylons at mid-bearing angles, planted on the terrain. */
const PYLONS: Array<[number, number]> = [
  [6.6, -7.4],
  [-8.6, -5.2],
  [-3.2, 9.0],
  [8.9, 3.6],
];

export function Island({ quality = "high" }: { quality?: Quality }) {
  const tex = useMemo(() => makeRockTexture(), []);
  const high = quality === "high";

  const terrainGeo = useMemo(() => buildTerrainGeometry(), []);
  const undersideGeo = useMemo(() => buildUndersideGeometry(), []);

  const hangingRocks = useMemo(() => {
    const rand = mulberry32(7);
    return Array.from({ length: high ? 7 : 4 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + rand() * 0.5;
      const r = 4.5 + rand() * 4.5;
      return {
        pos: [Math.cos(a) * r, -6.5 - rand() * 2.5, Math.sin(a) * r] as [number, number, number],
        rot: [rand() * 0.4, rand() * Math.PI, rand() * 0.4] as [number, number, number],
        s: 0.55 + rand() * 0.85,
      };
    });
  }, [high]);

  const islets = useMemo(
    () =>
      [
        [17.5, -3.2, 9.5, 1.1],
        [-19.5, 4.2, 8.5, 0.95],
        [15.5, 6.5, -13, 0.85],
        [-19, -6.5, -21, 1.05],
        [10, 10.5, -19, 0.7],
      ] as Array<[number, number, number, number]>,
    [],
  );

  const pylonLights = useMemo(() => {
    const rand = mulberry32(21);
    return PYLONS.map(([x, z]) => ({
      pos: [x, terrainHeight(x, z), z] as [number, number, number],
      color: rand() < 0.5 ? "#5ea0ff" : "#9a7bff",
    }));
  }, []);

  const plazaY = PLATEAU_HEIGHTS.launch;

  /** Deterministic surface boulders, clear of every landing pad and the plaza. */
  const boulders = useMemo(() => {
    const spots: Array<[number, number]> = [
      [5.6, -2.6],
      [-5.1, 3.9],
      [1.9, -7.4],
      [-7.2, -1.8],
      [7.8, 3.4],
      [-2.6, 6.4],
    ];
    const rand = mulberry32(33);
    return spots.map(([x, z]) => ({
      pos: [x, terrainHeight(x, z), z] as [number, number, number],
      rot: [rand() * 0.5, rand() * Math.PI, rand() * 0.5] as [number, number, number],
      s: 0.22 + rand() * 0.3,
    }));
  }, []);

  return (
    <group>
      {/* Main island terrain */}
      <mesh geometry={terrainGeo}>
        <meshStandardMaterial vertexColors flatShading roughness={0.96} metalness={0.04} />
      </mesh>

      {/* Central plaza platform */}
      <mesh position={[0, plazaY + 0.08, 0]}>
        <cylinderGeometry args={[2.7, 2.9, 0.28, 6]} />
        <meshStandardMaterial color="#101a30" metalness={0.5} roughness={0.45} />
      </mesh>
      {/* Surface boulders for rocky detail */}
      {boulders.map((b, i) => (
        <mesh key={`boulder-${i}`} position={b.pos} rotation={b.rot} scale={b.s}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial map={tex} flatShading roughness={1} />
        </mesh>
      ))}

      {/* Island underside: jagged inverted rock mass */}
      <mesh geometry={undersideGeo}>
        <meshStandardMaterial map={tex} flatShading roughness={1} metalness={0} />
      </mesh>
      {hangingRocks.map((s, i) => (
        <mesh key={`hang-${i}`} position={s.pos} rotation={s.rot} scale={s.s}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial map={tex} flatShading roughness={1} />
        </mesh>
      ))}
      {VEINS.map((v, i) => (
        <Vein key={`vein-${i}`} {...v} />
      ))}

      {/* Edge light pylons */}
      {pylonLights.map((p, i) => (
        <group key={`pylon-${i}`} position={p.pos}>
          <mesh position={[0, 0.75, 0]}>
            <boxGeometry args={[0.16, 1.5, 0.16]} />
            <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.58, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color={p.color} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Secondary floating islands */}
      {(high ? islets : islets.slice(0, 3)).map(([x, y, z, s], i) => (
        <Islet key={`islet-${i}`} position={[x, y, z]} scale={s} tex={tex} />
      ))}

      {/* Distant background islands (atmospheric silhouettes) */}
      {high && (
        <>
          <FarIsland position={[70, 9, -80]} scale={4.5} />
          <FarIsland position={[-85, 13, 60]} scale={5} />
          <FarIsland position={[55, -12, 95]} scale={3.5} />
        </>
      )}

      {/* Debris rocks drifting below */}
      {(high ? DEBRIS : DEBRIS.slice(0, 6)).map(([x, y, z, s], i) => (
        <mesh key={`debris-${i}`} position={[x, y, z]} rotation={[i * 0.9, i * 1.3, i * 0.5]} scale={s}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial map={tex} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
