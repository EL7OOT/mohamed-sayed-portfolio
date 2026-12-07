import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { DESTINATIONS, SKILLS, type Destination } from "@/portfolio/data";
import { useNavStore } from "@/game/state";
import { audio } from "@/game/audio";
import {
  makeRockTexture,
  makeTextTexture,
  makeGridTexture,
  makeFieldTexture,
  makeDishTexture,
} from "./textures";
import { PLATEAU_HEIGHTS } from "./Terrain";

/* ============================================================
 * Five architectural destinations. Each landmark is a distinct
 * structure whose navigation lives inside the architecture itself:
 * an integrated, illuminated entrance (local +z faces outward,
 * toward the approach bridge and the destination camera) plus a
 * thin ground energy path leading to it.
 * ============================================================ */

/** Holographic signage plate built from a text texture. */
function TextPlate({
  text,
  sub,
  color,
  position,
  rotation = [0, 0, 0],
  size = [3.6, 0.9],
  prominentSubtitle = false,
}: {
  text: string;
  sub?: string;
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number];
  prominentSubtitle?: boolean;
}) {
  const tex = useMemo(() => makeTextTexture(text, sub, color, prominentSubtitle), [text, sub, color, prominentSubtitle]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

/** Thin straight connection line between two local points (no animation). */
function LinkLine({
  from,
  to,
  color = "#5ea0ff",
  opacity = 0.22,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
  opacity?: number;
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
      <cylinderGeometry args={[0.012, 0.012, len, 4]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ---------------- Integrated destination entrances ---------------- */

/** Shared hover/click/active state for a destination's architectural entrance. */
function useEntrance(dest: Destination) {
  const [hovered, setHovered] = useState(false);
  const active = useNavStore((s) => s.activeDest === dest.id);
  const selectDest = useNavStore((s) => s.selectDest);
  const activate = () => {
    audio.blip(dest.id === "contact" || dest.id === "projects" ? 580 : 700);
    selectDest(dest.id);
  };
  const onOver = () => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  };
  const onOut = () => {
    setHovered(false);
    document.body.style.cursor = "";
  };
  return { hovered, active, activate, onOver, onOut };
}

/**
 * An illuminated entrance built into the architecture: dark jambs and
 * lintel (or a curved head) with a thin inner light edge and a lit
 * threshold strip. A transparent plate behind it keeps the click target
 * comfortable. The glow follows hover/selection and never dominates.
 */
function EntranceFrame({
  position,
  width,
  height,
  color,
  glow,
  arch = false,
}: {
  position: [number, number, number];
  width: number;
  height: number;
  color: string;
  glow: number;
  arch?: boolean;
}) {
  return (
    <group position={position}>
      {/* invisible-but-clickable plate so the doorway is easy to hit */}
      <mesh position={[0, height / 2, -0.04]}>
        <planeGeometry args={[width + 0.5, height + 0.35]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`j${s}`} position={[(s * (width + 0.09)) / 2, height / 2, 0]}>
          <boxGeometry args={[0.09, height, 0.14]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      {arch ? (
        <mesh position={[0, height, 0]}>
          <torusGeometry args={[width / 2 + 0.045, 0.035, 8, 24, Math.PI]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} toneMapped={false} />
        </mesh>
      ) : (
        <mesh position={[0, height + 0.045, 0]}>
          <boxGeometry args={[width + 0.27, 0.09, 0.14]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
        </mesh>
      )}
      {[-1, 1].map((s) => (
        <mesh key={`e${s}`} position={[(s * width) / 2, height / 2, 0]}>
          <boxGeometry args={[0.03, height, 0.05]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, height - 0.02, 0]}>
        <boxGeometry args={[width, 0.03, 0.05]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow * 0.8} toneMapped={false} />
      </mesh>
      {/* threshold strip on the ground in front of the door */}
      <mesh position={[0, 0.02, 0.18]}>
        <boxGeometry args={[width, 0.035, 0.3]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow * 0.8} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Numbered destination chip shown while hovering an entrance. */
function EntranceChip({
  dest,
  hovered,
  position,
}: {
  dest: Destination;
  hovered: boolean;
  position: [number, number, number];
}) {
  if (!hovered) return null;
  return (
    <Html center distanceFactor={16} position={position} zIndexRange={[20, 0]}>
      <div className="portal-chip">
        <span className="tech-label block" style={{ fontSize: "0.6rem" }}>
          {String(dest.index + 1).padStart(2, "0")}
        </span>
        <span className="block text-sm font-semibold text-foreground">{dest.name}</span>
        <span className="block text-xs text-muted-foreground">{dest.label}</span>
      </div>
    </Html>
  );
}

/* ---------------- Launch Zone: central headquarters ---------------- */

function LaunchLandmark({ dest }: { dest: Destination }) {
  const e = useEntrance(dest);
  const orb = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (useNavStore.getState().reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (halo.current) halo.current.rotation.z += dt * 0.4;
    if (orb.current) {
      orb.current.scale.setScalar(1 + Math.sin(t * 1.8) * 0.1);
      orb.current.position.y = 7.75 + Math.sin(t * 0.8) * 0.12;
    }
  });
  return (
    <group>
      {/* Entrance steps rising from the plaza onto the podium */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.08 + i * 0.12, 2.15 - i * 0.32]}>
          <boxGeometry args={[2.5 - i * 0.2, 0.1, 0.62]} />
          <meshStandardMaterial color="#131b30" metalness={0.55} roughness={0.4} />
        </mesh>
      ))}
      {/* Podium base */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[1.9, 2.25, 0.9, 8]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Tower shaft */}
      <mesh position={[0, 3.05, 0]}>
        <cylinderGeometry args={[0.78, 1.05, 4.3, 8]} />
        <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Lit window bands wrapping the shaft on three faces */}
      {[2.0, 3.15, 4.3].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.9]}>
            <boxGeometry args={[1.05, 0.14, 0.06]} />
            <meshBasicMaterial color="#7fb2ff" toneMapped={false} />
          </mesh>
          {[0.9, -0.9].map((x) => (
            <mesh key={x} position={[x, y, 0]}>
              <boxGeometry args={[0.06, 0.14, 1.05]} />
              <meshBasicMaterial color="#7fb2ff" toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Integrated identity signage on the shaft */}
      <TextPlate
        text="Mohamed Sayed"
        sub="Software Engineer"
        prominentSubtitle
        color="#aecdff"
        position={[0, 2.6, 1.02]}
        size={[5.4, 1.35]}
      />
      {/* Crown */}
      <mesh position={[0, 5.42, 0]}>
        <cylinderGeometry args={[1.15, 0.95, 0.45, 8]} />
        <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 5.95, 0]}>
        <boxGeometry args={[0.85, 0.75, 0.85]} />
        <meshStandardMaterial color="#182544" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 6.36, 0]}>
        <boxGeometry args={[0.95, 0.06, 0.95]} />
        <meshBasicMaterial color="#5ea0ff" toneMapped={false} />
      </mesh>
      {/* Spire + beacon orb */}
      <mesh position={[0, 7.0, 0]}>
        <cylinderGeometry args={[0.05, 0.1, 1.2, 6]} />
        <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh ref={orb} position={[0, 7.75, 0]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshStandardMaterial
          color="#8fc1ff"
          emissive="#5ea0ff"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
      {/* Halo ring around the shaft */}
      <mesh ref={halo} position={[0, 4.35, 0]} rotation-x={Math.PI / 2 + 0.14}>
        <torusGeometry args={[1.1, 0.045, 8, 48]} />
        <meshStandardMaterial
          color="#5ea0ff"
          emissive="#5ea0ff"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      {/* Flanking command wings with lit window bands */}
      {[-2.2, 2.2].map((x) => (
        <group key={x} position={[x, 0, 0.4]}>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.5, 1.7, 1.35]} />
            <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.32, 0.69]}>
            <boxGeometry args={[1.15, 0.5, 0.03]} />
            <meshBasicMaterial color="#5ea0ff" toneMapped={false} transparent opacity={0.55} />
          </mesh>
          <mesh position={[0, 2.02, 0]}>
            <boxGeometry args={[1.32, 0.08, 1.18]} />
            <meshBasicMaterial color="#5ea0ff" toneMapped={false} />
          </mesh>
          <mesh position={[x > 0 ? 0.45 : -0.45, 2.5, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.8, 5]} />
            <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* Main entrance: illuminated door frame rising from the podium into the tower base */}
      <group onClick={e.activate} onPointerOver={e.onOver} onPointerOut={e.onOut}>
        <EntranceFrame
          position={[0, 1.0, 1.12]}
          width={0.7}
          height={1.2}
          color="#7fb2ff"
          glow={e.active ? 2.4 : e.hovered ? 1.7 : 0.85}
        />
        <mesh position={[0, 1.6, 1.02]}>
          <planeGeometry args={[0.62, 1.12]} />
          <meshBasicMaterial color="#0b1224" transparent opacity={0.85} />
        </mesh>
      </group>
      <EntranceChip dest={dest} hovered={e.hovered} position={[0, 2.75, 1.15]} />
      <pointLight position={[0, 5.2, 1.6]} color="#5ea0ff" intensity={16} distance={16} />
      <pointLight position={[0, 2.2, 1.8]} color="#7fb2ff" intensity={e.active ? 10 : e.hovered ? 6 : 3} distance={7} />
    </group>
  );
}

