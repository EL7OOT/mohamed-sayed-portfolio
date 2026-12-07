import { describe, expect, it } from "vitest";
import {
  DESTINATIONS,
  type DestinationId,
} from "@/portfolio/data";
import {
  INTRO_VIEW,
  ISLAND_RADIUS,
  JOURNEY_ORDER,
  OVERVIEW_VIEW,
  destinationView,
  introView,
  overviewView,
  journeyProgress,
  nextInJourney,
} from "./nav";

const dist = (p: [number, number, number]) => Math.hypot(p[0], p[2]);

describe("journey order", () => {
  it("covers every destination exactly once, in the brief's order", () => {
    expect(JOURNEY_ORDER).toEqual([
      "launch",
      "about",
      "projects",
      "skills",
      "contact",
    ]);
    expect(new Set(JOURNEY_ORDER).size).toBe(DESTINATIONS.length);
  });

  it("starts at launch and ends after contact", () => {
    expect(nextInJourney(null)).toBe("launch");
    expect(nextInJourney("launch")).toBe("about");
    expect(nextInJourney("about")).toBe("projects");
    expect(nextInJourney("projects")).toBe("skills");
    expect(nextInJourney("skills")).toBe("contact");
    expect(nextInJourney("contact")).toBeNull();
  });

  it("reports progress as n of 5", () => {
    expect(journeyProgress("projects")).toEqual({ current: 3, total: 5 });
  });
});

describe("island layout", () => {
  it("places portals inside the island and at distinct spots", () => {
    const seen = new Set<string>();
    for (const d of DESTINATIONS) {
      expect(dist(d.portal)).toBeLessThanOrEqual(ISLAND_RADIUS);
      seen.add(d.portal.join(","));
    }
    expect(seen.size).toBe(DESTINATIONS.length);
  });
});

describe("camera views", () => {
  it("uses the same closer mobile framing on the welcome screen and island", () => {
    expect(introView(true)).toEqual(overviewView(true));
    expect(introView(true).position).toEqual([0.8, 23.5, 33]);
    expect(introView(true).look).toEqual([0.8, -1.4, 2.5]);
    expect(introView(false)).toEqual(INTRO_VIEW);
  });

  it("keeps the camera outside the island for every destination", () => {
    for (const d of DESTINATIONS) {
      const view = destinationView(d.id);
      expect(dist(view.position)).toBeGreaterThan(ISLAND_RADIUS);
    }
    expect(dist(INTRO_VIEW.position)).toBeGreaterThan(ISLAND_RADIUS);
    expect(dist(OVERVIEW_VIEW.position)).toBeGreaterThan(ISLAND_RADIUS);
  });

  it("keeps the portal within the camera's frame (within ~25° of the look direction)", () => {
    for (const d of DESTINATIONS) {
      const view = destinationView(d.id);
      const [px, , pz] = d.portal;
      const toPortal = { x: px - view.position[0], z: pz - view.position[2] };
      const toLook = { x: view.look[0] - view.position[0], z: view.look[2] - view.position[2] };
      const dot =
        (toPortal.x * toLook.x + toPortal.z * toLook.z) /
        (Math.hypot(toPortal.x, toPortal.z) * Math.hypot(toLook.x, toLook.z));
      expect(dot).toBeGreaterThan(Math.cos((25 * Math.PI) / 180));
    }
  });

  it("widens and lowers the narrow-screen project framing to keep labels visible", () => {
    const desktop = destinationView("projects");
    const mobile = destinationView("projects", true);
    expect(dist(mobile.position)).toBeGreaterThan(dist(desktop.position));
    expect(mobile.look[1]).toBeLessThan(desktop.look[1]);
    expect(mobile.look).toEqual([3.24, 1.2, 9.98]);
  });
});
