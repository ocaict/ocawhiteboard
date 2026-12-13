import { isDesktop, nl } from "./env";

/**
 * The window is configured with exitProcessOnClose:false so the app can ask
 * about unsaved changes. If the UI never registers a handler, the window must
 * still close, so the fallback exits directly.
 */
type CloseHandler = () => Promise<void>;

let handler: CloseHandler | null = null;
let installed = false;

export function setCloseHandler(next: CloseHandler | null): void {
  handler = next;
}

export function installCloseGuard(): void {
  if (installed || !isDesktop()) {
    return;
  }
  installed = true;
  void nl().events.on("windowClose", () => {
    if (handler) {
      void handler();
      return;
    }
    void nl().app.exit();
  });
}

export async function exitApp(): Promise<void> {
  if (!isDesktop()) {
    window.close();
    return;
  }
  await nl().app.exit();
}
