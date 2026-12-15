import { useEffect } from "react";
import { AUTOSAVE_OPTIONS, type Settings } from "../desktop/settings";
import type { ThemeChoice } from "../desktop/menu";

type Props = {
  settings: Settings;
  onChange: (next: Settings) => void;
  onClose: () => void;
};

const THEME_OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function SettingsPanel({ settings, onChange, onClose }: Props) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="dialog settings-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2>Settings</h2>

        <div className="settings-field">
          <label htmlFor="settings-theme">Theme</label>
          <select
            id="settings-theme"
            className="settings-select"
            value={settings.theme}
            onChange={(event) =>
              onChange({ ...settings, theme: event.target.value as ThemeChoice })
            }
          >
            {THEME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="settings-field">
          <label htmlFor="settings-autosave">Autosave</label>
          <select
            id="settings-autosave"
            className="settings-select"
            value={settings.autosaveMs}
            onChange={(event) =>
              onChange({ ...settings, autosaveMs: Number(event.target.value) })
            }
          >
            {AUTOSAVE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="settings-hint">
            Autosave keeps a recovery copy of unsaved drawings. It does not save your files.
          </p>
        </div>

        <div className="dialog-actions">
          <button type="button" className="primary" onClick={onClose}>
            Done
          </button>
        </div>
      </section>
    </div>
  );
}
