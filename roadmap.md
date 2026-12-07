# Roadmap

- [x] Stage 1: Inspect project, install 3D stack, design system (space theme tokens, typography), responsive foundation
- [x] Stage 2: Floating island scene, intro/enter interaction, destination portals, camera transitions
- [x] Stage 3: Five destinations with verified content (Launch, About, Projects + detail views, Skills, Contact)
- [x] Stage 4: Guided journey, HUD polish, mobile behavior, reduced-motion/accessibility, performance
- [x] Stage 5: Verify navigation, links, detail views, mobile + fallback states; fix issues

- [x] V3 overhaul: heightfield island (Terrain.ts), five architectural landmarks, bridges, floating islets, outward-facing gates and signage, per-destination camera framing

- [x] V3.1 visual refinement: destination cameras reframed (medium-wide, landmark-focused), observatory rebuilt with transparent dome + telescope, three distinct project showcases, five pavilion arc with linking lines, satellite dish rebuilt as textured aperture, terrain corridors + surface detail, localized lighting, lighter intro scrim

- [x] V3.2 QA-driven world refinement: gate rings shrunk/dimmed so landmarks lead, Projects halls staggered with La3eeb's pitch as an elevated stadium screen (brightened field markings), Skills pavilion arc rescaled, Contact dish tilted to read as an oblique ellipse above the gate, HQ windows on three faces, softened bloom; framing verified across all 8 views + mobile

- [x] V3.3 visual clarity & landmark identity: gate rings reduced to slim marker arches with per-destination placements clear of every landmark's footprint, About dome brightened with stronger interior glow, Skills pavilions enlarged with wider arc and non-overlapping staggered signage, Contact dish re-aimed (tilt-then-yaw via nested groups) to read as a real tilted antenna, projects/skills/contact/about framings widened, La3eeb field markings brightened; verified across all views, journey, keyboard, details/links, mobile and fallback

- [x] V3.4 portal design refinement & architectural integration: standalone circular portal rings removed entirely; navigation moved into the architecture — per-destination illuminated entrances (HQ podium door frame, observatory arch, Evo/La3eeb arch glows + Habit ziggurat base frame, research pedestal arch, lattice-tower doorway) that are the click/hover targets and brighten on hover/selection; thin ground energy lines along every bridge deck plus a launch path across the plaza, with a soft energy pulse traveling the selected destination's path; Portal component reduced to pad + landmark shell; verified across all six views, entrance click/hover, journey, links/details, mobile and fallback

- [x] V3.5 final visual cleanup: removed complete glowing plaza and destination-pad outlines plus the island's continuous glowing perimeter; removed the Skills orbit and replaced radial connections with short neighboring-pavilion links; narrowed bridge paths and under-deck conduits while preserving integrated entrance feedback and navigation; slightly widened Skills spacing and emphasized the Evo/La3eeb structures; verified all six views, typecheck, 7 tests, and production build

- [x] Portfolio downloads and sharing: added the verified CV download, supplied favicon, and 1200×630 social preview from the existing 3D scene; verified download integrity, metadata, favicon, mobile header, tests, and production build

- [x] Portfolio branding assets: replaced the header placeholder with the supplied transparent MS logo and installed the supplied multi-size favicon pack for browser and Apple touch icons

- [x] Mobile clarity: DPR-capped-at-2 rendering, antialiasing, full-resolution effects, 2x canvas textures, and narrow-screen label/framing fixes
- [x] Real project media: upload all supplied screenshots/logos and replace abstract placeholders with aspect-ratio-preserving cover + gallery views
- [x] CV alignment: exact stacks/descriptions, Evo-only live link, updated CV downloads, and WhatsApp actions
- [x] Verify phone DPR 2 and 3, desktop, all project galleries/links, contact actions, CV integrity, 14 tests, fallback, and production build

- [x] Follow-up: remove only the Evo guest-import/logo-settings screenshot, keeping the other five
- [x] Follow-up: native DPR capped at 2 verified at emulated phone DPR 2/3 and after rotation/desktop resize; antialiasing verified, mobile composer bypass applied, all five 2x canvas texture tests and all five Evo gallery selections pass (18 tests total)
- [x] Mobile pixelation pass 3: round pixel-ratio-aware stars/particles, >=1024px textures with max anisotropy, explicit DPR on resize/orientation, brighter phone lighting, closer/higher phone overview camera
- [ ] Real-phone confirmation at 100% zoom after publishing — waiting on the user's device; sandbox emulation cannot verify a real phone
- [x] Follow-up: closer mobile welcome camera and larger tower subtitle; phone/desktop entry checks, 13 targeted tests and preview build pass; publishing requested
