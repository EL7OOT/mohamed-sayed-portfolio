import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useNavStore } from "@/game/state";
import type { Quality } from "./World";
import { makeRoundPointMaterial, syncRoundPoints } from "./roundPoints";

/** Atmospheric particles drifting around the island. */
export function Particles({ quality }: { quality: Quality }) {
  const ref = useRef<THREE.Points>(null);
  const count = quality === "high" ? 850 : 280;

  const material = useMemo(() => makeRoundPointMaterial({ attenuate: true, opacity: 0.75 }), []);

  const { positions, colors, sizes, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count).fill(0.3);
    const phases = new Float32Array(count);
    const blue = new THREE.Color("#6ea8ff");
    const violet = new THREE.Color("#a07bff");
    for (let i = 0; i < count; i++) {
      // Shell around the island: radius 13..55, biased upward.
      const r = 13 + Math.random() * 42;
      const theta = Math.random() * Math.PI * 2;
      const y = -8 + Math.random() * 34;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
      const c = Math.random() < 0.7 ? blue : violet;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, colors, sizes, phases };
  }, [count]);

  useFrame((state, delta) => {
    syncRoundPoints(material, state.gl, 0);
    const { reducedMotion } = useNavStore.getState();
    if (reducedMotion) return;
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.05) * 0.012;
  });

  return (
    <points ref={ref} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}
