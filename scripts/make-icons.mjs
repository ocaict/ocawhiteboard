// Renders the app icon PNG sizes and packs them into a Windows .ico file.
// Uses headless Chrome to draw the SVG; no extra npm packages are needed.
// Chrome keeps a minimum window size, so the page renders the SVG once and
// scales it with a canvas instead of one window per size.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SIZES = [16, 24, 32, 48, 64, 128, 256];
const WINDOW_SIZE = 64;
const ICON_DIR = resolve("public/icons");
const SVG = join(ICON_DIR, "appIcon.svg");
// 256 px for the exe and the installer, 64 px for the window: Neutralino
// draws a larger window icon wrong in the taskbar.
const PNG = join(ICON_DIR, "appIcon.png");
const WINDOW_PNG = join(ICON_DIR, "window.png");
const ICO = join(ICON_DIR, "appIcon.ico");

const CHROME_CANDIDATES = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

function findChrome() {
  for (const path of CHROME_CANDIDATES) {
    if (existsSync(path)) return path;
  }
  throw new Error("Chrome not found. Set the CHROME environment variable.");
}

const chrome = findChrome();
const work = mkdtempSync(join(tmpdir(), "owb-icon-"));
const page = join(work, "icon.html");
writeFileSync(
  page,
  `<!doctype html><meta charset="utf-8"><body><script>
   const sizes = ${JSON.stringify(SIZES)};
   const img = new Image();
   img.onload = () => {
     for (const size of sizes) {
       const canvas = document.createElement("canvas");
       canvas.width = size;
       canvas.height = size;
       const ctx = canvas.getContext("2d");
       ctx.imageSmoothingQuality = "high";
       ctx.drawImage(img, 0, 0, size, size);
       const node = document.createElement("div");
       node.dataset.size = String(size);
       node.textContent = canvas.toDataURL("image/png");
       document.body.appendChild(node);
     }
     document.body.dataset.done = "1";
   };
   img.src = ${JSON.stringify(pathToFileURL(SVG).href)};
   </script></body>`,
);

let dom;
try {
  dom = execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--allow-file-access-from-files",
    "--virtual-time-budget=8000",
    "--dump-dom",
    pathToFileURL(page).href,
  ], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
} finally {
  rmSync(work, { recursive: true, force: true });
}

const rendered = new Map();
for (const match of dom.matchAll(/data-size="(\d+)">data:image\/png;base64,([^<]+)</g)) {
  rendered.set(Number(match[1]), Buffer.from(match[2], "base64"));
}
if (rendered.size !== SIZES.length) {
  throw new Error(`Rendered ${rendered.size} of ${SIZES.length} icon sizes`);
}

writeFileSync(PNG, rendered.get(256));
writeFileSync(WINDOW_PNG, rendered.get(WINDOW_SIZE));

// ICO container with 32-bit PNG entries.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(SIZES.length, 4);
let offset = 6 + 16 * SIZES.length;
const entries = SIZES.map((size) => {
  const data = rendered.get(size);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(data.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += data.length;
  return entry;
});
writeFileSync(ICO, Buffer.concat([header, ...entries, ...SIZES.map((s) => rendered.get(s))]));

console.log(`Wrote ${PNG}, ${WINDOW_PNG} and ${ICO} (${SIZES.join(", ")} px)`);
