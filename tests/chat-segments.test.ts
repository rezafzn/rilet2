import { describe, expect, it } from "vitest";
import { normalizeSegments, segmentsHaveContent } from "../src/editor/chat/segments";

describe("chat inline tag segments", () => {
  it("merges adjacent text nodes and preserves inline card order", () => {
    const result = normalizeSegments([
      { type: "text", text: "   Compare " },
      { type: "text", text: "" },
      { type: "card", id: "q1", label: "01 · Velocity" },
      { type: "text", text: " with " },
      { type: "text", text: "this " },
      { type: "card", id: "q2", label: "02 · Acceleration" },
      { type: "text", text: " please.   " }
    ]);

    expect(result).toEqual([
      { type: "text", text: "Compare " },
      { type: "card", id: "q1", label: "01 · Velocity" },
      { type: "text", text: " with this " },
      { type: "card", id: "q2", label: "02 · Acceleration" },
      { type: "text", text: " please." }
    ]);
  });

  it("drops outer whitespace-only text segments around cards", () => {
    const result = normalizeSegments([
      { type: "text", text: "   " },
      { type: "card", id: "q1", label: "01 · Velocity" },
      { type: "text", text: "  \n " }
    ]);

    expect(result).toEqual([{ type: "card", id: "q1", label: "01 · Velocity" }]);
  });

  it("preserves optional tooltip title on card segments", () => {
    const result = normalizeSegments([
      { type: "card", id: "q1", label: "01", title: "01 · Velocity" }
    ]);

    expect(result).toEqual([
      { type: "card", id: "q1", label: "01", title: "01 · Velocity" }
    ]);
  });

  it("treats card-only messages as having content", () => {
    expect(segmentsHaveContent([{ type: "card", id: "q1", label: "01 · Velocity" }])).toBe(true);
    expect(segmentsHaveContent([{ type: "text", text: "   \n  " }])).toBe(false);
    expect(segmentsHaveContent([])).toBe(false);
  });
});
