import { useTranslation } from "@/languages";
import { ToggleSwitch } from "@/shared/ui";
import { useLayoutStyleStore } from "@/features/navigation/store/layoutStyleStore";
import { useDesignPrefsStore } from "../../store/designPrefsStore";
import { useMotionPrefsStore } from "../../store/motionPrefsStore";
import { SegmentedControl, SettingRow, SettingSection } from "../controls";

type DesignPreset = "new" | "classic" | "custom";

/** translation key and stored switch of every part "Classic" turns on */
const CLASSIC_PARTS = [
  ["progress", "classicProgress"],
  ["colors", "classicColors"],
  ["scrollbars", "classicScrollbars"],
  ["theme_picker", "classicThemePicker"],
  ["selection", "classicSelection"],
  ["text", "classicText"],
] as const;

/** the new look, the earlier one, or single parts of the earlier one */
export function DesignSection({ searchQuery }: { searchQuery?: string }) {
  const { t } = useTranslation();
  const classicLayout = useLayoutStyleStore((s) => s.layout === "classic");
  const setLayout = useLayoutStyleStore((s) => s.setLayout);
  const prefs = useDesignPrefsStore();
  const { setPref } = prefs;
  const popupMorph = useMotionPrefsStore((state) => state.popupMorph);
  const setPopupMorph = useMotionPrefsStore((state) => state.setPopupMorph);

  const parts = [
    classicLayout,
    !popupMorph,
    ...CLASSIC_PARTS.map(([, pref]) => prefs[pref]),
  ];
  const preset: DesignPreset = parts.every(Boolean)
    ? "classic"
    : parts.some(Boolean)
      ? "custom"
      : "new";

  const applyPreset = (next: DesignPreset) => {
    if (next === "custom") return;
    const classic = next === "classic";
    setLayout(classic ? "classic" : "modern");
    setPopupMorph(!classic);
    for (const [, pref] of CLASSIC_PARTS) setPref(pref, classic);
  };

  const toggle = (
    key: string,
    checked: boolean,
    onChange: (on: boolean) => void,
  ) => (
    <SettingRow
      key={key}
      title={t(`settings.design.${key}.title`)}
      description={t(`settings.design.${key}.description`)}
      titleKey={`settings.design.${key}.title`}
      descKey={`settings.design.${key}.description`}
      searchQuery={searchQuery}
      control={<ToggleSwitch checked={checked} onChange={onChange} />}
    />
  );

  return (
    <>
      <SettingSection label={t("settings.design.title")}>
        <SettingRow
          title={t("settings.design.preset.title")}
          description={t("settings.design.preset.description")}
          titleKey="settings.design.preset.title"
          descKey="settings.design.preset.description"
          searchQuery={searchQuery}
          control={
            <SegmentedControl<DesignPreset>
              ariaLabel={t("settings.design.preset.title")}
              value={preset}
              onChange={applyPreset}
              options={[
                { value: "new", label: t("settings.design.preset.new") },
                {
                  value: "classic",
                  label: t("settings.design.preset.classic"),
                },
                ...(preset === "custom"
                  ? [
                      {
                        value: "custom" as const,
                        label: t("settings.design.preset.custom"),
                      },
                    ]
                  : []),
              ]}
            />
          }
        />
        {toggle("layout", classicLayout, (on) =>
          setLayout(on ? "classic" : "modern"),
        )}
        {CLASSIC_PARTS.map(([key, pref]) =>
          toggle(key, prefs[pref], (on) => setPref(pref, on)),
        )}
        {toggle("popups", !popupMorph, (on) => setPopupMorph(!on))}
      </SettingSection>
      <SettingSection label={t("settings.design.upstream_title")}>
        {toggle("latest_release", prefs.showLatestRelease, (on) =>
          setPref("showLatestRelease", on),
        )}
        {toggle("friend_sharing", prefs.friendSharing, (on) =>
          setPref("friendSharing", on),
        )}
        {toggle("queue_beside", prefs.queueBesidePage, (on) =>
          setPref("queueBesidePage", on),
        )}
      </SettingSection>
    </>
  );
}
