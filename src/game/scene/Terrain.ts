import * as THREE from "three";
import { DESTINATIONS } from "@/portfolio/data";

/** Radius of the main island's top surface. */
export const ISLAND_TOP_RADIUS = 11.8;

/** Top surface height around each destination anchor. */
export const PLATEAU_HEIGHTS = {
  launch: 0.55,
  about: 0.9,
  projects: 0.45,
  skills: 0.3,
  contact: 0.65,
} as const;

/** Deterministic value noise (pure, reusable). */
export function noise2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function vnoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const a = noise2(xi, yi);
  const b = noise2(xi + 1, yi);
  const c = noise2(xi, yi + 1);
  const d = noise2(xi + 1, yi + 1);
  const u = smooth(xf);
  const v = smooth(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number): number {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * vnoise(x * f, y * f);
    amp *= 0.5;
    f *= 2.17;
  }
  return v;
}

/** Angular separation in degrees, wrapped to 0..180. */
function angSep(a: number, b: number): number {
  return Math.abs((((a - b) % 360) + 540) % 360 - 180);
}

/** Mountain ridges between the five destination bearings. Varied heights and
 * widths so the silhouettes don't read as repeated copies. The ridge facing
 * the Launch camera (bearing ~90°) stays low so it never hides the HQ. */
const MOUNTAINS = [
  { a: 36, h: 3.9, w: 13 },
  { a: 108, h: 2.7, w: 11 },
  { a: 180, h: 4.5, w: 14 },
  { a: 252, h: 3.1, w: 11 },
  { a: 324, h: 3.7, w: 13 },
];

/**
 * Terrain surface height of the main island at (x, z).
 * Deterministic: the island looks identical on every load.
 */
export function terrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  let h = (fbm(x * 0.14 + 7.3, z * 0.14 + 2.9) - 0.5) * 1.1 + 0.15;

  const deg = (Math.atan2(z, x) * 180) / Math.PI;

  // Mountain ridges between destinations.
  for (const m of MOUNTAINS) {
    const aw = Math.exp(-(angSep(deg, m.a) ** 2) / (2 * m.w ** 2));
    const rw = Math.exp(-((r - 7.3) ** 2) / (2 * 2.6 ** 2));
    // Soft corridor toward bearing 90° keeps the Launch camera's sightline
    // to the headquarters clear of foreground ridges.
    const corridor = 1 - 0.5 * Math.exp(-(angSep(deg, 90) ** 2) / (2 * 20 ** 2));
    h += m.h * aw * rw * corridor;
  }

  // Flat plateaus at the satellite destinations.
  for (const d of DESTINATIONS) {
    if (d.id === "launch") continue;
    const [px, , pz] = d.portal;
    const pr = Math.hypot(px, pz);
    const pdeg = (Math.atan2(pz, px) * 180) / Math.PI;
    const aw = Math.exp(-(angSep(deg, pdeg) ** 2) / (2 * 13 ** 2));
    const rw = Math.exp(-((r - pr) ** 2) / (2 * 2.2 ** 2));
    const w = aw * rw;
    h = h * (1 - w) + (PLATEAU_HEIGHTS[d.id] ?? 0.5) * w;
  }

  // Central plaza, flat under the headquarters.
  const cw = Math.exp(-(r * r) / (3.0 ** 2));
  h = h * (1 - cw) + (PLATEAU_HEIGHTS.launch ?? 0.55) * cw;

  // Rim cliff: the top surface falls away near the edge.
  if (r > 10.9) h -= (r - 10.9) * 1.6;
  return h;
}

/** Vertex-colored terrain mesh for the main island top. */
export function buildTerrainGeometry(size = 24, seg = 56): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes["position"] as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cTop = new THREE.Color("#2c3450");
  const cTop2 = new THREE.Color("#222a42");
  const cCliff = new THREE.Color("#161c2e");
  const cCliffDark = new THREE.Color("#0f1424");
  const cLichen = new THREE.Color("#3d6d8d");
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = terrainHeight(x, z);
    pos.setY(i, y);
    // Slope from finite differences → cliff faces get the dark rock color.
    const hx = terrainHeight(x + 0.35, z) - terrainHeight(x - 0.35, z);
    const hz = terrainHeight(x, z + 0.35) - terrainHeight(x, z - 0.35);
    const slope = Math.min(1, Math.hypot(hx, hz) / 1.1);
    tmp.copy(cTop).lerp(cTop2, vnoise(x * 0.5 + 11, z * 0.5 + 11));
    tmp.lerp(
      cLichen,
      Math.max(0, vnoise(x * 0.9 + 40, z * 0.9 + 40) - 0.6) * 1.8 * (1 - slope),
    );
    tmp.lerp(cCliff, slope);
    // Rock strata: subtle horizontal banding on steep faces.
    const band = 0.5 + 0.5 * Math.sin(y * 7 + vnoise(x * 0.3, z * 0.3) * 4);
    tmp.lerp(cCliffDark, slope * band * 0.45);
    // Fine speckle for surface detail.
    tmp.multiplyScalar(0.94 + vnoise(x * 2.3 + 71, z * 2.3 + 71) * 0.12);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
