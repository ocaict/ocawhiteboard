import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import { installCloseGuard } from "./desktop/close";
import { initDesktop } from "./desktop/env";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Missing #root element");
}

initDesktop()
  .catch((error) => {
    console.error("Neutralino init failed", error);
  })
  .finally(() => {
    installCloseGuard();
    createRoot(container).render(<App />);
  });