/* ---------------- About Me: futuristic observatory ---------------- */

function AboutLandmark({ dest }: { dest: Destination }) {
  const e = useEntrance(dest);
  const tex = useMemo(() => makeRockTexture(), []);
  const holo = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (useNavStore.getState().reducedMotion) return;
    if (holo.current) holo.current.rotation.y += Math.min(delta, 0.05) * 0.5;
  });
  return (
    <group position={[0, 0, -0.3]}>
      {/* Elevated viewing platform, two tiers, with approach steps */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[2.15, 2.45, 0.5, 9]} />
        <meshStandardMaterial map={tex} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[1.75, 1.95, 0.35, 9]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.16 + i * 0.14, 2.5 - i * 0.36]}>
          <boxGeometry args={[0.95, 0.1, 0.5]} />
          <meshStandardMaterial color="#131b30" metalness={0.55} roughness={0.4} />
        </mesh>
      ))}
      {/* Observatory drum */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[1.3, 1.45, 0.75, 12]} />
        <meshStandardMaterial color="#1d2a45" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.3, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.31, 0.03, 6, 32]} />
        <meshBasicMaterial color="#5ea0ff" toneMapped={false} transparent opacity={0.6} />
      </mesh>
      {/* Transparent glass dome */}
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[1.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#7fa2e0"
          transparent
          opacity={0.44}
          metalness={0.15}
          roughness={0.1}
          emissive="#2a4a80"
          emissiveIntensity={0.95}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.42, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.3, 0.05, 8, 40]} />
        <meshStandardMaterial
          color="#9a7bff"
          emissive="#9a7bff"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      {/* Detailed telescope visible through the dome */}
      <group position={[0, 1.42, 0]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.13, 0.17, 0.45, 8]} />
          <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.1, 0.62, 0.12]} rotation={[1.0, 0.45, 0.2]}>
          <cylinderGeometry args={[0.13, 0.16, 1.4, 10]} />
          <meshStandardMaterial color="#22314f" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[-0.35, 0.6, -0.18]} rotation={[1.0, 0.45, 0.2]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.1, 1.25, 0.72]} rotation={[1.0, 0.45, 0.2]}>
          <circleGeometry args={[0.13, 12]} />
          <meshBasicMaterial color="#9ad0ff" toneMapped={false} />
        </mesh>
      </group>
      {/* Subtle holographic information rings */}
      <group ref={holo} position={[0, 2.7, 0]}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.48, 0.016, 6, 36]} />
          <meshBasicMaterial color="#8bb4ff" toneMapped={false} transparent opacity={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0.5, 0]}>
          <torusGeometry args={[0.62, 0.012, 6, 36]} />
          <meshBasicMaterial color="#9a7bff" toneMapped={false} transparent opacity={0.2} />
        </mesh>
      </group>
      {/* Supporting annex with lit windows */}
      <mesh position={[-1.85, 0.55, -0.7]}>
        <boxGeometry args={[1.1, 0.78, 0.85]} />
        <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-1.85, 0.62, -0.26]}>
        <boxGeometry args={[0.85, 0.28, 0.03]} />
        <meshBasicMaterial color="#5ea0ff" toneMapped={false} transparent opacity={0.6} />
      </mesh>
      {/* Antenna mast with beacon */}
      <mesh position={[1.75, 1.0, -0.9]}>
        <boxGeometry args={[0.09, 2.0, 0.09]} />
        <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[1.75, 2.1, -0.9]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshBasicMaterial color="#9a7bff" toneMapped={false} />
      </mesh>
      {/* Elegant arched observatory entrance built into the drum */}
      <group onClick={e.activate} onPointerOver={e.onOver} onPointerOut={e.onOut}>
        <EntranceFrame
          position={[0, 0.795, 1.36]}
          width={0.56}
          height={0.26}
          arch
          color="#9a7bff"
          glow={e.active ? 2.4 : e.hovered ? 1.7 : 0.9}
        />
      </group>
      <EntranceChip dest={dest} hovered={e.hovered} position={[0, 2.05, 1.45]} />
      <pointLight position={[0, 2.7, 0]} color="#8bb4ff" intensity={14} distance={12} />
      <pointLight position={[0, 1.9, 0]} color="#9fc6ff" intensity={5} distance={4.5} />
      <pointLight position={[0, 1.2, 1.9]} color="#9a7bff" intensity={e.active ? 8 : e.hovered ? 5 : 2.5} distance={5} />
      <pointLight position={[-1.85, 1.2, -0.2]} color="#9a7bff" intensity={4} distance={6} />
    </group>
  );
}

