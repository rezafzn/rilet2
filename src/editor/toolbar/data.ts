export type FontName = "Urbanist" | "Inter" | "Plus Jakarta Sans" | "DM Sans" | "Lora";
export type FontWeightValue = 400 | 500 | 600 | 700;
export type StyleLevelId = string;
export type PresetId = string;
export type ArtifactSurface = "light" | "subtle" | "dark";
export type ArtifactFontMode = "form" | "sans" | "serif" | "mono";
export type ArtifactRadius = "0" | "4" | "8" | "12";
export type ArtifactBorder = "hairline" | "strong" | "none";
export type ArtifactDensity = "compact" | "default" | "roomy";

export interface TextStyleConfig {
  font: FontName;
  size: number;
  weight: FontWeightValue;
}

export type StyleMap = Record<StyleLevelId, TextStyleConfig>;

export interface StyleLevel {
  id: StyleLevelId;
  label: string;
  hint: string;
  sample: string;
  defaultFont?: FontName;
  defaultSize?: number;
  defaultWeight: FontWeightValue;
  lineHeight: number;
  builtIn: boolean;
}

export interface PresetConfig {
  id: PresetId;
  label: string;
  fontNote: string;
  sizeNote: string;
  specimen: string;
  specimenFont: string;
  builtIn: boolean;
  styles: StyleMap;
}

export interface ColorPalette {
  id: string;
  name: string;
  primary: string;
  bg: string;
  surface: string;
}

export interface SavedTheme {
  id: string;
  name: string;
  primary: string;
  bg: string;
  surface: string;
}

export interface ExternalSpec {
  id: string;
  name: string;
  content: string;
  sizeBytes: number;
  lines?: number;
  tokenCount?: number;
  extracted?: Record<string, string>;
}

export const DEFAULT_ARTIFACT: ArtifactState = {
  source: "builtin",
  syncColors: true,
  surface: "light",
  fontMode: "form",
  radius: "8",
  border: "hairline",
  density: "default",
  externals: [],
  activeExternalId: null
};

export interface ColorState {
  sourceType: "builtin" | "saved" | "unsaved";
  paletteId: string | null;
  primary: string;
  bg: string;
  surface: string;
  savedThemes: SavedTheme[];
}

export interface ArtifactState {
  source: "builtin" | "external";
  syncColors: boolean;
  surface: ArtifactSurface;
  fontMode: ArtifactFontMode;
  radius: ArtifactRadius;
  border: ArtifactBorder;
  density: ArtifactDensity;
  externals: ExternalSpec[];
  activeExternalId: string | null;
}

export const STORAGE_KEYS = {
  themes: "form-toolbar-saved-themes-v1",
  externals: "form-toolbar-external-design-md-v1",
  styles: "form-toolbar-custom-styles-v1",
  presets: "form-toolbar-custom-presets-v1"
} as const;

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 64;

export const FONTS: Record<FontName, { label: FontName; stack: string }> = {
  Urbanist: { label: "Urbanist", stack: '"Urbanist", system-ui, sans-serif' },
  Inter: { label: "Inter", stack: '"Inter", system-ui, sans-serif' },
  "Plus Jakarta Sans": { label: "Plus Jakarta Sans", stack: '"Plus Jakarta Sans", system-ui, sans-serif' },
  "DM Sans": { label: "DM Sans", stack: '"DM Sans", system-ui, sans-serif' },
  Lora: { label: "Lora", stack: '"Lora", Georgia, serif' }
};

export const FONT_LIST: FontName[] = ["Urbanist", "Inter", "Plus Jakarta Sans", "DM Sans", "Lora"];

