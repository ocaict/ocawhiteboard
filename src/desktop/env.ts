export function isDesktop(): boolean {
  return Boolean(window.Neutralino?.filesystem);
}

export function nl(): NonNullable<Window["Neutralino"]> {
  if (!window.Neutralino) {
    throw new Error("Neutralino API is not available");
  }
  return window.Neutralino;
}

export async function initDesktop(): Promise<boolean> {
  if (!window.Neutralino) {
    return false;
  }
  await window.Neutralino.init();
  return true;
}

export async function setWindowTitle(title: string): Promise<void> {
  if (!isDesktop()) {
    document.title = title;
    return;
  }
  try {
    await nl().window.setTitle(title);
  } catch {
    document.title = title;
  }
}
