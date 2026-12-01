import { app, net, safeStorage, shell, type BrowserWindow } from "electron";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { handleTrusted } from "../ipc-guard.js";
import {
  FORK_REPO,
  pickUpdate,
  type GithubRelease,
  type UpdateCandidate,
} from "./releases.js";

const API = `https://api.github.com/repos/${FORK_REPO}/releases?per_page=30`;
const FIRST_CHECK_MS = 8_000;
const CHECK_EVERY_MS = 6 * 60 * 60_000;

// the token only lets the app see this fork's draft releases; kept encrypted on disk
function tokenFile() {
  return path.join(app.getPath("userData"), "auth", "github-updates.bin");
}

function readToken(): string | null {
  try {
    if (!safeStorage.isEncryptionAvailable()) return null;
    const raw = fs.readFileSync(tokenFile());
    const token = safeStorage.decryptString(raw).trim();
    return token || null;
  } catch {
    return null;
  }
}

function writeToken(token: string | null) {
  const file = tokenFile();
  if (!token) {
    fs.rmSync(file, { force: true });
    return;
  }
  if (!safeStorage.isEncryptionAvailable())
    throw new Error("encryption_unavailable");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, safeStorage.encryptString(token), { mode: 0o600 });
}

function headers(accept = "application/vnd.github+json"): HeadersInit {
  const token = readToken();
  return {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Liner-Debloated-Updater",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchReleases(): Promise<GithubRelease[]> {
  const response = await net.fetch(API, { headers: headers() });
  if (response.status === 401) throw new Error("github_token_invalid");
  if (!response.ok) throw new Error(`github_${response.status}`);
  return (await response.json()) as GithubRelease[];
}

export function registerForkUpdater(getWindow: () => BrowserWindow | null) {
  let candidate: UpdateCandidate | null = null;
  let downloaded: string | null = null;
  let downloading: Promise<{ success: boolean; error?: string }> | null = null;

  const send = (channel: string, payload: unknown) =>
    getWindow()?.webContents.send(channel, payload);

  const check = async () => {
    const releases = await fetchReleases();
    candidate = pickUpdate(releases, app.getVersion(), process.platform);
    return candidate;
  };

  handleTrusted("updater:check-for-updates", async () => {
    if (!app.isPackaged)
      return { available: false, error: "Updater is disabled in dev mode" };
    try {
      const update = await check();
      if (!update) return { available: false };
      return {
        available: true,
        version: update.version,
        ...(update.notes ? { releaseNotes: update.notes } : {}),
      };
    } catch (error) {
      return {
        available: false,
        error: error instanceof Error ? error.message : "update_check_failed",
      };
    }
  });

  const download = async (): Promise<{ success: boolean; error?: string }> => {
    const update = candidate ?? (await check());
    if (!update) return { success: false, error: "no_update" };
    // without an installer of its own (mac, linux) the release page opens instead
    if (!update.asset) {
      await shell.openExternal(update.releaseUrl);
      return { success: false, error: "open_release_page" };
    }
    const response = await net.fetch(update.asset.url, {
      headers: headers("application/octet-stream"),
    });
    if (!response.ok || !response.body)
      return { success: false, error: `download_${response.status}` };
    const total =
      Number(response.headers.get("content-length")) || update.asset.size;
    const dir = path.join(app.getPath("temp"), "liner-updates");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, update.asset.name);
    const out = fs.createWriteStream(file);
    const reader = response.body.getReader();
    let transferred = 0;
    const startedAt = Date.now();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        transferred += value.byteLength;
        if (!out.write(value))
          await new Promise<void>((resolve) =>
            out.once("drain", () => resolve()),
          );
        const seconds = Math.max(0.001, (Date.now() - startedAt) / 1000);
        send("updater:download-progress", {
          percent: total ? Math.round((transferred / total) * 1000) / 10 : 0,
          transferred,
          total,
          bytesPerSecond: Math.round(transferred / seconds),
        });
      }
    } finally {
      await new Promise<void>((resolve) => out.end(() => resolve()));
    }
    if (total && transferred < total) {
      fs.rmSync(file, { force: true });
      return { success: false, error: "download_incomplete" };
    }
    downloaded = file;
    send("updater:update-downloaded", { version: update.version });
    return { success: true };
  };

  handleTrusted("updater:download-update", async () => {
    if (!app.isPackaged)
      return { success: false, error: "Updater is disabled in dev mode" };
    if (!downloading)
      downloading = download()
        .catch((error: unknown) => ({
          success: false,
          error: error instanceof Error ? error.message : "download_failed",
        }))
        .finally(() => {
          downloading = null;
        });
    return downloading;
  });

  handleTrusted("updater:quit-and-install", () => {
    if (!downloaded || process.platform !== "win32") return false;
    // the same nsis installer as a manual download: silent, over the current install,
    // and it starts liner again when it is done
    const child = spawn(downloaded, ["--updated", "/S", "--force-run"], {
      detached: true,
      stdio: "ignore",
    });
    child.unref();
    setImmediate(() => app.quit());
    return true;
  });

  handleTrusted("fork-updater:token-status", () => ({
    repo: FORK_REPO,
    hasToken: Boolean(readToken()),
    canStore: safeStorage.isEncryptionAvailable(),
  }));
  handleTrusted("fork-updater:set-token", (_event, token: unknown) => {
    writeToken(typeof token === "string" && token.trim() ? token.trim() : null);
    candidate = null;
    return Boolean(readToken());
  });

  // a quiet check after start and every few hours: the dialog only shows for a new version
  if (app.isPackaged) {
    const background = () => {
      void check()
        .then((update) => {
          if (update)
            send("updater:update-available", {
              version: update.version,
              ...(update.notes ? { releaseNotes: update.notes } : {}),
            });
        })
        .catch(() => {});
    };
    setTimeout(background, FIRST_CHECK_MS);
    setInterval(background, CHECK_EVERY_MS);
  }
}
