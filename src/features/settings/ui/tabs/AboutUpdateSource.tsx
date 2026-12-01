import { useEffect, useState } from "react";
import { GithubFill } from "@mingcute/react";
import { useTranslation } from "@/languages";
import { TextInput } from "@/shared/ui";
import {
  FORK_RELEASES_URL,
  FORK_REPO,
  FORK_TOKEN_URL,
} from "@/shared/config/fork";

const openUrl = (url: string) =>
  window.open(url, "_blank", "noopener,noreferrer");

/** where updates come from, and the token that lets the app see this fork's draft releases */
export function AboutUpdateSource() {
  const { t } = useTranslation();
  const electron = window.linerElectron;
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [token, setToken] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    electron
      ?.forkUpdaterStatus?.()
      .then((status) => {
        if (!cancelled) setHasToken(status.hasToken);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [electron]);

  if (!electron?.forkUpdaterSetToken) return null;

  const save = async (next: string | null) => {
    setSaving(true);
    try {
      setHasToken(Boolean(await electron.forkUpdaterSetToken?.(next)));
      setToken("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex w-full max-w-[520px] flex-col gap-[8px] rounded-item bg-fill px-[14px] py-[12px]">
      <button
        type="button"
        onClick={() => openUrl(FORK_RELEASES_URL)}
        className="flex w-fit cursor-pointer items-center gap-[8px] border-0 bg-transparent p-0 text-label font-[600] text-text-primary hover:underline"
      >
        <GithubFill size={16} />
        {t("settings.about.updates_from", { repo: FORK_REPO })}
      </button>
      <span className="text-caption leading-[17px] text-text-tertiary">
        {hasToken
          ? t("settings.about.token_saved")
          : t("settings.about.token_hint")}{" "}
        {!hasToken && (
          <button
            type="button"
            onClick={() => openUrl(FORK_TOKEN_URL)}
            className="cursor-pointer border-0 bg-transparent p-0 text-caption text-text-secondary underline hover:text-text-primary"
          >
            {t("settings.about.token_create")}
          </button>
        )}
      </span>
      {hasToken ? (
        <button
          type="button"
          disabled={saving}
          onClick={() => void save(null)}
          className="h-[30px] w-fit cursor-pointer rounded-full border-0 bg-fill-hover px-[14px] text-body font-[500] text-text-primary disabled:opacity-60"
        >
          {t("settings.about.token_remove")}
        </button>
      ) : (
        <div className="flex items-center gap-[8px]">
          <TextInput
            size="sm"
            type="password"
            className="flex-1"
            value={token}
            spellCheck={false}
            placeholder="github_pat_…"
            onChange={(event) => setToken(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && token.trim()) void save(token);
            }}
          />
          <button
            type="button"
            disabled={saving || !token.trim()}
            onClick={() => void save(token)}
            className="h-[30px] shrink-0 cursor-pointer rounded-full border-0 bg-text-primary/85 px-[14px] text-body font-[500] text-bg-primary hover:bg-text-primary disabled:cursor-default disabled:opacity-60"
          >
            {t("settings.about.token_save")}
          </button>
        </div>
      )}
    </div>
  );
}
