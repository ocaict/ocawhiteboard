// The NSIS builder plugin always reads its own bundled template. Copy our
// custom template (with file associations) over it before running the builder.
import { copyFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const candidates = [
  "node_modules/@neutralinojs/neu/node_modules/@neutralinojs-contrib/builder/templates/nsis/installer.nsi",
  "node_modules/@neutralinojs-contrib/builder/templates/nsis/installer.nsi",
].map((p) => resolve(root, p));

const source = resolve(root, "templates/installer.nsi");
const target = candidates.find((p) => existsSync(p));
if (!target) {
  console.error("NSIS builder template not found. Run npm install first.");
  process.exit(1);
}
if (!existsSync(source)) {
  console.error("templates/installer.nsi not found.");
  process.exit(1);
}
copyFileSync(source, target);
console.log(`Applied NSIS installer template: ${target}`);
