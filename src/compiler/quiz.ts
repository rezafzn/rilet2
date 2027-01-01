export type QuizCardType =
  | "markdown"
  | "multiple_choice"
  | "checkboxes"
  | "artifact_quiz"
  | "interactive_tool";

export type QuizQuestionType = "multiple_choice" | "checkboxes" | "interactive_tool";

export interface QuizOption {
  value: string;
  key: string;
  label: string;
}

export interface QuizArtifact {
  mode: "context" | "input";
  title: string;
  src?: string | undefined;
  html?: string | undefined;
  height?: number | undefined;
  eventType?: string | undefined;
}

export interface QuizInteractiveAnswer {
  field: string;
  target: number;
  tolerance: number;
  unit?: string | undefined;
}

export interface QuizFeedback {
  correct: string;
  incorrect: string;
}

export type QuizAnswer =
  | string
  | string[]
  | QuizInteractiveAnswer
  | QuizInteractiveAnswer[];

export interface SavedQuestionSnapshot {
  questionType: QuizQuestionType;
  options?: QuizOption[] | undefined;
  artifact?: QuizArtifact | undefined;
  answer: QuizAnswer;
  feedback?: QuizFeedback | undefined;
  required: boolean;
  points: number;
}

export interface QuizMarkdownBlock {
  id: string;
  index: string;
  kind: "markdown";
  variant: "hero" | "section";
  label: string;
  title: string;
  subtitle?: string | undefined;
  description?: string | undefined;
  tags?: string[] | undefined;
  savedQuestion?: SavedQuestionSnapshot | undefined;
}

export interface QuizQuestionBlock {
  id: string;
  index: string;
  kind: "question";
  questionType: QuizQuestionType;
  label: string;
  required: boolean;
  points: number;
  prompt: string;
  description?: string | undefined;
  options?: QuizOption[] | undefined;
  artifact?: QuizArtifact | undefined;
  savedArtifact?: QuizArtifact | undefined;
  savedOptions?: QuizOption[] | undefined;
  answer: QuizAnswer;
  feedback?: QuizFeedback | undefined;
}

export type QuizBlock = QuizMarkdownBlock | QuizQuestionBlock;

export interface QuizScoring {
  totalPoints: number;
  passingScore: number;
  allowPartialCredit: boolean;
}

export interface QuizDocument {
  id: string;
  title: string;
  subject: string;
  language: string;
  version: string;
  scoring: QuizScoring;
  blocks: QuizBlock[];
}

export interface QuestionResponse {
  selected?: string | null | undefined;
  selectedList?: string[] | undefined;
  toolValue?: Record<string, unknown> | null | undefined;
}

export interface GradeResult {
  isCorrect: boolean;
  message: string;
  actualValue?: number | undefined;
}

export interface InlineToken {
  type: "text" | "code";
  value: string;
}

const DEFAULT_HTML_SNIPPET = [
  '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">',
  "  <div>",
  '    <strong style="font-size:13px;color:#18181b;">Interactive snippet</strong>',
  '    <p style="font-size:12px;color:#71717a;margin-top:2px;">Edit HTML directly and click Apply to preview.</p>',
  "  </div>",
  '  <span style="padding:4px 10px;border-radius:999px;background:#eef0ff;color:#2633fe;font-size:12px;font-weight:600;">Live</span>',
  "</div>"
].join("\n");

const DEFAULT_OPTIONS: QuizOption[] = [
  { value: "a", key: "A", label: "Option 1" },
  { value: "b", key: "B", label: "Option 2" },
  { value: "c", key: "C", label: "Option 3" }
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const val = obj[key];
  return typeof val === "string" ? val : fallback;
}

function readOptionalString(obj: Record<string, unknown>, key: string): string | undefined {
  const val = obj[key];
  return typeof val === "string" ? val : undefined;
}

