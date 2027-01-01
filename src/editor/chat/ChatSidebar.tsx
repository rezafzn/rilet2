import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent
} from "react";
import {
  ArchiveIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  ForkIcon,
  MicIcon,
  MoreVerticalIcon,
  PanelRightIcon,
  PinIcon,
  PlusIcon,
  RegenerateIcon,
  RenameIcon,
  SearchIcon,
  SparklesIcon,
  SplitIcon,
  UndoIcon,
  UnreadIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { CHAT_EFFORTS, CHAT_MODELS, CHAT_THREADS, INITIAL_CODE_SNIPPET } from "./data";
import {
  normalizeSegments,
  segmentsHaveContent,
  type ChatSegment,
  type TaggedCard,
  type TagRequest
} from "./segments";
import styles from "./ChatSidebar.module.css";

export type { TaggedCard, TagRequest };

interface ChatSidebarProps {
  startEmpty?: boolean;
  collapsed: boolean;
  onCollapse: () => void;
  tagRequest?: TagRequest | null | undefined;
  focusComposerNonce?: number | undefined;
}

interface ExtraMessage {
  id: string;
  role: "user" | "assistant";
  segments: ChatSegment[];
  time: string;
}

const DEFAULT_WIDTH = 300;
const MIN_WIDTH = 260;
const MAX_WIDTH = 480;

function readSegmentsFromNode(root: HTMLElement): ChatSegment[] {
  const result: ChatSegment[] = [];

  const visit = (node: ChildNode, isBlockChild: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      result.push({ type: "text", text: node.textContent ?? "" });
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }

    const element = node as HTMLElement;
    const tagId = element.dataset.tagId;
    if (tagId) {
      const tagTitle = element.dataset.tagTitle;
      result.push(
        tagTitle
          ? { type: "card", id: tagId, label: element.dataset.tagLabel ?? "", title: tagTitle }
          : { type: "card", id: tagId, label: element.dataset.tagLabel ?? "" }
      );
      return;
    }

    if (element.tagName === "BR") {
      result.push({ type: "text", text: "\n" });
      return;
    }

    const isBlock = element.tagName === "DIV" || element.tagName === "P";
    if (isBlock && isBlockChild) {
      result.push({ type: "text", text: "\n" });
    }

    element.childNodes.forEach((child, index) => {
      visit(child, index > 0);
    });
  };

  root.childNodes.forEach((child, index) => {
    visit(child, index > 0);
  });

  return normalizeSegments(result);
}

function createTagChipElement(card: TaggedCard): HTMLSpanElement {
  const tooltip = card.title ?? card.label;
  const chip = document.createElement("span");
  chip.className = styles.inlineTag ?? "";
  chip.contentEditable = "false";
  chip.dataset.tagId = card.id;
  chip.dataset.tagLabel = card.label;
  chip.dataset.tagTitle = tooltip;
  chip.title = tooltip;

  const label = document.createElement("span");
  label.className = styles.inlineTagLabel ?? "";
  label.textContent = card.label;

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = styles.inlineTagRemove ?? "";
  removeBtn.dataset.tagRemove = "true";
  removeBtn.setAttribute("aria-label", `Remove tagged card ${tooltip}`);
  removeBtn.textContent = "×";

  chip.append(label, removeBtn);
  return chip;
}

