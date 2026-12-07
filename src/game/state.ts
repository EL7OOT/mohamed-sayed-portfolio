import { create } from "zustand";
import type { DestinationId } from "@/portfolio/data";
import { nextInJourney } from "./nav";

export type Phase = "intro" | "world";

interface NavState {
  phase: Phase;
  /** When set, the camera snaps to its target once, then clears the flag. */
  instantCamera: boolean;
  activeDest: DestinationId | null;
  journeyActive: boolean;
  soundOn: boolean;
  reducedMotion: boolean;
  enterWorld: (instant?: boolean) => void;
  finishInstant: () => void;
  selectDest: (id: DestinationId) => void;
  closeDest: () => void;
  startJourney: () => void;
  nextJourney: () => void;
  exitJourney: () => void;
  toggleSound: () => void;
  setReducedMotion: (v: boolean) => void;
}

export const useNavStore = create<NavState>((set, get) => ({
  phase: "intro",
  instantCamera: false,
  activeDest: null,
  journeyActive: false,
  soundOn: false,
  reducedMotion: false,

  enterWorld: (instant = false) =>
    set({ phase: "world", instantCamera: instant, activeDest: null }),
  finishInstant: () => set({ instantCamera: false }),
  selectDest: (id) => set({ activeDest: id }),
  closeDest: () => set({ activeDest: null }),

  startJourney: () => {
    const next = nextInJourney(null);
    set({ journeyActive: true, activeDest: next });
  },
  nextJourney: () => {
    const { activeDest, journeyActive } = get();
    if (!journeyActive) return;
    const next = nextInJourney(activeDest);
    if (next) {
      set({ activeDest: next });
    } else {
      // Journey complete: return to the island.
      set({ journeyActive: false, activeDest: null });
    }
  },
  exitJourney: () => set({ journeyActive: false }),

  toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
  setReducedMotion: (v) => set({ reducedMotion: v }),
}));
