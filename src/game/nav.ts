import { DESTINATIONS, type DestinationId } from "@/portfolio/data";

/** The guided journey visits every destination in this exact order. */
export const JOURNEY_ORDER: DestinationId[] = [
  "launch",
  "about",
  "projects",
  "skills",
  "contact",
];

/** The next stop on the guided journey, or null when the journey is complete. */
export function nextInJourney(current: DestinationId | null): DestinationId | null {
  if (current === null) return JOURNEY_ORDER[0]!;
  const i = JOURNEY_ORDER.indexOf(current);
  if (i === -1 || i === JOURNEY_ORDER.length - 1) return null;
  return JOURNEY_ORDER[i + 1]!;
}

export function journeyProgress(id: DestinationId): { current: number; total: number } {
  return { current: JOURNEY_ORDER.indexOf(id) + 1, total: JOURNEY_ORDER.length };
}

export interface CamView {
  position: [number, number, number];
  look: [number, number, number];
}

/** Base camera while exploring the island freely: high, wide establishing shot. */
export const OVERVIEW_VIEW: CamView = {
  position: [0, 13.5, 29],
  look: [0, 3.0, 0],
};

/**
 * Narrow phones: a closer, higher establishing shot so the island fills the
 * tall portrait frame instead of floating small in empty sky.
 */
export const NARROW_OVERVIEW_VIEW: CamView = {
  position: [0.8, 23.5, 33],
  look: [0.8, -1.4, 2.5],
};

export function overviewView(narrow: boolean): CamView {
  return narrow ? NARROW_OVERVIEW_VIEW : OVERVIEW_VIEW;
}

/** Camera when the visitor enters the universe (wide establishing shot). */
export const INTRO_VIEW: CamView = {
  position: [16, 7, 30],
  look: [0, 2.8, 0],
};

/** Phones share the same close framing before and after entering. */
export function introView(narrow: boolean): CamView {
  return narrow ? NARROW_OVERVIEW_VIEW : INTRO_VIEW;
}

/** Island plateau radius; keep camera views outside it. */
export const ISLAND_RADIUS = 11;

/**
 * Per-destination framing: how far back the camera stands, how high it flies,
 * where it looks, and how far the look target is pushed sideways so the
 * destination lands clear of the side content panel.
 */
interface Framing {
  back: number;
  height: number;
  lookY: number;
  side: number;
  /** Optional camera offset along the axis perpendicular to the outward
   * direction: shifts the gate ring sideways in frame when a landmark
   * would otherwise hide dead-center behind it. */
  perp?: number;
}

const FRAMING: Record<DestinationId, Framing> = {
  // Medium-wide cinematic view: the camera looks slightly down at the
  // headquarters crown so the gate reads as a low foreground frame and the
  // full tower stays dominant above it.
  launch: { back: 18, height: 8.2, lookY: 5.0, side: 0 },
  // Elevated face-on vantage; look target raised to the dome so the
  // observatory centers in frame with the gate beside it.
  about: { back: 14.5, height: 7.4, lookY: 2.3, side: 1.5 },
  // Wider exhibition view: all three halls fit inside the frame.
  projects: { back: 15.5, height: 8.0, lookY: 2.0, side: 1.5 },
  // Slightly lower, closer view so the pavilion arc fills the frame.
  skills: { back: 16.5, height: 7.6, lookY: 2.3, side: 0.8 },
  // Lower, wider view so the tilted dish reads with visible depth.
  contact: { back: 17.5, height: 7.8, lookY: 3.0, side: 1.2 },
};

/**
 * Camera framing for a destination. Derived from the portal position so the
 * camera always stands outside the island and looks back toward the portal,
 * with a distinct angle and distance for every destination.
 */
export function destinationView(id: DestinationId, narrow = false): CamView {
  const dest = DESTINATIONS.find((d) => d.id === id);
  if (!dest) return OVERVIEW_VIEW;
  const base = FRAMING[id];
  // On narrow screens, center the district and use a wider, lower-centered
  // project view so every hall label remains inside the visible scene.
  const f = narrow
    ? {
        ...base,
        side: 0,
        ...(id === "projects" ? { back: 22.5, height: 10, lookY: 1.2 } : {}),
      }
    : base;
  const [px, , pz] = dest.portal;

  if (id === "launch") {
    return { position: [0, f.height, f.back], look: [0, f.lookY, -1.5] };
  }

  const len = Math.hypot(px, pz) || 1;
  const ux = px / len;
  const uz = pz / len;
  // Stand back along the portal's outward axis (plus an optional
  // perpendicular offset), and offset the look target sideways, so the
  // portal lands left of center and the side content panel doesn't cover it.
  const ox = (f.perp ?? 0) * uz;
  const oz = (f.perp ?? 0) * -ux;
  return {
    position: [px + ux * f.back + ox, f.height, pz + uz * f.back + oz],
    look: [px + uz * f.side, f.lookY, pz - ux * f.side],
  };
}