export function ChatSidebar({
  startEmpty = false,
  collapsed,
  onCollapse,
  tagRequest = null,
  focusComposerNonce = 0
}: ChatSidebarProps) {
  const tooltip = useTooltip();
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [resizing, setResizing] = useState(false);
  const dragStartRef = useRef<{ x: number; width: number } | null>(null);

  const [title, setTitle] = useState(startEmpty ? "New chat" : "Tree elbow polish");
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState(title);
  const [isPinned, setIsPinned] = useState(false);
  const [isUnread, setIsUnread] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewThread, setIsNewThread] = useState(startEmpty);
  const [headerElevated, setHeaderElevated] = useState(false);

  const [hasContent, setHasContent] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [model, setModel] = useState<(typeof CHAT_MODELS)[number]>("Rilet Pro");
  const [effort, setEffort] = useState<(typeof CHAT_EFFORTS)[number]>("Medium");
  const [openComposerPopover, setOpenComposerPopover] = useState<"model" | "effort" | null>(null);
  const [recording, setRecording] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [extraMessages, setExtraMessages] = useState<ExtraMessage[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const menuWrapRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastTagNonceRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const syncComposerState = useCallback(() => {
    const editor = inputRef.current;
    if (!editor) {
      setHasContent(false);
      return;
    }
    const hasTag = editor.querySelector("[data-tag-id]") !== null;
    const rawText = editor.textContent ?? "";
    if (!hasTag && rawText.length === 0) {
      editor.innerHTML = "";
    }
    setHasContent(hasTag || rawText.trim().length > 0);
  }, []);

  const saveSelection = useCallback(() => {
    const editor = inputRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) {
      return;
    }
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  }, []);

  const placeCaretAfter = useCallback((node: Node) => {
    const selection = window.getSelection();
    if (!selection) {
      return;
    }
    const range = document.createRange();
    range.setStartAfter(node);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
    savedRangeRef.current = range.cloneRange();
  }, []);

  useEffect(() => {
    if (focusComposerNonce > 0 && !collapsed) {
      inputRef.current?.focus();
    }
  }, [focusComposerNonce, collapsed]);

  useEffect(() => {
    if (!tagRequest || tagRequest.nonce <= lastTagNonceRef.current) {
      return;
    }
    const editor = inputRef.current;
    if (!editor) {
      return;
    }
    lastTagNonceRef.current = tagRequest.nonce;

    editor.focus();
    const selection = window.getSelection();
    let range = savedRangeRef.current;
    if (!range || !editor.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }

    range.deleteContents();
    const chip = createTagChipElement(tagRequest.card);
    const trailingSpace = document.createTextNode(" ");

    const fragment = document.createDocumentFragment();
    const needsLeadingSpace =
      range.startContainer.nodeType === Node.TEXT_NODE &&
      range.startOffset > 0 &&
      !/\s$/.test((range.startContainer.textContent ?? "").slice(0, range.startOffset));
    if (needsLeadingSpace) {
      fragment.append(document.createTextNode(" "));
    }
    fragment.append(chip, trailingSpace);
    range.insertNode(fragment);

    if (selection) {
      placeCaretAfter(trailingSpace);
    }
    syncComposerState();
  }, [tagRequest, placeCaretAfter, syncComposerState]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1600);
  }, []);

  const clampWidth = useCallback((value: number) => {
    const maxAllowed = Math.min(MAX_WIDTH, window.innerWidth);
    return Math.max(MIN_WIDTH, Math.min(maxAllowed, Math.round(value)));
  }, []);

  useEffect(() => {
    if (!resizing) {
      return;
    }
    document.body.classList.add("is-resizing");

    const onMove = (event: globalThis.PointerEvent) => {
      if (!dragStartRef.current) {
        return;
      }
      setWidth(clampWidth(dragStartRef.current.width + (dragStartRef.current.x - event.clientX)));
    };

    const onUp = () => {
      dragStartRef.current = null;
      setResizing(false);
      document.body.classList.remove("is-resizing");
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      document.body.classList.remove("is-resizing");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [resizing, clampWidth]);

  useEffect(() => {
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (menuOpen && menuWrapRef.current && !menuWrapRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (openComposerPopover && composerRef.current && !composerRef.current.contains(target)) {
        setOpenComposerPopover(null);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setOpenComposerPopover(null);
        setIsRenaming(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, openComposerPopover]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return CHAT_THREADS;
    }
    return CHAT_THREADS.filter((thread) => thread.title.toLowerCase().includes(q));
  }, [searchQuery]);

  const onHandlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragStartRef.current = { x: event.clientX, width };
    setResizing(true);
  };

  const onHandleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 32 : 12;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setWidth((prev) => clampWidth(prev + step));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setWidth((prev) => clampWidth(prev - step));
    } else if (event.key === "Home") {
      event.preventDefault();
      setWidth(MIN_WIDTH);
    } else if (event.key === "End") {
      event.preventDefault();
      setWidth(clampWidth(MAX_WIDTH));
    }
  };

  const commitRename = () => {
    const next = renameDraft.trim();
    if (next) {
      setTitle(next);
    }
    setIsRenaming(false);
  };

  const handleComposerPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    if (!text) {
      return;
    }
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return;
    }
    const range = selection.getRangeAt(0);
    range.deleteContents();
    const textNode = document.createTextNode(text);
    range.insertNode(textNode);
    placeCaretAfter(textNode);
    syncComposerState();
  };

  const handleComposerClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const removeButton = target.closest("[data-tag-remove]");
    if (removeButton) {
      event.preventDefault();
      event.stopPropagation();
      const chip = removeButton.closest("[data-tag-id]");
      if (chip) {
        chip.remove();
        syncComposerState();
        inputRef.current?.focus();
      }
      return;
    }
    saveSelection();
  };

  const handleSend = () => {
    const editor = inputRef.current;
    const segments = editor ? readSegmentsFromNode(editor) : [];
    if (!segmentsHaveContent(segments) && attachments.length === 0) {
      return;
    }
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const finalSegments: ChatSegment[] = [...segments];
    if (attachments.length > 0) {
      const prefix = finalSegments.length > 0 ? " " : "";
      finalSegments.push({
        type: "text",
        text: `${prefix}Attached ${attachments.join(", ")}`
      });
    }

    setExtraMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now().toString(36)}`,
        role: "user",
        segments: finalSegments,
        time
      }
    ]);
    if (editor) {
      editor.innerHTML = "";
    }
    savedRangeRef.current = null;
    setHasContent(false);
    setAttachments([]);
    showToast("Message queued");
    requestAnimationFrame(() => {
      if (bodyRef.current) {
        bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      }
    });
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(INITIAL_CODE_SNIPPET);
    } catch {
      void 0;
    }
    setCodeCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCodeCopied(false), 1400);
  };

  const shellClasses = [
    styles.shell,
    resizing ? styles.isResizingShell : "",
    collapsed ? styles.isCollapsed : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside
      className={shellClasses}
      style={{ width: `${width}px` }}
      aria-label="AI Chat sidebar"
      inert={collapsed}
    >
      <div
        className={`${styles.resizeHandle} ${resizing ? styles.isResizingHandle : ""}`}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize AI chat sidebar"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={width}
        tabIndex={0}
        onPointerDown={onHandlePointerDown}
        onDoubleClick={() => setWidth(DEFAULT_WIDTH)}
        onKeyDown={onHandleKeyDown}
      />

      <header className={`${styles.header} ${headerElevated ? styles.isElevated : ""}`}>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Collapse AI chat sidebar"
          onClick={onCollapse}
        >
          <PanelRightIcon size={15} />
        </button>

        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Search previous chats"
          aria-expanded={searchOpen}
          aria-controls="chatSearchPanel"
          onClick={() => setSearchOpen((prev) => !prev)}
        >
          <SearchIcon size={15} />
        </button>

        <div className={styles.titleWrap}>
          {isPinned && (
            <span className={styles.pinDot} aria-hidden="true">
              <PinIcon size={12} />
            </span>
          )}
          {isUnread && <span className={styles.unreadDot} aria-hidden="true" />}
          {isRenaming ? (
            <input
              type="text"
              className={styles.titleInput}
              value={renameDraft}
              autoFocus
              aria-label="Rename chat"
              onChange={(event) => setRenameDraft(event.target.value)}
              onBlur={commitRename}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  commitRename();
                }
              }}
            />
          ) : (
            <h2 className={styles.title}>{title}</h2>
          )}
        </div>

        <div className={styles.headerActions}>
          <div className={styles.menuWrap} ref={menuWrapRef}>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Chat options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <MoreVerticalIcon size={15} />
            </button>

            {menuOpen && (
              <div className={styles.menu} role="menu">
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setRenameDraft(title);
                    setIsRenaming(true);
                  }}
                >
                  <RenameIcon size={14} />
                  <span>Rename</span>
                </button>
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsPinned((prev) => !prev);
                    showToast(!isPinned ? "Chat pinned" : "Chat unpinned");
                  }}
                >
                  <PinIcon size={14} />
                  <span>{isPinned ? "Unpin" : "Pin"}</span>
                </button>
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsUnread((prev) => !prev);
                  }}
                >
                  <UnreadIcon size={14} />
                  <span>{isUnread ? "Mark read" : "Mark unread"}</span>
                </button>
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Chat archived");
                  }}
                >
                  <ArchiveIcon size={14} />
                  <span>Archive</span>
                </button>

                <div className={styles.menuDivider} role="separator" />

                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Split chat ready");
                  }}
                >
                  <SplitIcon size={14} />
                  <span>Split chat</span>
                </button>

                <div className={styles.menuDivider} role="separator" />

                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Thread copied");
                  }}
                >
                  <CopyIcon size={14} />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    showToast("Forked new thread");
                  }}
                >
                  <ForkIcon size={14} />
                  <span>Fork</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={styles.iconBtn}
            aria-label="New chat"
            onClick={() => {
              setTitle("New chat");
              setIsNewThread(true);
              setExtraMessages([]);
              setSearchOpen(false);
              showToast("Started new chat");
            }}
          >
            <PlusIcon size={16} />
          </button>
        </div>
      </header>

      <div
        className={`${styles.searchPanel} ${searchOpen ? styles.searchPanelOpen : ""}`}
        id="chatSearchPanel"
        inert={!searchOpen}
      >
        <div className={styles.searchPanelInner}>
          <div className={styles.searchPanelContent}>
            <label className={styles.searchBox} aria-label="Search previous chats">
              <SearchIcon className={styles.searchIcon} size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search previous chats..."
                autoComplete="off"
              />
            </label>
            <ul className={styles.historyList}>
              {filteredThreads.map((thread) => (
                <li key={thread.id}>
                  <button
                    type="button"
                    className={`${styles.historyItem} ${title === thread.title ? styles.historyItemActive : ""}`}
                    onClick={() => {
                      setTitle(thread.title);
                      setIsNewThread(false);
                      setSearchOpen(false);
                    }}
                  >
                    <span>{thread.title}</span>
                    <span className={styles.historyTime}>{thread.time}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div
        ref={bodyRef}
        className={styles.body}
        onScroll={(event) => setHeaderElevated(event.currentTarget.scrollTop > 2)}
      >
        {isNewThread && extraMessages.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon} aria-hidden="true">
              <SparklesIcon size={18} />
            </div>
            <p className={styles.emptyTitle}>Start a new conversation</p>
            <p className={styles.emptyDesc}>
              Ask about your outline, rewrite lesson blocks, or refine quiz items.
            </p>
          </div>
        ) : null}
        {!isNewThread && (
          <>
            <div className={styles.dateDivider}>Today</div>

            <div className={`${styles.msg} ${styles.msgUser}`}>
              <div className={styles.bubble}>
                <div className={styles.quote}>
                  <span className={styles.quoteLabel}>Quoted · History Inspector</span>
                  Anchored each curved elbow to a 21px drop with an 8px radius so vertical stems terminate cleanly.
                </div>
                <p>
                  Can you adjust this connector CSS so it snaps cleanly to a <code>20px</code> drop on commit rows?
                </p>
              </div>
              <div className={styles.msgMeta}>
                <span>You · 00:19</span>
                <div className={styles.msgActions}>
                  <button
                    type="button"
                    className={styles.msgAction}
                    aria-label="Undo from this point"
                    onClick={() => showToast("Reverted to checkpoint")}
                    onMouseEnter={(event) =>
                      tooltip.show({ text: "Undo from this point", anchor: event.currentTarget, preferred: "top" })
                    }
                    onMouseLeave={tooltip.hide}
                  >
                    <UndoIcon size={12} />
                  </button>
                </div>
              </div>
            </div>

            <div className={`${styles.msg} ${styles.msgAssistant}`}>
              <div className={styles.md}>
                <h4>Connector Alignment Summary</h4>
                <p>
                  To keep the curved elbow tangent aligned across both <strong>Outline</strong> and{" "}
                  <strong>History</strong> rows, match the drop height to the dot center:
                </p>
                <ul>
                  <li>
                    Set <code>.tree-item::before</code> height to <code>20px</code> with{" "}
                    <code>border-bottom-left-radius: 8px</code>.
                  </li>
                  <li>
                    Start the vertical continuation stem (<code>::after</code>) at <code>top: 12px</code> so it meets
                    the curve with zero double-pixel overlap.
                  </li>
                  <li>
                    Keep <code>.tree-row--commit .tree-slot</code> at <code>height: 20px</code> so node dots sit
                    optically centered on line one.
                  </li>
                </ul>
                <hr />
                <p>Here is the drop-in snippet:</p>
              </div>

              <div className={styles.codeBlock}>
                <div className={styles.codeHead}>
                  <span className={styles.codeLang}>css</span>
                  <button
                    type="button"
                    className={`${styles.codeCopy} ${codeCopied ? styles.codeCopied : ""}`}
                    onClick={handleCopyCode}
                  >
                    {codeCopied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                    <span>{codeCopied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre>
                  <code>{INITIAL_CODE_SNIPPET}</code>
                </pre>
              </div>

              <div className={styles.md}>
                <ol>
                  <li>Test on a nested merged branch first.</li>
                  <li>Confirm no sub-pixel gap appears at 125% zoom.</li>
                </ol>
              </div>

              <div className={styles.msgMeta}>
                <span>Rilet AI · 00:19</span>
                <div className={styles.msgActions}>
                  <button
                    type="button"
                    className={styles.msgAction}
                    aria-label="Copy message"
                    onClick={() => showToast("Message copied")}
                  >
                    <CopyIcon size={12} />
                  </button>
                  <button
                    type="button"
                    className={styles.msgAction}
                    aria-label="Regenerate response"
                    onClick={() => showToast("Regenerate queued")}
                  >
                    <RegenerateIcon size={12} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
        {extraMessages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.msg} ${msg.role === "user" ? styles.msgUser : styles.msgAssistant}`}
          >
            <div className={styles.bubble}>
              <p className={styles.msgText}>
                {msg.segments.map((segment, index) =>
                  segment.type === "card" ? (
                    <span
                      key={`${segment.id}-${index}`}
                      className={styles.inlineCardTag}
                      title={segment.title ?? segment.label}
                    >
                      <span className={styles.inlineCardTagLabel}>{segment.label}</span>
                    </span>
                  ) : (
                    <span key={`t-${index}`}>{segment.text}</span>
                  )
                )}
              </p>
            </div>
            <div className={styles.msgMeta}>
              <span>{msg.role === "user" ? `You · ${msg.time}` : `Rilet AI · ${msg.time}`}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.composerWrap} ref={composerRef}>
        <div
          className={`${styles.toast} ${toast ? styles.toastVisible : ""}`}
          role="status"
          aria-live="polite"
        >
          {toast ?? ""}
        </div>

        <div className={styles.composer}>
          {attachments.length > 0 && (
            <div className={styles.attachments}>
              {attachments.map((name, index) => (
                <span key={`${name}-${index}`} className={styles.chip}>
                  <span>{name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={() =>
                      setAttachments((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <div
            ref={inputRef}
            className={styles.composerInput}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Message AI chat"
            data-placeholder="Ask AI anything about this lesson..."
            onInput={() => {
              syncComposerState();
              saveSelection();
            }}
            onKeyUp={saveSelection}
            onMouseUp={saveSelection}
            onBlur={saveSelection}
            onClick={handleComposerClick}
            onPaste={handleComposerPaste}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                handleSend();
              }
            }}
          />

          <div className={styles.composerBar}>
            <div className={styles.composerLeft}>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Add attachment"
                onClick={() => {
                  setAttachments((prev) => [...prev, `attachment-${prev.length + 1}.pdf`]);
                }}
              >
                <PlusIcon size={15} />
              </button>

              <div className={styles.pillWrap}>
                <button
                  type="button"
                  className={styles.pill}
                  aria-haspopup="listbox"
                  aria-expanded={openComposerPopover === "model"}
                  onClick={() =>
                    setOpenComposerPopover((prev) => (prev === "model" ? null : "model"))
                  }
                >
                  <span>{model}</span>
                  <ChevronDownIcon size={10} />
                </button>
                {openComposerPopover === "model" && (
                  <div className={styles.popover} role="listbox" aria-label="Select model">
                    {CHAT_MODELS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`${styles.popoverOption} ${model === option ? styles.popoverOptionSelected : ""}`}
                        onClick={() => {
                          setModel(option);
                          setOpenComposerPopover(null);
                        }}
                      >
                        <span>{option}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.pillWrap}>
                <button
                  type="button"
                  className={styles.pill}
                  aria-haspopup="listbox"
                  aria-expanded={openComposerPopover === "effort"}
                  onClick={() =>
                    setOpenComposerPopover((prev) => (prev === "effort" ? null : "effort"))
                  }
                >
                  <span>{effort}</span>
                  <ChevronDownIcon size={10} />
                </button>
                {openComposerPopover === "effort" && (
                  <div className={styles.popover} role="listbox" aria-label="Select effort">
                    {CHAT_EFFORTS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`${styles.popoverOption} ${effort === option ? styles.popoverOptionSelected : ""}`}
                        onClick={() => {
                          setEffort(option);
                          setOpenComposerPopover(null);
                        }}
                      >
                        <span>{option}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.composerRight}>
              <button
                type="button"
                className={`${styles.iconBtn} ${recording ? styles.isRecording : ""}`}
                aria-label="Voice input"
                aria-pressed={recording}
                onClick={() => {
                  setRecording((prev) => !prev);
                  showToast(!recording ? "Listening..." : "Voice input stopped");
                }}
              >
                <MicIcon size={15} />
              </button>

              <button
                type="button"
                className={styles.sendBtn}
                aria-label="Send message"
                disabled={!hasContent && attachments.length === 0}
                onClick={handleSend}
              >
                <ArrowUpIcon size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
