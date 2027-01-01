import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent
} from "react";
import { createPortal } from "react-dom";
import {
  formatAnswerSummary,
  getBlockDescription,
  getBlockHeading,
  getCardTypeLabel,
  getInteractiveAnswers,
  getQuizCardType,
  getStarterHtmlSnippet,
  getStringAnswers,
  resolveArtifactSrc,
  tokenizeInlineCode,
  type QuizArtifact,
  type QuizBlock,
  type QuizCardType,
  type QuizInteractiveAnswer,
  type QuizQuestionBlock
} from "../../compiler/index";
import {
  CheckIcon,
  CheckSquareIcon,
  CircleDotIcon,
  CloseIcon,
  FileTextIcon,
  GripDotsIcon,
  LayersIcon,
  PlusIcon,
  SlidersIcon
} from "../icons/Icons";
import styles from "./QuizCard.module.css";

export type InlineEditorMode = "markdown" | "code" | null;

interface CardTypeSpec {
  id: QuizCardType;
  label: string;
}

const CARD_TYPES: CardTypeSpec[] = [
  { id: "markdown", label: "Markdown" },
  { id: "multiple_choice", label: "Multiple Choice" },
  { id: "checkboxes", label: "Checkboxes" },
  { id: "artifact_quiz", label: "Artifact + Quiz" },
  { id: "interactive_tool", label: "Interactive Tool" }
];

function renderCardTypeIcon(type: QuizCardType) {
  switch (type) {
    case "markdown":
      return <FileTextIcon size={14} />;
    case "multiple_choice":
      return <CircleDotIcon size={14} />;
    case "checkboxes":
      return <CheckSquareIcon size={14} />;
    case "artifact_quiz":
      return <LayersIcon size={14} />;
    case "interactive_tool":
      return <SlidersIcon size={14} />;
  }
}

interface QuizCardProps {
  block: QuizBlock;
  fixtureBasePath?: string | undefined;
  isActive: boolean;
  isSelected: boolean;
  editorMode: InlineEditorMode;
  liveToolValue: Record<string, unknown> | null | undefined;
  onActivate: () => void;
  onSetAnswer: (optionValue: string) => void;
  onAddOption: () => string | null;
  onUpdateOptionLabel: (optionValue: string, label: string) => void;
  onRemoveOption: (optionValue: string) => void;
  onUpdateInteractiveAnswer: (index: number, patch: Partial<QuizInteractiveAnswer>) => void;
  onAddInteractiveAnswerField: () => void;
  onRemoveInteractiveAnswerField: (index: number) => void;
  onChangeCardType: (nextType: QuizCardType) => void;
  onSaveMarkdown: (heading: string, body: string) => void;
  onApplyHtml: (html: string) => void;
  onCloseEditor: () => void;
  onRegisterIframe: (blockId: string, frame: HTMLIFrameElement | null) => void;
}

function renderInlineText(text: string) {
  const tokens = tokenizeInlineCode(text);
  return tokens.map((token, idx) =>
    token.type === "code" ? (
      <code key={idx} className={styles.inlineCode}>
        {token.value}
      </code>
    ) : (
      <span key={idx}>{token.value}</span>
    )
  );
}

function buildSnippetDocument(html: string): string {
  const trimmed = html.trim();
  if (/^<!doctype/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) {
    return trimmed;
  }
  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    "<style>",
    "*{box-sizing:border-box;margin:0;padding:0;}",
    'body{padding:16px;font-family:"Urbanist",system-ui,-apple-system,sans-serif;color:#18181b;background:#fafafa;}',
    "</style>",
    "</head>",
    `<body>${trimmed}</body>`,
    "</html>"
  ].join("");
}

function getPillClassName(cardType: QuizCardType): string {
  if (cardType === "markdown") {
    return `${styles.typePill} ${styles.typePillMarkdown}`;
  }
  if (cardType === "artifact_quiz") {
    return `${styles.typePill} ${styles.typePillArtifact}`;
  }
  if (cardType === "interactive_tool") {
    return `${styles.typePill} ${styles.typePillInteractive}`;
  }
  return styles.typePill ?? "";
}

