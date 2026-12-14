export const APP_VERSION = __APP_VERSION__;

export function shortcutsText(): string {
  return [
    "New drawing: Ctrl+N",
    "Open drawing: Ctrl+O",
    "Save: Ctrl+S",
    "Save as: Ctrl+Shift+S",
    "Copy as image: Ctrl+Shift+C",
    "",
    "The editor also supports its own shortcuts.",
  ].join("\n");
}

export function aboutText(): string {
  return [
    `ocawhiteboard ${APP_VERSION}`,
    "An offline whiteboard for the desktop.",
    "",
    "Built with Neutralinojs and open-source parts.",
    "See LICENSE for the third-party notices.",
  ].join("\n");
}
