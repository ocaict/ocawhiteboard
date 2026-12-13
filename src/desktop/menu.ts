import type { RecentEntry } from "./session";
import { isDesktop, nl } from "./env";

export type ThemeChoice = "system" | "light" | "dark";

export type MenuAction =
  | "new"
  | "open"
  | "save"
  | "save-as"
  | "export-png"
  | "export-svg"
  | "copy-image"
  | "library-import"
  | "library-export"
  | "shortcuts"
  | "about"
  | "quit"
  | "theme-system"
  | "theme-light"
  | "theme-dark"
  | "recent-clear";

type MenuItem = {
  id?: string;
  text: string;
  shortcut?: string;
  isChecked?: boolean;
  isDisabled?: boolean;
  menuItems?: MenuItem[];
};

export type MenuContext = {
  theme: ThemeChoice;
  recent: RecentEntry[];
};

type ActionHandler = (action: MenuAction, recentPath?: string) => void;

let currentRecent: RecentEntry[] = [];
let listenerInstalled = false;
let handler: ActionHandler | null = null;

function recentMenuItems(recent: RecentEntry[]): MenuItem[] {
  if (recent.length === 0) {
    return [{ text: "No recent files", isDisabled: true }];
  }
  return [
    ...recent.map((entry, index) => ({ id: `recent:${index}`, text: entry.name })),
    { text: "-" },
    { id: "recent-clear", text: "Clear recent files" },
  ];
}

export function buildMenu(context: MenuContext): MenuItem[] {
  return [
    {
      id: "file",
      text: "File",
      menuItems: [
        { id: "new", text: "New", shortcut: "Ctrl+N" },
        { id: "open", text: "Open...", shortcut: "Ctrl+O" },
        { id: "recent", text: "Open Recent", menuItems: recentMenuItems(context.recent) },
        { text: "-" },
        { id: "save", text: "Save", shortcut: "Ctrl+S" },
        { id: "save-as", text: "Save As...", shortcut: "Ctrl+Shift+S" },
        { text: "-" },
        { id: "export-png", text: "Export PNG..." },
        { id: "export-svg", text: "Export SVG..." },
        { id: "copy-image", text: "Copy as image", shortcut: "Ctrl+Shift+C" },
        { text: "-" },
        { id: "library-import", text: "Import library..." },
        { id: "library-export", text: "Export library..." },
        { text: "-" },
        { id: "quit", text: "Exit" },
      ],
    },
    {
      id: "view",
      text: "View",
      menuItems: [
        { id: "theme-system", text: "Theme: System", isChecked: context.theme === "system" },
        { id: "theme-light", text: "Theme: Light", isChecked: context.theme === "light" },
        { id: "theme-dark", text: "Theme: Dark", isChecked: context.theme === "dark" },
      ],
    },
    {
      id: "help",
      text: "Help",
      menuItems: [
        { id: "shortcuts", text: "Keyboard shortcuts" },
        { id: "about", text: "About ocawhiteboard" },
      ],
    },
  ];
}

function installListener(): void {
  if (listenerInstalled || !isDesktop()) {
    return;
  }
  listenerInstalled = true;
  void nl().events.on("mainMenuItemClicked", (event: CustomEvent) => {
    const id = (event.detail as { id?: string } | null)?.id;
    if (!id || !handler) {
      return;
    }
    if (id.startsWith("recent:")) {
      const entry = currentRecent[Number(id.slice("recent:".length))];
      if (entry) {
        handler("open", entry.path);
      }
      return;
    }
    handler(id as MenuAction);
  });
}

export async function installMenu(context: MenuContext, onAction: ActionHandler): Promise<void> {
  handler = onAction;
  currentRecent = context.recent;
  if (!isDesktop()) {
    return;
  }
  installListener();
  try {
    await nl().window.setMainMenu(buildMenu(context) as never);
  } catch (error) {
    console.error("Could not set the native menu", error);
  }
}
