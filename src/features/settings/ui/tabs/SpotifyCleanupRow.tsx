import { useState } from "react";
import { DeleteLine } from "@mingcute/react";
import { useTranslation } from "@/languages";
import { cn } from "@/shared/lib";
import { ConfirmPill, accountCardActionClassName } from "@/shared/ui";
import {
  findDuplicateEmptyPlaylists,
  removeDuplicateEmptyPlaylists,
  type PlaylistSummary,
} from "@/features/spotify-sync";
import { SettingRow } from "../controls";

type CleanupState =
  | { step: "idle" }
  | { step: "searching" }
  | { step: "found"; doomed: PlaylistSummary[] }
  | { step: "removing"; count: number }
  | { step: "done"; removed: number }
  | { step: "failed" };

/** finds empty copies of the same playlist name (left behind by older syncs) and removes them */
export function SpotifyCleanupRow({ searchQuery }: { searchQuery?: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<CleanupState>({ step: "idle" });

  const search = async () => {
    setState({ step: "searching" });
    try {
      setState({ step: "found", doomed: await findDuplicateEmptyPlaylists() });
    } catch {
      setState({ step: "failed" });
    }
  };

  const remove = async (doomed: PlaylistSummary[]) => {
    setState({ step: "removing", count: doomed.length });
    const removed = await removeDuplicateEmptyPlaylists(doomed);
    setState({ step: "done", removed });
  };

  const description =
    state.step === "searching"
      ? t("settings.spotify.cleanup.searching")
      : state.step === "found"
        ? state.doomed.length > 0
          ? t("settings.spotify.cleanup.found", { count: state.doomed.length })
          : t("settings.spotify.cleanup.none")
        : state.step === "removing"
          ? t("settings.spotify.cleanup.removing", { count: state.count })
          : state.step === "done"
            ? t("settings.spotify.cleanup.done", { count: state.removed })
            : state.step === "failed"
              ? t("settings.spotify.cleanup.failed")
              : t("settings.spotify.cleanup.description");

  return (
    <SettingRow
      title={t("settings.spotify.cleanup.title")}
      description={description}
      titleKey="settings.spotify.cleanup.title"
      descKey="settings.spotify.cleanup.description"
      icon={<DeleteLine size={20} />}
      searchQuery={searchQuery}
      control={
        state.step === "found" && state.doomed.length > 0 ? (
          <ConfirmPill
            label={t("settings.spotify.cleanup.remove", {
              count: state.doomed.length,
            })}
            actionLabel={t("settings.spotify.cleanup.remove", {
              count: state.doomed.length,
            })}
            confirmLabel={t("common.confirm") || "Confirm"}
            onConfirm={() => void remove(state.doomed)}
          />
        ) : (
          <button
            type="button"
            disabled={state.step === "searching" || state.step === "removing"}
            onClick={() => void search()}
            className={cn(
              accountCardActionClassName,
              "bg-fill text-text-primary hover:bg-fill-hover",
            )}
          >
            {t("settings.spotify.cleanup.search")}
          </button>
        )
      }
    />
  );
}