function readNumber(obj: Record<string, unknown>, key: string, fallback: number): number {
  const val = obj[key];
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

function parseOptions(raw: unknown): QuizOption[] | undefined {
  if (!Array.isArray(raw)) {
    return undefined;
  }
  const result: QuizOption[] = [];
  raw.forEach((item, idx) => {
    if (!isRecord(item)) {
      return;
    }
    const value = readString(item, "value", String.fromCharCode(97 + idx));
    const key = readString(item, "key", String.fromCharCode(65 + idx));
    const label = readString(item, "label", `Option ${idx + 1}`);
    result.push({ value, key, label });
  });
  return result;
}

function parseArtifact(raw: unknown): QuizArtifact | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }
  const mode = raw["mode"] === "input" ? "input" : "context";
  const title = readString(raw, "title", "Interactive Artifact");
  const src = readOptionalString(raw, "src");
  const html = readOptionalString(raw, "html");
  const heightRaw = raw["height"];
  const height = typeof heightRaw === "number" && Number.isFinite(heightRaw) ? heightRaw : undefined;
  const eventType = readOptionalString(raw, "eventType");
  return {
    mode,
    title,
    src,
    html,
    height,
    eventType
  };
}

function parseFeedback(raw: unknown): QuizFeedback | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }
  return {
    correct: readString(raw, "correct", "Correct."),
    incorrect: readString(raw, "incorrect", "Not quite. Try again.")
  };
}

function parseAnswer(
  raw: unknown,
  questionType: QuizQuestionType
): QuizAnswer {
  if (questionType === "interactive_tool" && Array.isArray(raw)) {
    const items = raw
      .filter((item): item is Record<string, unknown> => isRecord(item))
      .map((item) => ({
        field: readString(item, "field", "value"),
        target: readNumber(item, "target", 0),
        tolerance: readNumber(item, "tolerance", 0.01),
        unit: readOptionalString(item, "unit")
      }));
    return items.length > 0 ? items : [{ field: "value", target: 0, tolerance: 0.01 }];
  }
  if (questionType === "interactive_tool" && isRecord(raw)) {
    return {
      field: readString(raw, "field", "value"),
      target: readNumber(raw, "target", 0),
      tolerance: readNumber(raw, "tolerance", 0.01),
      unit: readOptionalString(raw, "unit")
    };
  }
  if (questionType === "checkboxes" && Array.isArray(raw)) {
    return raw.filter((item): item is string => typeof item === "string");
  }
  if (typeof raw === "string") {
    return raw;
  }
  if (Array.isArray(raw)) {
    return raw.filter((item): item is string => typeof item === "string");
  }
  return questionType === "checkboxes" ? [] : "a";
}

function parseBlock(raw: unknown, idx: number): QuizBlock {
  if (!isRecord(raw)) {
    throw new Error(`Invalid block at index ${idx}`);
  }
  const id = readString(raw, "id", `block-${idx + 1}`);
  const index = readString(raw, "index", formatBlockIndex(idx));
  const kind = raw["kind"];

  if (kind === "markdown") {
    const variant = raw["variant"] === "hero" ? "hero" : "section";
    const tagsRaw = raw["tags"];
    const tags = Array.isArray(tagsRaw)
      ? tagsRaw.filter((item): item is string => typeof item === "string")
      : undefined;
    return {
      id,
      index,
      kind: "markdown",
      variant,
      label: readString(raw, "label", "Markdown"),
      title: readString(raw, "title", "Untitled section"),
      subtitle: readOptionalString(raw, "subtitle"),
      description: readOptionalString(raw, "description"),
      tags
    };
  }

  const qtRaw = raw["questionType"];
  const questionType: QuizQuestionType =
    qtRaw === "checkboxes" || qtRaw === "interactive_tool" ? qtRaw : "multiple_choice";

  return {
    id,
    index,
    kind: "question",
    questionType,
    label: readString(
      raw,
      "label",
      questionType === "checkboxes"
        ? "Checkboxes"
        : questionType === "interactive_tool"
          ? "Interactive Tool"
          : "Multiple Choice"
    ),
    required: raw["required"] !== false,
    points: readNumber(raw, "points", 1),
    prompt: readString(raw, "prompt", "Untitled question"),
    description: readOptionalString(raw, "description"),
    options: parseOptions(raw["options"]),
    artifact: parseArtifact(raw["artifact"]),
    answer: parseAnswer(raw["answer"], questionType),
    feedback: parseFeedback(raw["feedback"])
  };
}

