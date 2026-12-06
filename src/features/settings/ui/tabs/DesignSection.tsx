import { useTranslation } from "@/languages";
import { ToggleSwitch } from "@/shared/ui";
import { useLayoutStyleStore } from "@/features/navigation/store/layoutStyleStore";
import { useDesignPrefsStore } from "../../store/designPrefsStore";
import { SegmentedControl, SettingRow, SettingSection } from "../controls";

type DesignPreset = "new" | "classic" | "custom";

/** the new look, the earlier one, or single parts of the earlier one */
export function DesignSection({ searchQuery }: { searchQuery?: string }) {
  const { t } = useTranslation();
  const classicLayout = useLayoutStyleStore((s) => s.layout === "classic");
  const setLayout = useLayoutStyleStore((s) => s.setLayout);
  const classicProgress = useDesignPrefsStore((s) => s.classicProgress);
  const classicColors = useDesignPrefsStore((s) => s.classicColors);
  const setClassicProgress = useDesignPrefsStore((s) => s.setClassicProgress);
  const setClassicColors = useDesignPrefsStore((s) => s.setClassicColors);
  const classicPopups = useDesignPrefsStore((s) => s.classicPopups);
  const classicScrollbars = useDesignPrefsStore((s) => s.classicScrollbars);
  const setClassicPopups = useDesignPrefsStore((s) => s.setClassicPopups);
  const setClassicScrollbars = useDesignPrefsStore(
    (s) => s.setClassicScrollbars,
  );
  const showAnnouncements = useDesignPrefsStore((s) => s.showAnnouncements);
  const showLatestRelease = useDesignPrefsStore((s) => s.showLatestRelease);
  const setShowAnnouncements = useDesignPrefsStore(
    (s) => s.setShowAnnouncements,
  );
  const setShowLatestRelease = useDesignPrefsStore(
    (s) => s.setShowLatestRelease,
  );

  const parts = [
    classicLayout,
    classicProgress,
    classicColors,
    classicPopups,
    classicScrollbars,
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
    setClassicProgress(classic);
    setClassicColors(classic);
    setClassicPopups(classic);
    setClassicScrollbars(classic);
  };

  const toggle = (
    key: string,
    checked: boolean,
    onChange: (on: boolean) => void,
  ) => (
    <SettingRow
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
        <SettingRow
          title={t("settings.design.layout.title")}
          description={t("settings.design.layout.description")}
          titleKey="settings.design.layout.title"
          descKey="settings.design.layout.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={classicLayout}
              onChange={(on) => setLayout(on ? "classic" : "modern")}
            />
          }
        />
        <SettingRow
          title={t("settings.design.progress.title")}
          description={t("settings.design.progress.description")}
          titleKey="settings.design.progress.title"
          descKey="settings.design.progress.description"
          searchQuery={searchQuery}
          control={
            <ToggleSwitch
              checked={classicProgress}
              onChange={setClassicProgress}
            />
          }
        />
        {toggle("colors", classicColors, setClassicColors)}
        {toggle("popups", classicPopups, setClassicPopups)}
        {toggle("scrollbars", classicScrollbars, setClassicScrollbars)}
      </SettingSection>
      <SettingSection label={t("settings.design.upstream_title")}>
        {toggle("announcements", showAnnouncements, setShowAnnouncements)}
        {toggle("latest_release", showLatestRelease, setShowLatestRelease)}
      </SettingSection>
    </>
  );
}
