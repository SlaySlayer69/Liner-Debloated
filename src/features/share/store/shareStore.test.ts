import { beforeEach, expect, it, vi } from "vitest";

const showToast = vi.hoisted(() => vi.fn());
vi.mock("@/shared/ui/Toast", () => ({ showToast }));

import { useDesignPrefsStore } from "@/features/settings/store/designPrefsStore";
import { openShare, useShareStore } from "./shareStore";

const item = { kind: "track", itemId: "abc", title: "Song" } as const;
const writeText = vi.fn(() => Promise.resolve());

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  useShareStore.setState({ open: false, item: null });
});

it("opens the friends list", async () => {
  useDesignPrefsStore.setState({ friendSharing: true });
  openShare(item);
  await vi.waitFor(() => expect(useShareStore.getState().open).toBe(true));
  expect(writeText).toHaveBeenCalledOnce();
});

it("only copies the link when sharing with friends is off", async () => {
  useDesignPrefsStore.setState({ friendSharing: false });
  openShare(item);
  await vi.waitFor(() => expect(showToast).toHaveBeenCalledOnce());
  expect(writeText).toHaveBeenCalledOnce();
  expect(useShareStore.getState().open).toBe(false);
});
