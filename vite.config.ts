import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pkg from "./package.json";

export default defineConfig({
  plugins: [react()],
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