/* ---------------- Projects: exhibition district ---------------- */

/** Small interactive helper: hall hover/click behave like the portal. */
function useHallInteraction() {
  const selectDest = useNavStore((s) => s.selectDest);
  const active = useNavStore((s) => s.activeDest === "projects");
  const [hovered, setHovered] = useState(false);
  const onOver = () => {
    setHovered(true);
    document.body.style.cursor = "pointer";
  };
  const onOut = () => {
    setHovered(false);
    document.body.style.cursor = "";
  };
  const onClick = () => {
    audio.blip(640);
    selectDest("projects");
  };
  return { hovered, active, onOver, onOut, onClick };
}

/** Evo Events: event gateway with a large display screen and ticket pillars. */
function EvoHall({ z }: { z: number }) {
  const grid = useMemo(() => makeGridTexture("#5ea0ff"), []);
  const h = useHallInteraction();
  return (
    <group position={[2.25, 0, z]} scale={1.08} onClick={h.onClick} onPointerOver={h.onOver} onPointerOut={h.onOut}>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[2.25, 0.2, 1.75]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Entrance pylons + arch */}
      {[-0.72, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.95, 0.6]}>
          <boxGeometry args={[0.2, 1.5, 0.2]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 1.72, 0.6]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.72, 0.06, 8, 24, Math.PI]} />
        <meshStandardMaterial
          color="#5ea0ff"
          emissive="#5ea0ff"
          emissiveIntensity={h.hovered || h.active ? 2.2 : 1.1}
          toneMapped={false}
        />
      </mesh>
      {/* Lit threshold marking the pavilion entrance */}
      <mesh position={[0, 0.22, 0.82]}>
        <boxGeometry args={[1.1, 0.035, 0.3]} />
        <meshStandardMaterial color="#5ea0ff" emissive="#5ea0ff" emissiveIntensity={h.active ? 1.6 : 0.7} toneMapped={false} />
      </mesh>
      {/* Event display screen above the entrance */}
      <mesh position={[0, 2.28, 0.6]}>
        <planeGeometry args={[1.35, 0.6]} />
        <meshBasicMaterial map={grid} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.96, 0.6]}>
        <boxGeometry args={[1.45, 0.05, 0.08]} />
        <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.3} />
      </mesh>
      {/* Main hall volume with lit bands */}
      <mesh position={[0, 0.85, -0.35]}>
        <boxGeometry args={[1.5, 1.15, 1.05]} />
        <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.02, 0.19]}>
        <boxGeometry args={[1.2, 0.22, 0.03]} />
        <meshBasicMaterial color="#7fb2ff" toneMapped={false} transparent opacity={0.6} />
      </mesh>
      {/* Ticketing pillars with QR-style plates */}
      {[-0.5, 0.5].map((x) => (
        <group key={x} position={[x, 0, 0.55]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 0.9, 6]} />
            <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.62, 0.09]}>
            <planeGeometry args={[0.18, 0.18]} />
            <meshBasicMaterial map={grid} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <TextPlate text="Evo Events" color="#8fc1ff" position={[0, 2.78, 0.2]} rotation={[-0.2, 0, 0]} size={[1.8, 0.46]} />
    </group>
  );
}

