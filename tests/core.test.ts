import { describe, expect, it } from "vitest";
import { fileNameOf, parseScene, sceneFileText, withExtension } from "../src/desktop/files";
import { libraryFile, parseLibrary } from "../src/desktop/library";
import { buildMenu } from "../src/desktop/menu";
import { normalizeRecovery } from "../src/desktop/session";
import { compareVersions, parseRelease } from "../src/desktop/update";

const scene = {
  type: "owb",
  version: 2,
  elements: [{ id: "a", type: "rectangle" }],
  appState: { viewBackgroundColor: "#ffffff" },
  files: {},
};

describe("drawing files", () => {
  it("reads a valid .owb scene", () => {
    expect(parseScene(JSON.stringify(scene)).elements).toHaveLength(1);
  });

  it("rejects other JSON files", () => {
    expect(() => parseScene(JSON.stringify({ type: "excalidraw", elements: [] }))).toThrow();
    expect(() => parseScene(JSON.stringify({ type: "owb", elements: "no" }))).toThrow();
    expect(() => parseScene("not json")).toThrow();
  });

  it("marks saved scenes with type owb", () => {
    const saved = JSON.parse(sceneFileText(JSON.stringify({ type: "excalidraw", elements: [] })));
    expect(saved.type).toBe("owb");
  });

  it("keeps or adds the .owb extension", () => {
    expect(withExtension("drawing", "owb")).toBe("drawing.owb");
    expect(withExtension("drawing.OWB", "owb")).toBe("drawing.OWB");
  });

  it("reads Windows and POSIX file names", () => {
    expect(fileNameOf("C:\\Users\\me\\drawing.owb")).toBe("drawing.owb");
    expect(fileNameOf("/home/me/drawing.owb")).toBe("drawing.owb");
  });
});

describe("library files", () => {
  it("writes and reads owblib version 2", () => {
    const items = [{ id: "item-1", elements: [] }];
    const text = libraryFile(items as never);
    const file = JSON.parse(text);
    expect(file.type).toBe("owblib");
    expect(file.version).toBe(2);
    expect(parseLibrary(text).items).toHaveLength(1);
  });

  it("rejects other files and empty libraries", () => {
    expect(() => parseLibrary(JSON.stringify({ type: "excalidrawlib", libraryItems: [] }))).toThrow();
    expect(() => parseLibrary(JSON.stringify({ type: "owblib", version: 2, libraryItems: [] }))).toThrow();
  });
});

describe("menu", () => {
  it("shows recent files, update check and theme choices", () => {
    const menu = buildMenu({
      theme: "dark",
      recent: [{ path: "a.owb", name: "a.owb", openedAt: 1 }],
    });
    const file = menu.find((item) => item.id === "file");
    const help = menu.find((item) => item.id === "help");
    const view = menu.find((item) => item.id === "view");
    expect(JSON.stringify(file)).toContain("a.owb");
    expect(help?.menuItems?.some((item) => item.id === "check-updates")).toBe(true);
    expect(view?.menuItems?.find((item) => item.id === "theme-dark")?.isChecked).toBe(true);
  });
});

describe("recovery", () => {
  it("reads the old single drawing record", () => {
    const record = normalizeRecovery({ path: "a.owb", name: "a.owb", savedAt: 5, scene });
    expect(record?.docs).toHaveLength(1);
    expect(record?.docs[0].name).toBe("a.owb");
    expect(record?.activeIndex).toBe(0);
  });

  it("reads a multi-tab record and clamps the active index", () => {
    const record = normalizeRecovery({
      savedAt: 10,
      activeIndex: 9,
      docs: [
        { path: "a.owb", name: "a.owb", scene },
        { path: null, name: "Untitled", scene },
      ],
    });
    expect(record?.docs).toHaveLength(2);
    expect(record?.activeIndex).toBe(1);
  });

  it("drops broken entries and rejects empty records", () => {
    expect(normalizeRecovery({ savedAt: 1, activeIndex: 0, docs: [{ name: "x" }] })).toBeNull();
    expect(normalizeRecovery(null)).toBeNull();
    expect(normalizeRecovery("bad")).toBeNull();
  });
});

describe("updates", () => {
  it("compares version numbers", () => {
    expect(compareVersions("0.2.0", "0.1.0")).toBe(1);
    expect(compareVersions("v0.1.0", "0.1.0")).toBe(0);
    expect(compareVersions("0.1.0", "0.1.1")).toBe(-1);
    expect(compareVersions("1.0.0", "0.9.9")).toBe(1);
  });

  it("turns a newer release into an update result", () => {
    expect(
      parseRelease({ tag_name: "v0.2.0", html_url: "https://example.com" }, "0.1.0"),
    ).toEqual({ status: "update", version: "0.2.0", url: "https://example.com" });
  });

  it("reports the current version for the same or an older release", () => {
    expect(
      parseRelease({ tag_name: "v0.1.0", html_url: "https://example.com" }, "0.1.0"),
    ).toEqual({ status: "current", version: "0.1.0" });
  });

  it("handles bad release data", () => {
    expect(parseRelease({}, "0.1.0")).toEqual({ status: "error" });
  });
});