export function parseQuizDocument(raw: unknown): QuizDocument {
  if (!isRecord(raw)) {
    throw new Error("Quiz document must be a JSON object.");
  }
  const scoringRaw = isRecord(raw["scoring"]) ? raw["scoring"] : {};
  const blocksRaw = raw["blocks"];
  if (!Array.isArray(blocksRaw)) {
    throw new Error("Quiz document must contain a blocks array.");
  }

  return {
    id: readString(raw, "id", "untitled-quiz"),
    title: readString(raw, "title", "Untitled Quiz"),
    subject: readString(raw, "subject", "General"),
    language: readString(raw, "language", "en"),
    version: readString(raw, "version", "1.0.0"),
    scoring: {
      totalPoints: readNumber(scoringRaw, "totalPoints", blocksRaw.length),
      passingScore: readNumber(scoringRaw, "passingScore", 1),
      allowPartialCredit: scoringRaw["allowPartialCredit"] === true
    },
    blocks: blocksRaw.map((item, idx) => parseBlock(item, idx))
  };
}

export function formatBlockIndex(zeroBasedIndex: number): string {
  return String(zeroBasedIndex + 1).padStart(2, "0");
}

export function reindexQuizBlocks(blocks: QuizBlock[]): QuizBlock[] {
  return blocks.map((block, idx) => ({
    ...block,
    index: formatBlockIndex(idx)
  }));
}

export function getQuizCardType(block: QuizBlock): QuizCardType {
  if (block.kind === "markdown") {
    return "markdown";
  }
  if (block.questionType === "interactive_tool") {
    return "interactive_tool";
  }
  if (block.artifact) {
    return "artifact_quiz";
  }
  return block.questionType;
}

export function getCardTypeLabel(type: QuizCardType): string {
  switch (type) {
    case "markdown":
      return "Markdown";
    case "multiple_choice":
      return "Multiple Choice";
    case "checkboxes":
      return "Checkboxes";
    case "artifact_quiz":
      return "Artifact + Quiz";
    case "interactive_tool":
      return "Interactive Tool";
  }
}

export function getBlockHeading(block: QuizBlock): string {
  return block.kind === "markdown" ? block.title : block.prompt;
}

export function getBlockDescription(block: QuizBlock): string {
  if (block.kind === "markdown") {
    return block.subtitle ?? block.description ?? "";
  }
  return block.description ?? "";
}

export function updateBlockCopy(block: QuizBlock, heading: string, body: string): QuizBlock {
  const cleanHeading = heading.trim() || "Untitled block";
  const cleanBody = body.trim();
  if (block.kind === "markdown") {
    if (block.variant === "hero") {
      return {
        ...block,
        title: cleanHeading,
        subtitle: cleanBody
      };
    }
    return {
      ...block,
      title: cleanHeading,
      description: cleanBody
    };
  }
  return {
    ...block,
    prompt: cleanHeading,
    description: cleanBody
  };
}

export function applyBlockHtmlArtifact(block: QuizBlock, html: string): QuizBlock {
  if (block.kind === "markdown") {
    const existing = block.savedQuestion;
    const nextArtifact: QuizArtifact = existing?.artifact
      ? { ...existing.artifact, html, src: undefined }
      : { mode: "context", title: "Custom HTML Artifact", html };
    return {
      ...block,
      kind: "question",
      questionType: existing?.questionType === "interactive_tool" ? "interactive_tool" : "multiple_choice",
      label: existing?.questionType === "interactive_tool" ? "Interactive Tool" : "Artifact + Quiz",
      required: existing?.required ?? true,
      points: existing?.points ?? 1,
      prompt: block.title,
      description: block.subtitle ?? block.description,
      options: existing?.options ?? DEFAULT_OPTIONS,
      artifact: nextArtifact,
      answer: existing?.answer ?? "a",
      feedback: existing?.feedback
    };
  }

  const nextArtifact: QuizArtifact = block.artifact
    ? { ...block.artifact, html, src: undefined }
    : {
        mode: block.questionType === "interactive_tool" ? "input" : "context",
        title:
          block.questionType === "interactive_tool"
            ? "Interactive Answer Tool"
            : "Custom HTML Artifact",
        html
      };

  const nextLabel =
    block.questionType === "interactive_tool" ? "Interactive Tool" : "Artifact + Quiz";

  return {
    ...block,
    label: nextLabel,
    artifact: nextArtifact
  };
}

