import { useNavStore } from "@/game/state";
import { PROFILE } from "@/portfolio/data";
import { audio } from "@/game/audio";

/**
 * Opening experience: the island stays visible above while identity and the
 * entry action sit in a lower, scrimmed band — typography no longer competes
 * with the 3D scene.
 */
export function Intro() {
  const phase = useNavStore((s) => s.phase);
  const enterWorld = useNavStore((s) => s.enterWorld);
  if (phase !== "intro") return null;

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end px-6 pb-[7vh] text-center sm:items-start sm:pb-[9vh] sm:pl-14 sm:text-left">
      {/* Bottom-heavy scrim keeps text readable while the island stays visible */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, oklch(0.075 0.018 265 / 0.86) 0%, oklch(0.075 0.018 265 / 0.38) 26%, transparent 55%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 hidden sm:block"
        style={{
          background:
            "linear-gradient(100deg, oklch(0.075 0.018 265 / 0.4) 0%, transparent 38%)",
        }}
      />

      <div className="relative max-w-xl">
        <div className="flex items-center justify-center gap-3 sm:justify-start">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-primary/70" aria-hidden="true" />
          <p className="tech-label animate-in fade-in duration-700">
            Digital universe — interactive portfolio
          </p>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-primary/70 sm:hidden" aria-hidden="true" />
        </div>
        <h1
          className="display-heading gradient-text mt-4 animate-in fade-in slide-in-from-bottom-4 text-4xl leading-[1.02] duration-1000 sm:text-6xl lg:text-7xl"
          style={{ animationDelay: "150ms", animationFillMode: "backwards" }}
        >
          MOHAMED SAYED
        </h1>
        <p
          className="tech-label mt-4 animate-in fade-in duration-700"
          style={{ animationDelay: "450ms", animationFillMode: "backwards" }}
        >
          {PROFILE.role} — {PROFILE.location}
        </p>
        <p
          className="mx-auto mt-4 max-w-md text-balance text-sm leading-relaxed text-muted-foreground animate-in fade-in duration-700 sm:mx-0 sm:text-base"
          style={{ animationDelay: "600ms", animationFillMode: "backwards" }}
        >
          A floating island in a digital universe. Explore it freely, or follow a
          guided journey through my work.
        </p>
        <div
          className="mt-8 flex flex-col items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-700 sm:flex-row sm:justify-start"
          style={{ animationDelay: "800ms", animationFillMode: "backwards" }}
        >
          <button
            className="btn-glow"
            onClick={() => {
              audio.blip(520);
              enterWorld(false);
            }}
          >
            Enter the universe
          </button>
          <button className="btn-glass text-xs uppercase tracking-widest" onClick={() => enterWorld(true)}>
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
