import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  addInteractiveAnswerField,
  addQuestionOption,
  applyBlockHtmlArtifact,
  createDraftQuizBlock,
  getBlockHeading,
  reindexQuizBlocks,
  removeInteractiveAnswerField,
  removeQuestionOption,
  setQuestionAnswer,
  switchQuizCardType,
  updateBlockCopy,
  updateInteractiveAnswerAt,
  updateQuestionOptionLabel,
  type QuizBlock,
  type QuizCardType,
  type QuizDocument,
  type QuizInteractiveAnswer
} from "../../compiler/index";
import { FloatingBar } from "./FloatingBar";
import { QuizCard, type InlineEditorMode } from "./QuizCard";
import styles from "./QuizWorkspace.module.css";

interface QuizWorkspaceProps {
  stageRef: RefObject<HTMLElement | null>;
  quiz: QuizDocument | null;
  fixtureBasePath?: string | undefined;
  loading: boolean;
  error: string | null;
  activeBlockId: string | null;
  selectedBlockIds: Set<string>;
  scrollSignal: { id: string; nonce: number } | null;
  onRetryLoad: () => void;
  onUpdateBlocks: (updater: (prev: QuizBlock[]) => QuizBlock[]) => void;
  onSelectActive: (id: string | null) => void;
  onToggleSelect: (id: string) => void;
  onRemoveSelection: (id: string) => void;
  onTagInChat: (block: QuizBlock) => void;
}

function areToolValuesEqual(
  a: Record<string, unknown> | null | undefined,
  b: Record<string, unknown> | null | undefined
): boolean {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }
  return keysA.every((key) => a[key] === b[key]);
}