/** La3eeb: mini arena with a marked playing field, seating and floodlights. */
function La3eebHall({ z }: { z: number }) {
  const field = useMemo(() => makeFieldTexture(), []);
  const h = useHallInteraction();
  return (
    <group position={[0, 0, z]} scale={1.08} onClick={h.onClick} onPointerOver={h.onOver} onPointerOut={h.onOut}>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[2.35, 0.2, 1.85]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Elevated stadium screen showing the marked pitch */}
      <mesh position={[0, 0.95, 0.4]}>
        <cylinderGeometry args={[0.07, 0.11, 1.7, 6]} />
        <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.15, 0.28]} rotation-x={-0.5}>
        <boxGeometry args={[1.7, 1.15, 0.06]} />
        <meshStandardMaterial color="#0e1526" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.15, 0.33]} rotation-x={-0.5}>
        <planeGeometry args={[1.55, 1.0]} />
        <meshBasicMaterial map={field} toneMapped={false} />
      </mesh>
      {/* Arena seating: two tiered ring arcs around the far side */}
      <mesh position={[0, 0.38, -0.3]} rotation-x={-Math.PI / 2} scale={[1.35, 1.15, 1]}>
        <torusGeometry args={[0.92, 0.11, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#241d3f" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.56, -0.3]} rotation-x={-Math.PI / 2} scale={[1.35, 1.15, 1]}>
        <torusGeometry args={[0.68, 0.09, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#2b2350" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Floodlight masts */}
      {[-1.0, 1.0].map((x) => (
        <group key={x} position={[x, 0, -0.72]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.035, 0.055, 1.4, 5]} />
            <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.48, 0.06]}>
            <boxGeometry args={[0.3, 0.14, 0.08]} />
            <meshBasicMaterial color="#cfe4ff" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Scoreboard */}
      <mesh position={[0, 1.15, -0.85]}>
        <boxGeometry args={[0.9, 0.52, 0.1]} />
        <meshStandardMaterial color="#0e1526" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.18, -0.78]}>
        <boxGeometry args={[0.74, 0.12, 0.02]} />
        <meshBasicMaterial color="#9a7bff" toneMapped={false} />
      </mesh>
      {/* Recognizable entrance */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.5, 0.72]}>
          <boxGeometry args={[0.14, 0.8, 0.14]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.92, 0.72]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.55, 0.045, 8, 24, Math.PI]} />
        <meshStandardMaterial
          color="#9a7bff"
          emissive="#9a7bff"
          emissiveIntensity={h.hovered || h.active ? 2.2 : 1.1}
          toneMapped={false}
        />
      </mesh>
      {/* Lit threshold marking the stadium entrance */}
      <mesh position={[0, 0.22, 0.92]}>
        <boxGeometry args={[1.0, 0.035, 0.3]} />
        <meshStandardMaterial color="#9a7bff" emissive="#9a7bff" emissiveIntensity={h.active ? 1.6 : 0.7} toneMapped={false} />
      </mesh>
      <TextPlate text="La3eeb" color="#b79cff" position={[0, 2.42, 0.1]} rotation={[-0.2, 0, 0]} size={[1.6, 0.42]} />
    </group>
  );
}

