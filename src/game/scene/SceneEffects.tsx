import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";

/** Restrained bloom + vignette; rendered on desktop quality only. */
export function SceneEffects() {
  return (
    <EffectComposer resolutionScale={1}>
      <Bloom
        intensity={0.5}
        luminanceThreshold={0.3}
        luminanceSmoothing={0.2}
        resolutionScale={1}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.25} darkness={0.65} />
    </EffectComposer>
  );
}