export const DEFAULT_LEVELS: StyleLevel[] = [
  {
    id: "heading",
    label: "Heading 1",
    hint: "# ",
    sample: "Heading 1 — Quadratic Functions & Graphs",
    defaultFont: "Inter",
    defaultSize: 28,
    defaultWeight: 700,
    lineHeight: 1.2,
    builtIn: true
  },
  {
    id: "heading2",
    label: "Heading 2",
    hint: "## ",
    sample: "Heading 2 — Core Concepts & Examples",
    defaultFont: "Inter",
    defaultSize: 20,
    defaultWeight: 600,
    lineHeight: 1.3,
    builtIn: true
  },
  {
    id: "question",
    label: "Question",
    hint: "Q:",
    sample: "What is the vertex of y = (x − 2)² + 3?",
    defaultFont: "Inter",
    defaultSize: 15,
    defaultWeight: 600,
    lineHeight: 1.4,
    builtIn: true
  },
  {
    id: "body",
    label: "Body",
    hint: "Text",
    sample:
      "Quadratic functions model parabolic motion, area optimization, and trajectories across physics and design.",
    defaultFont: "Inter",
    defaultSize: 13,
    defaultWeight: 400,
    lineHeight: 1.6,
    builtIn: true
  },
  {
    id: "caption",
    label: "Caption",
    hint: "Meta",
    sample: "Figure 1.2 · Synchronized with Markdown compiler tokens",
    defaultFont: "Inter",
    defaultSize: 11,
    defaultWeight: 400,
    lineHeight: 1.4,
    builtIn: true
  }
];

export const WEIGHT_OPTIONS: { value: FontWeightValue; label: string }[] = [
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semibold" },
  { value: 700, label: "Bold" }
];

export function getWeightLabel(weight: number): string {
  const found = WEIGHT_OPTIONS.find((item) => item.value === Number(weight));
  return found ? found.label : "Regular";
}

export const PRESETS: Record<string, PresetConfig> = {
  clean: {
    id: "clean",
    label: "Clean",
    fontNote: "Inter",
    sizeNote: "28 / 20 / 13",
    specimen: "Aa",
    specimenFont: FONTS.Inter.stack,
    builtIn: true,
    styles: {
      heading: { font: "Inter", size: 28, weight: 700 },
      heading2: { font: "Inter", size: 20, weight: 600 },
      question: { font: "Inter", size: 15, weight: 600 },
      body: { font: "Inter", size: 13, weight: 400 },
      caption: { font: "Inter", size: 11, weight: 400 }
    }
  },
  editorial: {
    id: "editorial",
    label: "Editorial",
    fontNote: "Lora + Inter",
    sizeNote: "32 / 22 / 14",
    specimen: "Aa",
    specimenFont: FONTS.Lora.stack,
    builtIn: true,
    styles: {
      heading: { font: "Lora", size: 32, weight: 700 },
      heading2: { font: "Lora", size: 22, weight: 600 },
      question: { font: "Lora", size: 16, weight: 600 },
      body: { font: "Inter", size: 14, weight: 400 },
      caption: { font: "Inter", size: 12, weight: 400 }
    }
  },
  geometric: {
    id: "geometric",
    label: "Geometric",
    fontNote: "Jakarta + DM Sans",
    sizeNote: "28 / 20 / 13",
    specimen: "Aa",
    specimenFont: FONTS["Plus Jakarta Sans"].stack,
    builtIn: true,
    styles: {
      heading: { font: "Plus Jakarta Sans", size: 28, weight: 700 },
      heading2: { font: "Plus Jakarta Sans", size: 20, weight: 600 },
      question: { font: "Plus Jakarta Sans", size: 15, weight: 600 },
      body: { font: "DM Sans", size: 13, weight: 400 },
      caption: { font: "DM Sans", size: 11, weight: 400 }
    }
  },
  technical: {
    id: "technical",
    label: "Technical",
    fontNote: "Urbanist + Inter",
    sizeNote: "24 / 18 / 13",
    specimen: "Aa",
    specimenFont: FONTS.Urbanist.stack,
    builtIn: true,
    styles: {
      heading: { font: "Urbanist", size: 24, weight: 700 },
      heading2: { font: "Urbanist", size: 18, weight: 600 },
      question: { font: "Inter", size: 14, weight: 600 },
      body: { font: "Urbanist", size: 13, weight: 400 },
      caption: { font: "Inter", size: 11, weight: 400 }
    }
  }
};

export const PRESET_LIST: PresetConfig[] = [
  PRESETS.clean as PresetConfig,
  PRESETS.editorial as PresetConfig,
  PRESETS.geometric as PresetConfig,
  PRESETS.technical as PresetConfig
];

