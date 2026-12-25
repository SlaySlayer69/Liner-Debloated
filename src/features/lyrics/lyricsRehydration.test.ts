import { beforeEach, describe, expect, it } from "vitest";
import { createJSONStorage } from "zustand/middleware";
import { useLyricsStore } from "./store/lyricsStore";

let saved: string | null = null;

const saveSession = (currentLyricsTrackId: string) => {
  saved = JSON.stringify({
    state: { currentLyricsTrackId, trackOffsets: { "track-a": 400 } },
  });
};

describe("lyrics offset after a restart", () => {
  beforeEach(() => {
    useLyricsStore.persist.setOptions({
      storage: createJSONStorage(() => ({
        getItem: () => saved,
        setItem: (_name, value) => {
          saved = value;
        },
        removeItem: () => {
          saved = null;
        },
      })),
    });
    useLyricsStore.getState().reset();
  });

  it("restores the saved offset of the active track", async () => {
    saveSession("track-a");
    await useLyricsStore.persist.rehydrate();
    expect(useLyricsStore.getState().offsetMs).toBe(400);
  });

  it("does not give another track's offset to a track without one", async () => {
    useLyricsStore.getState().setOffset(300);
    saveSession("track-b");
    await useLyricsStore.persist.rehydrate();
    expect(useLyricsStore.getState().offsetMs).toBe(0);
  });
});
