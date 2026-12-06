import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * single parts of the earlier look that can come back on their own, and newer additions of the
 * original that can be turned off; the layout itself lives in the navigation layout store
 */
interface DesignPrefsState {
  /** the whole player bar fills up as the song plays, instead of the small timeline */
  classicProgress: boolean;
  /** white (dark) / black (light) instead of the accent colour */
  classicColors: boolean;
  /** search, equalizer and speed popups just fade in instead of growing out of their button */
  classicPopups: boolean;
  /** no scrollbars, like before the overlay scrollbar came */
  classicScrollbars: boolean;
  /** the liner team's announcements in the app */
  showAnnouncements: boolean;
  /** the newest release next to the artist's name on artist pages */
  showLatestRelease: boolean;
  setClassicProgress: (on: boolean) => void;
  setClassicColors: (on: boolean) => void;
  setClassicPopups: (on: boolean) => void;
  setClassicScrollbars: (on: boolean) => void;
  setShowAnnouncements: (on: boolean) => void;
  setShowLatestRelease: (on: boolean) => void;
}

export const useDesignPrefsStore = create<DesignPrefsState>()(
  persist(
    (set) => ({
      classicProgress: false,
      classicColors: false,
      classicPopups: false,
      classicScrollbars: false,
      showAnnouncements: true,
      showLatestRelease: true,
      setClassicProgress: (classicProgress) => set({ classicProgress }),
      setClassicColors: (classicColors) => set({ classicColors }),
      setClassicPopups: (classicPopups) => set({ classicPopups }),
      setClassicScrollbars: (classicScrollbars) => set({ classicScrollbars }),
      setShowAnnouncements: (showAnnouncements) => set({ showAnnouncements }),
      setShowLatestRelease: (showLatestRelease) => set({ showLatestRelease }),
    }),
    {
      name: "liner-design-prefs",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        classicProgress: state.classicProgress,
        classicColors: state.classicColors,
        classicPopups: state.classicPopups,
        classicScrollbars: state.classicScrollbars,
        showAnnouncements: state.showAnnouncements,
        showLatestRelease: state.showLatestRelease,
      }),
    },
  ),
);
