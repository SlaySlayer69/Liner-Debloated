import { useEffect } from "react";
import {
  DEFAULT_ACCENT,
  accentTones,
  useAccentStore,
} from "../store/accentStore";
import { useDesignPrefsStore } from "../store/designPrefsStore";
import { useIsDarkTheme } from "../store/customizationStore";

// the colours of the earlier, accent-free look
const CLASSIC_TONES = {
  dark: { fill: "#ffffff", text: "#ffffff", button: "#d9d9dd", ink: "#000000" },
  light: {
    fill: "#18181b",
    text: "#18181b",
    button: "#18181b",
    ink: "#ffffff",
  },
};

export function useAccentSync() {
  const accent = useAccentStore((state) => state.accent);
  const classicColors = useDesignPrefsStore((state) => state.classicColors);
  const dark = useIsDarkTheme();

  useEffect(() => {
    const style = document.documentElement.style;
    if (classicColors) {
      const tones = dark ? CLASSIC_TONES.dark : CLASSIC_TONES.light;
      style.setProperty("--accent-brand", tones.fill);
      style.setProperty("--accent-brand-text", tones.text);
      style.setProperty("--btn-primary-bg", tones.button);
      style.setProperty("--btn-primary-text", tones.ink);
      return;
    }
    style.removeProperty("--btn-primary-bg");
    if (accent === DEFAULT_ACCENT) {
      style.removeProperty("--accent-brand");
      style.removeProperty("--accent-brand-text");
      style.removeProperty("--btn-primary-text");
      return;
    }
    const tones = accentTones(accent, dark);
    style.setProperty("--accent-brand", tones.fill);
    style.setProperty("--accent-brand-text", tones.text);
    style.setProperty("--btn-primary-text", tones.ink);
  }, [accent, classicColors, dark]);
}