export function QuizWorkspace({
  stageRef,
  quiz,
  fixtureBasePath,
  loading,
  error,
  activeBlockId,
  selectedBlockIds,
  scrollSignal,
  onRetryLoad,
  onUpdateBlocks,
  onSelectActive,
  onToggleSelect,
  onRemoveSelection,
  onTagInChat
}: QuizWorkspaceProps) {
  const workspaceRef = useRef<HTMLElement | null>(null);
  const iframeMapRef = useRef<Map<string, HTMLIFrameElement>>(new Map());
  const draftCounterRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);

  const [liveToolValues, setLiveToolValues] = useState<
    Record<string, Record<string, unknown>>
  >({});
  const [inlineEditor, setInlineEditor] = useState<{
    blockId: string;
    mode: Exclude<InlineEditorMode, null>;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const blocks = quiz?.blocks ?? [];

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const registerIframe = useCallback((blockId: string, frame: HTMLIFrameElement | null) => {
    if (frame) {
      iframeMapRef.current.set(blockId, frame);
    } else {
      iframeMapRef.current.delete(blockId);
    }
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent<unknown>) => {
      const data = event.data;
      if (typeof data !== "object" || data === null || Array.isArray(data)) {
        return;
      }
      const payload = data as Record<string, unknown>;
      const type = payload["type"];
      const blockId = payload["blockId"];
      const value = payload["value"];
      if (
        typeof type !== "string" ||
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
      ) {
        return;
      }

      let matchedBlockId: string | null = null;
      for (const [id, frame] of iframeMapRef.current.entries()) {
        if (frame.contentWindow === event.source) {
          matchedBlockId = id;
          break;
        }
      }
      if (!matchedBlockId && typeof blockId === "string") {
        matchedBlockId = blockId;
      }
      if (!matchedBlockId) {
        return;
      }

      const targetBlock = blocks.find((item) => item.id === matchedBlockId);
      if (!targetBlock || targetBlock.kind !== "question") {
        return;
      }
      const expectedEventType = targetBlock.artifact?.eventType ?? "quiz:answer";
      if (type !== expectedEventType) {
        return;
      }

      const nextToolValue = value as Record<string, unknown>;
      const targetId = targetBlock.id;

      setLiveToolValues((prev) => {
        if (areToolValuesEqual(prev[targetId], nextToolValue)) {
          return prev;
        }
        return {
          ...prev,
          [targetId]: nextToolValue
        };
      });
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [blocks]);

  useEffect(() => {
    if (!scrollSignal || !workspaceRef.current) {
      return;
    }
    const card = workspaceRef.current.querySelector<HTMLElement>(
      `[data-block-id="${CSS.escape(scrollSignal.id)}"]`
    );
    card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [scrollSignal]);

  const handleSetAnswer = (blockId: string, optionValue: string) => {
    onUpdateBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId && block.kind === "question"
          ? setQuestionAnswer(block, optionValue)
          : block
      )
    );
  };

  const handleAddOption = (block: QuizBlock): string | null => {
    if (block.kind !== "question") {
      return null;
    }
    const { addedOption } = addQuestionOption(block);
    onUpdateBlocks((prev) =>
      prev.map((item) =>
        item.id === block.id && item.kind === "question"
          ? addQuestionOption(item).block
          : item
      )
    );
    showToast(`Added option ${addedOption.key}`);
    return addedOption.value;
  };

  const handleUpdateOptionLabel = (blockId: string, optionValue: string, label: string) => {
    onUpdateBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId && block.kind === "question"
          ? updateQuestionOptionLabel(block, optionValue, label)
          : block
      )
    );
  };

  const handleRemoveOption = (blockId: string, optionValue: string) => {
    onUpdateBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId && block.kind === "question"
          ? removeQuestionOption(block, optionValue)
          : block
      )
    );
    showToast("Option removed");
  };

  const handleUpdateInteractiveAnswer = (
    blockId: string,
    index: number,
    patch: Partial<QuizInteractiveAnswer>
  ) => {
    onUpdateBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId && block.kind === "question"
          ? updateInteractiveAnswerAt(block, index, patch)
          : block
      )
    );
  };

  const handleAddInteractiveAnswerField = (blockId: string) => {
    onUpdateBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId && block.kind === "question"
          ? addInteractiveAnswerField(block)
          : block
      )
    );
    showToast("Added answer key field");
  };

  const handleRemoveInteractiveAnswerField = (blockId: string, index: number) => {
    onUpdateBlocks((prev) =>
      prev.map((block) =>
        block.id === blockId && block.kind === "question"
          ? removeInteractiveAnswerField(block, index)
          : block
      )
    );
    showToast("Field removed");
  };

  const activeIndex = activeBlockId
    ? blocks.findIndex((block) => block.id === activeBlockId)
    : -1;
  const activeBlock = activeIndex >= 0 ? blocks[activeIndex] : undefined;

  const handleToggleSelectActive = () => {
    if (!activeBlock) {
      return;
    }
    const willSelect = !selectedBlockIds.has(activeBlock.id);
    onToggleSelect(activeBlock.id);
    if (willSelect) {
      showToast(`Card selected (${selectedBlockIds.size + 1})`);
    } else {
      showToast("Card deselected");
    }
  };

  const handleToggleEditor = (mode: Exclude<InlineEditorMode, null>) => {
    if (!activeBlock) {
      return;
    }
    setInlineEditor((prev) =>
      prev && prev.blockId === activeBlock.id && prev.mode === mode
        ? null
        : { blockId: activeBlock.id, mode }
    );
  };

  const handleDeleteActive = () => {
    if (!activeBlock || blocks.length <= 1) {
      return;
    }
    const nextActive = blocks[activeIndex + 1] ?? blocks[activeIndex - 1];
    onRemoveSelection(activeBlock.id);
    setInlineEditor((prev) => (prev?.blockId === activeBlock.id ? null : prev));
    onUpdateBlocks((prev) => reindexQuizBlocks(prev.filter((item) => item.id !== activeBlock.id)));
    if (nextActive) {
      onSelectActive(nextActive.id);
    }
    showToast("Card deleted");
  };

  const handleAddBelow = () => {
    const newId = `q-new-${draftCounterRef.current++}`;
    const draft = createDraftQuizBlock(newId);
    onUpdateBlocks((prev) => {
      const insertAt = activeIndex >= 0 ? activeIndex + 1 : prev.length;
      const next = [...prev.slice(0, insertAt), draft, ...prev.slice(insertAt)];
      return reindexQuizBlocks(next);
    });
    onSelectActive(newId);
    setInlineEditor(null);
    requestAnimationFrame(() => {
      const card = workspaceRef.current?.querySelector<HTMLElement>(
        `[data-block-id="${CSS.escape(newId)}"]`
      );
      card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    showToast("Added new card below");
  };

  const handleMove = (delta: -1 | 1) => {
    if (!activeBlock) {
      return;
    }
    const targetIdx = activeIndex + delta;
    if (targetIdx < 0 || targetIdx >= blocks.length) {
      return;
    }
    onUpdateBlocks((prev) => {
      const next = [...prev];
      const current = next[activeIndex];
      const target = next[targetIdx];
      if (!current || !target) {
        return prev;
      }
      next[activeIndex] = target;
      next[targetIdx] = current;
      return reindexQuizBlocks(next);
    });
    requestAnimationFrame(() => {
      const card = workspaceRef.current?.querySelector<HTMLElement>(
        `[data-block-id="${CSS.escape(activeBlock.id)}"]`
      );
      card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const handleChangeCardType = (blockId: string, nextType: QuizCardType) => {
    onUpdateBlocks((prev) =>
      prev.map((block) => (block.id === blockId ? switchQuizCardType(block, nextType) : block))
    );
    const labelMap: Record<QuizCardType, string> = {
      markdown: "Markdown",
      multiple_choice: "Multiple Choice",
      checkboxes: "Checkboxes",
      artifact_quiz: "Artifact + Quiz",
      interactive_tool: "Interactive Tool"
    };
    showToast(`Card type: ${labelMap[nextType]}`);
  };

  const handleSaveMarkdown = (blockId: string, heading: string, body: string) => {
    onUpdateBlocks((prev) =>
      prev.map((block) => (block.id === blockId ? updateBlockCopy(block, heading, body) : block))
    );
    setInlineEditor(null);
    showToast("Markdown saved");
  };

  const handleApplyHtml = (blockId: string, html: string) => {
    onUpdateBlocks((prev) =>
      prev.map((block) => (block.id === blockId ? applyBlockHtmlArtifact(block, html) : block))
    );
    setInlineEditor(null);
    showToast("HTML snippet updated");
  };

  const handleTagActiveInChat = () => {
    if (!activeBlock) {
      return;
    }
    onTagInChat(activeBlock);
    const title = getBlockHeading(activeBlock);
    showToast(`Tagged ${title.slice(0, 24)} in AI chat`);
  };

  const activeEditorMode: InlineEditorMode =
    activeBlock && inlineEditor?.blockId === activeBlock.id ? inlineEditor.mode : null;

  return (
    <>
      <section
        ref={workspaceRef}
        id="quizWorkspace"
        className={styles.workspace}
        aria-label="Interactive quiz blocks"
        onClick={(event) => {
          const target = event.target as HTMLElement | null;
          if (!target || target.closest("[data-block-id]")) {
            return;
          }
          onSelectActive(null);
          setInlineEditor(null);
          window.dispatchEvent(new CustomEvent("rilet:toolbar-drawer-close"));
        }}
      >
        <div className={styles.container}>
          {loading && (
            <div className={styles.skeletonStack} role="status" aria-label="Loading quiz blocks">
              <div className={styles.skeletonCard}>
                <div className={`${styles.skeletonLine} ${styles.skeletonShort}`} />
                <div className={`${styles.skeletonLine} ${styles.skeletonTitle}`} />
                <div className={`${styles.skeletonLine} ${styles.skeletonFull}`} />
              </div>
              <div className={styles.skeletonCard}>
                <div className={`${styles.skeletonLine} ${styles.skeletonShort}`} />
                <div className={`${styles.skeletonLine} ${styles.skeletonPrompt}`} />
                <div className={styles.skeletonOption} />
                <div className={styles.skeletonOption} />
                <div className={styles.skeletonOption} />
              </div>
              <div className={styles.skeletonCard}>
                <div className={`${styles.skeletonLine} ${styles.skeletonShort}`} />
                <div className={`${styles.skeletonLine} ${styles.skeletonPrompt}`} />
                <div className={styles.skeletonOption} />
                <div className={styles.skeletonOption} />
              </div>
            </div>
          )}

          {!loading && error && (
            <div className={styles.stateCard} role="alert">
              <p className={styles.stateTitle}>Unable to load quiz fixture</p>
              <p className={styles.stateDesc}>{error}</p>
              <button type="button" className={styles.retryBtn} onClick={onRetryLoad}>
                Retry
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            blocks.map((block) => (
              <QuizCard
                key={block.id}
                block={block}
                fixtureBasePath={fixtureBasePath}
                isActive={block.id === activeBlockId}
                isSelected={selectedBlockIds.has(block.id)}
                editorMode={inlineEditor?.blockId === block.id ? inlineEditor.mode : null}
                liveToolValue={liveToolValues[block.id]}
                onActivate={() => onSelectActive(block.id)}
                onSetAnswer={(optionValue) => handleSetAnswer(block.id, optionValue)}
                onAddOption={() => handleAddOption(block)}
                onUpdateOptionLabel={(optionValue, label) =>
                  handleUpdateOptionLabel(block.id, optionValue, label)
                }
                onRemoveOption={(optionValue) => handleRemoveOption(block.id, optionValue)}
                onUpdateInteractiveAnswer={(index, patch) =>
                  handleUpdateInteractiveAnswer(block.id, index, patch)
                }
                onAddInteractiveAnswerField={() => handleAddInteractiveAnswerField(block.id)}
                onRemoveInteractiveAnswerField={(index) =>
                  handleRemoveInteractiveAnswerField(block.id, index)
                }
                onChangeCardType={(nextType) => handleChangeCardType(block.id, nextType)}
                onSaveMarkdown={(heading, body) => handleSaveMarkdown(block.id, heading, body)}
                onApplyHtml={(html) => handleApplyHtml(block.id, html)}
                onCloseEditor={() => setInlineEditor(null)}
                onRegisterIframe={registerIframe}
              />
            ))}

          {!loading && !error && quiz && (
            <div className={styles.bottomBar}>
              <span>
                {blocks.length} blocks · {quiz.subject} · v{quiz.version}
              </span>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => workspaceRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
              >
                Back to top
              </button>
            </div>
          )}
        </div>
      </section>

      {!loading && !error && blocks.length > 0 && (
        <FloatingBar
          stageRef={stageRef}
          workspaceRef={workspaceRef}
          activeBlockId={activeBlockId}
          activeIndex={activeIndex}
          totalBlocks={blocks.length}
          isSelected={activeBlock ? selectedBlockIds.has(activeBlock.id) : false}
          editorMode={activeEditorMode}
          onToggleSelect={handleToggleSelectActive}
          onToggleMarkdownEditor={() => handleToggleEditor("markdown")}
          onToggleCodeEditor={() => handleToggleEditor("code")}
          onTagInChat={handleTagActiveInChat}
          onDelete={handleDeleteActive}
          onAddBelow={handleAddBelow}
          onMoveUp={() => handleMove(-1)}
          onMoveDown={() => handleMove(1)}
        />
      )}

      <div
        className={`${styles.toast} ${toast ? styles.toastVisible : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast ?? ""}
      </div>
    </>
  );
}
