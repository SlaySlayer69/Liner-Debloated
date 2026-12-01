import { useState, useEffect } from "react";
import { useToast } from "@/shared/ui";
import { useTranslation } from "@/languages";
import { APP_VERSION } from "@/shared/config/version";
import { useUpdaterStore } from "@/features/updater";

export function useAboutAppVersion() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [appVersion, setAppVersion] = useState(APP_VERSION);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<string | null>(null);

  useEffect(() => {
    // the built-in APP_VERSION already shows; main's answer only corrects it
    window.linerElectron
      ?.getAppVersion?.()
      .then((ver) => {
        if (ver) setAppVersion(ver);
      })
      .catch(() => {});
  }, []);

  const handleCheckUpdates = async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    try {
      await useUpdaterStore.getState().checkForUpdates();
      const status = useUpdaterStore.getState().status;
      const updateInfo = useUpdaterStore.getState().updateInfo;
      const error = useUpdaterStore.getState().error;
      if (status === "available" && updateInfo) {
        useUpdaterStore.getState().openDialog();
      } else if (error) {
        toast(t("settings.about.update_check_failed"), "error", {
          description:
            error === "github_token_invalid"
              ? t("settings.about.token_invalid")
              : error,
        });
      } else {
        toast(
          t("settings.about.latest_version_toast", { version: appVersion }),
          "info",
        );
      }
    } catch {
      toast(
        t("settings.about.latest_version_toast", { version: appVersion }),
        "info",
      );
    } finally {
      setCheckingUpdate(false);
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      setLastCheckedTime(timeStr);
    }
  };

  return {
    appVersion,
    checkingUpdate,
    lastCheckedTime,
    handleCheckUpdates,
  };
}
