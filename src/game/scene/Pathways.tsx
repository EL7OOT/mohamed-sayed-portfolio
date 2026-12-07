import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DESTINATIONS, type DestinationId } from "@/portfolio/data";
import { PLATEAU_HEIGHTS } from "./Terrain";
import { useNavStore } from "@/game/state";
import type { Quality } from "./World";

/**
 * Energy pulse that travels along a ground path only while its
 * destination is selected — subtle, and never permanently lit.
 */
function PathPulse({
  curve,
  destId,
  color,
}: {
  curve: THREE.CatmullRomCurve3;
  destId: DestinationId;
  color: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const s = useNavStore.getState();
    const active = s.activeDest === destId && !s.reducedMotion;
    m.visible = active;
    if (!active) return;
    const t = (state.clock.elapsedTime * 0.3) % 1;
    m.position.copy(curve.getPoint(t));
    m.position.y += 0.05;
  });
  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[0.07, 8, 8]} />
      <meshBasicMaterial
        color={color}
        toneMapped={false}
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Physical bridges from the central plaza to each destination pad, each
 * carrying a thin ground energy line along its deck toward the destination
 * entrance, plus a short launch path across the plaza to the HQ entrance.
 * A soft conduit still runs beneath every deck.
 */
export function Pathways({ quality = "high" }: { quality?: Quality }) {
  const bridges = useMemo(() => {
    const planks = quality === "high" ? 34 : 22;
    return DESTINATIONS.filter((d) => d.id !== "launch").map((d) => {
      const [px, , pz] = d.portal;
      // The deck starts at the plaza rim and lands on the pad's front edge,
      // leaving the landmark itself clear.
      const len = Math.hypot(px, pz) || 1;
      const ux = px / len;
      const uz = pz / len;
      const start = new THREE.Vector3(ux * 2.7, PLATEAU_HEIGHTS.launch + 0.3, uz * 2.7);
      const end = new THREE.Vector3(px - ux * 2.9, PLATEAU_HEIGHTS[d.id] + 0.34, pz - uz * 2.9);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 1.15;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);

      // Deck: instanced planks following the curve (yaw only, gentle steps).
      const deckGeo = new THREE.BoxGeometry(1.14, 0.09, 0.52);
      const deckMat = new THREE.MeshStandardMaterial({
        color: "#131b30",
        metalness: 0.55,
        roughness: 0.4,
      });
      const deck = new THREE.InstancedMesh(deckGeo, deckMat, planks);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const one = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < planks; i++) {
        const t = i / (planks - 1);
        const p = curve.getPoint(t);
        const tan = curve.getTangent(t);
        e.set(0, Math.atan2(tan.x, tan.z), 0);
        q.setFromEuler(e);
        m.compose(p, q, one);
        deck.setMatrixAt(i, m);
      }

      // Railing lights alternating along both edges.
      const lightCount = Math.floor(planks / 3);
      const lightGeo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
      const lightMat = new THREE.MeshBasicMaterial({
        color: d.color,
        toneMapped: false,
      });
      const lights = new THREE.InstancedMesh(lightGeo, lightMat, lightCount);
      for (let i = 0; i < lightCount; i++) {
        const t = (i + 0.5) / lightCount;
        const p = curve.getPoint(t);
        const tan = curve.getTangent(t);
        const side = i % 2 === 0 ? 1 : -1;
        const right = new THREE.Vector3(tan.z, 0, -tan.x).normalize();
        p.addScaledVector(right, 0.62 * side);
        p.y += 0.16;
        e.set(0, Math.atan2(tan.x, tan.z), 0);
        q.setFromEuler(e);
        m.compose(p, q, one);
        lights.setMatrixAt(i, m);
      }

      // Energy conduit beneath the deck.
      const conduit = new THREE.TubeGeometry(curve, 32, 0.022, 5, false);

      // Ground energy line: a thin tube riding just above the deck centre,
      // leading from the plaza to the destination entrance.
      const lineCurve = new THREE.CatmullRomCurve3(
        curve.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y + 0.07, p.z)),
      );
      const line = new THREE.TubeGeometry(lineCurve, 48, 0.014, 5, false);

      return { deck, lights, conduit, line, lineCurve, color: d.color, id: d.id };
    });
  }, [quality]);

  const launchPath = useMemo(() => {
    const y = PLATEAU_HEIGHTS.launch;
    const lineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, y + 0.05, 3.2),
      new THREE.Vector3(0, y + 0.2, 2.6),
    ]);
    const line = new THREE.TubeGeometry(lineCurve, 8, 0.014, 5, false);
    return { line, lineCurve };
  }, []);

  return (
    <group>
      {bridges.map(({ deck, lights, conduit, line, lineCurve, color, id }, i) => (
        <group key={i}>
          <primitive object={deck} />
          <primitive object={lights} />
          {/* Ground energy line along the deck */}
          <mesh geometry={line}>
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.38}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh geometry={conduit}>
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.2}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <PathPulse curve={lineCurve} destId={id} color={color} />
        </group>
      ))}
      {/* Launch path across the plaza to the HQ entrance */}
      <mesh geometry={launchPath.line}>
        <meshBasicMaterial
          color="#5ea0ff"
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <PathPulse curve={launchPath.lineCurve} destId="launch" color="#5ea0ff" />
    </group>
  );
}
