import { create } from "zustand";
import type { SharedItem } from "@/shared/api/endpoints/shares";
import { buildShareUrl } from "@/shared/utils/share";
import { showToast } from "@/shared/ui/Toast";
import { createTranslatorSync, getStoredLocale } from "@/languages";
import { useDesignPrefsStore } from "@/features/settings/store/designPrefsStore";

const MAX_TEXT = 300;
const MAX_ARTWORK_URL = 500;

interface ShareState {
  open: boolean;
  item: SharedItem | null;
  close: () => void;
}

export const useShareStore = create<ShareState>()((set) => ({
  open: false,
  item: null,
  close: () => set({ open: false }),
}));

function sendable(item: SharedItem): SharedItem {
  const artwork = item.artworkUrl;
  return {
    kind: item.kind,
    itemId: item.itemId,
    title: item.title.slice(0, MAX_TEXT) || item.itemId,
    subtitle: item.subtitle?.slice(0, MAX_TEXT) || undefined,
    artworkUrl:
      artwork?.startsWith("https://") && artwork.length <= MAX_ARTWORK_URL
        ? artwork
        : undefined,
  };
}

export function openShare(item: SharedItem, failureMessage?: string): void {
  if (!navigator.clipboard) return;
  void Promise.resolve(
    navigator.clipboard.writeText(buildShareUrl(item.kind, item.itemId)),
  ).then(
    () => {
      if (useDesignPrefsStore.getState().friendSharing) {
        useShareStore.setState({ open: true, item: sendable(item) });
        return;
      }
      // sharing with friends is off: the copied link is all there is to it
      const t = createTranslatorSync(getStoredLocale());
      showToast(t("common.link_copied"), "checkmark", {
        description: item.subtitle
          ? `${item.title} — ${item.subtitle}`
          : item.title,
      });
    },
    () => {
      if (failureMessage) showToast(failureMessage, "error");
    },
  );
}
