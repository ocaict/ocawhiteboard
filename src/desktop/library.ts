import type { LibraryItem } from "@excalidraw/excalidraw/types";
import { isDesktop, nl } from "./env";
import { fileNameOf, withExtension } from "./files";

export type LibraryFile = {
  type: "owblib";
  version: 2;
  source: string;
  libraryItems: LibraryItem[];
};

const FILTERS = [{ name: "ocawhiteboard library", extensions: ["owblib"] }];

/** Accept v1 and v2 library files and return the v2 items. */
export function parseLibrary(text: string): { items: LibraryItem[]; version: number } {
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("This file is not a valid ocawhiteboard library.");
  }
  const data = parsed as { type?: unknown; version?: unknown; libraryItems?: unknown };
  if (data.type !== "owblib" || !Array.isArray(data.libraryItems)) {
    throw new Error("This file is not a valid ocawhiteboard library.");
  }
  const items = data.libraryItems.filter(
    (item): item is LibraryItem => typeof item === "object" && item !== null,
  );
  if (items.length === 0) {
    throw new Error("This library has no items.");
  }
  return { items, version: typeof data.version === "number" ? data.version : 2 };
}

export function libraryFile(items: LibraryItem[]): string {
  const file: LibraryFile = {
    type: "owblib",
    version: 2,
    source: "ocawhiteboard",
    libraryItems: items,
  };
  return JSON.stringify(file);
}

export async function chooseLibraryPath(): Promise<string | null> {
  if (!isDesktop()) return null;
  const paths = await nl().os.showOpenDialog("Import library", { filters: FILTERS });
  return paths?.[0] ?? null;
}

export async function readLibraryFile(path: string): Promise<LibraryItem[]> {
  return parseLibrary(await nl().filesystem.readFile(path)).items;
}

export async function chooseLibrarySavePath(): Promise<string | null> {
  if (!isDesktop()) return null;
  const path = await nl().os.showSaveDialog("Export library", {
    defaultPath: "library.owblib",
    filters: FILTERS,
  });
  return path ? withExtension(path, "owblib") : null;
}

export async function writeLibraryFile(path: string, items: LibraryItem[]): Promise<void> {
  await nl().filesystem.writeFile(path, libraryFile(items));
}

export function libraryNameOf(path: string): string {
  return fileNameOf(path);
}
