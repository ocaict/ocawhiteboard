import type { SceneFile } from "./files";
import { nl } from "./env";

/** Per-user files live in <data home>/ocawhiteboard, never in the install folder. */
const APP_DIR = "ocawhiteboard";
const RECOVERY_FILE = "recovery.json";
const RECENT_FILE = "recent.json";
const MAX_RECENT = 8;

export type RecoveryRecord = {
  path: string | null;
  name: string;
  savedAt: number;
  scene: SceneFile;
};

export type RecentEntry = {
  path: string;
  name: string;
  openedAt: number;
};

let dataDirPromise: Promise<string> | null = null;

function joinPath(dir: string, name: string): string {
  return `${dir.replace(/[\\/]+$/, "")}/${name}`;
}

async function ensureDir(dir: string): Promise<void> {
  try {
    await nl().filesystem.createDirectory(dir);
  } catch {
    // Already exists. Writing will fail later if it is not a directory.
  }
}

export function dataDir(): Promise<string> {
  if (!dataDirPromise) {
    dataDirPromise = (async () => {
      const base = await nl().os.getPath("data");
      const dir = joinPath(base, APP_DIR);
      await ensureDir(dir);
      return dir;
    })();
  }
  return dataDirPromise;
}

async function readJson<T>(name: string): Promise<T | null> {
  try {
    const text = await nl().filesystem.readFile(joinPath(await dataDir(), name));
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function writeJson(name: string, value: unknown): Promise<void> {
  await nl().filesystem.writeFile(joinPath(await dataDir(), name), JSON.stringify(value));
}

// ---- Crash recovery ----

export async function writeRecovery(record: RecoveryRecord): Promise<void> {
  await writeJson(RECOVERY_FILE, record);
}

export async function readRecovery(): Promise<RecoveryRecord | null> {
  const record = await readJson<RecoveryRecord>(RECOVERY_FILE);
  if (!record || typeof record.name !== "string" || !record.scene) {
    return null;
  }
  if (typeof record.scene !== "object" || !Array.isArray(record.scene.elements)) {
    return null;
  }
  return record;
}

export async function clearRecovery(): Promise<void> {
  try {
    await nl().filesystem.remove(joinPath(await dataDir(), RECOVERY_FILE));
  } catch {
    // Nothing to remove.
  }
}

// ---- Recent files ----

export async function readRecent(): Promise<RecentEntry[]> {
  const entries = await readJson<RecentEntry[]>(RECENT_FILE);
  if (!Array.isArray(entries)) {
    return [];
  }
  return entries
    .filter((entry) => entry && typeof entry.path === "string" && typeof entry.name === "string")
    .slice(0, MAX_RECENT);
}

export async function addRecent(path: string, name: string): Promise<RecentEntry[]> {
  const entries = await readRecent();
  const next = [
    { path, name, openedAt: Date.now() },
    ...entries.filter((entry) => entry.path !== path),
  ].slice(0, MAX_RECENT);
  await writeJson(RECENT_FILE, next);
  return next;
}

export async function removeRecent(path: string): Promise<RecentEntry[]> {
  const next = (await readRecent()).filter((entry) => entry.path !== path);
  await writeJson(RECENT_FILE, next);
  return next;
}

export async function clearRecent(): Promise<void> {
  await writeJson(RECENT_FILE, []);
}

export async function pathExists(path: string): Promise<boolean> {
  try {
    const stats = await nl().filesystem.getStats(path);
    return stats.isFile;
  } catch {
    return false;
  }
}