/** Habit Hero: ascending step ziggurat with a progress loop. */
function HabitHall({ z }: { z: number }) {
  const h = useHallInteraction();
  const loops = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (useNavStore.getState().reducedMotion) return;
    if (loops.current) loops.current.rotation.y += Math.min(delta, 0.05) * 0.6;
  });
  return (
    <group position={[-2.25, 0, z]} onClick={h.onClick} onPointerOver={h.onOver} onPointerOut={h.onOut}>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[2.2, 0.2, 1.65]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Ziggurat tiers, each with a glowing progress step */}
      {(
        [
          [1.5, 0.36, 1.1, 0.45],
          [1.14, 0.66, 0.86, 0.68],
          [0.8, 0.92, 0.62, 0.9],
          [0.5, 1.14, 0.4, 1.12],
        ] as Array<[number, number, number, number]>
      ).map(([w, y, d, i], idx) => (
        <group key={idx}>
          <mesh position={[0, y, -0.1]}>
            <boxGeometry args={[w, 0.26, d]} />
            <meshStandardMaterial color={idx % 2 ? "#182544" : "#141f38"} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, y + 0.1, -0.1 + d / 2 + 0.005]}>
            <boxGeometry args={[w * 0.8, 0.035, 0.015]} />
            <meshBasicMaterial color="#67e8f9" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Progress loops orbiting the summit */}
      <group ref={loops} position={[0, 1.62, -0.1]}>
        <mesh rotation-x={1.1}>
          <torusGeometry args={[0.4, 0.04, 8, 32]} />
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#67e8f9"
            emissiveIntensity={h.hovered ? 2.2 : 1.3}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation-x={0.6}>
          <torusGeometry args={[0.26, 0.03, 8, 28]} />
          <meshStandardMaterial
            color="#8fe8f9"
            emissive="#67e8f9"
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      </group>
      {/* Integrated entrance at the base of the ziggurat */}
      <EntranceFrame
        position={[0, 0.2, 0.47]}
        width={0.42}
        height={0.52}
        color="#67e8f9"
        glow={h.active ? 2.2 : 1.0}
      />
      <TextPlate text="Habit Hero" color="#8fe8f9" position={[0, 2.42, 0.1]} rotation={[-0.2, 0, 0]} size={[1.8, 0.46]} />
    </group>
  );
}

