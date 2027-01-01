import { useState, type FormEvent, type RefObject } from "react";
import { CheckIcon, InfoIcon, PlusIcon, TrashIcon } from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { getTints, makeId, normalizeHex, PALETTES, type ColorState } from "./data";
import styles from "./Toolbar.module.css";

interface ColorPopoverProps {
  open: boolean;
  popoverRef: RefObject<HTMLDivElement | null>;
  position: { left: number; top: number };
  color: ColorState;
  onChange: (next: ColorState) => void;
}

export function ColorPopover({
  open,
  popoverRef,
  position,
  color,
  onChange
}: ColorPopoverProps) {
  const tooltip = useTooltip();
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [themeName, setThemeName] = useState("");
  const [primaryInput, setPrimaryInput] = useState(color.primary);
  const [bgInput, setBgInput] = useState(color.bg);
  const [surfaceInput, setSurfaceInput] = useState(color.surface);

  const activeLabel =
    color.sourceType === "builtin"
      ? PALETTES.find((p) => p.id === color.paletteId)?.name ?? "Custom"
      : color.sourceType === "saved"
        ? color.savedThemes.find((t) => t.id === color.paletteId)?.name ?? "Saved"
        : "Custom";

  const tints = getTints(color.primary);

  const syncInputs = (primary: string, bg: string, surface: string) => {
    setPrimaryInput(primary);
    setBgInput(bg);
    setSurfaceInput(surface);
  };

  const applyCustomHex = (field: "primary" | "bg" | "surface", raw: string) => {
    const normalized = normalizeHex(raw);
    if (!normalized) {
      return;
    }
    const next: ColorState = {
      ...color,
      sourceType: "unsaved",
      paletteId: null,
      primary: field === "primary" ? normalized : color.primary,
      bg: field === "bg" ? normalized : color.bg,
      surface: field === "surface" ? normalized : color.surface
    };
    onChange(next);
    syncInputs(next.primary, next.bg, next.surface);
  };

  const handleSaveTheme = (event: FormEvent) => {
    event.preventDefault();
    const name = themeName.trim();
    if (!name) {
      return;
    }
    const saved = {
      id: makeId("theme"),
      name,
      primary: color.primary,
      bg: color.bg,
      surface: color.surface
    };
    onChange({
      ...color,
      sourceType: "saved",
      paletteId: saved.id,
      savedThemes: [saved, ...color.savedThemes]
    });
    setThemeName("");
    setShowSaveForm(false);
  };

  return (
    <div
      ref={popoverRef}
      className={`${styles.popover} ${styles.panelPopover} ${styles.panelPopoverColor} ${open ? styles.isOpen : ""}`}
      style={{ left: `${position.left}px`, top: `${position.top}px` }}
      role="dialog"
      aria-label="Color scheme"
    >
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleCol}>
          <div className={styles.panelTitleWrap}>
            <span className={styles.panelTitle}>Color scheme</span>
            <button
              type="button"
              className={styles.infoDot}
              aria-label="About color scheme"
              onMouseEnter={(event) =>
                tooltip.show({
                  text: "Pick a preset, tweak hex colors, or save your own theme locally",
                  anchor: event.currentTarget,
                  preferred: "top"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <InfoIcon size={12} />
            </button>
          </div>
          <span className={styles.panelSubtitle}>{activeLabel}</span>
        </div>
      </div>

      <div className={styles.panelBody}>
        <div className={styles.sectionBlock}>
          <span className={styles.sectionLabel}>Theme color</span>
          <div className={styles.paletteGrid} role="radiogroup" aria-label="Theme color presets">
            {PALETTES.map((palette) => {
              const selected = color.sourceType === "builtin" && color.paletteId === palette.id;
              return (
                <button
                  key={palette.id}
                  type="button"
                  className={styles.paletteSwatch}
                  style={{ backgroundColor: palette.primary }}
                  role="radio"
                  aria-checked={selected}
                  aria-label={palette.name}
                  onClick={() => {
                    onChange({
                      ...color,
                      sourceType: "builtin",
                      paletteId: palette.id,
                      primary: palette.primary,
                      bg: palette.bg,
                      surface: palette.surface
                    });
                    syncInputs(palette.primary, palette.bg, palette.surface);
                  }}
                >
                  <CheckIcon size={10} />
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.sectionBlock}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionLabel}>Saved themes</span>
            <button
              type="button"
              className={styles.saveTriggerBtn}
              onClick={() => setShowSaveForm((prev) => !prev)}
            >
              <PlusIcon size={11} />
              <span>Save current</span>
            </button>
          </div>

          {showSaveForm && (
            <form className={styles.saveForm} onSubmit={handleSaveTheme}>
              <span className={styles.swatchPair} aria-hidden="true">
                <span className={styles.swatchBg} style={{ backgroundColor: color.bg }} />
                <span className={styles.swatchPrimary} style={{ backgroundColor: color.primary }} />
              </span>
              <input
                type="text"
                className={styles.fieldInput}
                value={themeName}
                onChange={(event) => setThemeName(event.target.value)}
                placeholder="Theme name..."
                maxLength={32}
                aria-label="Theme name"
              />
              <button type="submit" className={`${styles.btnPrimary} ${styles.btnSm}`}>
                Save
              </button>
            </form>
          )}

          {color.savedThemes.length > 0 ? (
            <div className={styles.savedList}>
              {color.savedThemes.map((saved) => {
                const isActive = color.sourceType === "saved" && color.paletteId === saved.id;
                return (
                  <div key={saved.id} className={styles.savedItem} data-active={String(isActive)}>
                    <button
                      type="button"
                      className={styles.savedApply}
                      onClick={() => {
                        onChange({
                          ...color,
                          sourceType: "saved",
                          paletteId: saved.id,
                          primary: saved.primary,
                          bg: saved.bg,
                          surface: saved.surface
                        });
                        syncInputs(saved.primary, saved.bg, saved.surface);
                      }}
                    >
                      <span className={styles.swatchPair} aria-hidden="true">
                        <span className={styles.swatchBg} style={{ backgroundColor: saved.bg }} />
                        <span
                          className={styles.swatchPrimary}
                          style={{ backgroundColor: saved.primary }}
                        />
                      </span>
                      <span className={styles.savedName}>{saved.name}</span>
                      <CheckIcon className={styles.savedCheck} size={13} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.miniIconBtn} ${styles.savedDel}`}
                      aria-label={`Delete ${saved.name}`}
                      onClick={() => {
                        const nextSaved = color.savedThemes.filter((item) => item.id !== saved.id);
                        onChange({
                          ...color,
                          sourceType: isActive ? "unsaved" : color.sourceType,
                          paletteId: isActive ? null : color.paletteId,
                          savedThemes: nextSaved
                        });
                      }}
                    >
                      <TrashIcon size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className={styles.emptyNote}>No saved themes yet.</p>
          )}
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.sectionLabel}>Background tint</span>
          <div className={styles.tintGrid} role="radiogroup" aria-label="Background tint">
            {tints.map((tint) => {
              const selected = color.bg.toUpperCase() === tint.hex.toUpperCase();
              return (
                <button
                  key={tint.label}
                  type="button"
                  className={styles.tintChip}
                  style={{ backgroundColor: tint.hex }}
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    onChange({
                      ...color,
                      sourceType: "unsaved",
                      paletteId: null,
                      bg: tint.hex
                    });
                    setBgInput(tint.hex);
                  }}
                >
                  {tint.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.popoverDivider} />

        <div className={styles.sectionBlock}>
          <span className={styles.sectionLabel}>Custom hex</span>
          <div className={styles.hexFields}>
            <div className={styles.hexRow}>
              <span className={styles.controlLabel}>Primary</span>
              <div className={styles.hexControl}>
                <span className={styles.colorPickerWrap}>
                  <input
                    type="color"
                    value={color.primary}
                    aria-label="Primary color picker"
                    onChange={(event) => applyCustomHex("primary", event.target.value)}
                  />
                </span>
                <input
                  type="text"
                  className={styles.hexInput}
                  value={primaryInput}
                  maxLength={7}
                  aria-label="Primary hex value"
                  onChange={(event) => {
                    setPrimaryInput(event.target.value);
                    applyCustomHex("primary", event.target.value);
                  }}
                  onBlur={() => setPrimaryInput(color.primary)}
                />
              </div>
            </div>

            <div className={styles.hexRow}>
              <span className={styles.controlLabel}>Background</span>
              <div className={styles.hexControl}>
                <span className={styles.colorPickerWrap}>
                  <input
                    type="color"
                    value={color.bg}
                    aria-label="Background color picker"
                    onChange={(event) => applyCustomHex("bg", event.target.value)}
                  />
                </span>
                <input
                  type="text"
                  className={styles.hexInput}
                  value={bgInput}
                  maxLength={7}
                  aria-label="Background hex value"
                  onChange={(event) => {
                    setBgInput(event.target.value);
                    applyCustomHex("bg", event.target.value);
                  }}
                  onBlur={() => setBgInput(color.bg)}
                />
              </div>
            </div>

            <div className={styles.hexRow}>
              <span className={styles.controlLabel}>Surface</span>
              <div className={styles.hexControl}>
                <span className={styles.colorPickerWrap}>
                  <input
                    type="color"
                    value={color.surface}
                    aria-label="Surface color picker"
                    onChange={(event) => applyCustomHex("surface", event.target.value)}
                  />
                </span>
                <input
                  type="text"
                  className={styles.hexInput}
                  value={surfaceInput}
                  maxLength={7}
                  aria-label="Surface hex value"
                  onChange={(event) => {
                    setSurfaceInput(event.target.value);
                    applyCustomHex("surface", event.target.value);
                  }}
                  onBlur={() => setSurfaceInput(color.surface)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
