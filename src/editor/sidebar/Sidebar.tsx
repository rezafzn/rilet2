import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { EditIcon, FilesIcon, HistoryIcon, OutlineIcon } from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import type { OutlineNode } from "./data";
import { EditPanel } from "./EditPanel";
import { FilesPanel, type WorkspaceFileKey } from "./FilesPanel";
import { HistoryPanel } from "./HistoryPanel";
import { OutlinePanel } from "./OutlinePanel";
import styles from "./Sidebar.module.css";

export type SidebarTab = "outline" | "files" | "edit" | "history";

interface SidebarProps {
  outlineNodes?: OutlineNode[] | undefined;
  activeBlockId?: string | null | undefined;
  onSelectOutlineNode?: ((id: string) => void) | undefined;
  activeTab?: SidebarTab | undefined;
  onTabChange?: ((tab: SidebarTab) => void) | undefined;
  projectTitle?: string | undefined;
  activeFile?: WorkspaceFileKey | undefined;
  onSelectFile?: ((file: WorkspaceFileKey) => void) | undefined;
}

const DEFAULT_WIDTH = 321;
const MIN_WIDTH = 240;
const MAX_WIDTH = 640;

export function Sidebar({
  outlineNodes,
  activeBlockId,
  onSelectOutlineNode,
  activeTab: controlledTab,
  onTabChange,
  projectTitle = "Functions, Graphs & Interactive Proof",
  activeFile = "main",
  onSelectFile
}: SidebarProps = {}) {
  const tooltip = useTooltip();
  const [localTab, setLocalTab] = useState<SidebarTab>("outline");
  const activeTab = controlledTab ?? localTab;
  const setActiveTab = (tab: SidebarTab) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setLocalTab(tab);
    }
  };
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [resizing, setResizing] = useState(false);
  const dragStartRef = useRef<{ x: number; width: number } | null>(null);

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
      setWidth(clampWidth(dragStartRef.current.width + (event.clientX - dragStartRef.current.x)));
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

  const onHandlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragStartRef.current = { x: event.clientX, width };
    setResizing(true);
  };

  const onHandleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 32 : 12;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setWidth((prev) => clampWidth(prev + step));
    } else if (event.key === "ArrowLeft") {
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

  const tabs: { id: SidebarTab; label: string; icon: typeof OutlineIcon }[] = [
    { id: "outline", label: "Outline", icon: OutlineIcon },
    { id: "files", label: "Files", icon: FilesIcon },
    { id: "edit", label: "Edit", icon: EditIcon },
    { id: "history", label: "History", icon: HistoryIcon }
  ];

  return (
    <aside className={styles.shell} style={{ width: `${width}px` }} aria-label="Editor sidebar">
      <nav className={styles.iconRail} role="tablist" aria-orientation="vertical" aria-label="Sidebar views">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={styles.railBtn}
              role="tab"
              id={`tab-${tab.id}`}
              aria-controls={`panel-${tab.id}-view`}
              aria-selected={isSelected}
              aria-label={tab.label}
              onClick={() => {
                tooltip.hide();
                setActiveTab(tab.id);
              }}
              onMouseEnter={(event) => tooltip.show({ text: tab.label, anchor: event.currentTarget, preferred: "right" })}
              onMouseLeave={tooltip.hide}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </nav>

      <div className={styles.content}>
        <OutlinePanel
          active={activeTab === "outline"}
          nodes={outlineNodes}
          activeNodeId={activeBlockId}
          onSelectNode={onSelectOutlineNode}
        />
        <FilesPanel
          active={activeTab === "files"}
          projectTitle={projectTitle}
          activeFile={activeFile}
          onSelectFile={(file) => onSelectFile?.(file)}
        />
        <EditPanel active={activeTab === "edit"} />
        <HistoryPanel active={activeTab === "history"} />
      </div>

      <div
        className={`${styles.resizeHandle} ${resizing ? styles.isResizing : ""}`}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={width}
        tabIndex={0}
        onPointerDown={onHandlePointerDown}
        onDoubleClick={() => setWidth(DEFAULT_WIDTH)}
        onKeyDown={onHandleKeyDown}
      />
    </aside>
  );
}
