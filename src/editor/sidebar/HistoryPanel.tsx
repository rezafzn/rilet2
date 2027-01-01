import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckIcon,
  ChevronsUpDownIcon,
  CopyIcon,
  GitBranchIcon,
  GitMergeIcon,
  TriangleIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import {
  COMMITS,
  HISTORY_TREE,
  type HistoryBranchNode,
  type HistoryTreeNode
} from "./data";
import { useHorizontalTreeScroller } from "./useHorizontalTreeScroller";
import styles from "./Sidebar.module.css";

interface HistoryPanelProps {
  active: boolean;
}

function collectBranches(node: HistoryBranchNode): Record<string, boolean> {
  const map: Record<string, boolean> = { [node.id]: node.defaultExpanded };
  for (const child of node.children) {
    if (child.kind === "branch") {
      Object.assign(map, collectBranches(child));
    }
  }
  return map;
}

function computeDiffBlocks(add: number, del: number): ("add" | "del" | "neutral")[] {
  const total = add + del;
  const blocks: ("add" | "del" | "neutral")[] = [];
  if (total === 0) {
    return ["neutral", "neutral", "neutral", "neutral", "neutral"];
  }
  const addCount = Math.min(5, Math.round((add / total) * 5));
  const delCount = Math.min(5 - addCount, Math.round((del / total) * 5));
  for (let i = 0; i < 5; i += 1) {
    if (i < addCount) {
      blocks.push("add");
    } else if (i < addCount + delCount) {
      blocks.push("del");
    } else {
      blocks.push("neutral");
    }
  }
  return blocks;
}

