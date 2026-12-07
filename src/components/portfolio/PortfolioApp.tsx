import { useEffect, useState } from "react";
import World, { type Quality } from "@/game/scene/World";
import { DESTINATIONS } from "@/portfolio/data";
import { useNavStore } from "@/game/state";
import { Intro } from "./hud/Intro";
import { Hud } from "./hud/Hud";
import { FallbackSite } from "./hud/FallbackSite";

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function detectQuality(): Quality {
  if (window.matchMedia("(max-width: 768px)").matches) return "low";
  if (window.matchMedia("(pointer: coarse)").matches) return "low";
  if ((navigator.hardwareConcurrency ?? 4) <= 4) return "low";
  return "high";
}

export default function PortfolioApp() {
  const [webgl] = useState(hasWebGL);
  const [quality] = useState(detectQuality);
  const setReducedMotion = useNavStore((s) => s.setReducedMotion);

  // Respect the OS reduced-motion preference.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setReducedMotion]);

  // Keyboard navigation: 1-5 destinations, Esc back, H home.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useNavStore.getState();
      if (s.phase !== "world") return;
      const idx = Number(e.key) - 1;
      if (Number.isInteger(idx) && idx >= 0 && idx < DESTINATIONS.length) {
        const dest = DESTINATIONS[idx];
        if (dest) s.selectDest(dest.id);
      } else if (e.key === "Escape") {
        if (s.activeDest) s.closeDest();
        else if (s.journeyActive) s.exitJourney();
      } else if (e.key.toLowerCase() === "h") {
        s.closeDest();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!webgl) return <FallbackSite />;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background">
      <World quality={quality} />
      <Intro />
      <Hud />
    </div>
  );
}
