type Props = {
  tabs: { id: string; name: string; dirty: boolean }[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
};

/** Row of open drawings. Click to switch, middle-click or × to close. */
export function Tabs({ tabs, activeId, onSelect, onClose, onNew }: Props) {
  return (
    <div className="tabbar">
      <div className="tabs" role="tablist" aria-label="Open drawings">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tab"
            aria-selected={tab.id === activeId}
            tabIndex={tab.id === activeId ? 0 : -1}
            className={tab.id === activeId ? "tab active" : "tab"}
            title={tab.name}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(event) => {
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
          >
            <span className="tab-name">{tab.name}</span>
            {tab.dirty ? <span className="tab-dot" aria-label="Unsaved changes" /> : null}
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
        ))}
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
    </div>
  );
}
