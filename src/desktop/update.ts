export type UpdateCheck =
  | { status: "update"; version: string; url: string }
  | { status: "current"; version: string }
  | { status: "error" };

const RELEASES_API = "https://api.github.com/repos/ocaict/ocawhiteboard/releases/latest";

/** Compare dotted version strings. Returns 1 if a is newer, -1 if older, 0 if equal. */
export function compareVersions(a: string, b: string): number {
  const clean = (value: string) => value.trim().replace(/^v/i, "").split(/[.-]/);
  const left = clean(a);
  const right = clean(b);
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    const x = Number.parseInt(left[i] ?? "0", 10) || 0;
    const y = Number.parseInt(right[i] ?? "0", 10) || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  return 0;
}

type ReleaseInfo = {
  tag_name?: unknown;
  html_url?: unknown;
  draft?: unknown;
  prerelease?: unknown;
};

/** Parse the latest GitHub release JSON into a check result. */
export function parseRelease(release: ReleaseInfo, current: string): UpdateCheck {
  const rawVersion =
    typeof release.tag_name === "string" ? release.tag_name.replace(/^v/i, "") : "";
  if (!rawVersion || typeof release.html_url !== "string") {
    return { status: "error" };
  }
  if (release.prerelease === true || release.draft === true) {
    return { status: "current", version: current };
  }
  if (compareVersions(rawVersion, current) > 0) {
    return { status: "update", version: rawVersion, url: release.html_url };
  }
  return { status: "current", version: current };
}

/** Ask GitHub for the latest release. Network errors return status "error". */
export async function checkForUpdate(): Promise<UpdateCheck> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(RELEASES_API, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal,
      });
      if (!response.ok) return { status: "error" };
      const data = (await response.json()) as ReleaseInfo;
      return parseRelease(data, __APP_VERSION__);
    } finally {
      window.clearTimeout(timer);
    }
  } catch {
    return { status: "error" };
  }
}