function ProjectsLandmark() {
  return (
    <group position={[0, 0, -0.55]}>
      {/* Staggered so no hall ever hides its neighbour: La3eeb forward. */}
      <EvoHall z={-0.35} />
      <La3eebHall z={1.35} />
      <HabitHall z={-0.35} />

      {/* District ground lighting */}
      <pointLight position={[0, 2.6, 1.4]} color="#9a7bff" intensity={7} distance={9} />
    </group>
  );
}

/* ---------------- Skills: technological research facility ---------------- */

/** One small pavilion per skill category, with its own roof silhouette. */
function Pavilion({
  cat,
  index,
  color,
  position,
  onHover,
}: {
  cat: (typeof SKILLS)[number];
  index: number;
  color: string;
  position: [number, number, number];
  onHover: (name: string | null) => void;
}) {
  const nodes = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (useNavStore.getState().reducedMotion) return;
    if (nodes.current) nodes.current.rotation.y += Math.min(delta, 0.05) * 0.7;
  });
  // Keep the final pavilion's long label above and beside the central spire.
  const signY = index === 4 ? 3.5 : index % 2 === 0 ? 1.52 : 2.16;
  return (
    <group
      position={position}
      scale={1.2}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(cat.name);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
    >
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[1.0, 0.22, 1.0]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[0.55, 0.72, 0.55]} />
        <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Distinct roof silhouette per pavilion */}
      {index === 0 && (
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[1.15, 0.11, 1.15]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.3} />
        </mesh>
      )}
      {index === 1 && (
        <mesh position={[0, 1.15, 0]} rotation-y={Math.PI / 4}>
          <coneGeometry args={[0.55, 0.5, 4]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.3} />
        </mesh>
      )}
      {index === 2 && (
        <mesh position={[0, 0.96, 0]}>
          <sphereGeometry args={[0.44, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1d2a45" metalness={0.6} roughness={0.3} flatShading />
        </mesh>
      )}
      {index === 3 && (
        <mesh position={[0, 1.08, 0]} rotation-y={Math.PI / 4} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.48, 0.48, 0.48]} />
          <meshStandardMaterial color="#0e1526" metalness={0.65} roughness={0.3} />
        </mesh>
      )}
      {index === 4 && (
        <group position={[0, 0.94, 0]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.62, 6]} />
            <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        </group>
      )}
      {/* Category signage — staggered heights so labels never overlap */}
      <TextPlate
        text={cat.name}
        color={color}
        position={[0, signY, 0]}
        rotation={[-0.24, 0, 0]}
        size={[1.68, 0.44]}
      />
      {/* Small orbiting data nodes */}
      <group ref={nodes} position={[0, 0.68, 0.52]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.22, Math.sin(a * 1.4) * 0.1, Math.sin(a) * 0.22]} rotation={[a, a, 0]}>
              <octahedronGeometry args={[0.05, 0]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function SkillsLandmark({ dest }: { dest: Destination }) {
  const e = useEntrance(dest);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const colors = ["#5ea0ff", "#9a7bff", "#67e8f9", "#b18cff", "#8fc1ff"];
  // A shallow arc facing the approach bridge: wider spread, compressed depth.
  const spots = useMemo(
    () =>
      [-68, -34, 0, 34, 68].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const r = 2.8;
        return [Math.sin(a) * r, 0, Math.cos(a) * r * 0.62] as [number, number, number];
      }),
    [],
  );
  const active = SKILLS.find((c) => c.name === activeCat);
  return (
    <group position={[0, 0, -0.3]}>
      {/* Central data spire on a pedestal */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.5, 0.62, 0.4, 8]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.95, 0]} rotation={[0.4, 0, 0.2]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial
          color="#8fc1ff"
          emissive="#5ea0ff"
          emissiveIntensity={1.8}
          toneMapped={false}
          flatShading
        />
      </mesh>
      <mesh position={[0, 2.5, 0]} rotation={[0.2, 0.5, 0.35]}>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial
          color="#8fc1ff"
          emissive="#5ea0ff"
          emissiveIntensity={2.2}
          toneMapped={false}
          flatShading
        />
      </mesh>
      {/* Category pavilions */}
      {SKILLS.map((cat, i) => (
        <Pavilion
          key={cat.name}
          cat={cat}
          index={i}
          color={colors[i % colors.length]!}
          position={spots[i]!}
          onHover={setActiveCat}
        />
      ))}
      {/* Short low connectors link neighbouring pavilions along the row. */}
      {spots.slice(0, -1).map((p, i) => {
        const next = spots[i + 1];
        if (!next) return null;
        return (
          <LinkLine
            key={`link-${i}`}
            from={[p[0], 0.18, p[2]]}
            to={[next[0], 0.18, next[2]]}
            color="#5ea0ff"
            opacity={0.16}
          />
        );
      })}
      {active && (
        <Html center distanceFactor={13} position={[0, 3.2, 0]} zIndexRange={[20, 0]}>
          <div className="portal-chip">
            <span className="block text-sm font-semibold text-foreground">{active.name}</span>
            <span className="block text-xs text-muted-foreground">{active.items.join(" · ")}</span>
          </div>
        </Html>
      )}
      {/* Small arched entrance integrated into the research pedestal */}
      <group onClick={e.activate} onPointerOver={e.onOver} onPointerOut={e.onOut}>
        <EntranceFrame
          position={[0, 0.02, 0.55]}
          width={0.4}
          height={0.32}
          arch
          color="#5ea0ff"
          glow={e.active ? 2.4 : e.hovered ? 1.7 : 0.9}
        />
      </group>
      <EntranceChip dest={dest} hovered={e.hovered} position={[0, 1.35, 0.75]} />
      <pointLight position={[0, 3.0, 0.6]} color="#7fb2ff" intensity={10} distance={12} />
      <pointLight position={[0, 0.8, 1.2]} color="#5ea0ff" intensity={e.active ? 8 : e.hovered ? 5 : 2.5} distance={5} />
    </group>
  );
}

