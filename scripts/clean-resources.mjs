// Remove old build output before Vite builds. Keep resources/js (neutralino.js).
import { rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const entry of ["resources/assets", "resources/icons", "resources/index.html"]) {
  rmSync(resolve(root, entry), { recursive: true, force: true });
}
console.log("Cleaned old resources build output");
