import { isDesktop, nl } from "./env";

export type WindowBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const BOUNDS_KEY = "ocawhiteboard.window";
export const MIN_WIDTH = 900;
export const MIN_HEIGHT = 600;

export function loadWindowBounds(): WindowBounds | null {
  try {
    const raw = localStorage.getItem(BOUNDS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WindowBounds>;
    if (
      typeof parsed.x !== "number" ||
      typeof parsed.y !== "number" ||
      typeof parsed.width !== "number" ||
      typeof parsed.height !== "number"
    ) {
      return null;
    }
    return {
      x: Math.round(parsed.x),
      y: Math.round(parsed.y),
      width: Math.max(MIN_WIDTH, Math.round(parsed.width)),
      height: Math.max(MIN_HEIGHT, Math.round(parsed.height)),
    };
  } catch {
    return null;
  }
}

export function saveWindowBounds(bounds: WindowBounds): void {
  try {
    localStorage.setItem(BOUNDS_KEY, JSON.stringify(bounds));
  } catch {
    // Storage may be full or blocked; window size is not critical.
  }
}

/** Apply the last saved size and position when the window opens. */
export async function restoreWindowBounds(): Promise<void> {
  if (!isDesktop()) return;
  const bounds = loadWindowBounds();
  if (!bounds) return;
  try {
    if (await nl().window.isMaximized()) return;
    await nl().window.setSize({ width: bounds.width, height: bounds.height });
    await nl().window.move(bounds.x, bounds.y);
  } catch {
    // Keep the default window size if the OS refuses the saved bounds.
  }
}

/** Read the current window size and position, or null if not on desktop. */
export async function readWindowBounds(): Promise<WindowBounds | null> {
  if (!isDesktop()) return null;
  try {
    const size = await nl().window.getSize();
    const pos = await nl().window.getPosition();
    return {
      x: Math.round(pos.x),
      y: Math.round(pos.y),
      width: Math.round(size.width),
      height: Math.round(size.height),
    };
  } catch {
    return null;
  }
}
