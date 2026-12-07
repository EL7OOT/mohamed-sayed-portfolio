import { describe, expect, it } from "vitest";
import { CV_DOWNLOAD, PROFILE, PROJECTS } from "./data";

describe("CV-verified project content", () => {
  it("keeps the supplied project order and exact technology stacks", () => {
    expect(PROJECTS.map((p) => p.title)).toEqual(["Evo Events", "La3eeb", "Habit Hero"]);
    expect(PROJECTS[0]?.stack).toEqual([
      "React 19",
      "TypeScript",
      "TanStack Start",
      "TanStack Router",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Nitro",
      "Vitest",
    ]);
    expect(PROJECTS[1]?.stack).toEqual([
      "React 19",
      "TypeScript",
      "TanStack Start",
      "TanStack Router",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Leaflet",
      "OpenStreetMap",
      "Recharts",
      "Vitest",
    ]);
    expect(PROJECTS[2]?.stack).toEqual(["Flutter", "BLoC", "Hive", "Clean Architecture"]);
  });

  it("provides a live link only for Evo Events", () => {
    expect(PROJECTS[0]?.link).toEqual({ url: "https://evoevents.bond", label: "Visit project" });
    expect(PROJECTS[1]?.link).toBeUndefined();
    expect(PROJECTS[2]?.link).toBeUndefined();
    expect(PROJECTS[1]?.status).toBe("Not deployed yet");
  });

  it("keeps the five remaining Evo screenshots and the other project galleries", () => {
    expect(PROJECTS.map((p) => p.images.length)).toEqual([5, 5, 4]);
    expect(PROJECTS[0]?.images.map((image) => image.src.split("/").pop())).toEqual([
      "evo-events-admin-dashboard.png",
      "evo-events-digital-ticket-qr.png",
      "evo-events-control-center.png",
      "evo-events-staff-scanner.png",
      "evo-events-guest-list-import.png",
    ]);
    expect(PROJECTS[0]?.images[0]?.src).toContain("evo-events-admin-dashboard.png");
    expect(PROJECTS[1]?.images[0]?.src).toContain("la3eeb-home.png");
    expect(PROJECTS[2]?.images[0]?.src).toContain("habit-hero-app-photo.png");
  });

  it("preserves the tall Habit Hero screenshots at their supplied dimensions", () => {
    expect(PROJECTS[2]?.images.map((image) => [image.width, image.height])).toEqual([
      [634, 1280],
      [645, 1280],
      [641, 1280],
      [634, 1280],
    ]);
  });
});

describe("current contact and CV downloads", () => {
  it("uses the exact WhatsApp number and link", () => {
    expect(PROFILE.whatsapp).toEqual({
      number: "+20 100 679 9838",
      url: "https://wa.me/201006799838",
    });
  });

  it("uses the newly supplied CV filename and a same-origin asset URL", () => {
    expect(CV_DOWNLOAD.filename).toBe("Mohamed_Sayed_CV_Updated_Original_Design.pdf");
    expect(CV_DOWNLOAD.url).toMatch(/^\/__l5e\/assets-v1\/.+\/Mohamed_Sayed_CV_Updated_Original_Design\.pdf$/);
  });
});
