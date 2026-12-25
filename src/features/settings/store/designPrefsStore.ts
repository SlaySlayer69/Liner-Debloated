import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useMotionPrefsStore } from "./motionPrefsStore";

/**
 * single parts of the earlier look that can come back on their own, and newer additions of the
 * original that can be turned off; the layout itself lives in the navigation layout store, the
 * popup animation in the motion prefs store
 */
interface DesignPrefs {
  /** the whole player bar fills up as the song plays, instead of the small timeline */
  classicProgress: boolean;
  /** white (dark) / black (light) instead of the accent colour */
  classicColors: boolean;
  /** no scrollbars, like before the overlay scrollbar came */
  classicScrollbars: boolean;
  /** a plain switch for the theme instead of the window previews */
  classicThemePicker: boolean;
  /** the system's text selection and caret instead of the accent colour */
  classicSelection: boolean;
  /** text rendering as before the geometric one on windows */
  classicText: boolean;
  /** the newest release next to the artist's name on artist pages */
  showLatestRelease: boolean;
  /** share opens the friends list and friends' shares pop up; off: share only copies the link */
  friendSharing: boolean;
  /** the page gets narrower next to the open queue; off: the queue covers its right side */
  queueBesidePage: boolean;
}

interface DesignPrefsState extends DesignPrefs {
  setPref: (key: keyof DesignPrefs, on: boolean) => void;
}

const DEFAULTS: DesignPrefs = {
  classicProgress: false,
  classicColors: false,
  classicScrollbars: false,
  classicThemePicker: false,
  classicSelection: false,
  classicText: false,
  showLatestRelease: true,
  friendSharing: true,
  queueBesidePage: true,
};

type SavedV0 = Partial<DesignPrefs> & { classicPopups?: boolean };

/** v0 had its own popup switch, and "Classic" did not cover the parts added since */
export function migrateDesignPrefs(saved: SavedV0): Partial<DesignPrefs> {
  const { classicPopups, ...rest } = saved;
  if (classicPopups) useMotionPrefsStore.getState().setPopupMorph(false);
  const allClassic =
    saved.classicProgress &&
    saved.classicColors &&
    saved.classicScrollbars &&
    classicPopups;
  return allClassic
    ? {
        ...rest,
        classicThemePicker: true,
        classicSelection: true,
        classicText: true,
      }
    : rest;
}

export const useDesignPrefsStore = create<DesignPrefsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setPref: (key, on) => set({ [key]: on }),
    }),
    {
      name: "liner-design-prefs",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      migrate: (saved) => migrateDesignPrefs((saved ?? {}) as SavedV0),
      partialize: (state): Partial<DesignPrefs> => ({
        classicProgress: state.classicProgress,
        classicColors: state.classicColors,
        classicScrollbars: state.classicScrollbars,
        classicThemePicker: state.classicThemePicker,
        classicSelection: state.classicSelection,
        classicText: state.classicText,
        showLatestRelease: state.showLatestRelease,
        friendSharing: state.friendSharing,
        queueBesidePage: state.queueBesidePage,
      }),
    },
  ),
);
