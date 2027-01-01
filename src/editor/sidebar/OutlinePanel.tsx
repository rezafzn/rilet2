import { useMemo, useRef, useState } from "react";
import {
  ChevronsUpDownIcon,
  CloseIcon,
  LayersIcon,
  SearchIcon,
  SparklesIcon,
  TerminalIcon,
  TriangleIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { OUTLINE_TREE, type OutlineIconKind, type OutlineNode } from "./data";
import { useHorizontalTreeScroller } from "./useHorizontalTreeScroller";
import styles from "./Sidebar.module.css";

interface OutlinePanelProps {
  active: boolean;
  nodes?: OutlineNode[] | undefined;
  activeNodeId?: string | null | undefined;
  onSelectNode?: ((id: string) => void) | undefined;
}

function collectBranchIds(nodes: OutlineNode[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      ids.push(node.id, ...collectBranchIds(node.children));
    }
  }
  return ids;
}

function filterTree(nodes: OutlineNode[], query: string): OutlineNode[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return nodes;
  }
  const result: OutlineNode[] = [];
  for (const node of nodes) {
    const labelMatches = node.label.toLowerCase().includes(trimmed);
    const filteredChildren = node.children ? filterTree(node.children, trimmed) : [];
    if (labelMatches || filteredChildren.length > 0) {
      result.push({
        ...node,
        children: labelMatches ? node.children ?? [] : filteredChildren
      });
    }
  }
  return result;
}

function renderLeafIcon(icon?: OutlineIconKind) {
  if (icon === "layers") {
    return <LayersIcon size={14} />;
  }
  if (icon === "sparkles") {
    return <SparklesIcon size={14} />;
  }
  return <TerminalIcon size={14} />;
}

export function OutlinePanel({
  active,
  nodes,
  activeNodeId,
  onSelectNode
}: OutlinePanelProps) {
  const sourceNodes = nodes && nodes.length > 0 ? nodes : OUTLINE_TREE;
  const tooltip = useTooltip();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const treeRef = useRef<HTMLUListElement | null>(null);
  const [query, setQuery] = useState("");
  const [localActiveId, setLocalActiveId] = useState("components");
  const currentActiveId = activeNodeId ?? localActiveId;
  const [scrolled, setScrolled] = useState(false);
  const allBranchIds = useMemo(() => collectBranchIds(sourceNodes), [sourceNodes]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const id of allBranchIds) {
      map[id] = true;
    }
    return map;
  });

  const filtered = useMemo(() => filterTree(sourceNodes, query), [sourceNodes, query]);
  const allExpanded = allBranchIds.every((id) => expanded[id] !== false);

  useHorizontalTreeScroller(
    scrollRef,
    treeRef,
    { row: styles.treeRow ?? "", label: styles.treeLabel ?? "", panel: styles.treePanel ?? "" },
    [active, expanded, query, filtered]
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

  const toggleBranch = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: prev[id] === false }));
  };

  const toggleAll = () => {
    const nextValue = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const id of allBranchIds) {
      next[id] = nextValue;
    }
    setExpanded(next);
  };

  const renderNode = (node: OutlineNode, isRoot: boolean) => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isSearching = query.trim().length > 0;
    const isOpen = isSearching ? true : expanded[node.id] !== false;

    if (hasChildren && node.children) {
      return (
        <li key={node.id} className={isRoot ? styles.treeRoot : styles.treeItem}>
          <button
            type="button"
            className={`${styles.treeRow} ${isRoot ? "" : styles.treeRowBranch}`}
            aria-expanded={isOpen}
            aria-controls={`outline-panel-${node.id}`}
            onClick={() => toggleBranch(node.id)}
            onMouseEnter={(event) => showRowTooltip(event.currentTarget, node.label, 500)}
            onMouseLeave={tooltip.hide}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) {
                showRowTooltip(event.currentTarget, node.label, 0);
              }
            }}
            onBlur={tooltip.hide}
          >
            <span className={`${styles.treeSlot} ${styles.treeTriangle}`} aria-hidden="true">
              <TriangleIcon />
            </span>
            <span className={styles.treeLabel}>{node.label}</span>
            <span className={styles.countPill} aria-hidden="true">
              {node.children.length}
            </span>
          </button>

          <div
            className={styles.treePanel}
            id={`outline-panel-${node.id}`}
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

    return (
      <li key={node.id} className={isRoot ? styles.treeRoot : styles.treeItem}>
        <a
          href={node.href ?? `#${node.id}`}
          className={styles.treeRow}
          aria-current={currentActiveId === node.id ? "page" : undefined}
          onClick={(event) => {
            event.preventDefault();
            setLocalActiveId(node.id);
            onSelectNode?.(node.id);
          }}
          onMouseEnter={(event) => showRowTooltip(event.currentTarget, node.label, 500)}
          onMouseLeave={tooltip.hide}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) {
              showRowTooltip(event.currentTarget, node.label, 0);
            }
          }}
          onBlur={tooltip.hide}
        >
          <span className={styles.treeSlot} aria-hidden="true">
            {renderLeafIcon(node.icon)}
          </span>
          <span className={styles.treeLabel}>{node.label}</span>
        </a>
      </li>
    );
  };

  return (
    <section
      className={styles.panel}
      id="panel-outline-view"
      role="tabpanel"
      aria-labelledby="tab-outline"
      hidden={!active}
    >
      <header className={styles.cardHeader}>
        <div className={styles.panelTitle}>
          <span>Outline</span>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label={allExpanded ? "Collapse all sections" : "Expand all sections"}
            onClick={toggleAll}
          >
            <ChevronsUpDownIcon size={14} />
          </button>
        </div>
      </header>

      <div className={`${styles.searchBar} ${scrolled ? styles.isElevated : ""}`}>
        <label className={styles.searchBox} aria-label="Search outline">
          <SearchIcon className={styles.searchIcon} size={14} />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter outline..."
            autoComplete="off"
          />
          {query.length > 0 && (
            <button
              type="button"
              className={styles.searchClear}
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <CloseIcon size={12} />
            </button>
          )}
        </label>
      </div>

      <div
        ref={scrollRef}
        className={`${styles.cardBody} ${styles.outlineTree}`}
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 2)}
      >
        {filtered.length > 0 ? (
          <ul ref={treeRef} className={styles.treeList}>
            {filtered.map((node) => renderNode(node, true))}
          </ul>
        ) : (
          <p className={styles.outlineEmpty}>No matching items</p>
        )}
      </div>
    </section>
  );
}