/* ---------------- Contact: communication station ---------------- */

/** Expanding holographic signal rings looping above the dish. */
function SignalRings({ position, color }: { position: [number, number, number]; color: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (useNavStore.getState().reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (!g.current) return;
    g.current.children.forEach((m, i) => {
      const p = (t * 0.4 + i / 3) % 1;
      m.scale.setScalar(0.3 + p * 1.5);
      const mat = (m as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = 0.45 * (1 - p);
    });
  });
  return (
    <group ref={g} position={position}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.5, 0.02, 6, 32]} />
          <meshBasicMaterial color={color} toneMapped={false} transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function ContactLandmark({ dest }: { dest: Destination }) {
  const e = useEntrance(dest);
  const beacon = useRef<THREE.Mesh>(null);
  const dishTex = useMemo(() => makeDishTexture(), []);
  useFrame((state) => {
    if (useNavStore.getState().reducedMotion) return;
    if (beacon.current) {
      const on = Math.sin(state.clock.elapsedTime * 3.4) > 0;
      (beacon.current.material as THREE.MeshBasicMaterial).opacity = on ? 1 : 0.2;
    }
  });
  return (
    <group position={[0, 0, -0.2]}>
      {/* Station platform + equipment slab */}
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[2.05, 2.35, 0.42, 8]} />
        <meshStandardMaterial color="#101a30" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[1.15, 0.5, 0.55]}>
        <boxGeometry args={[1.5, 0.16, 1.1]} />
        <meshStandardMaterial color="#131b30" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Lattice antenna tower with cross-bracing */}
      {(
        [
          [-0.55, -0.55],
          [0.55, -0.55],
          [-0.55, 0.55],
          [0.55, 0.55],
        ] as Array<[number, number]>
      ).map(([x, z], i) => (
        <mesh key={i} position={[x, 1.55, z]}>
          <boxGeometry args={[0.08, 3.0, 0.08]} />
          <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {[0.9, 1.9, 2.75].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.68, 0.028, 6, 20]} />
            <meshStandardMaterial color="#2a3a5e" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[1.3, 0.04, 0.04]} />
            <meshStandardMaterial color="#2a3a5e" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh ref={beacon} position={[0, 4.6, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#c9b0ff" toneMapped={false} transparent />
      </mesh>
      {/* Dish pedestal + yoke mount */}
      <mesh position={[0, 2.85, 0]}>
        <cylinderGeometry args={[0.3, 0.42, 0.75, 8]} />
        <meshStandardMaterial color="#131b30" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Main parabolic dish aimed skyward, swung sideways so the approach
          camera sees its profile: nested groups give tilt-then-yaw order. */}
      <group position={[0, 3.45, 0]} rotation-y={1.15}>
        <group rotation-x={0.5}>
        <mesh position={[0, 0.81, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.88, 36]} />
          <meshStandardMaterial map={dishTex} metalness={0.35} roughness={0.45} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.81, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.89, 0.045, 8, 36]} />
          <meshStandardMaterial
            color="#9a7bff"
            emissive="#9a7bff"
            emissiveIntensity={1.0}
            toneMapped={false}
          />
        </mesh>
        {/* Feed strut + horn at the focal point */}
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.7, 5]} />
          <meshStandardMaterial color="#0e1526" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.69, 0]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshBasicMaterial color="#c9b0ff" toneMapped={false} />
        </mesh>
        </group>
      </group>
      {/* Communication equipment containers with lit strips */}
      <group position={[-1.35, 0.67, 0.55]}>
        <mesh>
          <boxGeometry args={[0.72, 0.5, 0.55]} />
          <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.08, 0.29]}>
          <boxGeometry args={[0.5, 0.07, 0.02]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
      </group>
      <group position={[1.15, 0.83, 0.55]}>
        <mesh>
          <boxGeometry args={[0.6, 0.42, 0.5]} />
          <meshStandardMaterial color="#141f38" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.05, 0.26]}>
          <boxGeometry args={[0.4, 0.06, 0.02]} />
          <meshBasicMaterial color="#9a7bff" toneMapped={false} />
        </mesh>
        {/* Small secondary dish on the slab */}
        <group position={[0.45, 0.35, -0.3]} rotation={[-0.5, 0.7, 0]}>
          <mesh>
            <sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
            <meshStandardMaterial color="#22314f" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
      {/* Holographic signal rings pulsing above the dish */}
      <SignalRings position={[0, 4.6, 0]} color="#b79cff" />
      {/* Ground relay cables */}
      {[
        { from: [-0.9, 0.05, 0.4] as [number, number, number], color: "#67e8f9" },
        { from: [0.9, 0.05, 0.4] as [number, number, number], color: "#9a7bff" },
      ].map((c, i) => {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(...c.from),
          new THREE.Vector3(c.from[0] * 2.2, 0.02, c.from[2] + 1.6),
          new THREE.Vector3(c.from[0] * 1.2, 0.03, 2.7),
        );
        return (
          <mesh key={i} geometry={new THREE.TubeGeometry(curve, 16, 0.025, 5, false)}>
            <meshBasicMaterial
              color={c.color}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}
      {/* Entrance built between the lattice tower legs */}
      <group onClick={e.activate} onPointerOver={e.onOver} onPointerOut={e.onOut}>
        <EntranceFrame
          position={[0, 0.42, 0.56]}
          width={0.8}
          height={1.1}
          color="#b79cff"
          glow={e.active ? 2.4 : e.hovered ? 1.7 : 0.85}
        />
      </group>
      <EntranceChip dest={dest} hovered={e.hovered} position={[0, 2.1, 0.62]} />
      <pointLight position={[0, 3.6, 0.8]} color="#b79cff" intensity={12} distance={14} />
      <pointLight position={[0, 1.3, 1.4]} color="#b79cff" intensity={e.active ? 8 : e.hovered ? 5 : 2.5} distance={6} />
    </group>
  );
}

