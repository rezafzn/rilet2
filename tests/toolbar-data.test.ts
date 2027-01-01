import { describe, expect, it } from "vitest";
import { COMMITS } from "../src/editor/sidebar/data";
import {
  buildDesignMarkdown,
  DEFAULT_LEVELS,
  detectMatchingPreset,
  getWeightLabel,
  mixHex,
  normalizeHex,
  PRESETS,
  readableFg,
  slugifyStyleId,
  WEIGHT_OPTIONS
} from "../src/editor/toolbar/data";

describe("toolbar data helpers", () => {
  it("normalizes 3-digit and 6-digit hex strings", () => {
    expect(normalizeHex("abc")).toBe("#AABBCC");
    expect(normalizeHex("#2633fe")).toBe("#2633FE");
    expect(normalizeHex("invalid")).toBeNull();
  });

  it("mixes colors and picks readable foreground contrast", () => {
    expect(mixHex("#000000", "#FFFFFF", 0.5)).toBe("#808080");
    expect(readableFg("#18181B")).toBe("#FAFAFA");
    expect(readableFg("#FFFFFF")).toBe("#18181B");
  });

  it("exposes default markdown levels and weight labels", () => {
    expect(DEFAULT_LEVELS.map((level) => level.id)).toEqual([
      "heading",
      "heading2",
      "question",
      "body",
      "caption"
    ]);
    expect(WEIGHT_OPTIONS.map((option) => option.value)).toEqual([400, 500, 600, 700]);
    expect(getWeightLabel(700)).toBe("Bold");
    expect(getWeightLabel(400)).toBe("Regular");
  });

  it("slugifies unique custom style IDs and detects matching presets", () => {
    expect(slugifyStyleId("Callout Box", ["callout-box"])).toBe("callout-box-2");
    expect(detectMatchingPreset(PRESETS.clean!.styles, PRESETS, DEFAULT_LEVELS)).toBe("clean");
    const modified = {
      ...PRESETS.clean!.styles,
      heading: { font: "Inter" as const, size: 30, weight: 700 as const }
    };
    expect(detectMatchingPreset(modified, PRESETS, DEFAULT_LEVELS)).toBeNull();
  });

  it("builds DESIGN.md markdown with built-in tokens and custom typography levels", () => {
    const levels = [
      ...DEFAULT_LEVELS,
      {
        id: "callout",
        label: "Callout",
        hint: "> ",
        sample: "Callout sample",
        defaultWeight: 500 as const,
        lineHeight: 1.45,
        builtIn: false
      }
    ];
    const styles = {
      ...PRESETS.clean!.styles,
      callout: { font: "Lora" as const, size: 15, weight: 500 as const }
    };
    const md = buildDesignMarkdown(
      {
        source: "builtin",
        syncColors: true,
        surface: "light",
        fontMode: "form",
        radius: "8",
        border: "hairline",
        density: "default",
        externals: [],
        activeExternalId: null
      },
      {
        sourceType: "builtin",
        paletteId: "zinc",
        primary: "#18181B",
        bg: "#F7F7F8",
        surface: "#FFFFFF",
        savedThemes: []
      },
      styles,
      levels
    );
    expect(md).toContain("# DESIGN.md");
    expect(md).toContain("## Typography");
    expect(md).toContain("- Heading 1: `Inter` · `28px` · `700`");
    expect(md).toContain("- Heading 2: `Inter` · `20px` · `600`");
    expect(md).toContain("- Callout: `Lora` · `15px` · `500`");
    expect(md).toContain("--art-radius: 8px;");
    expect(md).toContain("--art-accent: #18181B;");
  });
});

describe("history commit dictionary", () => {
  it("includes HEAD commit a83f9c2 with valid fields", () => {
    const head = COMMITS["a83f9c2"];
    expect(head).toBeDefined();
    expect(head?.branch).toBe("feat/tree-redesign");
    expect(head?.add).toBeGreaterThan(0);
  });
});
