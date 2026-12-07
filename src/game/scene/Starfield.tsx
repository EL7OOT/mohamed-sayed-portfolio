import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useNavStore } from "@/game/state";
import { makeRoundPointMaterial, syncRoundPoints } from "./roundPoints";

/** Background stars drawn as round, pixel-ratio-aware dots. */
export function Starfield({ count, radius = 140, depth = 60 }: { count: number; radius?: number; depth?: number }) {
  const material = useMemo(() => makeRoundPointMaterial({ attenuate: false, opacity: 0.9, twinkle: 0.35 }), []);

  const { positions, colors, sizes, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = radius + Math.random() * depth;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      c.setHSL(0.62, 0.25, 0.55 + Math.random() * 0.4);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = 1.1 + Math.random() * 1.5; // CSS pixels
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, colors, sizes, phases };
  }, [count, radius, depth]);

  useFrame((state) => {
    const t = useNavStore.getState().reducedMotion ? 0 : state.clock.elapsedTime * 0.6;
    syncRoundPoints(material, state.gl, t);
  });

  return (
    <points material={material} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}
