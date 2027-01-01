import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject
} from "react";
import {
  AddBoxIcon,
  AtTagIcon,
  CaretDownIcon,
  CaretUpIcon,
  CheckIcon,
  CodeSlashIcon,
  DeleteSolidIcon,
  EditIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import type { InlineEditorMode } from "./QuizCard";
import styles from "./FloatingBar.module.css";

interface FloatingBarProps {
  stageRef: RefObject<HTMLElement | null>;
  workspaceRef: RefObject<HTMLElement | null>;
  activeBlockId: string | null;
  activeIndex: number;
  totalBlocks: number;
  isSelected: boolean;
  editorMode: InlineEditorMode;
  onToggleSelect: () => void;
  onToggleMarkdownEditor: () => void;
  onToggleCodeEditor: () => void;
  onTagInChat: () => void;
  onDelete: () => void;
  onAddBelow: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export function FloatingBar({
  stageRef,
  workspaceRef,
  activeBlockId,
  activeIndex,
  totalBlocks,
  isSelected,
  editorMode,
  onToggleSelect,
  onToggleMarkdownEditor,
  onToggleCodeEditor,
  onTagInChat,
  onDelete,
  onAddBelow,
  onMoveUp,
  onMoveDown
}: FloatingBarProps) {
  const tooltip = useTooltip();
  const barRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const [barTop, setBarTop] = useState(64);
  const [animating, setAnimating] = useState(false);
  const isCollapsed = !activeBlockId;

  const prevBlockIdRef = useRef<string | null>(null);
  const prevIndexRef = useRef<number>(activeIndex);
  const animTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const dragRef = useRef<{ startY: number; startScroll: number } | null>(null);
  const [draggingThumb, setDraggingThumb] = useState(false);

  const syncScrollbar = useCallback(() => {
    const workspace = workspaceRef.current;
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!workspace || !rail || !thumb) {
      return;
    }

    const scrollHeight = workspace.scrollHeight;
    const clientHeight = workspace.clientHeight;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const railHeight = rail.clientHeight;

    if (maxScroll <= 1 || railHeight <= 0) {
      thumb.style.opacity = "0";
      return;
    }

    thumb.style.opacity = "1";
    const ratio = clientHeight / scrollHeight;
    const thumbHeight = Math.max(36, Math.round(railHeight * ratio));
    const maxThumbTop = Math.max(0, railHeight - thumbHeight);
    const thumbTop = Math.round((workspace.scrollTop / maxScroll) * maxThumbTop);

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
  }, [workspaceRef]);

  const syncPosition = useCallback(
    (shouldAnimate: boolean) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        const stage = stageRef.current;
        const workspace = workspaceRef.current;
        const bar = barRef.current;
        if (!stage || !workspace || !bar || !activeBlockId) {
          syncScrollbar();
          return;
        }

        const safeId = CSS.escape(activeBlockId);
        const card = workspace.querySelector<HTMLElement>(`[data-block-id="${safeId}"]`);
        if (!card) {
          syncScrollbar();
          return;
        }

        const stageRect = stage.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const toolbarWrap = stage.querySelector<HTMLElement>("[data-toolbar-wrap]");
        const shell = stage.querySelector<HTMLElement>("[data-toolbar-shell]");
        const drawer = stage.querySelector<HTMLElement>("[data-toolbar-drawer]");
        const drawerOpen = Boolean(drawer && shell?.dataset.drawerOpen === "true");
        const toolbarBottom = toolbarWrap ? toolbarWrap.offsetHeight : 48;
        const minTop = drawerOpen
          ? toolbarBottom + (drawer?.offsetHeight ?? 0) + 12
          : toolbarBottom + 4;
        const barHeight = bar.offsetHeight || 320;
        const maxTop = Math.max(minTop, stage.clientHeight - barHeight - 8);
        const rawTop = cardRect.top - stageRect.top - 24;
        const clampedTop = Math.round(Math.max(minTop, Math.min(maxTop, rawTop)));

        if (shouldAnimate) {
          setAnimating(true);
          if (animTimerRef.current !== null) {
            window.clearTimeout(animTimerRef.current);
          }
          animTimerRef.current = window.setTimeout(() => setAnimating(false), 260);
        }

        setBarTop(clampedTop);
        syncScrollbar();
      });
    },
    [stageRef, workspaceRef, activeBlockId, syncScrollbar]
  );

  useLayoutEffect(() => {
    const switchedCard =
      prevBlockIdRef.current !== null && prevBlockIdRef.current !== activeBlockId;
    const movedOrder = prevIndexRef.current !== activeIndex;
    prevBlockIdRef.current = activeBlockId;
    prevIndexRef.current = activeIndex;
    syncPosition(switchedCard || movedOrder);
  }, [activeBlockId, activeIndex, totalBlocks, editorMode, syncPosition]);

  useEffect(() => {
    const workspace = workspaceRef.current;
    const stage = stageRef.current;
    if (!workspace || !stage) {
      return;
    }

    const onScroll = () => syncPosition(false);
    const onResize = () => syncPosition(false);
    const onDrawerToggle = () => syncPosition(true);
    workspace.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("rilet:toolbar-drawer-toggle", onDrawerToggle);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => syncPosition(false));
      resizeObserver.observe(stage);
      resizeObserver.observe(workspace);
    }

    return () => {
      workspace.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("rilet:toolbar-drawer-toggle", onDrawerToggle);
      resizeObserver?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (animTimerRef.current !== null) {
        window.clearTimeout(animTimerRef.current);
      }
    };
  }, [stageRef, workspaceRef, syncPosition]);

  const onRailPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const workspace = workspaceRef.current;
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!workspace || !rail || !thumb) {
      return;
    }
    const maxScroll = Math.max(0, workspace.scrollHeight - workspace.clientHeight);
    if (maxScroll <= 0) {
      return;
    }
    if (event.target === thumb) {
      dragRef.current = { startY: event.clientY, startScroll: workspace.scrollTop };
      setDraggingThumb(true);
      rail.setPointerCapture(event.pointerId);
      return;
    }
    const rect = rail.getBoundingClientRect();
    const thumbHeight = thumb.offsetHeight || 36;
    const targetTop = Math.max(
      0,
      Math.min(rect.height - thumbHeight, event.clientY - rect.top - thumbHeight / 2)
    );
    const maxThumbTop = Math.max(1, rect.height - thumbHeight);
    workspace.scrollTop = (targetTop / maxThumbTop) * maxScroll;
  };

  const onRailPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const workspace = workspaceRef.current;
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!dragRef.current || !workspace || !rail || !thumb) {
      return;
    }
    const maxScroll = Math.max(0, workspace.scrollHeight - workspace.clientHeight);
    const maxThumbTop = Math.max(1, rail.clientHeight - (thumb.offsetHeight || 36));
    const deltaY = event.clientY - dragRef.current.startY;
    workspace.scrollTop = dragRef.current.startScroll + (deltaY / maxThumbTop) * maxScroll;
  };

  const onRailPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) {
      return;
    }
    dragRef.current = null;
    setDraggingThumb(false);
    try {
      railRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      void 0;
    }
  };

  const bindTip = (text: string) => ({
    onMouseEnter: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (!event.currentTarget.disabled) {
        tooltip.show({ text, anchor: event.currentTarget, preferred: "left" });
      }
    },
    onMouseLeave: tooltip.hide
  });

  const barClassName = [
    styles.floatingBar,
    animating ? styles.floatingBarAnimating : "",
    isCollapsed ? styles.isCollapsed : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div className={styles.railLine} aria-hidden="true" />
      <aside
        ref={barRef}
        className={barClassName}
        aria-label="Selected card actions"
        style={{ transform: `translate3d(0, ${barTop}px, 0)` }}
      >
        <div className={styles.tab}>
          <svg className={`${styles.shoulder} ${styles.shoulderTop}`} viewBox="0 0 44 48" aria-hidden="true">
            <path className={styles.shoulderFill} d="M44 0 C44 20 0.5 22 0.5 48 L44 48 Z" />
            <path className={styles.shoulderStroke} d="M44 0 C44 20 0.5 22 0.5 48" />
          </svg>

          <div className={styles.body}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSelect}`}
              aria-label="Select card"
              aria-pressed={isSelected}
              onClick={onToggleSelect}
              {...bindTip("Select card")}
            >
              <span className={styles.checkBox} aria-hidden="true">
                <CheckIcon size={11} />
              </span>
            </button>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnEdit} ${
                editorMode === "markdown" ? styles.btnActive : ""
              }`}
              aria-label="Edit markdown text"
              onClick={onToggleMarkdownEditor}
              {...bindTip("Edit markdown")}
            >
              <EditIcon size={15} />
            </button>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnCode} ${
                editorMode === "code" ? styles.btnActive : ""
              }`}
              aria-label="Edit HTML code"
              onClick={onToggleCodeEditor}
              {...bindTip("Edit HTML code")}
            >
              <CodeSlashIcon size={16} />
            </button>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnTag}`}
              aria-label="Tag card in AI chat"
              onClick={onTagInChat}
              {...bindTip("Tag in AI chat")}
            >
              <AtTagIcon size={15} />
            </button>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnDelete}`}
              aria-label="Delete card"
              disabled={totalBlocks <= 1}
              onClick={onDelete}
              {...bindTip("Delete card")}
            >
              <DeleteSolidIcon size={15} />
            </button>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnAdd}`}
              aria-label="Add card below"
              onClick={onAddBelow}
              {...bindTip("Add card below")}
            >
              <AddBoxIcon size={16} />
            </button>
          </div>

          <svg className={`${styles.shoulder} ${styles.shoulderBottom}`} viewBox="0 0 44 40" aria-hidden="true">
            <path className={styles.shoulderFill} d="M0.5 0 C0.5 18 44 18 44 40 L44 0 Z" />
            <path className={styles.shoulderStroke} d="M0.5 0 C0.5 18 44 18 44 40" />
          </svg>
        </div>

        <div className={styles.movePill} role="group" aria-label="Move card">
          <button
            type="button"
            className={`${styles.btn} ${styles.btnUp}`}
            aria-label="Move card up"
            disabled={activeIndex <= 0}
            onClick={onMoveUp}
            {...bindTip("Move up")}
          >
            <CaretUpIcon size={18} />
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnDown}`}
            aria-label="Move card down"
            disabled={activeIndex < 0 || activeIndex >= totalBlocks - 1}
            onClick={onMoveDown}
            {...bindTip("Move down")}
          >
            <CaretDownIcon size={18} />
          </button>
        </div>
      </aside>

      <div
        ref={railRef}
        className={`${styles.scrollRail} ${draggingThumb ? styles.scrollRailDragging : ""}`}
        role="scrollbar"
        aria-orientation="vertical"
        aria-controls="quizWorkspace"
        aria-label="Workspace scroll bar"
        onPointerDown={onRailPointerDown}
        onPointerMove={onRailPointerMove}
        onPointerUp={onRailPointerUp}
      >
        <div ref={thumbRef} className={styles.scrollThumb} />
      </div>
    </>
  );
}
