// updates come from this fork's own github releases, never from the original liner
export const FORK_REPO = "SlaySlayer69/Liner-Debloated";
export const FORK_RELEASES_URL = `https://github.com/${FORK_REPO}/releases`;

export interface GithubAsset {
  name: string;
  /** api url; with Accept: application/octet-stream it answers with the file */
  url: string;
  size: number;
}

export interface GithubRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  html_url: string;
  published_at: string | null;
  created_at: string;
  assets: GithubAsset[];
}

export interface UpdateCandidate {
  version: string;
  notes?: string;
  releaseUrl: string;
  /** the installer for this platform; null where the app cannot install itself */
  asset: GithubAsset | null;
}

const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)$/;

export function parseVersion(value: string): [number, number, number] | null {
  const match = SEMVER.exec(value.trim());
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

export function isNewer(candidate: string, current: string): boolean {
  const a = parseVersion(candidate);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

/** the windows installer is the only one the app runs by itself */
export function installerFor(
  release: GithubRelease,
  platform: NodeJS.Platform,
): GithubAsset | null {
  if (platform !== "win32") return null;
  return (
    release.assets.find((asset) => /^Liner-Setup-.*\.exe$/i.test(asset.name)) ??
    release.assets.find((asset) => asset.name.toLowerCase().endsWith(".exe")) ??
    null
  );
}

/**
 * the newest release above the running version. Drafts count too: this fork only
 * publishes drafts, and the api lists them once a token with access is given.
 */
export function pickUpdate(
  releases: GithubRelease[],
  currentVersion: string,
  platform: NodeJS.Platform,
): UpdateCandidate | null {
  let best: { release: GithubRelease; version: string } | null = null;
  for (const release of releases) {
    if (release.prerelease) continue;
    const version = release.tag_name.replace(/^v/, "");
    if (!parseVersion(version) || !isNewer(version, currentVersion)) continue;
    // on windows a release without its installer cannot be installed: skip it
    if (platform === "win32" && !installerFor(release, platform)) continue;
    if (!best || isNewer(version, best.version)) best = { release, version };
  }
  if (!best) return null;
  return {
    version: best.version,
    ...(best.release.body ? { notes: best.release.body } : {}),
    releaseUrl: best.release.html_url,
    asset: installerFor(best.release, platform),
  };
}
