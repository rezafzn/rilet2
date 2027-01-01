import { describe, expect, it } from "vitest";
import type { Block } from "../src/compiler/index";

describe("compiler block contract", () => {
  it("supports the four PRD block kinds", () => {
    const blocks: Block[] = [
      { id: "1", kind: "header" },
      { id: "2", kind: "question" },
      { id: "3", kind: "content" },
      { id: "4", kind: "custom" }
    ];
    expect(blocks.map((block) => block.kind)).toEqual([
      "header",
      "question",
      "content",
      "custom"
    ]);
  });
});
