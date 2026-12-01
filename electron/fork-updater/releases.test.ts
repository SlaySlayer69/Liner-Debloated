import { describe, expect, it } from "vitest";
import { isNewer, pickUpdate, type GithubRelease } from "./releases";

const release = (
  tag: string,
  over: Partial<GithubRelease> = {},
): GithubRelease => ({
  tag_name: tag,
  name: `Liner ${tag}`,
  body: `notes ${tag}`,
  draft: true,
  prerelease: false,
  html_url: `https://github.com/x/y/releases/${tag}`,
  published_at: null,
  created_at: "2026-12-01T00:00:00Z",
  assets: [
    { name: `Liner-Setup-${tag.slice(1)}.exe`, url: `api/${tag}`, size: 10 },
    { name: `Liner-${tag.slice(1)}.AppImage`, url: `api/${tag}/l`, size: 10 },
  ],
  ...over,
});

describe("isNewer", () => {
  it("compares x.y.z numerically", () => {
    expect(isNewer("2.2.10", "2.2.9")).toBe(true);
    expect(isNewer("2.2.0", "2.2.0")).toBe(false);
    expect(isNewer("0.2.13", "2.2.0")).toBe(false);
    expect(isNewer("garbage", "1.0.0")).toBe(false);
  });
});

describe("pickUpdate", () => {
  it("takes the newest release above the running version, drafts included", () => {
    const update = pickUpdate(
      [release("v2.2.0"), release("v2.2.2"), release("v2.2.1")],
      "2.2.0",
      "win32",
    );
    expect(update).toMatchObject({
      version: "2.2.2",
      notes: "notes v2.2.2",
      asset: { name: "Liner-Setup-2.2.2.exe" },
    });
  });

  it("finds nothing when the app is up to date", () => {
    expect(pickUpdate([release("v2.2.0")], "2.2.0", "win32")).toBeNull();
  });

  it("skips windows releases without an installer and prereleases", () => {
    const update = pickUpdate(
      [
        release("v2.3.0", { assets: [] }),
        release("v2.4.0", { prerelease: true }),
        release("v2.2.1"),
      ],
      "2.2.0",
      "win32",
    );
    expect(update?.version).toBe("2.2.1");
  });

  it("offers the release page on other platforms", () => {
    const update = pickUpdate([release("v2.2.1")], "2.2.0", "linux");
    expect(update).toMatchObject({ version: "2.2.1", asset: null });
  });
});
