import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import { exitApp, installCloseGuard } from "./desktop/close";
import { initDesktop } from "./desktop/env";
import { claimSingleInstance } from "./desktop/singleInstance";
import { restoreWindowBounds } from "./desktop/window";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Missing #root element");
}

initDesktop()
  .catch((error) => {
    console.error("Neutralino init failed", error);
  })
  .then(async (desktop) => {
    if (desktop && !(await claimSingleInstance())) {
      await exitApp().catch(() => undefined);
      return;
    }
    installCloseGuard();
    await restoreWindowBounds();
    createRoot(container).render(<App />);
  });
