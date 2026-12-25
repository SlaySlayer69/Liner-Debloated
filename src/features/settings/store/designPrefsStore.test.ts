import { beforeEach, describe, expect, it } from "vitest";
import { migrateDesignPrefs } from "./designPrefsStore";
import { useMotionPrefsStore } from "./motionPrefsStore";

describe("migrateDesignPrefs", () => {
  beforeEach(() => useMotionPrefsStore.setState({ popupMorph: true }));

  it("moves the popup switch and extends a fully classic look", () => {
    const next = migrateDesignPrefs({
      classicProgress: true,
      classicColors: true,
      classicPopups: true,
      classicScrollbars: true,
    });
    expect(useMotionPrefsStore.getState().popupMorph).toBe(false);
    expect(next).toMatchObject({
      classicThemePicker: true,
      classicSelection: true,
      classicText: true,
    });
    expect(next).not.toHaveProperty("classicPopups");
  });

  it("leaves a custom look alone", () => {
    const next = migrateDesignPrefs({ classicColors: true });
    expect(next).toEqual({ classicColors: true });
    expect(useMotionPrefsStore.getState().popupMorph).toBe(true);
  });
});
