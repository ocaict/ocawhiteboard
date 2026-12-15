import { useEffect, useRef, useState } from "react";

type TabData = { id: string; name: string; dirty: boolean };

type Props = {
  tabs: TabData[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
  renamingId?: string | null;
  onRename?: (id: string) => void;
  onRenameCommit?: (id: string, name: string) => void;
  onRenameCancel?: () => void;
  onMove?: (id: string, toIndex: number) => void;
  onCloseOther?: (id: string) => void;
  onCloseAll?: () => void;
};

type MenuState = { tabId: string; x: number; y: number } | null;

/**
 * Row of open drawings.
 * Click to switch. Middle-click or x closes. Double-click renames.
 * Right-click opens the tab menu. Drag a tab to reorder it.
 */
export function Tabs({
  tabs,
  activeId,
  onSelect,
  onClose,
  onNew,
  renamingId = null,
  onRename,
  onRenameCommit,
  onRenameCancel,
  onMove,
  onCloseOther,
  onCloseAll,
}: Props) {
  const [menu, setMenu] = useState<MenuState>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(null);
    };
    window.addEventListener("mousedown", close, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("mousedown", close, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [menu]);

  const openMenu = (event: React.MouseEvent, tabId: string) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu({ tabId, x: event.clientX, y: event.clientY });
  };

  const menuTab = menu ? tabs.find((tab) => tab.id === menu.tabId) : undefined;

  return (
    <div className="tabbar">
      <div className="tabs" role="tablist" aria-label="Open drawings">
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeId;
          const isRenaming = renamingId === tab.id;
          const cls = [
            "tab",
            isActive ? "active" : "",
            dragId === tab.id ? "dragging" : "",
            dragOverId === tab.id && dragId !== tab.id ? "drag-over" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              className={cls}
              title={tab.name}
              draggable={!isRenaming}
              onClick={() => {
                if (!isRenaming) onSelect(tab.id);
              }}
              onDoubleClick={(event) => {
                event.stopPropagation();
                onRename?.(tab.id);
              }}
              onContextMenu={(event) => openMenu(event, tab.id)}
              onKeyDown={(event) => {
                if (isRenaming) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(tab.id);
                }
              }}
              onAuxClick={(event) => {
                if (event.button === 1) {
                  event.preventDefault();
                  onClose(tab.id);
                }
              }}
              onDragStart={(event) => {
                setDragId(tab.id);
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", tab.id);
              }}
              onDragEnd={() => {
                setDragId(null);
                setDragOverId(null);
              }}
              onDragOver={(event) => {
                if (!dragId || dragId === tab.id) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDragOverId(tab.id);
              }}
              onDragLeave={() => {
                if (dragOverId === tab.id) setDragOverId(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragId && dragId !== tab.id) {
                  onMove?.(dragId, index);
                }
                setDragId(null);
                setDragOverId(null);
              }}
            >
              {isRenaming ? (
                <RenameInput
                  inputRef={renameInputRef}
                  initial={tab.name}
                  onCommit={(name) => onRenameCommit?.(tab.id, name)}
                  onCancel={() => onRenameCancel?.()}
                />
              ) : (
                <>
                  <span className="tab-name">{tab.name}</span>
                  {tab.dirty ? <span className="tab-dot" aria-label="Unsaved changes" /> : null}
                </>
              )}
              <button
                type="button"
                className="tab-close"
                title="Close tab"
                aria-label={`Close ${tab.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onClose(tab.id);
                }}
              >
                <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                  <path d="M0 0l8 8M8 0L0 8" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        className="tab-new"
        title="New drawing"
        aria-label="New drawing"
        onClick={onNew}
      >
        +
      </button>

      {menu && menuTab ? (
        <div
          className="tab-menu"
          role="menu"
          style={{ left: menu.x, top: menu.y }}
          onMouseDown={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            className="tab-menu-item"
            onClick={() => {
              setMenu(null);
              onRename?.(menu.tabId);
            }}
          >
            Rename tab...
          </button>
          <button
            type="button"
            role="menuitem"
            className="tab-menu-item"
            onClick={() => {
              setMenu(null);
              onClose(menu.tabId);
            }}
          >
            Close tab
          </button>
          <button
            type="button"
            role="menuitem"
            className="tab-menu-item"
            disabled={tabs.length <= 1}
            onClick={() => {
              const keep = menu.tabId;
              setMenu(null);
              onCloseOther?.(keep);
            }}
          >
            Close other tabs
          </button>
          <button
            type="button"
            role="menuitem"
            className="tab-menu-item"
            onClick={() => {
              setMenu(null);
              onCloseAll?.();
            }}
          >
            Close all tabs
          </button>
        </div>
      ) : null}
    </div>
  );
}

type RenameProps = {
  inputRef: React.RefObject<HTMLInputElement | null>;
  initial: string;
  onCommit: (name: string) => void;
  onCancel: () => void;
};

function RenameInput({ inputRef, initial, onCommit, onCancel }: RenameProps) {
  const [value, setValue] = useState(initial);
  const doneRef = useRef(false);

  const commit = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCommit(value);
  };

  const cancel = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCancel();
  };

  return (
    <input
      ref={inputRef}
      className="tab-rename-input"
      type="text"
      value={value}
      aria-label="Tab name"
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onChange={(event) => setValue(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancel();
        }
        event.stopPropagation();
      }}
    />
  );
}