export const SIZE_OPTIONS = [11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36];

export const PALETTES: ColorPalette[] = [
  { id: "zinc", name: "Zinc", primary: "#18181B", bg: "#F7F7F8", surface: "#FFFFFF" },
  { id: "cobalt", name: "Cobalt", primary: "#2563EB", bg: "#F4F7FC", surface: "#FFFFFF" },
  { id: "emerald", name: "Emerald", primary: "#16A34A", bg: "#F3FAF5", surface: "#FFFFFF" },
  { id: "violet", name: "Violet", primary: "#7C3AED", bg: "#F7F4FC", surface: "#FFFFFF" },
  { id: "amber", name: "Amber", primary: "#D97706", bg: "#FCF8F2", surface: "#FFFFFF" },
  { id: "rose", name: "Rose", primary: "#E11D48", bg: "#FCF4F6", surface: "#FFFFFF" }
];

const memoryStore: Record<string, unknown> = {};

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return (memoryStore[key] as T | undefined) ?? fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  memoryStore[key] = value;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    void 0;
  }
}

export function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      "#" +
      cleaned
        .split("")
        .map((c) => c + c)
        .join("")
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return "#" + cleaned.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = Number.parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const mix = (x: number, y: number) => Math.round(x * (1 - weightB) + y * weightB);
  const toHex = (v: number) => v.toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(mix(a.r, b.r))}${toHex(mix(a.g, b.g))}${toHex(mix(a.b, b.b))}`;
}

export function readableFg(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.62 ? "#18181B" : "#FAFAFA";
}

export function getTints(primary: string): { label: string; hex: string }[] {
  return [
    { label: "White", hex: "#FFFFFF" },
    { label: "Mist", hex: mixHex(primary, "#FFFFFF", 0.96) },
    { label: "Soft", hex: mixHex(primary, "#FFFFFF", 0.92) },
    { label: "Tint", hex: mixHex(primary, "#FFFFFF", 0.86) }
  ];
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function cloneStyles(styles: StyleMap): StyleMap {
  const next: StyleMap = {};
  for (const [id, value] of Object.entries(styles)) {
    next[id] = { ...value };
  }
  return next;
}

export function slugifyStyleId(name: string, existingIds: Iterable<string>): string {
  const used = new Set(existingIds);
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "style";
  let id = base;
  let counter = 2;
  while (used.has(id)) {
    id = `${base}-${counter}`;
    counter += 1;
  }
  return id;
}

export function getStyleForLevel(
  styles: StyleMap,
  levels: StyleLevel[],
  levelId: StyleLevelId
): TextStyleConfig {
  const existing = styles[levelId];
  if (existing) {
    return existing;
  }
  const level = levels.find((item) => item.id === levelId);
  return {
    font: level?.defaultFont ?? "Inter",
    size: level?.defaultSize ?? 14,
    weight: level?.defaultWeight ?? 400
  };
}

export function detectMatchingPreset(
  styles: StyleMap,
  presets: Record<string, PresetConfig>,
  levels: StyleLevel[]
): PresetId | null {
  for (const [id, preset] of Object.entries(presets)) {
    const keys = Object.keys(preset.styles);
    const matches = keys.every((levelId) => {
      const target = preset.styles[levelId];
      if (!target) {
        return false;
      }
      const current = getStyleForLevel(styles, levels, levelId);
      return current.font === target.font && current.size === target.size;
    });
    if (matches) {
      return id;
    }
  }
  return null;
}

export function buildArtifactVars(
  artifact: ArtifactState,
  color: ColorState,
  bodyFont: FontName
): Record<string, string> {
  const isDark = artifact.surface === "dark";
  const isSubtle = artifact.surface === "subtle";
  const accent = artifact.syncColors ? color.primary : isDark ? "#FAFAFA" : "#18181B";
  const accentFg = readableFg(accent);
  const accentSoft = isDark ? mixHex(accent, "#18181B", 0.82) : mixHex(accent, "#FFFFFF", 0.9);
  const bg = isDark ? "#18181B" : isSubtle ? "#FAFAFA" : "#FFFFFF";
  const surface = isDark ? "#27272A" : "#FAFAFA";
  const text = isDark ? "#FAFAFA" : "#18181B";
  const muted = isDark ? "#A1A1AA" : "#71717A";
  const border = isDark ? "#3F3F46" : artifact.border === "strong" ? "#A1A1AA" : "#E4E4E7";
  const borderWidth = artifact.border === "none" ? "0px" : "1px";
  const pad = artifact.density === "compact" ? "8px" : artifact.density === "roomy" ? "16px" : "12px";

  let fontStack = FONTS[bodyFont].stack;
  if (artifact.fontMode === "sans") {
    fontStack = FONTS.Inter.stack;
  } else if (artifact.fontMode === "serif") {
    fontStack = FONTS.Lora.stack;
  } else if (artifact.fontMode === "mono") {
    fontStack = "var(--font-mono)";
  }

  return {
    "--art-radius": `${artifact.radius}px`,
    "--art-pad": pad,
    "--art-bg": bg,
    "--art-surface": surface,
    "--art-text": text,
    "--art-muted": muted,
    "--art-border": border,
    "--art-border-width": borderWidth,
    "--art-accent": accent,
    "--art-accent-fg": accentFg,
    "--art-accent-soft": accentSoft,
    "--art-font": fontStack
  };
}

export function parseExternalTokens(markdown: string): {
  extracted: Record<string, string>;
  count: number;
} {
  const map: Record<string, string> = {};
  const re = /--([a-z0-9-]+)\s*:\s*([^;\n}]+)/gi;
  let match: RegExpExecArray | null = re.exec(markdown);
  while (match !== null) {
    const rawKey = match[1];
    const rawVal = match[2];
    if (rawKey && rawVal) {
      map[rawKey.toLowerCase().trim()] = rawVal.trim().replace(/['"]/g, "");
    }
    match = re.exec(markdown);
  }
  const keys = Object.keys(map);
  return { extracted: map, count: keys.length };
}

export function buildDesignMarkdown(
  artifact: ArtifactState,
  color: ColorState,
  styles: StyleMap,
  levels: StyleLevel[] = DEFAULT_LEVELS
): string {
  if (artifact.source === "external") {
    const active = artifact.externals.find((item) => item.id === artifact.activeExternalId);
    if (active) {
      return active.content;
    }
    return "# DESIGN.md\n\nNo external spec selected.";
  }

  const bodyFont = getStyleForLevel(styles, levels, "body").font;
  const vars = buildArtifactVars(artifact, color, bodyFont);
  const typographyLines = levels.map((level) => {
    const style = getStyleForLevel(styles, levels, level.id);
    return `- ${level.label}: \`${style.font}\` · \`${style.size}px\` · \`${style.weight}\``;
  });

  return [
    "# DESIGN.md",
    "",
    "## Theme",
    `- Surface mode: \`${artifact.surface}\``,
    `- Density: \`${artifact.density}\` (padding: \`${vars["--art-pad"]}\`, base grid: \`4px\`)`,
    `- Radius: \`${vars["--art-radius"]}\``,
    `- Border: \`${artifact.border}\` (\`${vars["--art-border-width"]}\`)`,
    "",
    "## Typography",
    ...typographyLines,
    `- Artifact font: \`${artifact.fontMode === "form" ? bodyFont : artifact.fontMode}\``,
    "",
    "## CSS Variables",
    "```css",
    ":root {",
    `  --art-bg: ${vars["--art-bg"]};`,
    `  --art-surface: ${vars["--art-surface"]};`,
    `  --art-text: ${vars["--art-text"]};`,
    `  --art-muted: ${vars["--art-muted"]};`,
    `  --art-border: ${vars["--art-border"]};`,
    `  --art-border-width: ${vars["--art-border-width"]};`,
    `  --art-accent: ${vars["--art-accent"]};`,
    `  --art-accent-fg: ${vars["--art-accent-fg"]};`,
    `  --art-accent-soft: ${vars["--art-accent-soft"]};`,
    `  --art-radius: ${vars["--art-radius"]};`,
    `  --art-pad: ${vars["--art-pad"]};`,
    `  --art-font: ${vars["--art-font"]};`,
    "}",
    "```"
  ].join("\n");
}
