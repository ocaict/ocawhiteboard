// Copies Excalidraw's bundled fonts, locales and data files into public/assets
// so the built app never reaches for a CDN.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const source = resolve(root, "node_modules/@excalidraw/excalidraw/dist/prod");
const target = resolve(root, "public/assets");
const BRAND = "ocawhiteboard";

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });

for (const dir of ["fonts", "locales", "data"]) {
  await cp(resolve(source, dir), resolve(target, dir), { recursive: true });
}

// Replace the visible brand name in the copied locale files.
// Capital "Excalidraw" only appears in translated display text in these files.
const localesDir = resolve(target, "locales");
for (const name of await readdir(localesDir)) {
  if (!name.endsWith(".js")) continue;
  const file = resolve(localesDir, name);
  const text = await readFile(file, "utf8");
  const next = text.replaceAll("Excalidraw+", BRAND).replaceAll("Excalidraw", BRAND);
  if (next !== text) await writeFile(file, next, "utf8");
}

console.log(`Synced Excalidraw assets into ${target}`);