export function switchQuizCardType(block: QuizBlock, nextType: QuizCardType): QuizBlock {
  const heading = getBlockHeading(block);
  const body = getBlockDescription(block);

  if (nextType === "markdown") {
    if (block.kind === "markdown") {
      return block;
    }
    return {
      id: block.id,
      index: block.index,
      kind: "markdown",
      variant: "section",
      label: "Markdown",
      title: heading,
      description: body,
      savedQuestion: {
        questionType: block.questionType,
        options: block.options ?? block.savedOptions,
        artifact: block.artifact ?? block.savedArtifact,
        answer: block.answer,
        feedback: block.feedback,
        required: block.required,
        points: block.points
      }
    };
  }

  const baseQuestion: QuizQuestionBlock =
    block.kind === "question"
      ? block
      : {
          id: block.id,
          index: block.index,
          kind: "question",
          questionType: block.savedQuestion?.questionType ?? "multiple_choice",
          label: "Multiple Choice",
          required: block.savedQuestion?.required ?? true,
          points: block.savedQuestion?.points ?? 1,
          prompt: heading,
          description: body,
          options: block.savedQuestion?.options,
          artifact: block.savedQuestion?.artifact,
          answer: block.savedQuestion?.answer ?? "a",
          feedback: block.savedQuestion?.feedback
        };

  if (nextType === "interactive_tool") {
    const existingArtifact = baseQuestion.artifact ?? baseQuestion.savedArtifact;
    const artifact: QuizArtifact = existingArtifact
      ? { ...existingArtifact, mode: "input" }
      : {
          mode: "input",
          title: "Interactive Answer Tool",
          html: DEFAULT_HTML_SNIPPET
        };
    const nextAnswer: QuizAnswer =
      isInteractiveAnswerValue(baseQuestion.answer)
        ? baseQuestion.answer
        : { field: "current", target: 2, tolerance: 0.01, unit: "A" };
    return {
      ...baseQuestion,
      questionType: "interactive_tool",
      label: "Interactive Tool",
      artifact,
      options: undefined,
      savedOptions: baseQuestion.options ?? baseQuestion.savedOptions,
      answer: nextAnswer
    };
  }

  const isCheckboxes = nextType === "checkboxes";
  const nextQuestionType: QuizQuestionType = isCheckboxes ? "checkboxes" : "multiple_choice";
  const options = baseQuestion.options ?? baseQuestion.savedOptions ?? DEFAULT_OPTIONS;

  let nextAnswer: string | string[];
  const baseStrings = getStringAnswers(baseQuestion.answer);
  if (isCheckboxes) {
    if (baseStrings.length > 0) {
      nextAnswer = baseStrings;
    } else if (typeof baseQuestion.answer === "string" && baseQuestion.answer.length > 0) {
      nextAnswer = [baseQuestion.answer];
    } else {
      nextAnswer = [options[0]?.value ?? "a"];
    }
  } else {
    if (typeof baseQuestion.answer === "string") {
      nextAnswer = baseQuestion.answer;
    } else if (baseStrings.length > 0) {
      nextAnswer = baseStrings[0] ?? options[0]?.value ?? "a";
    } else {
      nextAnswer = options[0]?.value ?? "a";
    }
  }

  if (nextType === "artifact_quiz") {
    const existingArtifact = baseQuestion.artifact ?? baseQuestion.savedArtifact;
    const artifact: QuizArtifact = existingArtifact
      ? { ...existingArtifact, mode: "context" }
      : {
          mode: "context",
          title: "HTML Artifact",
          html: DEFAULT_HTML_SNIPPET
        };
    return {
      ...baseQuestion,
      questionType: nextQuestionType,
      label: "Artifact + Quiz",
      options,
      artifact,
      answer: nextAnswer
    };
  }

  return {
    ...baseQuestion,
    questionType: nextQuestionType,
    label: isCheckboxes ? "Checkboxes" : "Multiple Choice",
    options,
    savedArtifact: baseQuestion.artifact ?? baseQuestion.savedArtifact,
    artifact: undefined,
    answer: nextAnswer
  };
}

export function createDraftQuizBlock(id: string): QuizQuestionBlock {
  return {
    id,
    index: "00",
    kind: "question",
    questionType: "multiple_choice",
    label: "Multiple Choice",
    required: true,
    points: 1,
    prompt: "Untitled question block",
    description:
      "Use the floating bar on the right to edit markdown text, add an HTML artifact, or move this block.",
    options: DEFAULT_OPTIONS.map((opt) => ({ ...opt })),
    answer: "a",
    feedback: {
      correct: "Correct.",
      incorrect: "Not quite. Review the options and try again."
    }
  };
}

