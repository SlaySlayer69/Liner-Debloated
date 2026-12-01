import { describe, expect, it, vi } from "vitest";

vi.mock("@/shared/api", () => ({ api: {} }));
vi.mock("@/features/library/hooks/usePlaylists", () => ({
  notifyLibraryChanged: vi.fn(),
}));

const { planDuplicateCleanup } = await import("./cleanupDuplicates");

const playlist = (
  id: string,
  title: string,
  trackCount = 0,
  createdAt = `2026-11-0${id.length}T00:00:00Z`,
) => ({ id, title, trackCount, createdAt });

describe("planDuplicateCleanup", () => {
  it("removes only empty copies and keeps one per name", () => {
    const doomed = planDuplicateCleanup(
      [
        playlist("a", "Metal", 12),
        playlist("b", "Metal"),
        playlist("c", "metal "),
        playlist("d", "Rock"),
        playlist("ee", "Rock"),
        playlist("f", "Solo"),
      ],
      new Set(),
    );
    // Metal keeps the one with songs; Rock keeps the oldest; a unique empty one stays
    expect(doomed.map((p) => p.id).sort()).toEqual(["b", "c", "ee"]);
  });

  it("keeps the copy the sync follows, even when it is empty", () => {
    const doomed = planDuplicateCleanup(
      [
        playlist("x", "Chill"),
        playlist("yy", "Chill"),
        playlist("zzz", "Chill"),
      ],
      new Set(["zzz"]),
    );
    expect(doomed.map((p) => p.id).sort()).toEqual(["x", "yy"]);
  });

  it("never touches a playlist with songs", () => {
    const doomed = planDuplicateCleanup(
      [playlist("a", "Mix", 3), playlist("b", "Mix", 5)],
      new Set(),
    );
    expect(doomed).toEqual([]);
  });
});
