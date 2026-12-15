import type { RecentEntry } from "./session";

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
  | "check-updates"
  | "quit"
  | "theme-system"
  | "theme-light"
  | "theme-dark"
  | "recent-clear";

export type MenuItem = {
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
        { id: "check-updates", text: "Check for updates" },
        { id: "about", text: "About ocawhiteboard" },
      ],
    },
  ];
}