export function HistoryPanel({ active }: HistoryPanelProps) {
  const tooltip = useTooltip();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const treeRef = useRef<HTMLUListElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => collectBranches(HISTORY_TREE));
  const [selectedSha, setSelectedSha] = useState("a83f9c2");
  const [copied, setCopied] = useState(false);
  const [headerElevated, setHeaderElevated] = useState(false);
  const [inspectorElevated, setInspectorElevated] = useState(false);

  const selectedCommit = COMMITS[selectedSha] ?? COMMITS["a83f9c2"];
  const allBranchIds = useMemo(() => Object.keys(expanded), [expanded]);
  const allExpanded = allBranchIds.every((id) => expanded[id] !== false);

  useHorizontalTreeScroller(
    scrollRef,
    treeRef,
    {
      row: styles.treeRow ?? "",
      label: styles.treeLabel ?? "",
      panel: styles.treePanel ?? "",
      commitMeta: styles.commitMeta ?? ""
    },
    [active, expanded]
  );

  const showRowTooltip = (row: HTMLElement, text: string, delayMs: number) => {
    const label = row.querySelector(`.${styles.treeLabel}`);
    if (label instanceof HTMLElement) {
      tooltip.show(
        {
          text,
          anchor: label,
          preferred: "right",
          truncateOnly: true,
          clampContainer: scrollRef.current
        },
        delayMs
      );
    }
  };

  const updateScrollShadows = () => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    setHeaderElevated(el.scrollTop > 2);
    setInspectorElevated(el.scrollTop + el.clientHeight < el.scrollHeight - 2);
  };

  useEffect(() => {
    if (active) {
      updateScrollShadows();
    }
  }, [active, expanded]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const toggleAll = () => {
    const nextValue = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const id of allBranchIds) {
      next[id] = nextValue;
    }
    setExpanded(next);
  };

  const handleCopySha = async () => {
    if (!selectedCommit) {
      return;
    }
    try {
      await navigator.clipboard.writeText(selectedCommit.sha);
    } catch {
      void 0;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const renderNode = (node: HistoryTreeNode, isRoot: boolean) => {
    if (node.kind === "branch") {
      const isOpen = expanded[node.id] !== false;
      const itemClasses = [
        isRoot ? styles.treeRoot : styles.treeItem,
        !isRoot && node.tone === "open" ? styles.branchOpen : "",
        !isRoot && node.tone === "merged" ? styles.branchMerged : ""
      ]
        .filter(Boolean)
        .join(" ");

      const tagClass = [
        styles.branchTag,
        node.tagTone === "head" ? styles.branchTagHead : "",
        node.tagTone === "merged" ? styles.branchTagMerged : ""
      ]
        .filter(Boolean)
        .join(" ");

      return (
        <li key={node.id} className={itemClasses}>
          {!isRoot && node.tone === "open" && <span className={styles.branchJunction} aria-hidden="true" />}
          {!isRoot && node.tone === "merged" && (
            <span className={`${styles.branchJunction} ${styles.branchJunctionMerged}`} aria-hidden="true" />
          )}

          <button
            type="button"
            className={`${styles.treeRow} ${isRoot ? "" : styles.treeRowBranch}`}
            aria-expanded={isOpen}
            aria-controls={`history-panel-${node.id}`}
            onClick={() => setExpanded((prev) => ({ ...prev, [node.id]: prev[node.id] === false }))}
            onMouseEnter={(event) => showRowTooltip(event.currentTarget, node.name, 500)}
            onMouseLeave={tooltip.hide}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) {
                showRowTooltip(event.currentTarget, node.name, 0);
              }
            }}
            onBlur={tooltip.hide}
          >
            <span className={`${styles.treeSlot} ${styles.treeTriangle}`} aria-hidden="true">
              <TriangleIcon />
            </span>
            {node.showActiveDot && <span className={styles.branchDot} aria-hidden="true" />}
            <span className={styles.treeLabel}>{node.name}</span>
            <span className={tagClass}>{node.tag}</span>
            <span className={styles.countPill} aria-hidden="true">
              {node.children.length}
            </span>
          </button>

          <div
            className={styles.treePanel}
            id={`history-panel-${node.id}`}
            data-expanded={String(isOpen)}
            inert={!isOpen}
          >
            <div className={styles.treePanelInner}>
              <ul className={styles.treeChildren}>
                {node.children.map((child) => renderNode(child, false))}
              </ul>
            </div>
          </div>
        </li>
      );
    }

    const itemClasses = [
      styles.treeItem,
      node.isMergeCommit ? styles.mergeCommit : ""
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <li key={node.sha} className={itemClasses}>
        {node.isMergeCommit && (
          <span className={`${styles.branchJunction} ${styles.branchJunctionMergeIn}`} aria-hidden="true" />
        )}
        <button
          type="button"
          className={`${styles.treeRow} ${styles.treeRowCommit}`}
          aria-current={selectedSha === node.sha ? "page" : undefined}
          onClick={() => setSelectedSha(node.sha)}
          onMouseEnter={(event) => showRowTooltip(event.currentTarget, node.headline, 500)}
          onMouseLeave={tooltip.hide}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) {
              showRowTooltip(event.currentTarget, node.headline, 0);
            }
          }}
          onBlur={tooltip.hide}
        >
          <span className={styles.treeSlot} aria-hidden="true">
            {node.isMergeCommit ? (
              <GitMergeIcon size={14} />
            ) : (
              <span className={`${styles.nodeDot} ${node.isHead ? styles.nodeDotHead : ""}`} />
            )}
          </span>
          <span className={styles.commitBody}>
            <span className={styles.commitHead}>
              <span className={styles.treeLabel}>{node.headline}</span>
              <time className={styles.commitTime} dateTime={node.datetime}>
                {node.time}
              </time>
            </span>
            <span className={styles.commitMeta}>
              <code className={styles.commitSha}>{node.sha}</code>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <span className={styles.commitAuthor}>{node.author}</span>
              <span className={styles.diffStat} aria-label={`${node.add} additions, ${node.del} deletions`}>
                <span className={styles.diffAdd}>+{node.add}</span>
                <span className={styles.diffDel}>-{node.del}</span>
              </span>
            </span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <section
      className={styles.panel}
      id="panel-history-view"
      role="tabpanel"
      aria-labelledby="tab-history"
      hidden={!active}
    >
      <header className={`${styles.cardHeader} ${headerElevated ? styles.isElevated : ""}`}>
        <div className={styles.panelTitle}>
          <span>History</span>
        </div>

        <div className={styles.headerActions}>
          <span className={styles.syncPill} aria-label="2 commits ahead of origin">
            ↑ 2
          </span>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label={allExpanded ? "Collapse all branches" : "Expand all branches"}
            onClick={toggleAll}
          >
            <ChevronsUpDownIcon size={14} />
          </button>
        </div>
      </header>

      <div
        ref={scrollRef}
        className={`${styles.cardBody} ${styles.historyTree}`}
        onScroll={updateScrollShadows}
      >
        <ul ref={treeRef} className={styles.treeList}>
          {renderNode(HISTORY_TREE, true)}
        </ul>
      </div>

      {selectedCommit && (
        <section
          className={`${styles.cardInspector} ${inspectorElevated ? styles.inspectorElevated : ""}`}
          aria-label="Selected commit details"
          aria-live="polite"
        >
          <div className={styles.inspectorTop}>
            <span className={styles.inspectorBranch}>
              <GitBranchIcon size={12} />
              <span>{selectedCommit.branch}</span>
            </span>
            <button
              type="button"
              className={`${styles.copySha} ${copied ? styles.isCopied : ""}`}
              aria-label="Copy commit hash"
              onClick={handleCopySha}
            >
              {copied ? <CheckIcon size={11} /> : <CopyIcon size={11} />}
              <span>{copied ? "Copied" : selectedCommit.sha}</span>
            </button>
          </div>

          <p className={styles.inspectorTitle}>{selectedCommit.title}</p>
          <p className={styles.inspectorDesc}>{selectedCommit.desc}</p>

          <div className={styles.inspectorFooter}>
            <div className={styles.authorMeta}>
              <span className={styles.avatar} aria-hidden="true">
                {selectedCommit.initials}
              </span>
              <span>{selectedCommit.author}</span>
              <span className={styles.metaDot} aria-hidden="true">
                ·
              </span>
              <span className={styles.inspectorDate}>{selectedCommit.date}</span>
            </div>

            <div className={styles.diffSummary}>
              <span>{selectedCommit.files}</span>
              <span className={styles.inspectorDiffCounts} aria-hidden="true">
                <span className={styles.diffAdd}>+{selectedCommit.add}</span>
                <span className={styles.diffDel}>-{selectedCommit.del}</span>
              </span>
              <span className={styles.diffBlocks} aria-hidden="true">
                {computeDiffBlocks(selectedCommit.add, selectedCommit.del).map((kind, index) => (
                  <span
                    key={index}
                    className={`${styles.diffBlock} ${
                      kind === "add" ? styles.diffBlockAdd : kind === "del" ? styles.diffBlockDel : ""
                    }`}
                  />
                ))}
              </span>
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
