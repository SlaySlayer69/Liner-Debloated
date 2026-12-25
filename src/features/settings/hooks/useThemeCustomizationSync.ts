import { useEffect } from "react";
import { useEffectiveCoverGlow } from "../store/customizationStore";
import { useDesignPrefsStore } from "../store/designPrefsStore";
import { useAccentSync } from "./useAccentSync";

export function useThemeCustomizationSync() {
  const coverGlow = useEffectiveCoverGlow();
  const classicSelection = useDesignPrefsStore((s) => s.classicSelection);
  const classicText = useDesignPrefsStore((s) => s.classicText);
  useAccentSync();

  useEffect(() => {
    document.documentElement.dataset.coverGlow = coverGlow ? "on" : "off";
  }, [coverGlow]);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-classic-selection", classicSelection);
    root.toggleAttribute("data-classic-text", classicText);
  }, [classicSelection, classicText]);
}
