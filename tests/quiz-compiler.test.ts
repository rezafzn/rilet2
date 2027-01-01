import { describe, expect, it } from "vitest";
import rawFixture from "../public/fixtures/physics-quiz/quiz.json";
import rawSystemTestFixture from "../public/fixtures/quiz-system-test/quiz.json";
import {
  addInteractiveAnswerField,
  addQuestionOption,
  applyBlockHtmlArtifact,
  createDraftQuizBlock,
  formatAnswerSummary,
  getInteractiveAnswers,
  getQuizCardType,
  gradeQuestionBlock,
  parseQuizDocument,
  reindexQuizBlocks,
  removeInteractiveAnswerField,
  removeQuestionOption,
  resolveArtifactSrc,
  setQuestionAnswer,
  switchQuizCardType,
  tokenizeInlineCode,
  updateInteractiveAnswer,
  updateInteractiveAnswerAt,
  updateQuestionOptionLabel,
  type QuizQuestionBlock
} from "../src/compiler/index";

describe("quiz compiler model", () => {
  it("parses the physics-quiz fixture with all 7 blocks and pre-populated answers", () => {
    const doc = parseQuizDocument(rawFixture);
    expect(doc.id).toBe("phys-101-intro");
    expect(doc.title).toBe("Forces, Energy & Circuits");
    expect(doc.blocks).toHaveLength(7);
    expect(doc.blocks.map((b) => getQuizCardType(b))).toEqual([
      "markdown",
      "multiple_choice",
      "artifact_quiz",
      "markdown",
      "interactive_tool",
      "artifact_quiz",
      "checkboxes"
    ]);
    expect(formatAnswerSummary(doc.blocks[1] as QuizQuestionBlock)).toBe("B");
    expect(formatAnswerSummary(doc.blocks[2] as QuizQuestionBlock)).toBe("B");
    expect(formatAnswerSummary(doc.blocks[4] as QuizQuestionBlock)).toBe("current = 2 A");
    expect(formatAnswerSummary(doc.blocks[5] as QuizQuestionBlock)).toBe("C");
    expect(formatAnswerSummary(doc.blocks[6] as QuizQuestionBlock)).toBe("A, C, D");
  });

  it("supports creator answer editing and adding/updating/removing options", () => {
    const doc = parseQuizDocument(rawFixture);
    const newton = doc.blocks[1] as QuizQuestionBlock;
    const multi = doc.blocks[6] as QuizQuestionBlock;
    const circuit = doc.blocks[4] as QuizQuestionBlock;

    const updatedMcAnswer = setQuestionAnswer(newton, "c");
    expect(updatedMcAnswer.answer).toBe("c");
    expect(formatAnswerSummary(updatedMcAnswer)).toBe("C");

    const toggledCheckAnswer = setQuestionAnswer(multi, "b");
    expect(toggledCheckAnswer.answer).toEqual(["a", "b", "c", "d"]);

    const { block: withOption, addedOption } = addQuestionOption(newton, "6 m/s^2");
    expect(addedOption).toEqual({ value: "e", key: "E", label: "6 m/s^2" });
    expect(withOption.options).toHaveLength(5);

    const renamed = updateQuestionOptionLabel(withOption, "e", "5 m/s^2");
    expect(renamed.options?.[4]?.label).toBe("5 m/s^2");

    const afterRemove = removeQuestionOption(renamed, "b");
    expect(afterRemove.options?.map((opt) => opt.key)).toEqual(["A", "B", "C", "D"]);
    expect(afterRemove.answer).toBe("a");

    const updatedTool = updateInteractiveAnswer(circuit, { target: 3.5, tolerance: 0.05 });
    expect(formatAnswerSummary(updatedTool)).toBe("current = 3.5 A");
  });

  it("grades multiple_choice, checkboxes, and interactive_tool blocks accurately", () => {
    const doc = parseQuizDocument(rawFixture);
    const newton = doc.blocks[1] as QuizQuestionBlock;
    const circuit = doc.blocks[4] as QuizQuestionBlock;
    const multi = doc.blocks[6] as QuizQuestionBlock;

    expect(gradeQuestionBlock(newton, { selected: "b" }).isCorrect).toBe(true);
    expect(gradeQuestionBlock(newton, { selected: "a" }).isCorrect).toBe(false);

    expect(
      gradeQuestionBlock(circuit, { toolValue: { voltage: 12, resistance: 6, current: 2 } })
        .isCorrect
    ).toBe(true);
    expect(
      gradeQuestionBlock(circuit, { toolValue: { voltage: 9, resistance: 6, current: 1.5 } })
        .isCorrect
    ).toBe(false);

    expect(gradeQuestionBlock(multi, { selectedList: ["d", "a", "c"] }).isCorrect).toBe(true);
    expect(gradeQuestionBlock(multi, { selectedList: ["a", "b", "c", "d"] }).isCorrect).toBe(false);
  });

  it("switches card types while preserving prompt, description, and options", () => {
    const doc = parseQuizDocument(rawFixture);
    const newton = doc.blocks[1] as QuizQuestionBlock;

    const asCheckboxes = switchQuizCardType(newton, "checkboxes");
    expect(getQuizCardType(asCheckboxes)).toBe("checkboxes");
    expect((asCheckboxes as QuizQuestionBlock).answer).toEqual(["b"]);
    expect((asCheckboxes as QuizQuestionBlock).options).toHaveLength(4);

    const asMarkdown = switchQuizCardType(asCheckboxes, "markdown");
    expect(getQuizCardType(asMarkdown)).toBe("markdown");

    const restored = switchQuizCardType(asMarkdown, "multiple_choice");
    expect(getQuizCardType(restored)).toBe("multiple_choice");
    expect((restored as QuizQuestionBlock).options).toHaveLength(4);

    const draft = createDraftQuizBlock("q-draft");
    const withHtml = applyBlockHtmlArtifact(draft, "<div>Custom</div>");
    expect(getQuizCardType(withHtml)).toBe("artifact_quiz");
    expect((withHtml as QuizQuestionBlock).artifact?.html).toBe("<div>Custom</div>");
  });

  it("resolves fixture artifact paths, reindexes blocks, and tokenizes inline code", () => {
    expect(resolveArtifactSrc("./interactive/projectile-motion.html")).toBe(
      "/fixtures/physics-quiz/interactive/projectile-motion.html"
    );
    expect(resolveArtifactSrc("/custom/widget.html")).toBe("/custom/widget.html");

    const doc = parseQuizDocument(rawFixture);
    const reindexed = reindexQuizBlocks(doc.blocks.slice(0, 3));
    expect(reindexed.map((b) => b.index)).toEqual(["01", "02", "03"]);

    expect(tokenizeInlineCode("Use `F = m * a` here")).toEqual([
      { type: "text", value: "Use " },
      { type: "code", value: "F = m * a" },
      { type: "text", value: " here" }
    ]);
  });

  it("parses and grades the quiz-system-test fixture across inline and external artifacts", () => {
    const doc = parseQuizDocument(rawSystemTestFixture);
    expect(doc.id).toBe("quiz-system-test-v1");
    expect(doc.scoring.allowPartialCredit).toBe(true);
    expect(doc.blocks).toHaveLength(8);
    expect(doc.blocks.map((b) => getQuizCardType(b))).toEqual([
      "markdown",
      "multiple_choice",
      "artifact_quiz",
      "artifact_quiz",
      "markdown",
      "interactive_tool",
      "interactive_tool",
      "checkboxes"
    ]);

    const minOptionsMc = doc.blocks[1] as QuizQuestionBlock;
    expect(minOptionsMc.required).toBe(false);
    expect(minOptionsMc.options).toHaveLength(2);
    expect(removeQuestionOption(minOptionsMc, "a").options).toHaveLength(2);

    const inlineArtifactCheckbox = doc.blocks[3] as QuizQuestionBlock;
    expect(inlineArtifactCheckbox.questionType).toBe("checkboxes");
    expect(inlineArtifactCheckbox.artifact?.html).toBeTruthy();
    expect(gradeQuestionBlock(inlineArtifactCheckbox, { selectedList: ["c", "a"] }).isCorrect).toBe(
      true
    );

    const waveTool = doc.blocks[5] as QuizQuestionBlock;
    expect(waveTool.artifact?.eventType).toBe("rilet:wave-tool");
    expect(resolveArtifactSrc(waveTool.artifact?.src ?? "")).toBe(
      "/fixtures/quiz-system-test/interactive/wave-speed-lab.html"
    );
    expect(formatAnswerSummary(waveTool)).toBe("wavelength = 2 m");
    expect(
      gradeQuestionBlock(waveTool, { toolValue: { speed: 6, frequency: 3, wavelength: 2 } })
        .isCorrect
    ).toBe(true);
    expect(
      gradeQuestionBlock(waveTool, { toolValue: { speed: 6, frequency: 2, wavelength: 3 } })
        .isCorrect
    ).toBe(false);

    const reflectionTool = doc.blocks[6] as QuizQuestionBlock;
    expect(reflectionTool.artifact?.html).toMatch(/^<!doctype html>/i);
    expect(gradeQuestionBlock(reflectionTool, { toolValue: { angle: 45 } }).isCorrect).toBe(true);
    expect(gradeQuestionBlock(reflectionTool, { toolValue: { angle: 44.5 } }).isCorrect).toBe(true);
    expect(gradeQuestionBlock(reflectionTool, { toolValue: { angle: 30 } }).isCorrect).toBe(false);

    const longCheckbox = doc.blocks[7] as QuizQuestionBlock;
    expect(formatAnswerSummary(longCheckbox)).toBe("A, C, E");
    expect(gradeQuestionBlock(longCheckbox, { selectedList: ["e", "a", "c"] }).isCorrect).toBe(
      true
    );
  });

  it("supports adding, updating, summarizing, grading, and removing multiple interactive answer fields", () => {
    const doc = parseQuizDocument(rawSystemTestFixture);
    const waveTool = doc.blocks[5] as QuizQuestionBlock;

    const withSecond = addInteractiveAnswerField(waveTool);
    expect(getInteractiveAnswers(withSecond.answer)).toHaveLength(2);
    expect(formatAnswerSummary(withSecond)).toBe("2 fields");

    const updated = updateInteractiveAnswerAt(withSecond, 1, {
      field: "frequency",
      target: 3,
      tolerance: 0.1,
      unit: "Hz"
    });

    expect(
      gradeQuestionBlock(updated, { toolValue: { wavelength: 2, frequency: 3 } }).isCorrect
    ).toBe(true);
    expect(
      gradeQuestionBlock(updated, { toolValue: { wavelength: 2, frequency: 5 } }).isCorrect
    ).toBe(false);

    const removed = removeInteractiveAnswerField(updated, 1);
    expect(getInteractiveAnswers(removed.answer)).toHaveLength(1);
    expect(formatAnswerSummary(removed)).toBe("wavelength = 2 m");
    expect(getInteractiveAnswers(removeInteractiveAnswerField(removed, 0).answer)).toHaveLength(1);
  });
});
