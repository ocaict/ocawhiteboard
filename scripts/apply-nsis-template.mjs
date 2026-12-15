// The NSIS builder plugin always reads its own bundled template. Copy our
// custom template (with file associations) over it before running the builder.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
const config = JSON.parse(readFileSync(resolve(root, "neutralino.config.json"), "utf8"));
const version = String(config.version || "0.0.0").trim();
const parts = version.replace(/^v/i, "").split(/[.-]/).slice(0, 4);
while (parts.length < 4) parts.push("0");
const versionNum = parts.map((part) => Number.parseInt(part, 10) || 0).join(".");

const template = readFileSync(source, "utf8")
  .replaceAll("{{APP_VERSION}}", version)
  .replaceAll("{{APP_VERSION_NUM}}", versionNum);
writeFileSync(target, template);
console.log(`Applied NSIS installer template: ${target} (version ${version})`);
