import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";

import { Island } from "./Island";
import { Destinations } from "./Destinations";
import { Pathways } from "./Pathways";
import { Particles } from "./Particles";
import { CameraRig } from "./CameraRig";
import { SceneEffects } from "./SceneEffects";
import { Starfield } from "./Starfield";
import { canvasPixelRatio } from "@/game/render";

export type Quality = "high" | "low";

/** Exposure on phones and tablets, where bloom is off and screens read darker. */
const MOBILE_EXPOSURE = 1.45;

/** Keep native resolution on resize, even when desktop quality was chosen before rotation. */
function RenderSettings({ high }: { high: boolean }) {
  const { gl, size, setDpr } = useThree();
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    const syncDpr = () => {
      const ratio = canvasPixelRatio(window.devicePixelRatio);
      gl.setPixelRatio(ratio);
      setDpr(ratio);
    };
    syncDpr();
    window.addEventListener("resize", syncDpr);
    window.addEventListener("orientationchange", syncDpr);
    window.visualViewport?.addEventListener("resize", syncDpr);
    return () => {
      window.removeEventListener("resize", syncDpr);
      window.removeEventListener("orientationchange", syncDpr);
      window.visualViewport?.removeEventListener("resize", syncDpr);
    };
  }, [gl, setDpr, size.width, size.height]);

  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse)");
    const syncPointer = () => setCoarsePointer(media.matches);
    syncPointer();
    media.addEventListener("change", syncPointer);
    return () => media.removeEventListener("change", syncPointer);
  }, []);

  const mobile = size.width <= 768 || coarsePointer;

  useEffect(() => {
    gl.toneMappingExposure = mobile ? MOBILE_EXPOSURE : 1;
  }, [gl, mobile]);

  // Mobile bypasses the entire composer, preserving native WebGL antialiasing,
  // and gets extra fill light so the island stays readable without bloom.
  if (mobile) {
    return (
      <>
        <hemisphereLight args={["#a9bfff", "#2a3360", 1.1]} />
        <ambientLight intensity={0.45} color="#5a6fae" />
      </>
    );
  }
  return high ? <SceneEffects /> : null;
}

export default function World({ quality }: { quality: Quality }) {
  const high = quality === "high";
  return (
    <div className="absolute inset-0" data-scene-root>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [16, 7, 30], fov: 50, near: 0.1, far: 500 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          // Ready signal: the first frame has drawn.
          gl.domElement.parentElement?.setAttribute("data-scene-ready", "1");
        }}
      >
        <color attach="background" args={["#040610"]} />
        <fog attach="fog" args={["#040610", 40, 150]} />
        <ambientLight intensity={0.7} color="#33436f" />
        <directionalLight position={[12, 18, 8]} intensity={1.45} color="#bcd3ff" />
        <directionalLight position={[-14, 7, -10]} intensity={0.6} color="#8a5cff" />
        {/* Soft fill from the Launch camera side so approach faces stay readable */}
        <directionalLight position={[0, 5, 22]} intensity={0.4} color="#5b74b3" />
        <Starfield count={high ? 2200 : 900} />
        <Suspense fallback={null}>
          <Island quality={quality} />
          <Pathways quality={quality} />
          <Destinations />
        </Suspense>
        <Particles quality={quality} />
        <CameraRig />
        <RenderSettings high={high} />
      </Canvas>
    </div>
  );
}
