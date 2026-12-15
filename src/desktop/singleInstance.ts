import { isDesktop, nl } from "./env";
import { launchFilePath } from "./files";

const HEARTBEAT_MS = 2000;
const STALE_MS = 10000;
const POLL_MS = 800;

let heartbeat: number | null = null;
let owned = false;
let dirCache: string | null = null;
let sepCache = "\\";

async function instanceDir(): Promise<string> {
  if (dirCache) return dirCache;
  const base = (await nl().os.getPath("data")).replace(/[\\/]+$/, "");
  sepCache = base.includes("\\") ? "\\" : "/";
  dirCache = `${base}${sepCache}ocawhiteboard-single`;
  return dirCache;
}

function fileIn(dir: string, name: string): string {
  return `${dir}${sepCache}${name}`;
}

async function readLockTime(lockFile: string): Promise<number | null> {
  try {
    const parsed = JSON.parse(await nl().filesystem.readFile(lockFile)) as { time?: unknown };
    return typeof parsed.time === "number" ? parsed.time : null;
  } catch {
    return null;
  }
}

/**
 * Returns true when this window may run. Returns false when another window is
 * already running; in that case the launch file path, if any, is passed to the
 * running window before this one exits.
 */
export async function claimSingleInstance(): Promise<boolean> {
  if (!isDesktop()) return true;
  try {
    const dir = await instanceDir();
    await nl().filesystem.createDirectory(dir).catch(() => undefined);
    const lockFile = fileIn(dir, "lock.json");
    const lockTime = await readLockTime(lockFile);
    const alive = lockTime !== null && Date.now() - lockTime < STALE_MS;

    if (alive) {
      const handoffFile = fileIn(dir, "handoff.json");
      await nl()
        .filesystem.writeFile(handoffFile, JSON.stringify({ path: launchFilePath(), time: Date.now() }))
        .catch(() => undefined);
      return false;
    }

    await nl().filesystem.writeFile(lockFile, JSON.stringify({ time: Date.now() }));
    owned = true;
    if (heartbeat !== null) window.clearInterval(heartbeat);
    heartbeat = window.setInterval(() => {
      void nl()
        .filesystem.writeFile(lockFile, JSON.stringify({ time: Date.now() }))
        .catch(() => undefined);
    }, HEARTBEAT_MS);
    return true;
  } catch (error) {
    console.error("Single instance check failed", error);
    return true;
  }
}

export async function releaseSingleInstance(): Promise<void> {
  if (!isDesktop() || !owned) return;
  owned = false;
  if (heartbeat !== null) {
    window.clearInterval(heartbeat);
    heartbeat = null;
  }
  try {
    const dir = await instanceDir();
    await nl().filesystem.remove(fileIn(dir, "lock.json"));
  } catch {
    // A stale lock expires on its own.
  }
}

/**
 * Watch for launch requests from other app instances. The callback gets a file
 * path, or null when the user started the app again without a file.
 */
export function watchHandoff(onRequest: (path: string | null) => void): () => void {
  if (!isDesktop()) return () => undefined;
  let stopped = false;
  let busy = false;

  const check = async () => {
    if (stopped || busy) return;
    busy = true;
    try {
      const dir = await instanceDir();
      const handoffFile = fileIn(dir, "handoff.json");
      const stats = await nl().filesystem.getStats(handoffFile);
      if (!stats.isFile) return;
      const text = await nl().filesystem.readFile(handoffFile);
      await nl().filesystem.remove(handoffFile).catch(() => undefined);
      let path: string | null = null;
      try {
        const parsed = JSON.parse(text) as { path?: unknown };
        path = typeof parsed.path === "string" ? parsed.path : null;
      } catch {
        return;
      }
      if (!stopped) onRequest(path);
    } catch {
      // No pending request.
    } finally {
      busy = false;
    }
  };

  const timer = window.setInterval(() => void check(), POLL_MS);
  void check();
  return () => {
    stopped = true;
    window.clearInterval(timer);
  };
}
