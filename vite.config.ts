import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import pkg from "./package.json";

const BRAND = "ocawhiteboard";
const EXCALIDRAW_PROD = /[\\/]@excalidraw[\\/]excalidraw[\\/]dist[\\/]prod[\\/].+\.js$/;

/**
 * Replace the Excalidraw name in the bundled English/other-language UI strings
 * with our brand. Internal identifiers, MIME types and file extensions stay
 * unchanged so saving, loading and exports keep working.
 */
function brandExcalidrawStrings(code: string, id: string): string | null {
  if (!EXCALIDRAW_PROD.test(id)) return null;

  let next = code;
  if (/Excalidraw[A-Z]/.test(code)) {
    // Files that define identifiers like ExcalidrawLogo or ExcalidrawError.
    // Only touch known user-visible strings here.
    next = next
      .replaceAll('"Excalidraw links"', `"${BRAND} links"`)
      .replaceAll('"Excalidraw library files"', `"${BRAND} library files"`)
      .replaceAll('"Excalidraw files"', `"${BRAND} files"`)
      .replaceAll('"Excalidraw file"', `"${BRAND} file"`)
      .replaceAll('"Excalidraw library file"', `"${BRAND} library file"`)
      .replaceAll('"Excalidraw Embedded Content"', `"${BRAND} Embedded Content"`)
      .replaceAll("Excalidraw element with id", `${BRAND} element with id`)
      .replaceAll("Excalidraw: render throttling", `${BRAND}: render throttling`);
  } else {
    // Locale and label chunks: capital "Excalidraw" only appears in display text.
    next = next.replaceAll("Excalidraw+", BRAND).replaceAll("Excalidraw", BRAND);
  }

  return next === code ? null : next;
}

function brandExcalidraw(): Plugin {
  return {
    name: "ocawhiteboard-brand",
    enforce: "pre",
    transform(code, id) {
      const clean = id.split("?")[0];
      const next = brandExcalidrawStrings(code, clean);
      return next === null ? null : { code: next, map: null };
    },
  };
}

export default defineConfig({
  plugins: [brandExcalidraw(), react()],
  // Let the branding plugin see the editor source in dev mode too.
  optimizeDeps: {
    exclude: ["@excalidraw/excalidraw"],
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    // Neutralino serves the app from resources/.
    outDir: "resources",
    // resources/js/neutralino.js is written by `neu update`; never wipe it.
    emptyOutDir: false,
    sourcemap: false,
  },
});