const LANDMARKS: Partial<
  Record<Destination["id"], (props: { dest: Destination }) => React.JSX.Element>
> = {
  launch: LaunchLandmark,
  about: AboutLandmark,
  projects: ProjectsLandmark,
  skills: SkillsLandmark,
  contact: ContactLandmark,
};

/* ---------------- Destination shell: pad + landmark ---------------- */

function Portal({ dest }: { dest: Destination }) {
  const px = dest.portal[0];
  const pz = dest.portal[2];
  const plateauY = PLATEAU_HEIGHTS[dest.id] ?? 0.5;
  // The camera approaches from outside the island, so local +z faces
  // outward: the landmark's integrated entrance faces the bridge.
  const yaw = dest.id === "launch" ? 0 : Math.atan2(px, pz);
  const Landmark = LANDMARKS[dest.id];

  return (
    <group position={[px, plateauY, pz]} rotation-y={yaw}>
      {Landmark && <Landmark dest={dest} />}

      {/* Landing pad (the plaza under the HQ is part of the island) */}
      {dest.id !== "launch" && (
        <group>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[3.25, 3.5, 0.32, 8]} />
            <meshStandardMaterial color="#101a30" metalness={0.5} roughness={0.45} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function Destinations() {
  return (
    <group>
      {DESTINATIONS.map((d) => (
        <Portal key={d.id} dest={d} />
      ))}
    </group>
  );
}