export function resolveArtifactSrc(src: string, basePath = "/fixtures/physics-quiz/"): string {
  if (/^(https?:)?\/\//i.test(src) || src.startsWith("/")) {
    return src;
  }
  const normalizedBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const cleanSrc = src.replace(/^\.\//, "");
  return `${normalizedBase}${cleanSrc}`;
}

export function setQuestionAnswer(block: QuizQuestionBlock, optionValue: string): QuizQuestionBlock {
  if (block.questionType === "checkboxes") {
    const current = getStringAnswers(block.answer);
    const exists = current.includes(optionValue);
    const nextRaw = exists
      ? current.filter((item) => item !== optionValue)
      : [...current, optionValue];
    const order = new Map((block.options ?? []).map((opt, idx) => [opt.value, idx]));
    const nextSorted = [...nextRaw].sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999));
    return {
      ...block,
      answer: nextSorted
    };
  }

  if (block.questionType === "multiple_choice") {
    return {
      ...block,
      answer: optionValue
    };
  }

  return block;
}

export function addQuestionOption(
  block: QuizQuestionBlock,
  label?: string
): { block: QuizQuestionBlock; addedOption: QuizOption } {
  const existing = block.options ?? [];
  const nextIdx = existing.length;
  const key = nextIdx < 26 ? String.fromCharCode(65 + nextIdx) : `${nextIdx + 1}`;
  const usedValues = new Set(existing.map((opt) => opt.value));
  let candidateIdx = nextIdx;
  let value = candidateIdx < 26 ? String.fromCharCode(97 + candidateIdx) : `opt-${candidateIdx + 1}`;
  while (usedValues.has(value)) {
    candidateIdx += 1;
    value = candidateIdx < 26 ? String.fromCharCode(97 + candidateIdx) : `opt-${candidateIdx + 1}`;
  }
  const addedOption: QuizOption = {
    value,
    key,
    label: label ?? `Option ${nextIdx + 1}`
  };
  return {
    block: {
      ...block,
      options: [...existing, addedOption]
    },
    addedOption
  };
}

export function updateQuestionOptionLabel(
  block: QuizQuestionBlock,
  value: string,
  label: string
): QuizQuestionBlock {
  const options = block.options ?? [];
  return {
    ...block,
    options: options.map((opt) => (opt.value === value ? { ...opt, label } : opt))
  };
}

export function removeQuestionOption(
  block: QuizQuestionBlock,
  value: string
): QuizQuestionBlock {
  const existing = block.options ?? [];
  if (existing.length <= 2) {
    return block;
  }
  const remaining = existing
    .filter((opt) => opt.value !== value)
    .map((opt, idx) => ({
      ...opt,
      key: idx < 26 ? String.fromCharCode(65 + idx) : `${idx + 1}`
    }));

  let nextAnswer = block.answer;
  if (block.questionType === "checkboxes" && Array.isArray(block.answer)) {
    const filtered = getStringAnswers(block.answer).filter((item) => item !== value);
    nextAnswer = filtered.length > 0 ? filtered : [remaining[0]?.value ?? "a"];
  } else if (block.questionType === "multiple_choice" && block.answer === value) {
    nextAnswer = remaining[0]?.value ?? "a";
  }

  return {
    ...block,
    options: remaining,
    answer: nextAnswer
  };
}

function isInteractiveAnswerObject(value: unknown): value is QuizInteractiveAnswer {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "field" in value
  );
}

function isInteractiveAnswerValue(
  answer: QuizAnswer
): answer is QuizInteractiveAnswer | QuizInteractiveAnswer[] {
  if (isInteractiveAnswerObject(answer)) {
    return true;
  }
  return Array.isArray(answer) && answer.length > 0 && isInteractiveAnswerObject(answer[0]);
}

export function getStringAnswers(answer: QuizAnswer): string[] {
  if (Array.isArray(answer)) {
    return answer.filter((item): item is string => typeof item === "string");
  }
  return [];
}

export function getInteractiveAnswers(answer: QuizAnswer): QuizInteractiveAnswer[] {
  if (Array.isArray(answer)) {
    const items = answer.filter((item): item is QuizInteractiveAnswer =>
      isInteractiveAnswerObject(item)
    );
    return items.length > 0 ? items : [{ field: "current", target: 0, tolerance: 0.01 }];
  }
  if (isInteractiveAnswerObject(answer)) {
    return [answer];
  }
  return [{ field: "current", target: 0, tolerance: 0.01 }];
}

export function updateInteractiveAnswer(
  block: QuizQuestionBlock,
  patch: Partial<QuizInteractiveAnswer>
): QuizQuestionBlock {
  return updateInteractiveAnswerAt(block, 0, patch);
}

