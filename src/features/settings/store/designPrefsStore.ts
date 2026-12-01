import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * single parts of the earlier look that can come back on their own; the layout itself
 * lives in the navigation layout store
 */
interface DesignPrefsState {
  /** the whole player bar fills up as the song plays, instead of the small timeline */
  classicProgress: boolean;
  /** white (dark) / black (light) instead of the accent colour */
  classicColors: boolean;
  setClassicProgress: (on: boolean) => void;
  setClassicColors: (on: boolean) => void;
}

export const useDesignPrefsStore = create<DesignPrefsState>()(
  persist(
    (set) => ({
      classicProgress: false,
      classicColors: false,
      setClassicProgress: (classicProgress) => set({ classicProgress }),
      setClassicColors: (classicColors) => set({ classicColors }),
    }),
    {
      name: "liner-design-prefs",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        classicProgress: state.classicProgress,
        classicColors: state.classicColors,
      }),
    },
  ),
);
