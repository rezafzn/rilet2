import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";
import {
  CheckIcon,
  ChevronDownIcon,
  InfoIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  TriangleIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { ColorPopover } from "./ColorPopover";
import { DesignPopover } from "./DesignPopover";
import {
  cloneStyles,
  DEFAULT_ARTIFACT,
  DEFAULT_LEVELS,
  detectMatchingPreset,
  FONT_LIST,
  FONTS,
  getStyleForLevel,
  getWeightLabel,
  makeId,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  PRESETS,
  readStorage,
  SIZE_OPTIONS,
  slugifyStyleId,
  STORAGE_KEYS,
  WEIGHT_OPTIONS,
  writeStorage,
  type ArtifactState,
  type ColorState,
  type ExternalSpec,
  type FontName,
  type FontWeightValue,
  type PresetConfig,
  type PresetId,
  type SavedTheme,
  type StyleLevel,
  type StyleLevelId,
  type StyleMap
} from "./data";
import styles from "./Toolbar.module.css";

type PopoverId = "preset" | "level" | "font" | "size" | "weight" | "design" | "color" | null;

const DRAWER_RELATED_POPOVERS = new Set<PopoverId>(["level", "font", "size", "weight"]);

interface StoredCustomStyle {
  id: string;
  label: string;
  hint: string;
  sample: string;
  defaultFont?: FontName;
  defaultSize?: number;
  defaultWeight?: FontWeightValue;
  lineHeight?: number;
}

interface CompilerPayload {
  preset: PresetId | null;
  activeLevel: StyleLevelId;
  styles: StyleMap;
  levels: {
    id: StyleLevelId;
    label: string;
    hint: string;
    builtIn: boolean;
    lineHeight: number;
  }[];
}

declare global {
  interface Window {
    riletToolbarTheme?: {
      getCompilerPayload: () => CompilerPayload;
    };
  }
}

export interface ToolbarProps {
  artifact?: ArtifactState | undefined;
  color?: ColorState | undefined;
  onArtifactChange?: ((next: ArtifactState) => void) | undefined;
  onColorChange?: ((next: ColorState) => void) | undefined;
  onStyleSnapshot?: ((snapshot: { textStyles: StyleMap; levels: StyleLevel[] }) => void) | undefined;
  onOpenDesignWorkspace?: (() => void) | undefined;
  chatToggle?: ReactNode | undefined;
}

function loadInitialLevels(): StyleLevel[] {
  const stored = readStorage<StoredCustomStyle[]>(STORAGE_KEYS.styles, []);
  const custom = Array.isArray(stored)
    ? stored.map((item) => ({
        id: item.id,
        label: item.label,
        hint: item.hint,
        sample: item.sample,
        defaultFont: item.defaultFont ?? "Inter",
        defaultSize: Number(item.defaultSize) || 14,
        defaultWeight: (Number(item.defaultWeight) || 400) as FontWeightValue,
        lineHeight: item.lineHeight ?? 1.4,
        builtIn: false
      }))
    : [];
  return [...DEFAULT_LEVELS.map((level) => ({ ...level })), ...custom];
}

function loadInitialPresets(): Record<string, PresetConfig> {
  const map: Record<string, PresetConfig> = {};
  for (const [id, preset] of Object.entries(PRESETS)) {
    map[id] = { ...preset, styles: cloneStyles(preset.styles) };
  }
  const stored = readStorage<PresetConfig[]>(STORAGE_KEYS.presets, []);
  if (Array.isArray(stored)) {
    for (const preset of stored) {
      if (preset && preset.id && preset.styles) {
        map[preset.id] = {
          ...preset,
          builtIn: false,
          styles: cloneStyles(preset.styles)
        };
      }
    }
  }
  return map;
}

function loadInitialStyles(levels: StyleLevel[]): StyleMap {
  const base = PRESETS.clean ? cloneStyles(PRESETS.clean.styles) : {};
  for (const level of levels) {
    if (!base[level.id]) {
      base[level.id] = {
        font: level.defaultFont ?? "Inter",
        size: Number(level.defaultSize) || 14,
        weight: (Number(level.defaultWeight) || 400) as FontWeightValue
      };
    }
  }
  return base;
}

function persistCustomStyles(levels: StyleLevel[], styleMap: StyleMap): void {
  const custom: StoredCustomStyle[] = levels
    .filter((level) => !level.builtIn)
    .map((level) => {
      const style = getStyleForLevel(styleMap, levels, level.id);
      return {
        id: level.id,
        label: level.label,
        hint: level.hint,
        sample: level.sample,
        defaultFont: style.font,
        defaultSize: style.size,
        defaultWeight: style.weight,
        lineHeight: level.lineHeight
      };
    });
  writeStorage(STORAGE_KEYS.styles, custom);
}

function persistCustomPresets(presets: Record<string, PresetConfig>): void {
  const custom = Object.values(presets).filter((preset) => !preset.builtIn);
  writeStorage(STORAGE_KEYS.presets, custom);
}

export function Toolbar({
  artifact: controlledArtifact,
  color: controlledColor,
  onArtifactChange,
  onColorChange,
  onStyleSnapshot,
  onOpenDesignWorkspace,
  chatToggle
}: ToolbarProps = {}) {
  const tooltip = useTooltip();
  const [levels, setLevels] = useState<StyleLevel[]>(() => loadInitialLevels());
  const [presets, setPresets] = useState<Record<string, PresetConfig>>(() => loadInitialPresets());
  const [textStyles, setTextStyles] = useState<StyleMap>(() => loadInitialStyles(levels));
  const [preset, setPreset] = useState<PresetId | null>("clean");
  const [activeLevel, setActiveLevel] = useState<StyleLevelId>("heading");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [addingPreset, setAddingPreset] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [showAddStyle, setShowAddStyle] = useState(false);
  const [newStyleName, setNewStyleName] = useState("");
  const [newStyleHint, setNewStyleHint] = useState("");

  const [contextMenu, setContextMenu] = useState<{
    levelId: StyleLevelId;
    left: number;
    top: number;
    flipped: boolean;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [localColor, setLocalColor] = useState<ColorState>(() => {
    const saved = readStorage<SavedTheme[]>(STORAGE_KEYS.themes, []);
    return {
      sourceType: "builtin",
      paletteId: "zinc",
      primary: "#18181B",
      bg: "#F7F7F8",
      surface: "#FFFFFF",
      savedThemes: Array.isArray(saved) ? saved : []
    };
  });
  const [localArtifact, setLocalArtifact] = useState<ArtifactState>(() => {
    const externals = readStorage<ExternalSpec[]>(STORAGE_KEYS.externals, []);
    const list = Array.isArray(externals) ? externals : [];
    return {
      ...DEFAULT_ARTIFACT,
      externals: list,
      activeExternalId: list[0]?.id ?? null
    };
  });

  const color = controlledColor ?? localColor;
  const artifact = controlledArtifact ?? localArtifact;

  const [openPopover, setOpenPopover] = useState<PopoverId>(null);
  const [position, setPosition] = useState({ left: 16, top: 56 });
  const [maxBodyHeight, setMaxBodyHeight] = useState<number | undefined>(undefined);

  const presetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const levelTriggerRef = useRef<HTMLButtonElement | null>(null);
  const fontTriggerRef = useRef<HTMLButtonElement | null>(null);
  const sizeTriggerRef = useRef<HTMLButtonElement | null>(null);
  const weightTriggerRef = useRef<HTMLButtonElement | null>(null);
  const designTriggerRef = useRef<HTMLButtonElement | null>(null);
  const colorTriggerRef = useRef<HTMLButtonElement | null>(null);
  const drawerToggleRef = useRef<HTMLButtonElement | null>(null);
  const openAddStyleBtnRef = useRef<HTMLButtonElement | null>(null);
  const newStyleNameRef = useRef<HTMLInputElement | null>(null);
  const newPresetNameRef = useRef<HTMLInputElement | null>(null);

  const presetPopoverRef = useRef<HTMLDivElement | null>(null);
  const levelPopoverRef = useRef<HTMLDivElement | null>(null);
  const fontPopoverRef = useRef<HTMLDivElement | null>(null);
  const sizePopoverRef = useRef<HTMLDivElement | null>(null);
  const weightPopoverRef = useRef<HTMLDivElement | null>(null);
  const designPopoverRef = useRef<HTMLDivElement | null>(null);
  const colorPopoverRef = useRef<HTMLDivElement | null>(null);
  const contextMenuRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const setDrawerState = useCallback((nextOpen: boolean) => {
    setDrawerOpen(nextOpen);
    window.dispatchEvent(
      new CustomEvent("rilet:toolbar-drawer-toggle", { detail: { open: nextOpen } })
    );
  }, []);

  useEffect(() => {
    const onCloseDrawer = () => {
      setDrawerOpen((prev) => {
        if (!prev) {
          return prev;
        }
        window.dispatchEvent(
          new CustomEvent("rilet:toolbar-drawer-toggle", { detail: { open: false } })
        );
        return false;
      });
    };
    window.addEventListener("rilet:toolbar-drawer-close", onCloseDrawer);
    return () => {
      window.removeEventListener("rilet:toolbar-drawer-close", onCloseDrawer);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const appliedKeys: string[] = [];
    for (const level of levels) {
      const style = getStyleForLevel(textStyles, levels, level.id);
      const fontKey = `--style-${level.id}-font`;
      const sizeKey = `--style-${level.id}-size`;
      const weightKey = `--style-${level.id}-weight`;
      root.style.setProperty(fontKey, FONTS[style.font]?.stack ?? FONTS.Inter.stack);
      root.style.setProperty(sizeKey, `${style.size}px`);
      root.style.setProperty(weightKey, String(style.weight));
      appliedKeys.push(fontKey, sizeKey, weightKey);
    }
    return () => {
      for (const key of appliedKeys) {
        root.style.removeProperty(key);
      }
    };
  }, [levels, textStyles]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--quiz-primary", color.primary);
    root.style.setProperty("--quiz-bg", color.bg);
    root.style.setProperty("--quiz-surface", color.surface);
  }, [color.primary, color.bg, color.surface]);

  useEffect(() => {
    window.riletToolbarTheme = {
      getCompilerPayload: () => ({
        preset,
        activeLevel,
        styles: cloneStyles(textStyles),
        levels: levels.map((level) => ({
          id: level.id,
          label: level.label,
          hint: level.hint,
          builtIn: level.builtIn,
          lineHeight: level.lineHeight
        }))
      })
    };
    return () => {
      delete window.riletToolbarTheme;
    };
  }, [preset, activeLevel, textStyles, levels]);

  useEffect(() => {
    if (showAddStyle) {
      newStyleNameRef.current?.focus();
    }
  }, [showAddStyle]);

  useEffect(() => {
    if (addingPreset) {
      newPresetNameRef.current?.focus();
    }
  }, [addingPreset]);

  useEffect(() => {
    onStyleSnapshot?.({ textStyles, levels });
  }, [textStyles, levels, onStyleSnapshot]);

  const updateColor = (next: ColorState) => {
    if (onColorChange) {
      onColorChange(next);
    } else {
      setLocalColor(next);
      writeStorage(STORAGE_KEYS.themes, next.savedThemes);
    }
  };

  const updateArtifact = (next: ArtifactState) => {
    if (onArtifactChange) {
      onArtifactChange(next);
    } else {
      setLocalArtifact(next);
      writeStorage(STORAGE_KEYS.externals, next.externals);
    }
  };

  const getActiveRefs = useCallback((id: PopoverId) => {
    switch (id) {
      case "preset":
        return { trigger: presetTriggerRef.current, popover: presetPopoverRef.current };
      case "level":
        return { trigger: levelTriggerRef.current, popover: levelPopoverRef.current };
      case "font":
        return { trigger: fontTriggerRef.current, popover: fontPopoverRef.current };
      case "size":
        return { trigger: sizeTriggerRef.current, popover: sizePopoverRef.current };
      case "weight":
        return { trigger: weightTriggerRef.current, popover: weightPopoverRef.current };
      case "design":
        return { trigger: designTriggerRef.current, popover: designPopoverRef.current };
      case "color":
        return { trigger: colorTriggerRef.current, popover: colorPopoverRef.current };
      default:
        return { trigger: null, popover: null };
    }
  }, []);

  const reposition = useCallback(() => {
    if (!openPopover) {
      return;
    }
    const { trigger, popover } = getActiveRefs(openPopover);
    if (!trigger || !popover) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    const margin = 12;
    const gap = 8;
    let left = rect.left;
    if (openPopover === "color" || openPopover === "design") {
      left = rect.right - popRect.width;
    }
    left = Math.max(margin, Math.min(left, window.innerWidth - popRect.width - margin));
    const top = rect.bottom + gap;
    if (openPopover === "design" || openPopover === "color") {
      const panelBody = popover.querySelector(`.${styles.panelBody}`);
      if (panelBody) {
        const avail = Math.max(180, window.innerHeight - top - margin);
        const chromeHeight = Math.max(0, popRect.height - panelBody.getBoundingClientRect().height);
        setMaxBodyHeight(Math.max(120, Math.min(420, avail - chromeHeight)));
      } else {
        setMaxBodyHeight(undefined);
      }
    } else {
      setMaxBodyHeight(undefined);
    }
    setPosition({ left, top });
  }, [openPopover, getActiveRefs]);

  useLayoutEffect(() => {
    reposition();
  }, [reposition, levels.length, showAddStyle, addingPreset, Object.keys(presets).length]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (contextMenuRef.current?.contains(target)) {
        return;
      }
      if (contextMenu) {
        const { popover } = getActiveRefs(openPopover);
        if (!popover || !popover.contains(target)) {
          setContextMenu(null);
        }
      }
      if (!openPopover) {
        return;
      }
      const { trigger, popover } = getActiveRefs(openPopover);
      if (popover?.contains(target) || trigger?.contains(target)) {
        return;
      }
      setContextMenu(null);
      setAddingPreset(false);
      setShowAddStyle(false);
      setOpenPopover(null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      tooltip.hide();
      if (contextMenu) {
        setContextMenu(null);
        return;
      }
      if (showAddStyle) {
        setShowAddStyle(false);
        openAddStyleBtnRef.current?.focus();
        return;
      }
      if (addingPreset) {
        setAddingPreset(false);
        setNewPresetName("");
        return;
      }
      if (openPopover) {
        const { trigger } = getActiveRefs(openPopover);
        setOpenPopover(null);
        trigger?.focus();
        return;
      }
      if (drawerOpen) {
        setDrawerState(false);
        drawerToggleRef.current?.focus();
      }
    };

    const onResize = () => {
      tooltip.hide();
      reposition();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [openPopover, contextMenu, showAddStyle, addingPreset, drawerOpen, getActiveRefs, reposition, setDrawerState, tooltip]);

  const toggle = (id: Exclude<PopoverId, null>) => {
    tooltip.hide();
    setContextMenu(null);
    if (openPopover === id) {
      if (id === "preset") {
        setAddingPreset(false);
      }
      if (id === "level") {
        setShowAddStyle(false);
      }
      setOpenPopover(null);
      return;
    }
    if (drawerOpen && !DRAWER_RELATED_POPOVERS.has(id)) {
      setDrawerState(false);
    }
    setAddingPreset(false);
    setShowAddStyle(false);
    setOpenPopover(id);
  };

  const applyStyleChange = (
    targetLevelId: StyleLevelId,
    patch: Partial<{ font: FontName; size: number; weight: FontWeightValue }>
  ) => {
    const current = getStyleForLevel(textStyles, levels, targetLevelId);
    const nextStyles: StyleMap = {
      ...textStyles,
      [targetLevelId]: { ...current, ...patch }
    };
    setTextStyles(nextStyles);
    setPreset(detectMatchingPreset(nextStyles, presets, levels));
    persistCustomStyles(levels, nextStyles);
  };

  const stepSize = (delta: number) => {
    const current = getStyleForLevel(textStyles, levels, activeLevel);
    const nextSize = Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, current.size + delta));
    if (nextSize === current.size) {
      return;
    }
    applyStyleChange(activeLevel, { size: nextSize });
  };

  const handleAddStyle = (event: FormEvent) => {
    event.preventDefault();
    const label = newStyleName.trim().slice(0, 28);
    if (!label) {
      newStyleNameRef.current?.focus();
      return;
    }
    const hint = newStyleHint.trim().slice(0, 14) || "Custom";
    const id = slugifyStyleId(
      label,
      levels.map((level) => level.id)
    );
    const active = getStyleForLevel(textStyles, levels, activeLevel);
    const newLevel: StyleLevel = {
      id,
      label,
      hint,
      sample: `${label} — Preview text rendered with your compiler style tokens.`,
      defaultFont: active.font,
      defaultSize: active.size,
      defaultWeight: active.weight,
      lineHeight: 1.45,
      builtIn: false
    };
    const nextLevels = [...levels, newLevel];
    const nextStyles: StyleMap = {
      ...textStyles,
      [id]: { font: active.font, size: active.size, weight: active.weight }
    };
    setLevels(nextLevels);
    setTextStyles(nextStyles);
    setActiveLevel(id);
    setNewStyleName("");
    setNewStyleHint("");
    setShowAddStyle(false);
    persistCustomStyles(nextLevels, nextStyles);
    showToast(`Added style "${label}"`);
  };

  const handleDeleteStyle = (levelId: StyleLevelId) => {
    const target = levels.find((level) => level.id === levelId && !level.builtIn);
    if (!target || levels.length <= 1) {
      return;
    }
    const nextLevels = levels.filter((level) => level.id !== levelId);
    const nextStyles = cloneStyles(textStyles);
    delete nextStyles[levelId];
    const nextActive = activeLevel === levelId ? nextLevels[0]?.id ?? "heading" : activeLevel;
    setLevels(nextLevels);
    setTextStyles(nextStyles);
    setActiveLevel(nextActive);
    persistCustomStyles(nextLevels, nextStyles);
    showToast(`Deleted "${target.label}"`);
  };

  const handleAddPreset = (event: FormEvent) => {
    event.preventDefault();
    const label =
      newPresetName.trim().slice(0, 24) || `Preset ${Object.keys(presets).length + 1}`;
    const id = makeId("pre");
    const h1 = getStyleForLevel(textStyles, levels, "heading");
    const h2 = getStyleForLevel(textStyles, levels, "heading2");
    const body = getStyleForLevel(textStyles, levels, "body");
    const fontNote = h1.font === body.font ? h1.font : `${h1.font} + ${body.font}`;
    const nextPreset: PresetConfig = {
      id,
      label,
      fontNote,
      sizeNote: `${h1.size} / ${h2.size} / ${body.size}`,
      specimen: "Aa",
      specimenFont: FONTS[h1.font]?.stack ?? FONTS.Inter.stack,
      builtIn: false,
      styles: cloneStyles(textStyles)
    };
    const nextPresets = { ...presets, [id]: nextPreset };
    setPresets(nextPresets);
    setPreset(id);
    setAddingPreset(false);
    setNewPresetName("");
    persistCustomPresets(nextPresets);
    showToast(`Saved preset "${label}"`);
  };

  const handleDeletePreset = (id: PresetId) => {
    const target = presets[id];
    if (!target || target.builtIn) {
      return;
    }
    const nextPresets = { ...presets };
    delete nextPresets[id];
    setPresets(nextPresets);
    if (preset === id) {
      setPreset(detectMatchingPreset(textStyles, nextPresets, levels));
    }
    persistCustomPresets(nextPresets);
    showToast(`Deleted preset "${target.label}"`);
  };

  const openLevelContextMenu = (
    event: ReactMouseEvent<HTMLButtonElement>,
    level: StyleLevel
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const popEl = levelPopoverRef.current;
    if (!popEl) {
      return;
    }
    const popRect = popEl.getBoundingClientRect();
    const rowRect = event.currentTarget.getBoundingClientRect();
    const estimatedWidth = 224;
    const estimatedHeight = !level.builtIn && levels.length > 1 ? 84 : 46;
    const gap = 6;
    const margin = 10;
    let left = popRect.right + gap;
    let flipped = false;
    if (left + estimatedWidth > window.innerWidth - margin) {
      left = popRect.left - estimatedWidth - gap;
      flipped = true;
    }
    left = Math.max(margin, left);
    const top = Math.max(margin, Math.min(rowRect.top - 4, window.innerHeight - estimatedHeight - margin));
    setContextMenu({ levelId: level.id, left, top, flipped });
  };

  const currentLevel = levels.find((level) => level.id === activeLevel) ?? levels[0];
  const currentStyle = getStyleForLevel(textStyles, levels, activeLevel);
  const currentPreset = preset ? presets[preset] : null;
  const h1Style = getStyleForLevel(textStyles, levels, "heading");
  const bodyStyle = getStyleForLevel(textStyles, levels, "body");
  const contextLevel = contextMenu
    ? levels.find((level) => level.id === contextMenu.levelId) ?? null
    : null;
  const canDeleteContextLevel = Boolean(contextLevel && !contextLevel.builtIn && levels.length > 1);

  return (
    <div
      className={`${styles.toolbarShell} ${drawerOpen ? styles.isDrawerOpen : ""}`}
      data-toolbar-shell="true"
      data-drawer-open={String(drawerOpen)}
    >
      <div className={styles.toolbarWrap} data-toolbar-wrap="true">
        <div className={styles.toolbar} role="toolbar" aria-label="Form theme toolbar">
          <div className={styles.toolGroup} role="group" aria-label="Typography">
            <button
              ref={presetTriggerRef}
              type="button"
              className={styles.toolBtn}
              aria-haspopup="menu"
              aria-expanded={openPopover === "preset"}
              onClick={() => toggle("preset")}
              onMouseEnter={(event) =>
                openPopover === null &&
                tooltip.show({
                  text: "Text presets (heading and typeface pairings)",
                  anchor: event.currentTarget,
                  preferred: "bottom"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <span className={styles.btnContent}>
                <SparklesIcon className={styles.toolIcon} size={14} />
                <span
                  className={`${styles.btnLabel} ${!currentPreset ? styles.btnLabelFallback : ""}`}
                >
                  {currentPreset ? currentPreset.label : "Presets"}
                </span>
              </span>
              <TriangleIcon className={styles.toolTriangle} size={10} />
            </button>

            <button
              ref={levelTriggerRef}
              type="button"
              className={styles.toolBtn}
              aria-haspopup="menu"
              aria-expanded={openPopover === "level"}
              onClick={() => toggle("level")}
              onMouseEnter={(event) =>
                openPopover === null &&
                tooltip.show({
                  text: "Target text style (Heading 1, Heading 2, Question, Body, Caption)",
                  anchor: event.currentTarget,
                  preferred: "bottom"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <span className={styles.btnLabel}>{currentLevel?.label ?? "Heading 1"}</span>
              <TriangleIcon className={styles.toolTriangle} size={10} />
            </button>

            <button
              ref={fontTriggerRef}
              type="button"
              className={styles.toolBtn}
              aria-haspopup="menu"
              aria-expanded={openPopover === "font"}
              onClick={() => toggle("font")}
              onMouseEnter={(event) =>
                openPopover === null &&
                tooltip.show({
                  text: "Font family for selected text style",
                  anchor: event.currentTarget,
                  preferred: "bottom"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <span
                className={styles.btnLabel}
                style={{ fontFamily: FONTS[currentStyle.font]?.stack ?? FONTS.Inter.stack }}
              >
                {currentStyle.font}
              </span>
              <TriangleIcon className={styles.toolTriangle} size={10} />
            </button>

            <div className={styles.sizeStepper} role="group" aria-label="Font size">
              <button
                type="button"
                className={styles.stepBtn}
                aria-label="Decrease font size"
                disabled={currentStyle.size <= MIN_FONT_SIZE}
                onClick={() => stepSize(-1)}
              >
                −
              </button>
              <button
                ref={sizeTriggerRef}
                type="button"
                className={styles.sizeTrigger}
                aria-haspopup="menu"
                aria-expanded={openPopover === "size"}
                aria-label="Select font size"
                onClick={() => toggle("size")}
              >
                {currentStyle.size}
              </button>
              <button
                type="button"
                className={styles.stepBtn}
                aria-label="Increase font size"
                disabled={currentStyle.size >= MAX_FONT_SIZE}
                onClick={() => stepSize(1)}
              >
                +
              </button>
            </div>

            <button
              ref={weightTriggerRef}
              type="button"
              className={styles.toolBtn}
              aria-haspopup="menu"
              aria-expanded={openPopover === "weight"}
              onClick={() => toggle("weight")}
              onMouseEnter={(event) =>
                openPopover === null &&
                tooltip.show({
                  text: "Font weight for selected text style",
                  anchor: event.currentTarget,
                  preferred: "bottom"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <span className={styles.btnLabel}>{getWeightLabel(currentStyle.weight)}</span>
              <TriangleIcon className={styles.toolTriangle} size={10} />
            </button>
          </div>

          <span className={styles.toolDivider} aria-hidden="true" />

          <div className={styles.toolGroup} role="group" aria-label="Artifact design tokens">
            <button
              ref={designTriggerRef}
              type="button"
              className={`${styles.toolBtn} ${styles.toolBtnDesign}`}
              aria-haspopup="dialog"
              aria-expanded={openPopover === "design"}
              onClick={() => toggle("design")}
              onMouseEnter={(event) =>
                openPopover === null &&
                tooltip.show({
                  text: "Tokens for HTML artifacts",
                  anchor: event.currentTarget,
                  preferred: "bottom"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <span className={styles.btnContent}>
                <span
                  className={styles.designChipDot}
                  style={{
                    backgroundColor:
                      artifact.source === "external" && !artifact.activeExternalId
                        ? "#a1a1aa"
                        : artifact.syncColors
                          ? color.primary
                          : "#18181B"
                  }}
                  aria-hidden="true"
                />
                <span className={styles.btnLabel}>DESIGN.md</span>
              </span>
              <TriangleIcon className={styles.toolTriangle} size={10} />
            </button>
          </div>

          <span className={styles.toolDivider} aria-hidden="true" />

          <div className={styles.toolGroup} role="group" aria-label="Color theme">
            <button
              ref={colorTriggerRef}
              type="button"
              className={`${styles.toolBtn} ${styles.toolBtnColor}`}
              aria-haspopup="dialog"
              aria-expanded={openPopover === "color"}
              aria-label="Color scheme"
              onClick={() => toggle("color")}
              onMouseEnter={(event) =>
                openPopover === null &&
                tooltip.show({
                  text: "Form color scheme and saved themes",
                  anchor: event.currentTarget,
                  preferred: "bottom"
                })
              }
              onMouseLeave={tooltip.hide}
            >
              <span className={styles.swatchPair} aria-hidden="true">
                <span className={styles.swatchBg} style={{ backgroundColor: color.bg }} />
                <span className={styles.swatchPrimary} style={{ backgroundColor: color.primary }} />
              </span>
              <TriangleIcon className={styles.toolTriangle} size={10} />
            </button>
          </div>
        </div>
      </div>

      {chatToggle ? <div className={styles.toolbarChatToggleSlot}>{chatToggle}</div> : null}

      <div className={styles.toolbarDrawerShell}>
        <div
          className={styles.toolbarDrawer}
          data-toolbar-drawer="true"
          role="region"
          aria-label="Text style preview"
        >
          <div className={styles.drawerInner}>
            <div className={styles.drawerPreviewBox}>
              <div className={styles.drawerPreviewMeta}>
                <span className={styles.drawerPreviewBadge}>
                  <span>{currentLevel?.label ?? "Heading 1"}</span>
                  <span className={styles.drawerPreviewSyntax}>{currentLevel?.hint ?? "# "}</span>
                </span>
                <span className={styles.drawerPreviewSpec}>
                  {`${currentStyle.font} · ${currentStyle.size}px · ${getWeightLabel(currentStyle.weight)}`}
                </span>
              </div>
              <p
                className={styles.drawerPreviewSample}
                style={{
                  fontFamily: FONTS[currentStyle.font]?.stack ?? FONTS.Inter.stack,
                  fontSize: `${currentStyle.size}px`,
                  fontWeight: currentStyle.weight,
                  lineHeight: currentLevel?.lineHeight ?? 1.4
                }}
              >
                {currentLevel?.sample ?? `${currentLevel?.label ?? "Style"} sample text`}
              </p>
            </div>
          </div>
        </div>
        <button
          ref={drawerToggleRef}
          type="button"
          className={styles.toolbarDrawerTab}
          aria-expanded={drawerOpen}
          aria-label="Toggle text style preview drawer"
          onClick={() => {
            tooltip.hide();
            setContextMenu(null);
            setOpenPopover(null);
            setDrawerState(!drawerOpen);
          }}
          onMouseEnter={(event) =>
            openPopover === null &&
            tooltip.show({
              text: "Preview selected text style",
              anchor: event.currentTarget,
              preferred: "bottom"
            })
          }
          onMouseLeave={tooltip.hide}
        >
          <ChevronDownIcon size={10} />
        </button>
      </div>

      {createPortal(
        <>
          <div
            ref={presetPopoverRef}
            className={`${styles.popover} ${styles.presetPopover} ${openPopover === "preset" ? styles.isOpen : ""}`}
            style={{ left: `${position.left}px`, top: `${position.top}px` }}
            role="menu"
            aria-label="Text presets"
          >
            <div className={styles.popoverHeading}>
              <span>Text presets</span>
              <button
                type="button"
                className={styles.infoDot}
                aria-label="About text presets"
                onMouseEnter={(event) =>
                  tooltip.show({
                    text: "Applies a complete heading, question, body, and caption scale",
                    anchor: event.currentTarget,
                    preferred: "top"
                  })
                }
                onMouseLeave={tooltip.hide}
              >
                <InfoIcon size={12} />
              </button>
            </div>
            <div className={styles.presetGrid}>
              {addingPreset ? (
                <div className={`${styles.presetCard} ${styles.presetCardAdd} ${styles.presetCardAddEditing}`}>
                  <form className={styles.presetAddForm} autoComplete="off" onSubmit={handleAddPreset}>
                    <div className={styles.presetAddFields}>
                      <span className={styles.presetAddTitle}>New preset</span>
                      <input
                        ref={newPresetNameRef}
                        type="text"
                        className={styles.presetAddInput}
                        value={newPresetName}
                        maxLength={24}
                        placeholder="Preset name..."
                        aria-label="New preset name"
                        onChange={(event) => setNewPresetName(event.target.value)}
                      />
                      <span className={styles.presetAddSub}>
                        {`${h1Style.font} ${h1Style.size}px · ${bodyStyle.font} ${bodyStyle.size}px`}
                      </span>
                    </div>
                    <div className={styles.presetAddActions}>
                      <button
                        type="button"
                        className={`${styles.miniBtn} ${styles.miniBtnFlex}`}
                        onClick={() => {
                          setAddingPreset(false);
                          setNewPresetName("");
                        }}
                      >
                        Cancel
                      </button>
                      <button type="submit" className={`${styles.miniBtn} ${styles.miniBtnPrimary} ${styles.miniBtnFlex}`}>
                        Save
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div
                  role="menuitem"
                  tabIndex={0}
                  className={`${styles.presetCard} ${styles.presetCardAdd}`}
                  onClick={() => setAddingPreset(true)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setAddingPreset(true);
                    }
                  }}
                >
                  <span className={styles.presetAddIcon} aria-hidden="true">
                    <PlusIcon size={14} />
                  </span>
                  <span className={styles.presetAddTitle}>Add preset</span>
                  <span className={styles.presetAddSub}>Save current scale</span>
                </div>
              )}

              {Object.values(presets).map((item) => (
                <div
                  key={item.id}
                  role="menuitemradio"
                  tabIndex={0}
                  className={styles.presetCard}
                  aria-checked={preset === item.id}
                  onClick={() => {
                    setPreset(item.id);
                    setTextStyles((prev) => {
                      const next = cloneStyles(prev);
                      for (const [levelId, value] of Object.entries(item.styles)) {
                        next[levelId] = { ...value };
                      }
                      persistCustomStyles(levels, next);
                      return next;
                    });
                    setOpenPopover(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setPreset(item.id);
                      setTextStyles((prev) => {
                        const next = cloneStyles(prev);
                        for (const [levelId, value] of Object.entries(item.styles)) {
                          next[levelId] = { ...value };
                        }
                        persistCustomStyles(levels, next);
                        return next;
                      });
                      setOpenPopover(null);
                    }
                  }}
                >
                  {!item.builtIn && (
                    <button
                      type="button"
                      className={styles.presetCardDel}
                      aria-label={`Delete preset ${item.label}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        tooltip.hide();
                        handleDeletePreset(item.id);
                      }}
                    >
                      <TrashIcon size={12} />
                    </button>
                  )}
                  <span className={styles.presetCardCheck} aria-hidden="true">
                    <CheckIcon size={10} />
                  </span>
                  <span
                    className={styles.presetSpecimen}
                    style={{ fontFamily: item.specimenFont }}
                  >
                    {item.specimen}
                  </span>
                  <span className={styles.presetNotes}>
                    <span className={styles.presetName}>{item.label}</span>
                    <span className={styles.presetMeta}>{item.fontNote}</span>
                    <span className={styles.presetSizes}>{item.sizeNote}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            ref={levelPopoverRef}
            className={`${styles.popover} ${styles.popoverList} ${openPopover === "level" ? styles.isOpen : ""}`}
            style={{ left: `${position.left}px`, top: `${position.top}px` }}
            role="menu"
            aria-label="Text style"
          >
            <div className={styles.popoverHeading}>Edit style</div>
            <button
              ref={openAddStyleBtnRef}
              type="button"
              className={`${styles.menuItem} ${styles.menuItemAdd}`}
              onClick={() => {
                setContextMenu(null);
                setShowAddStyle((prev) => {
                  const next = !prev;
                  if (next) {
                    setNewStyleName("");
                    setNewStyleHint("");
                  }
                  return next;
                });
              }}
            >
              <span className={styles.btnContent}>
                <PlusIcon size={13} />
                <span>Add style</span>
              </span>
            </button>

            {showAddStyle && (
              <form className={styles.inlineAddStyle} autoComplete="off" onSubmit={handleAddStyle}>
                <input
                  ref={newStyleNameRef}
                  type="text"
                  value={newStyleName}
                  maxLength={28}
                  placeholder="Style name (e.g. Callout)"
                  aria-label="New style name"
                  onChange={(event) => setNewStyleName(event.target.value)}
                />
                <input
                  type="text"
                  value={newStyleHint}
                  maxLength={14}
                  placeholder="Markdown hint (optional, e.g. > )"
                  aria-label="Markdown syntax hint"
                  onChange={(event) => setNewStyleHint(event.target.value)}
                />
                <div className={styles.inlineAddActions}>
                  <button
                    type="button"
                    className={styles.miniBtn}
                    onClick={() => {
                      setShowAddStyle(false);
                      openAddStyleBtnRef.current?.focus();
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className={`${styles.miniBtn} ${styles.miniBtnPrimary}`}>
                    Add
                  </button>
                </div>
              </form>
            )}

            <div className={styles.popoverDivider} role="separator" />

            {levels.map((level) => {
              const levelStyle = getStyleForLevel(textStyles, levels, level.id);
              const isCtxActive = contextMenu?.levelId === level.id;
              return (
                <button
                  key={level.id}
                  type="button"
                  className={`${styles.menuItem} ${isCtxActive ? styles.isContextActive : ""}`}
                  role="menuitemradio"
                  aria-checked={activeLevel === level.id}
                  onClick={() => {
                    if (contextMenu) {
                      setContextMenu(null);
                      return;
                    }
                    setActiveLevel(level.id);
                    setOpenPopover(null);
                  }}
                  onContextMenu={(event) => openLevelContextMenu(event, level)}
                >
                  <span className={styles.menuItemLeft}>
                    <span className={styles.menuItemTruncate}>{level.label}</span>
                    <span className={styles.menuItemMeta}>{level.hint}</span>
                  </span>
                  <span className={styles.menuItemRight}>
                    <span className={styles.menuItemMeta}>{levelStyle.size}</span>
                    <CheckIcon className={styles.menuCheck} size={14} />
                  </span>
                </button>
              );
            })}
          </div>

          <div
            ref={contextMenuRef}
            className={`${styles.levelContextMenu} ${contextMenu ? styles.isOpen : ""} ${contextMenu?.flipped ? styles.isFlipped : ""}`}
            style={{
              left: `${contextMenu?.left ?? 0}px`,
              top: `${contextMenu?.top ?? 0}px`
            }}
            role="menu"
            aria-label="Style actions"
          >
            <button
              type="button"
              className={styles.ctxItem}
              role="menuitem"
              onClick={() => {
                if (!contextLevel) {
                  return;
                }
                const active = getStyleForLevel(textStyles, levels, activeLevel);
                applyStyleChange(contextLevel.id, {
                  font: active.font,
                  size: active.size,
                  weight: active.weight
                });
                showToast(`Updated ${contextLevel.label} to ${active.font} ${active.size}px`);
                setContextMenu(null);
              }}
            >
              <span>{contextLevel ? `Update ${contextLevel.label} to match` : "Update style to match"}</span>
            </button>
            {canDeleteContextLevel && contextLevel && (
              <>
                <div className={styles.popoverDivider} role="separator" />
                <button
                  type="button"
                  className={`${styles.ctxItem} ${styles.ctxItemDanger}`}
                  role="menuitem"
                  onClick={() => {
                    const id = contextLevel.id;
                    setContextMenu(null);
                    handleDeleteStyle(id);
                  }}
                >
                  <TrashIcon size={12} />
                  <span>{`Delete ${contextLevel.label}`}</span>
                </button>
              </>
            )}
          </div>

          <div
            ref={fontPopoverRef}
            className={`${styles.popover} ${styles.popoverList} ${openPopover === "font" ? styles.isOpen : ""}`}
            style={{ left: `${position.left}px`, top: `${position.top}px` }}
            role="menu"
            aria-label="Font family"
          >
            <div className={styles.popoverHeading}>Font family</div>
            {FONT_LIST.map((fontName: FontName) => (
              <button
                key={fontName}
                type="button"
                className={styles.menuItem}
                role="menuitemradio"
                aria-checked={currentStyle.font === fontName}
                onClick={() => {
                  applyStyleChange(activeLevel, { font: fontName });
                  setOpenPopover(null);
                }}
              >
                <span style={{ fontFamily: FONTS[fontName].stack }}>{fontName}</span>
                <CheckIcon className={styles.menuCheck} size={14} />
              </button>
            ))}
          </div>

          <div
            ref={sizePopoverRef}
            className={`${styles.popover} ${styles.popoverList} ${styles.popoverListSizes} ${openPopover === "size" ? styles.isOpen : ""}`}
            style={{ left: `${position.left}px`, top: `${position.top}px` }}
            role="menu"
            aria-label="Font size"
          >
            {SIZE_OPTIONS.map((size) => (
              <button
                key={size}
                type="button"
                className={styles.menuItem}
                role="menuitemradio"
                aria-checked={currentStyle.size === size}
                onClick={() => {
                  applyStyleChange(activeLevel, { size });
                  setOpenPopover(null);
                }}
              >
                <span className={styles.tabular}>{`${size} px`}</span>
                <CheckIcon className={styles.menuCheck} size={14} />
              </button>
            ))}
          </div>

          <div
            ref={weightPopoverRef}
            className={`${styles.popover} ${styles.popoverList} ${openPopover === "weight" ? styles.isOpen : ""}`}
            style={{ left: `${position.left}px`, top: `${position.top}px` }}
            role="menu"
            aria-label="Font weight"
          >
            <div className={styles.popoverHeading}>Weight</div>
            {WEIGHT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={styles.menuItem}
                role="menuitemradio"
                aria-checked={currentStyle.weight === option.value}
                onClick={() => {
                  applyStyleChange(activeLevel, { weight: option.value });
                  setOpenPopover(null);
                }}
              >
                <span style={{ fontWeight: option.value }}>{option.label}</span>
                <CheckIcon className={styles.menuCheck} size={14} />
              </button>
            ))}
          </div>

          <DesignPopover
            open={openPopover === "design"}
            popoverRef={designPopoverRef}
            position={position}
            maxBodyHeight={maxBodyHeight}
            artifact={artifact}
            color={color}
            textStyles={textStyles}
            levels={levels}
            onChange={updateArtifact}
            onReset={() =>
              updateArtifact({
                ...DEFAULT_ARTIFACT,
                externals: artifact.externals,
                activeExternalId: artifact.activeExternalId
              })
            }
            onOpenWorkspace={
              onOpenDesignWorkspace
                ? () => {
                    setOpenPopover(null);
                    onOpenDesignWorkspace();
                  }
                : undefined
            }
          />

          <ColorPopover
            open={openPopover === "color"}
            popoverRef={colorPopoverRef}
            position={position}
            color={color}
            onChange={updateColor}
          />

          <div
            className={`${styles.tbToast} ${toastMessage ? styles.isVisible : ""}`}
            role="status"
            aria-live="polite"
          >
            {toastMessage ?? ""}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}