export function updateInteractiveAnswerAt(
  block: QuizQuestionBlock,
  index: number,
  patch: Partial<QuizInteractiveAnswer>
): QuizQuestionBlock {
  const list = getInteractiveAnswers(block.answer);
  const next = list.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
  return {
    ...block,
    answer: next.length === 1 ? next[0]! : next
  };
}

export function addInteractiveAnswerField(block: QuizQuestionBlock): QuizQuestionBlock {
  const list = getInteractiveAnswers(block.answer);
  const nextField: QuizInteractiveAnswer = {
    field: `field${list.length + 1}`,
    target: 0,
    tolerance: 0.01,
    unit: ""
  };
  return {
    ...block,
    answer: [...list, nextField]
  };
}

export function removeInteractiveAnswerField(
  block: QuizQuestionBlock,
  index: number
): QuizQuestionBlock {
  const list = getInteractiveAnswers(block.answer);
  if (list.length <= 1) {
    return block;
  }
  const next = list.filter((_, idx) => idx !== index);
  return {
    ...block,
    answer: next.length === 1 ? next[0]! : next
  };
}

export function formatAnswerSummary(block: QuizQuestionBlock): string {
  if (block.questionType === "interactive_tool") {
    const list = getInteractiveAnswers(block.answer);
    if (list.length === 1) {
      const item = list[0]!;
      const unit = item.unit ? ` ${item.unit}` : "";
      return `${item.field} = ${item.target}${unit}`;
    }
    return `${list.length} fields`;
  }

  const options = block.options ?? [];
  const keyByValue = new Map(options.map((opt) => [opt.value, opt.key]));

  if (block.questionType === "checkboxes") {
    const list = getStringAnswers(block.answer);
    const keys = list.map((val) => keyByValue.get(val) ?? val.toUpperCase());
    return keys.length > 0 ? keys.join(", ") : "None";
  }

  if (typeof block.answer === "string" && block.answer.length > 0) {
    return keyByValue.get(block.answer) ?? block.answer.toUpperCase();
  }

  return "None";
}

export function gradeQuestionBlock(
  block: QuizQuestionBlock,
  response: QuestionResponse
): GradeResult {
  const feedback = block.feedback;

  if (block.questionType === "multiple_choice") {
    const selected = response.selected ?? null;
    const isCorrect = selected !== null && selected === block.answer;
    return {
      isCorrect,
      message: isCorrect
        ? (feedback?.correct ?? "Correct.")
        : (feedback?.incorrect ?? "Not quite. Try again.")
    };
  }

  if (block.questionType === "checkboxes") {
    const expected = getStringAnswers(block.answer);
    const chosen = new Set(response.selectedList ?? []);
    const isCorrect =
      chosen.size === expected.length && expected.every((item) => chosen.has(item));
    return {
      isCorrect,
      message: isCorrect
        ? (feedback?.correct ?? "Correct.")
        : (feedback?.incorrect ?? "Not quite. Re-check your selections.")
    };
  }

  const specs = getInteractiveAnswers(block.answer);
  for (const spec of specs) {
    const raw = response.toolValue?.[spec.field];
    const actual = typeof raw === "number" && Number.isFinite(raw) ? raw : undefined;

    if (actual === undefined) {
      return {
        isCorrect: false,
        message:
          feedback?.incorrect ??
          "Adjust the interactive simulation controls first, then check your answer."
      };
    }

    if (Math.abs(actual - spec.target) > spec.tolerance) {
      return {
        isCorrect: false,
        actualValue: actual,
        message: feedback?.incorrect ?? "Not quite yet. Adjust the controls and try again."
      };
    }
  }

  const firstSpec = specs[0];
  const firstRaw = firstSpec ? response.toolValue?.[firstSpec.field] : undefined;
  return {
    isCorrect: true,
    actualValue: typeof firstRaw === "number" && Number.isFinite(firstRaw) ? firstRaw : undefined,
    message: feedback?.correct ?? "Correct."
  };
}

export function tokenizeInlineCode(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const regex = /`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    tokens.push({ type: "code", value: match[1] ?? "" });
    lastIndex = match.index + match[0].length;
    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    tokens.push({ type: "text", value: text.slice(lastIndex) });
  }

  return tokens;
}

export function getStarterHtmlSnippet(): string {
  return DEFAULT_HTML_SNIPPET;
}