export function QuizCard({
  block,
  fixtureBasePath,
  isActive,
  isSelected,
  editorMode,
  liveToolValue,
  onActivate,
  onSetAnswer,
  onAddOption,
  onUpdateOptionLabel,
  onRemoveOption,
  onUpdateInteractiveAnswer,
  onAddInteractiveAnswerField,
  onRemoveInteractiveAnswerField,
  onChangeCardType,
  onSaveMarkdown,
  onApplyHtml,
  onCloseEditor,
  onRegisterIframe
}: QuizCardProps) {
  const cardType = getQuizCardType(block);
  const typeLabel = getCardTypeLabel(cardType);
  const isHero = block.kind === "markdown" && block.variant === "hero";
  const isMarkdown = block.kind === "markdown";

  const pillRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const mdTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const codeTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const optionInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const pendingFocusOptionRef = useRef<string | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ left: 0, top: 0 });
  const [mdDraft, setMdDraft] = useState("");
  const [codeDraft, setCodeDraft] = useState("");

  useEffect(() => {
    const focusVal = pendingFocusOptionRef.current;
    if (!focusVal) {
      return;
    }
    const input = optionInputRefs.current.get(focusVal);
    if (input) {
      pendingFocusOptionRef.current = null;
      input.focus();
      input.select();
    }
  });

  useEffect(() => {
    if (editorMode !== "markdown") {
      return;
    }
    const heading = getBlockHeading(block);
    const body = getBlockDescription(block);
    setMdDraft(body ? `# ${heading}\n\n${body}` : `# ${heading}`);
    requestAnimationFrame(() => {
      const textarea = mdTextareaRef.current;
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      }
    });
  }, [editorMode, block]);

  useEffect(() => {
    if (editorMode !== "code") {
      return;
    }
    const artifact: QuizArtifact | undefined =
      block.kind === "question" ? block.artifact : block.savedQuestion?.artifact;

    if (artifact?.html !== undefined) {
      setCodeDraft(artifact.html);
      requestAnimationFrame(() => codeTextareaRef.current?.focus());
      return;
    }

    if (artifact?.src) {
      let cancelled = false;
      const resolved = resolveArtifactSrc(artifact.src, fixtureBasePath);
      setCodeDraft("Loading HTML source...");
      fetch(resolved)
        .then((res) => (res.ok ? res.text() : Promise.reject(new Error("Fetch failed"))))
        .then((text) => {
          if (!cancelled) {
            setCodeDraft(text);
            requestAnimationFrame(() => codeTextareaRef.current?.focus());
          }
        })
        .catch(() => {
          if (!cancelled) {
            setCodeDraft(getStarterHtmlSnippet());
            requestAnimationFrame(() => codeTextareaRef.current?.focus());
          }
        });
      return () => {
        cancelled = true;
      };
    }

    setCodeDraft(getStarterHtmlSnippet());
    requestAnimationFrame(() => codeTextareaRef.current?.focus());
  }, [editorMode, block, fixtureBasePath]);

  useLayoutEffect(() => {
    if (!menuOpen || !pillRef.current) {
      return;
    }
    const rect = pillRef.current.getBoundingClientRect();
    const menuWidth = menuRef.current?.offsetWidth || 176;
    const menuHeight = menuRef.current?.offsetHeight || 168;
    const left = Math.min(rect.left, window.innerWidth - menuWidth - 8);
    const top =
      rect.bottom + 6 + menuHeight > window.innerHeight
        ? Math.max(8, rect.top - menuHeight - 6)
        : rect.bottom + 6;
    setMenuPos({ left: Math.round(left), top: Math.round(top) });
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !pillRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    const onScrollOrResize = () => setMenuOpen(false);

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [menuOpen]);

  const handleSaveMarkdown = () => {
    const lines = mdDraft.split(/\r?\n/);
    const firstNonEmpty = lines.findIndex((line) => line.trim().length > 0);
    const rawTitle =
      firstNonEmpty >= 0
        ? (lines[firstNonEmpty] ?? "").replace(/^#{1,6}\s*/, "").trim()
        : "Untitled block";
    const rawBody =
      firstNonEmpty >= 0 ? lines.slice(firstNonEmpty + 1).join(" ").trim() : "";
    onSaveMarkdown(rawTitle, rawBody);
  };

  const handleMdKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCloseEditor();
    } else if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      handleSaveMarkdown();
    }
  };

  const handleCodeKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCloseEditor();
    } else if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      onApplyHtml(codeDraft);
    }
  };

  const cardClasses = [
    styles.card,
    isActive ? styles.isActive : "",
    isSelected ? styles.isSelected : "",
    isHero ? styles.cardHero : "",
    isMarkdown && !isHero ? styles.cardMarkdown : ""
  ]
    .filter(Boolean)
    .join(" ");

  const renderArtifact = (qBlock: QuizQuestionBlock) => {
    const artifact = qBlock.artifact;
    if (!artifact) {
      return null;
    }
    const height = artifact.height ?? 260;

    return (
      <div className={styles.artifact}>
        {artifact.html !== undefined ? (
          <iframe
            key={`${qBlock.id}-doc`}
            ref={(el) => onRegisterIframe(qBlock.id, el)}
            className={styles.artifactFrame}
            style={{ height: `${height}px` }}
            title={artifact.title}
            sandbox="allow-scripts"
            srcDoc={buildSnippetDocument(artifact.html)}
          />
        ) : artifact.src ? (
          <iframe
            key={`${qBlock.id}-src`}
            ref={(el) => onRegisterIframe(qBlock.id, el)}
            className={styles.artifactFrame}
            style={{ height: `${height}px` }}
            title={artifact.title}
            sandbox="allow-scripts"
            src={resolveArtifactSrc(artifact.src, fixtureBasePath)}
          />
        ) : null}
      </div>
    );
  };

  const renderOptions = (qBlock: QuizQuestionBlock) => {
    const options = qBlock.options;
    if (!options || options.length === 0) {
      return null;
    }
    const isCheckboxes = qBlock.questionType === "checkboxes";
    const answerSet = new Set(getStringAnswers(qBlock.answer));

    return (
      <div
        className={styles.options}
        role={isCheckboxes ? "group" : "radiogroup"}
        aria-label={isCheckboxes ? "Checkbox answer options" : "Multiple choice answer options"}
      >
        {options.map((opt) => {
          const isAnswer = isCheckboxes
            ? answerSet.has(opt.value)
            : qBlock.answer === opt.value;

          return (
            <div
              key={opt.value}
              className={`${styles.optionRow} ${isAnswer ? styles.optionAnswer : ""}`}
            >
              <button
                type="button"
                className={styles.optionToggleBtn}
                role={isCheckboxes ? "checkbox" : "radio"}
                aria-checked={isAnswer}
                aria-label={`Mark option ${opt.key} as correct answer`}
                onClick={() => onSetAnswer(opt.value)}
              >
                <span
                  className={`${styles.control} ${
                    isCheckboxes ? styles.controlCheck : styles.controlRadio
                  }`}
                  aria-hidden="true"
                >
                  {isCheckboxes ? <CheckIcon size={11} /> : null}
                </span>
              </button>

              <input
                ref={(el) => {
                  if (el) {
                    optionInputRefs.current.set(opt.value, el);
                  } else {
                    optionInputRefs.current.delete(opt.value);
                  }
                }}
                type="text"
                className={styles.optionInput}
                value={opt.label}
                aria-label={`Option ${opt.key} text`}
                onChange={(event) => onUpdateOptionLabel(opt.value, event.target.value)}
              />

              <div className={styles.optionMeta}>
                <span className={styles.optionKey}>{opt.key}</span>
                {options.length > 2 && (
                  <button
                    type="button"
                    className={styles.optionRemoveBtn}
                    aria-label={`Remove option ${opt.key}`}
                    onClick={() => onRemoveOption(opt.value)}
                  >
                    <CloseIcon size={11} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderInteractiveAnswerEditor = (qBlock: QuizQuestionBlock) => {
    if (qBlock.questionType !== "interactive_tool") {
      return null;
    }
    const specs = getInteractiveAnswers(qBlock.answer);
    const firstSpec = specs[0];
    const rawFirstLive = firstSpec ? liveToolValue?.[firstSpec.field] : undefined;
    const firstLiveNumber =
      typeof rawFirstLive === "number" && Number.isFinite(rawFirstLive) ? rawFirstLive : null;

    return (
      <div className={styles.toolAnswerBox}>
        <div className={styles.toolAnswerHead}>
          <span className={styles.toolAnswerTitle}>Answer key</span>
          <div className={styles.toolAnswerActions}>
            {firstSpec && firstLiveNumber !== null && (
              <button
                type="button"
                className={styles.captureBtn}
                title="Copy the current value from the activity into Target answer"
                onClick={() =>
                  onUpdateInteractiveAnswer(0, { target: Number(firstLiveNumber.toFixed(2)) })
                }
              >
                <span>Set target to</span>
                <span className={styles.captureBtnValue}>
                  {firstLiveNumber.toFixed(2)}
                  {firstSpec.unit ? ` ${firstSpec.unit}` : ""}
                </span>
              </button>
            )}
            <button
              type="button"
              className={styles.addFieldBtn}
              onClick={onAddInteractiveAnswerField}
            >
              <PlusIcon size={12} />
              <span>Add field</span>
            </button>
          </div>
        </div>

        <div className={styles.toolFieldsList}>
          {specs.map((spec, idx) => (
            <div key={idx} className={styles.toolFieldRow}>
              <div className={styles.toolFieldsGrid}>
                <label className={styles.toolField}>
                  {idx === 0 && <span className={styles.toolFieldLabel}>Field</span>}
                  <input
                    type="text"
                    className={`${styles.toolFieldInput} ${styles.toolFieldInputMono}`}
                    value={spec.field}
                    aria-label={`Answer key field ${idx + 1}`}
                    onChange={(event) =>
                      onUpdateInteractiveAnswer(idx, { field: event.target.value })
                    }
                  />
                </label>

                <label className={styles.toolField}>
                  {idx === 0 && <span className={styles.toolFieldLabel}>Target answer</span>}
                  <input
                    type="number"
                    step="any"
                    className={styles.toolFieldInput}
                    value={spec.target}
                    aria-label={`Target answer ${idx + 1}`}
                    onChange={(event) => {
                      const next = Number.parseFloat(event.target.value);
                      if (!Number.isNaN(next)) {
                        onUpdateInteractiveAnswer(idx, { target: next });
                      }
                    }}
                  />
                </label>

                <label className={styles.toolField}>
                  {idx === 0 && <span className={styles.toolFieldLabel}>Tolerance (±)</span>}
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className={styles.toolFieldInput}
                    value={spec.tolerance}
                    aria-label={`Tolerance ${idx + 1}`}
                    onChange={(event) => {
                      const next = Number.parseFloat(event.target.value);
                      if (!Number.isNaN(next) && next >= 0) {
                        onUpdateInteractiveAnswer(idx, { tolerance: next });
                      }
                    }}
                  />
                </label>

                <label className={styles.toolField}>
                  {idx === 0 && <span className={styles.toolFieldLabel}>Unit</span>}
                  <input
                    type="text"
                    className={`${styles.toolFieldInput} ${styles.toolFieldInputMono}`}
                    value={spec.unit ?? ""}
                    placeholder="e.g. A"
                    aria-label={`Unit ${idx + 1}`}
                    onChange={(event) =>
                      onUpdateInteractiveAnswer(idx, { unit: event.target.value })
                    }
                  />
                </label>
              </div>
              {specs.length > 1 && (
                <button
                  type="button"
                  className={`${styles.toolFieldRemoveBtn} ${
                    idx === 0 ? styles.toolFieldRemoveBtnFirst : ""
                  }`}
                  aria-label={`Remove field ${spec.field || idx + 1}`}
                  onClick={() => onRemoveInteractiveAnswerField(idx)}
                >
                  <CloseIcon size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderQuestionFooter = (qBlock: QuizQuestionBlock) => {
    const isInteractive = qBlock.questionType === "interactive_tool";
    const isCheckboxes = qBlock.questionType === "checkboxes";

    return (
      <div className={styles.footer}>
        {!isInteractive ? (
          <button
            type="button"
            className={styles.addOptionBtn}
            onClick={() => {
              const addedVal = onAddOption();
              if (addedVal) {
                pendingFocusOptionRef.current = addedVal;
              }
            }}
          >
            <PlusIcon size={13} />
            <span>Add option</span>
          </button>
        ) : (
          <span className={styles.index}>Checked automatically when students finish</span>
        )}

        {!isInteractive && (
          <span className={styles.index}>
            {isCheckboxes ? "Click boxes to set answers" : "Click circle to set answer"}
          </span>
        )}
      </div>
    );
  };

  return (
    <article
      className={cardClasses}
      data-block-id={block.id}
      onPointerDown={onActivate}
    >
      <span className={styles.selectBadge} aria-hidden="true">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" pathLength="100" />
        </svg>
      </span>
      {!isMarkdown && (
        <div className={styles.grip}>
          <GripDotsIcon size={16} />
        </div>
      )}

      <div className={styles.inner}>
        <div className={styles.meta}>
          <div className={styles.metaLeft}>
            <span className={styles.index}>{block.index}</span>
            <button
              ref={pillRef}
              type="button"
              className={getPillClassName(cardType)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title="Change card type"
              onClick={(event) => {
                event.stopPropagation();
                onActivate();
                setMenuOpen((prev) => !prev);
              }}
            >
              <span>{typeLabel}</span>
              <svg className={styles.typeCaret} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <path d="M2.5 4.25h7L6 8.25Z" />
              </svg>
            </button>
          </div>

          <div className={styles.metaRight}>
            {!isMarkdown && (
              <>
                <span className={styles.answerSummaryBadge}>
                  Answer: {formatAnswerSummary(block)}
                </span>
                <span className={styles.statusPts}>{block.points} pt</span>
              </>
            )}
          </div>
        </div>

        {editorMode === "markdown" && (
          <div className={styles.inlineEditor}>
            <textarea
              ref={mdTextareaRef}
              className={styles.editorTextarea}
              aria-label="Card markdown text"
              value={mdDraft}
              onChange={(event) => setMdDraft(event.target.value)}
              onKeyDown={handleMdKeyDown}
            />
            <div className={styles.editorActions}>
              <button
                type="button"
                className={`${styles.editorBtn} ${styles.editorBtnCancel}`}
                onClick={onCloseEditor}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${styles.editorBtn} ${styles.editorBtnSave}`}
                onClick={handleSaveMarkdown}
              >
                Save markdown
              </button>
            </div>
          </div>
        )}

        {editorMode !== "markdown" && isHero && (
          <>
            <h1 className={styles.heroTitle}>{renderInlineText(block.title)}</h1>
            {block.subtitle && (
              <p className={styles.heroSubtitle}>{renderInlineText(block.subtitle)}</p>
            )}
            {block.tags && block.tags.length > 0 && (
              <div className={styles.mdTags}>
                {block.tags.map((tag) => (
                  <span key={tag} className={styles.mdChip}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </>
        )}

        {editorMode !== "markdown" && isMarkdown && !isHero && (
          <>
            <h2 className={styles.sectionTitle}>{renderInlineText(block.title)}</h2>
            {block.description && (
              <p className={styles.sectionDesc}>{renderInlineText(block.description)}</p>
            )}
          </>
        )}

        {editorMode !== "markdown" && !isMarkdown && (
          <>
            <h2 className={styles.prompt}>
              {renderInlineText(block.prompt)}
              {block.required && (
                <span className={styles.required} aria-hidden="true">
                  *
                </span>
              )}
            </h2>
            {block.description && (
              <p className={styles.promptDesc}>{renderInlineText(block.description)}</p>
            )}
          </>
        )}

        {!isMarkdown && renderArtifact(block)}

        {editorMode === "code" && (
          <div className={styles.inlineEditor}>
            <textarea
              ref={codeTextareaRef}
              className={`${styles.editorTextarea} ${styles.editorTextareaCode}`}
              spellCheck={false}
              aria-label="Card HTML snippet"
              value={codeDraft}
              onChange={(event) => setCodeDraft(event.target.value)}
              onKeyDown={handleCodeKeyDown}
            />
            <div className={styles.editorActions}>
              <button
                type="button"
                className={`${styles.editorBtn} ${styles.editorBtnCancel}`}
                onClick={onCloseEditor}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${styles.editorBtn} ${styles.editorBtnSave}`}
                onClick={() => onApplyHtml(codeDraft)}
              >
                Apply HTML
              </button>
            </div>
          </div>
        )}

        {!isMarkdown && renderOptions(block)}

        {!isMarkdown && renderInteractiveAnswerEditor(block)}

        {!isMarkdown && renderQuestionFooter(block)}
      </div>

      {menuOpen &&
        createPortal(
          <div
            ref={menuRef}
            className={styles.typeMenu}
            role="menu"
            aria-label="Select card type"
            style={{ left: `${menuPos.left}px`, top: `${menuPos.top}px` }}
          >
            {CARD_TYPES.map((spec) => {
              const selected = spec.id === cardType;
              return (
                <button
                  key={spec.id}
                  type="button"
                  className={`${styles.typeOption} ${selected ? styles.typeOptionSelected : ""}`}
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={(event) => {
                    event.stopPropagation();
                    onChangeCardType(spec.id);
                    setMenuOpen(false);
                  }}
                >
                  <span className={styles.typeOptionLeft}>
                    <span className={styles.typeIcon} aria-hidden="true">
                      {renderCardTypeIcon(spec.id)}
                    </span>
                    <span>{spec.label}</span>
                  </span>
                  {selected && <CheckIcon className={styles.typeCheck} size={12} />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </article>
  );
}
