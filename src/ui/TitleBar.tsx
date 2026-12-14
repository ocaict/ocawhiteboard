import { useEffect, useRef, useState, type ReactNode } from "react";
import { isDesktop, nl } from "../desktop/env";

type Props = {
  fileName: string;
  filePath: string | null;
  dirty: boolean;
  menu?: ReactNode;
  onClose: () => void;
};

/**
 * Custom window bar. The window is borderless, so this bar draws the title and
 * the window buttons, and marks itself as the native drag region.
 */
export function TitleBar({ fileName, filePath, dirty, menu, onClose }: Props) {
  const barRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!isDesktop()) return;
    const bar = barRef.current;
    if (!bar) return;
    const excluded: HTMLElement[] = [];
    if (menuRef.current) excluded.push(menuRef.current);
    if (controlsRef.current) excluded.push(controlsRef.current);
    // The client library and the docs use different names for the exclusions.
    const options = excluded.length > 0 ? { exclude: excluded, exclusions: excluded } : undefined;
    void nl()
      .window.setDraggableRegion(bar, options)
      .catch(() => undefined);
    void nl()
      .window.isMaximized()
      .then(setMaximized)
      .catch(() => undefined);
  }, []);

  const minimize = () => {
    if (!isDesktop()) return;
    void nl().window.minimize().catch(() => undefined);
  };

  const toggleMaximize = async () => {
    if (!isDesktop()) return;
    try {
      const isMax = await nl().window.isMaximized();
      if (isMax) {
        await nl().window.unmaximize();
      } else {
        await nl().window.maximize();
      }
      setMaximized(!isMax);
    } catch {
      // The window state is unknown; keep the icon as it is.
    }
  };

  return (
    <header
      className="titlebar"
      ref={barRef}
      onDoubleClick={(event) => {
        if ((event.target as HTMLElement).closest(".window-controls, .titlebar-menu")) return;
        void toggleMaximize();
      }}
    >
      <img className="brand-icon" src="/icons/appIcon.svg" alt="" draggable={false} />
      <span className="brand">ocawhiteboard</span>
      <div className="titlebar-menu" ref={menuRef}>
        {menu}
      </div>
      <span className="filename" title={filePath ?? undefined}>
        {fileName}
        {dirty ? <span className="dot" aria-label="Unsaved changes" /> : null}
      </span>
      <div className="window-controls" ref={controlsRef}>
        <button type="button" title="Minimize" aria-label="Minimize" onClick={minimize}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M0 5h10" stroke="currentColor" strokeWidth="1" />
          </svg>
        </button>
        <button
          type="button"
          title={maximized ? "Restore" : "Maximize"}
          aria-label={maximized ? "Restore" : "Maximize"}
          onClick={() => void toggleMaximize()}
        >
          {maximized ? (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2.5 2.5V0.5h7v7h-2" fill="none" stroke="currentColor" strokeWidth="1" />
              <rect x="0.5" y="2.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <rect x="0.5" y="0.5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className="close"
          title="Close"
          aria-label="Close"
          onClick={onClose}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M0 0l10 10M10 0L0 10" stroke="currentColor" strokeWidth="1" />
          </svg>
        </button>
      </div>
    </header>
  );
}
