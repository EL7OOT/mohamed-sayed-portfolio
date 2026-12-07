import * as THREE from "three";

/** Every texture draws at least 2x its logical size. */
const MIN_TEXTURE_SCALE = 2;
/** The longest side of every texture is at least this many pixels. */
const MIN_TEXTURE_PX = 1024;
/** Requested anisotropy; three.js clamps it to the GPU's maximum. */
const MAX_ANISOTROPY = 16;

/** Scale that renders a logical canvas at >=2x and >=1024px on its longest side. */
export function textureScale(width: number, height: number): number {
  return Math.max(MIN_TEXTURE_SCALE, Math.ceil(MIN_TEXTURE_PX / Math.max(width, height)));
}

/** Draw in logical pixels while producing a high-resolution canvas texture. */
function makeCanvas(width: number, height: number) {
  const scale = textureScale(width, height);
  const c = document.createElement("canvas");
  c.width = width * scale;
  c.height = height * scale;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is required for scene textures");
  ctx.scale(scale, scale);
  return { c, ctx };
}

function finishTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = MAX_ANISOTROPY;
  return t;
}

/** Canvas noise texture shared by rock surfaces. */
export function makeRockTexture(): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = "#1c2333";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const s = Math.random() * 2.4;
    if (Math.random() < 0.55) {
      ctx.fillStyle = `rgba(150, 175, 255, ${0.03 + Math.random() * 0.1})`;
    } else {
      ctx.fillStyle = `rgba(4, 8, 18, ${0.08 + Math.random() * 0.18})`;
    }
    ctx.fillRect(x, y, s, s);
  }
  const t = finishTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Glowing signage texture: bold title plus an optional mono subtitle. */
export function makeTextTexture(
  text: string,
  sub?: string,
  color = "#9cc4ff",
  prominentSubtitle = false,
): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(1024, 256);
  ctx.clearRect(0, 0, 1024, 256);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = "700 88px 'Space Grotesk', system-ui, sans-serif";
  ctx.fillText(text.toUpperCase(), 512, sub ? 96 : 118);
  if (sub) {
    ctx.fillStyle = prominentSubtitle ? color : "rgba(170, 195, 255, 0.85)";
    ctx.font = prominentSubtitle
      ? "700 76px 'Space Grotesk', system-ui, sans-serif"
      : "500 40px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText(prominentSubtitle ? sub : sub.toUpperCase().split("").join("\u2009"), 512, 186);
  }
  return finishTexture(c);
}

/** Sports-field markings for the La3eeb arena (abstract, no fake branding). */
export function makeFieldTexture(): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = "#3d4f84";
  ctx.fillRect(0, 0, 256, 256);
  // Mowed-band stripes
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = "rgba(170, 195, 255, 0.2)";
      ctx.fillRect(0, i * 32, 256, 32);
    }
  }
  ctx.strokeStyle = "rgba(196, 172, 255, 0.95)";
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.beginPath();
  ctx.moveTo(128, 14);
  ctx.lineTo(128, 242);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(196, 172, 255, 0.95)";
  ctx.fill();
  return finishTexture(c);
}

/** Abstract data-grid pattern (stands in for QR-style detail, no fake screenshots). */
export function makeGridTexture(color = "#5ea0ff"): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = "#0a1020";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = color;
  let seed = 5;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (rand() < 0.45) ctx.fillRect(x * 16 + 3, y * 16 + 3, 10, 10);
    }
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 128, 128);
  return finishTexture(c);
}

/** Parabolic-dish aperture surface: light concave face with ribs and rings. */
export function makeDishTexture(): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 148, 8, 128, 128, 128);
  g.addColorStop(0, "#8fa8d8");
  g.addColorStop(0.55, "#5d74a6");
  g.addColorStop(1, "#39496f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Concentric panel rings
  ctx.strokeStyle = "rgba(12, 20, 40, 0.5)";
  for (const r of [34, 66, 98, 124]) {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Radial ribs
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126);
    ctx.stroke();
  }
  // Center hub
  ctx.fillStyle = "#1b2742";
  ctx.beginPath();
  ctx.arc(128, 128, 10, 0, Math.PI * 2);
  ctx.fill();
  return finishTexture(c);
}
