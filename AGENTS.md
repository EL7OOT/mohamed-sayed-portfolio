<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Architecture rules

- The 3D world (three.js / React Three Fiber) is client-only: `src/routes/index.tsx` uses `ssr: false` and dynamically imports `@/components/portfolio/PortfolioApp`. Never import three.js or scene modules into the SSR module graph.
- Navigation rules are pure TypeScript in `src/game/nav.ts` (unit-tested in `nav.test.ts`); UI-facing state is the zustand store in `src/game/state.ts`; the camera is driven by the single `useFrame` stepper in `src/game/scene/CameraRig.tsx`.
- Welcome framing is selected through `nav.ts::introView`, sharing the phone overview camera while preserving the desktop opening angle; keep viewport decisions out of scene constants.
- All portfolio content lives in `src/portfolio/data.ts` and must contain only verified facts (see project memory). Never invent statistics, links, screenshots or employers; never mention AI assistance; never add REN Studio or FleetCash.
- Scene textures/geometry are procedural. The island terrain comes from `src/game/scene/Terrain.ts` (deterministic heightfield; `PLATEAU_HEIGHTS` anchors each destination's elevation); portals, pathways (bridges), particles and the five landmark structures are components under `src/game/scene/`.
- Audio is synthesized in `src/game/audio.ts` and always starts disabled.
- Canvas resolution is `canvasPixelRatio` in `src/game/render.ts` (device DPR capped at 2), reapplied on resize, orientationchange and visualViewport resize; postprocessing is bypassed for narrow or coarse-pointer screens, which instead get extra fill light and higher exposure. Procedural canvas textures draw at >=2x and >=1024px on the longest side with anisotropy 16 (three clamps to GPU max). Stars and particles use the round, pixel-ratio-aware point shader in `roundPoints.ts` because the default points material draws squares.

# Debug hooks

- Ready signal: the canvas wrapper gets `data-scene-ready="1"` after the first drawn frame (use with `verify.py --ready "[data-scene-ready]"`).
- Keyboard: `1`–`5` open destinations, `Esc` closes destination / exits journey, `H` returns to the island.
- Navigation lives inside the architecture (V3.4): there are NO standalone portal rings or complete glowing outlines around the island, plaza, or destination pads. Each landmark's click/hover target is its integrated entrance (useEntrance + EntranceFrame/EntranceChip in `Destinations.tsx`); the projects halls handle their own interaction via `useHallInteraction`. Ground navigation is a thin energy line along each bridge deck plus a launch path across the plaza (`Pathways.tsx`), with a `PathPulse` dot that travels the selected destination's path only while it is active; Skills links only adjacent pavilions. Keep entrances subtle and preserve partial rings only when they are part of a real structure.
- Three.js Euler rotations apply in XYZ order (X last); for tilt-then-yaw orientations (e.g. the Contact dish) use nested groups, otherwise the later axis rotation re-aims the earlier tilt.
- Destination camera framing is derived in `nav.ts::destinationView`; tune there (`Framing.back/height/lookY/side`, optional `perp` shifts the camera sideways), tests assert framing invariants.
- Dev camera hooks: `window.__camPos` and `window.__camTarget` strings update every frame (CameraRig) for sandbox checks; `--disable-webgl` launches the static fallback version.
- Sandbox screenshots: the camera lerp is time-based and the CPU renderer runs a few fps, so destination shots converge only after enabling the HUD "Reduce motion" toggle (snap k=9, also freezes idle drift) before pressing 1-5.

