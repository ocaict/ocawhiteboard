import { exportToSvg, restore } from "@excalidraw/excalidraw";
import { isDesktop, nl } from "./env";
import { parseScene } from "./files";
import type { RecentEntry } from "./session";

/** Preview URLs kept for the session, keyed by file path and open time. */
const cache = new Map<string, string | null>();

function keyOf(entry: RecentEntry): string {
  return `${entry.path}|${entry.openedAt}`;
}

/** Build a small SVG preview of a recent drawing. Returns null if it cannot be read. */
export async function thumbnailUrl(entry: RecentEntry): Promise<string | null> {
  const key = keyOf(entry);
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  let url: string | null = null;
  if (isDesktop()) {
    try {
      const text = await nl().filesystem.readFile(entry.path);
      const restored = restore(parseScene(text), null, null);
      if (restored.elements.length > 0) {
        const svg = await exportToSvg({
          elements: restored.elements,
          appState: { ...restored.appState, exportBackground: true },
          files: restored.files,
          exportPadding: 10,
        });
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        url = `data:image/svg+xml;utf8,${encodeURIComponent(
          new XMLSerializer().serializeToString(svg),
        )}`;
      }
    } catch {
      url = null;
    }
  }
  cache.set(key, url);
  return url;
}

export function forgetThumbnail(path: string): void {
  for (const key of [...cache.keys()]) {
    if (key.startsWith(`${path}|`)) cache.delete(key);
  }
}
