import * as THREE from "three";

/** Smallest point size in device pixels that still reads as a round dot. */
export const MIN_POINT_PX = 3;

/**
 * Round, soft-edged point sprites. Unlike the default points material,
 * which draws hard squares, every point is shaded as an antialiased disc
 * and its size follows the canvas pixel ratio, so stars and particles stay
 * round dots on high-density phone screens.
 */
export function makeRoundPointMaterial({
  attenuate,
  opacity,
  twinkle = 0,
}: {
  /** true: aSize is in world units and shrinks with distance; false: aSize is CSS pixels. */
  attenuate: boolean;
  opacity: number;
  twinkle?: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: 1 },
      uScale: { value: 400 },
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uAttenuate: { value: attenuate ? 1 : 0 },
      uTwinkle: { value: twinkle },
    },
    vertexShader: /* glsl */ `
      uniform float uPixelRatio;
      uniform float uScale;
      uniform float uTime;
      uniform float uAttenuate;
      uniform float uTwinkle;
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float s = uAttenuate > 0.5 ? aSize * uScale / -mv.z : aSize * uPixelRatio;
        gl_PointSize = max(s, ${MIN_POINT_PX.toFixed(1)});
        vColor = aColor;
        // Points smaller than the minimum keep their apparent brightness.
        vAlpha = clamp(s / ${MIN_POINT_PX.toFixed(1)}, 0.35, 1.0)
          * (1.0 - uTwinkle * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase)));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float a = 1.0 - smoothstep(0.28, 0.5, d);
        if (a <= 0.0) discard;
        gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Keep point sizes in step with the live canvas pixel ratio and height. */
export function syncRoundPoints(
  mat: THREE.ShaderMaterial,
  gl: THREE.WebGLRenderer,
  time: number,
) {
  const ratio = gl.getPixelRatio();
  const u = mat.uniforms;
  if (u["uPixelRatio"]) u["uPixelRatio"].value = ratio;
  if (u["uScale"]) u["uScale"].value = gl.domElement.height * 0.5;
  if (u["uTime"]) u["uTime"].value = time;
}
