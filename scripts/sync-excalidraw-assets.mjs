// Copies Excalidraw's bundled fonts, locales and data files into public/assets
// so the built app never reaches for a CDN.
import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const source = resolve(root, "node_modules/@excalidraw/excalidraw/dist/prod");
const target = resolve(root, "public/assets");

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });

for (const dir of ["fonts", "locales", "data"]) {
  await cp(resolve(source, dir), resolve(target, dir), { recursive: true });
}

console.log(`Synced Excalidraw assets into ${target}`);
