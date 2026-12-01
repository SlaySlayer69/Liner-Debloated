import { api } from "@/shared/api";
import { notifyLibraryChanged } from "@/features/library/hooks/usePlaylists";
import { useSpotifySyncStore } from "../store/spotifySyncStore";

export interface PlaylistSummary {
  id: string;
  title: string;
  trackCount: number;
  createdAt: string;
}

/**
 * empty copies of a playlist name that exists more than once. Only empty playlists are ever
 * picked, and every name keeps one playlist: the one the sync follows, else one with songs,
 * else the oldest.
 */
export function planDuplicateCleanup(
  playlists: PlaylistSummary[],
  followed: ReadonlySet<string>,
): PlaylistSummary[] {
  const byTitle = new Map<string, PlaylistSummary[]>();
  for (const playlist of playlists) {
    const key = playlist.title.trim().toLowerCase();
    byTitle.set(key, [...(byTitle.get(key) ?? []), playlist]);
  }
  const doomed: PlaylistSummary[] = [];
  for (const group of byTitle.values()) {
    if (group.length < 2) continue;
    const keep =
      group.find((playlist) => followed.has(playlist.id)) ??
      group.find((playlist) => playlist.trackCount > 0) ??
      [...group].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    for (const playlist of group) {
      if (playlist.id === keep.id) continue;
      if (playlist.trackCount > 0 || followed.has(playlist.id)) continue;
      doomed.push(playlist);
    }
  }
  return doomed;
}

function followedPlaylistIds(): Set<string> {
  const { playlists } = useSpotifySyncStore.getState().ledger;
  return new Set(Object.values(playlists).map((entry) => entry.linerId));
}

export async function findDuplicateEmptyPlaylists(): Promise<
  PlaylistSummary[]
> {
  const { items } = await api.listPlaylists();
  return planDuplicateCleanup(items, followedPlaylistIds());
}

/** deletes the planned playlists one by one; returns how many are gone */
export async function removeDuplicateEmptyPlaylists(
  doomed: PlaylistSummary[],
): Promise<number> {
  let removed = 0;
  for (const playlist of doomed) {
    try {
      await api.deletePlaylist(playlist.id);
      removed += 1;
    } catch {
      // one that fails stays; the rest still go
    }
  }
  if (removed > 0) notifyLibraryChanged();
  return removed;
}
