import { api, ApiError } from "@/shared/api";
import type {
  ArtistSnapshotInput,
  CollectionSnapshotInput,
  SearchResult,
  Track,
} from "@/shared/contracts";
import {
  artistsMatch,
  cleanTitle,
  findCatalogMatch,
} from "@/shared/media/matching";
import {
  likedTracksSnapshot,
  loadLikedTracks,
  setTrackLiked,
} from "@/features/library/hooks/useLikedTracks";
import type {
  SpotifyAlbum,
  SpotifyArtist,
  SpotifyImage,
  SpotifyTrack,
} from "../api/spotifyClient";
import { LinerPlaylistMissingError, type LinerTarget } from "./syncEngine";

function largestImage(images?: SpotifyImage[] | null): string | undefined {
  if (!images?.length) return undefined;
  return [...images].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url;
}

const sameTitle = (left: string, right: string) => {
  const a = cleanTitle(left).toLowerCase();
  const b = cleanTitle(right).toLowerCase();
  return a.length > 0 && a === b;
};

const isMissing = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 410);

async function matchTrack(track: SpotifyTrack): Promise<Track | null> {
  const outcome = await findCatalogMatch({
    sourceId: `spotify:${track.id}`,
    title: track.name,
    artists: track.artists.map((artist) => artist.name).filter(Boolean),
    ...(track.album?.name ? { album: track.album.name } : {}),
    ...(track.duration_ms ? { durationMs: track.duration_ms } : {}),
    ...(largestImage(track.album?.images)
      ? { coverUrl: largestImage(track.album?.images) }
      : {}),
  });
  return outcome.status === "approved" ? outcome.track : null;
}

async function matchAlbum(album: SpotifyAlbum) {
  const artist = album.artists[0]?.name ?? "";
  const { items } = await api.search(`${album.name} ${artist}`.trim(), "album");
  const hit = items.find(
    (item): item is Extract<SearchResult, { type: "album" }> =>
      item.type === "album" &&
      sameTitle(item.title, album.name) &&
      (!artist ||
        item.artists.some((candidate) => artistsMatch(artist, candidate.name))),
  );
  if (!hit) return null;
  return {
    id: hit.id,
    snapshot: {
      title: hit.title,
      ...(hit.cover ? { cover: { url: hit.cover.url } } : {}),
      ...(hit.artists.length ? { artists: hit.artists } : {}),
      ...(album.total_tracks ? { trackCount: album.total_tracks } : {}),
    },
  };
}

async function matchArtist(artist: SpotifyArtist) {
  const { items } = await api.search(artist.name, "artist");
  const hit = items.find(
    (item): item is Extract<SearchResult, { type: "artist" }> =>
      item.type === "artist" && artistsMatch(artist.name, item.name),
  );
  if (!hit) return null;
  return {
    id: hit.id,
    snapshot: {
      name: hit.name,
      ...(hit.cover ? { cover: { url: hit.cover.url } } : {}),
    },
  };
}

/** liner track id -> playlist item id of everything in the playlist */
async function playlistItemIds(
  playlistId: string,
): Promise<Record<string, string>> {
  const read = await api.readUserPlaylist(playlistId);
  if (read.notModified) return {};
  const ids: Record<string, string> = {};
  for (const item of read.items) ids[item.track.id] = item.id;
  return ids;
}

async function addPlaylistTracks(
  playlistId: string,
  tracks: Track[],
): Promise<Record<string, string>> {
  try {
    // the api answers with counts only; the item ids come from reading the playlist back
    await api.addPlaylistTracks(
      playlistId,
      tracks.map((track) => track.id),
    );
  } catch (error) {
    if (isMissing(error) && !(await linerTarget.hasPlaylist(playlistId)))
      throw new LinerPlaylistMissingError();
    throw error;
  }
  const items = await playlistItemIds(playlistId);
  const wanted = new Set(tracks.map((track) => track.id));
  return Object.fromEntries(
    Object.entries(items).filter(([trackId]) => wanted.has(trackId)),
  );
}

// the user's own playlists, read at most every few seconds during one sync
let ownPlaylists: { at: number; ids: Promise<Set<string>> } | null = null;
const OWN_PLAYLISTS_TTL_MS = 10_000;

function ownPlaylistIds(): Promise<Set<string>> {
  if (ownPlaylists && Date.now() - ownPlaylists.at < OWN_PLAYLISTS_TTL_MS)
    return ownPlaylists.ids;
  const ids = api
    .listPlaylists()
    .then(({ items }) => new Set(items.map((playlist) => playlist.id)));
  ownPlaylists = { at: Date.now(), ids };
  // a failed read must not be remembered as "no playlists"
  ids.catch(() => {
    ownPlaylists = null;
  });
  return ids;
}

export const linerTarget: LinerTarget = {
  matchTrack,
  matchAlbum,
  matchArtist,

  async likedTrackIds() {
    await loadLikedTracks(true);
    const liked = likedTracksSnapshot();
    // without the real list every existing like would look like one the sync made,
    // and could later be removed again: better skip this run
    if (!liked.fromServer) throw new Error("liked_tracks_unavailable");
    return new Set(liked.tracks.map((track) => track.id));
  },
  setLiked: (trackId, liked) => setTrackLiked(trackId, liked),

  async savedCollectionIds(type) {
    const { items } =
      type === "artists"
        ? await api.listSavedCollections("artists")
        : await api.listSavedCollections("albums");
    return new Set(items.map((entry) => entry.id));
  },
  async saveCollection(type, item) {
    if (type === "artists")
      await api.saveCollection(
        "artists",
        item.id,
        item.snapshot as ArtistSnapshotInput,
      );
    else
      await api.saveCollection(
        "albums",
        item.id,
        item.snapshot as CollectionSnapshotInput,
      );
  },
  removeCollection: (type, id) => api.removeCollection(type, id),

  async createPlaylist(title, description) {
    const playlist = await api.createPlaylist({
      title: title.trim().slice(0, 200) || "Spotify",
      ...(description ? { description: description.slice(0, 2000) } : {}),
    });
    ownPlaylists = null;
    return playlist.id;
  },
  // decided from the user's playlist list, never from a failed read: a server error
  // (or an api that moved) must not look like a deleted playlist and start a new copy
  async hasPlaylist(playlistId) {
    return (await ownPlaylistIds()).has(playlistId);
  },
  addPlaylistTracks,
  async removePlaylistItem(playlistId, itemId) {
    try {
      await api.removePlaylistItem(playlistId, itemId);
    } catch (error) {
      if (!isMissing(error)) throw error;
      // the item is gone already; only a missing playlist matters to the engine
      if (!(await linerTarget.hasPlaylist(playlistId)))
        throw new LinerPlaylistMissingError();
    }
  },
};
