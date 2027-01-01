import { useEffect, useMemo, useRef, useState } from "react";
import { KIND_ICON_SRC, type ProjectRecord } from "../home/data";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  CopyIcon,
  FileTextIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import {
  formatCitationLine,
  SOURCE_CONFIG,
  type CitationEntry,
  type CitationStyleDef
} from "./sourcesData";
import styles from "./PapersManager.module.css";

export type MetricFilter = "all" | "assigned" | "unassigned" | "peer-reviewed";

export function getEntryProjectIds(entry: CitationEntry): string[] {
  return Array.isArray(entry.projectIds) ? entry.projectIds : [];
}

export function filterPaperEntries(
  visibleEntries: CitationEntry[],
  projects: ProjectRecord[],
  searchQuery: string,
  metricFilter: MetricFilter,
  fileScope: string
): CitationEntry[] {
  const validProjectSet = new Set(projects.map((p) => p.id));
  const q = searchQuery.trim().toLowerCase();
  return visibleEntries.filter((entry) => {
    const validIds = getEntryProjectIds(entry).filter((id) => validProjectSet.has(id));
    if (metricFilter === "assigned" && validIds.length === 0) {
      return false;
    }
    if (metricFilter === "unassigned" && validIds.length > 0) {
      return false;
    }
    if (metricFilter === "peer-reviewed" && !entry.peerReviewed) {
      return false;
    }
    if (fileScope === "unassigned" && validIds.length > 0) {
      return false;
    }
    if (fileScope !== "all" && fileScope !== "unassigned" && !validIds.includes(fileScope)) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      entry.title,
      entry.key,
      entry.venue ?? "",
      entry.doi ?? "",
      entry.url ?? "",
      entry.sourceType,
      ...entry.authors
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

interface PapersMetricsBarProps {
  allEntries: CitationEntry[];
  projects: ProjectRecord[];
  metricFilter: MetricFilter;
  onMetricFilterChange: (next: MetricFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (next: string) => void;
  fileScope: string;
  onFileScopeChange: (next: string) => void;
  filteredCount: number;
  allVisibleSelected: boolean;
  onToggleSelectAll: () => void;
}

export function PapersMetricsBar({
  allEntries,
  projects,
  metricFilter,
  onMetricFilterChange,
  searchQuery,
  onSearchQueryChange,
  fileScope,
  onFileScopeChange,
  filteredCount,
  allVisibleSelected,
  onToggleSelectAll
}: PapersMetricsBarProps) {
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [scopeOpen, setScopeOpen] = useState(false);

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectRecord>();
    for (const project of projects) {
      map.set(project.id, project);
    }
    return map;
  }, [projects]);

  useEffect(() => {
    if (!scopeOpen) {
      return;
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest("[data-papers-scope]")) {
        setScopeOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setScopeOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [scopeOpen]);

  const metrics = useMemo(() => {
    let assigned = 0;
    let peerReviewed = 0;
    for (const entry of allEntries) {
      const validIds = getEntryProjectIds(entry).filter((id) => projectMap.has(id));
      if (validIds.length > 0) {
        assigned += 1;
      }
      if (entry.peerReviewed) {
        peerReviewed += 1;
      }
    }
    return {
      total: allEntries.length,
      assigned,
      unassigned: allEntries.length - assigned,
      peerReviewed
    };
  }, [allEntries, projectMap]);

  const scopeLabel =
    fileScope === "all"
      ? "All files"
      : fileScope === "unassigned"
        ? "Unassigned"
        : projectMap.get(fileScope)?.title ?? "All files";

  return (
    <div className={styles.unifiedBar} role="region" aria-label="Library summary and filters">
      <div className={styles.metricsGroup} role="group" aria-label="Library counts">
        <button
          type="button"
          className={`${styles.metricCell} ${metricFilter === "all" ? styles.metricCellActive : ""}`}
          aria-pressed={metricFilter === "all"}
          onClick={() => onMetricFilterChange("all")}
        >
          <span className={`${styles.metricDot} ${styles.metricDotPrimary}`} aria-hidden="true" />
          <span>Total papers</span>
          <span className={styles.metricCount}>{metrics.total}</span>
        </button>

        <button
          type="button"
          className={`${styles.metricCell} ${metricFilter === "assigned" ? styles.metricCellActive : ""}`}
          aria-pressed={metricFilter === "assigned"}
          onClick={() => onMetricFilterChange(metricFilter === "assigned" ? "all" : "assigned")}
        >
          <span className={`${styles.metricDot} ${styles.metricDotGreen}`} aria-hidden="true" />
          <span>Assigned</span>
          <span className={styles.metricCount}>{metrics.assigned}</span>
        </button>

        <button
          type="button"
          className={`${styles.metricCell} ${metricFilter === "unassigned" ? styles.metricCellActive : ""}`}
          aria-pressed={metricFilter === "unassigned"}
          onClick={() => onMetricFilterChange(metricFilter === "unassigned" ? "all" : "unassigned")}
        >
          <span className={`${styles.metricDot} ${styles.metricDotAmber}`} aria-hidden="true" />
          <span>Unassigned</span>
          <span className={styles.metricCount}>{metrics.unassigned}</span>
        </button>

        <button
          type="button"
          className={`${styles.metricCell} ${metricFilter === "peer-reviewed" ? styles.metricCellActive : ""}`}
          aria-pressed={metricFilter === "peer-reviewed"}
          onClick={() =>
            onMetricFilterChange(metricFilter === "peer-reviewed" ? "all" : "peer-reviewed")
          }
        >
          <span className={`${styles.metricDot} ${styles.metricDotNeutral}`} aria-hidden="true" />
          <span>Peer-reviewed</span>
          <span className={styles.metricCount}>{metrics.peerReviewed}</span>
        </button>
      </div>

      <div className={styles.barControls}>
        <label className={styles.searchBox} aria-label="Search papers library">
          <SearchIcon className={styles.searchIcon} size={13} />
          <input
            ref={searchRef}
            type="text"
            className={styles.searchInput}
            placeholder="Search papers..."
            autoComplete="off"
            spellCheck={false}
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
          />
          {searchQuery.length > 0 ? (
            <button
              type="button"
              className={styles.searchClear}
              aria-label="Clear library search"
              onClick={() => {
                onSearchQueryChange("");
                searchRef.current?.focus();
              }}
            >
              <CloseIcon size={11} />
            </button>
          ) : null}
        </label>

        <div className={styles.scopeWrap} data-papers-scope>
          <button
            type="button"
            className={styles.scopeBtn}
            aria-haspopup="menu"
            aria-expanded={scopeOpen}
            onClick={() => setScopeOpen((prev) => !prev)}
          >
            <span className={styles.scopeLabel}>{scopeLabel}</span>
            <ChevronDownIcon size={12} />
          </button>
          {scopeOpen ? (
            <div className={`${styles.popover} ${styles.popoverRight}`} role="menu" aria-label="Filter by file">
              <div className={styles.popoverHeading}>Filter by file</div>
              <button
                type="button"
                role="menuitem"
                className={styles.popoverItem}
                onClick={() => {
                  onFileScopeChange("all");
                  setScopeOpen(false);
                }}
              >
                <span className={styles.popoverItemLabel}>All files</span>
                <span className={styles.popoverCheck}>
                  {fileScope === "all" ? <CheckIcon size={13} /> : null}
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.popoverItem}
                onClick={() => {
                  onFileScopeChange("unassigned");
                  setScopeOpen(false);
                }}
              >
                <span className={styles.popoverItemLabel}>Unassigned</span>
                <span className={styles.popoverCheck}>
                  {fileScope === "unassigned" ? <CheckIcon size={13} /> : null}
                </span>
              </button>
              {projects.length > 0 ? <div className={styles.popoverSep} aria-hidden="true" /> : null}
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  role="menuitem"
                  className={styles.popoverItem}
                  onClick={() => {
                    onFileScopeChange(project.id);
                    setScopeOpen(false);
                  }}
                >
                  <img
                    className={styles.fileChipIcon}
                    src={KIND_ICON_SRC[project.kind]}
                    alt=""
                    aria-hidden="true"
                  />
                  <span className={styles.popoverItemLabel}>{project.title}</span>
                  <span className={styles.popoverCheck}>
                    {fileScope === project.id ? <CheckIcon size={13} /> : null}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {filteredCount > 0 ? (
          <label className={styles.selectAllLabel}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={allVisibleSelected}
              onChange={onToggleSelectAll}
            />
            <span>{`Select all (${filteredCount})`}</span>
          </label>
        ) : null}
      </div>
    </div>
  );
}

interface PapersManagerProps {
  allCount: number;
  filteredEntries: CitationEntry[];
  citationStyle: CitationStyleDef;
  projects: ProjectRecord[];
  selectedIds: Set<string>;
  hasLocalFilters: boolean;
  onResetFilters: () => void;
  onToggleSelectRow: (id: string) => void;
  onClearSelection: () => void;
  onToggleProject: (entryId: string, projectId: string) => void;
  onBulkAssignProject: (entryIds: string[], projectId: string) => void;
  onBulkRemove: (entryIds: string[]) => void;
  onRemove: (entry: CitationEntry) => void;
  onCopyEntry: (entry: CitationEntry) => Promise<void>;
}

export function PapersManager({
  allCount,
  filteredEntries,
  citationStyle,
  projects,
  selectedIds,
  hasLocalFilters,
  onResetFilters,
  onToggleSelectRow,
  onClearSelection,
  onToggleProject,
  onBulkAssignProject,
  onBulkRemove,
  onRemove,
  onCopyEntry
}: PapersManagerProps) {
  const tooltip = useTooltip();
  const [openAssignId, setOpenAssignId] = useState<string | null>(null);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectRecord>();
    for (const project of projects) {
      map.set(project.id, project);
    }
    return map;
  }, [projects]);

  useEffect(() => {
    if (!openAssignId && !bulkAssignOpen) {
      return;
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest("[data-papers-popover]")) {
        setOpenAssignId(null);
        setBulkAssignOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenAssignId(null);
        setBulkAssignOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openAssignId, bulkAssignOpen]);

  useEffect(() => {
    if (!copiedId) {
      return;
    }
    const timer = window.setTimeout(() => setCopiedId(null), 1400);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  const handleCopySingle = async (entry: CitationEntry) => {
    await onCopyEntry(entry);
    setCopiedId(entry.id);
  };

  const selectedArray = useMemo(() => Array.from(selectedIds), [selectedIds]);

  return (
    <div className={styles.manager}>
      {selectedArray.length > 0 ? (
        <div className={styles.bulkBar} role="region" aria-label="Bulk actions">
          <span className={styles.bulkCount}>{`${selectedArray.length} selected`}</span>
          <div className={styles.bulkActions}>
            <div className={styles.assignAnchor} data-papers-popover>
              <button
                type="button"
                className={styles.bulkBtn}
                aria-haspopup="menu"
                aria-expanded={bulkAssignOpen}
                onClick={() => setBulkAssignOpen((prev) => !prev)}
              >
                <PlusIcon size={12} />
                <span>Assign to file</span>
              </button>
              {bulkAssignOpen ? (
                <div
                  className={`${styles.popover} ${styles.popoverRight}`}
                  role="menu"
                  aria-label="Assign selected papers to file"
                >
                  <div className={styles.popoverHeading}>Assign selected to</div>
                  {projects.length > 0 ? (
                    projects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        role="menuitem"
                        className={styles.popoverItem}
                        onClick={() => {
                          onBulkAssignProject(selectedArray, project.id);
                          setBulkAssignOpen(false);
                        }}
                      >
                        <img
                          className={styles.fileChipIcon}
                          src={KIND_ICON_SRC[project.kind]}
                          alt=""
                          aria-hidden="true"
                        />
                        <span className={styles.popoverItemLabel}>{project.title}</span>
                      </button>
                    ))
                  ) : (
                    <div className={styles.popoverEmpty}>No files available yet</div>
                  )}
                </div>
              ) : null}
            </div>

            <button type="button" className={styles.bulkBtn} onClick={onClearSelection}>
              Clear
            </button>

            <button
              type="button"
              className={`${styles.bulkBtn} ${styles.bulkBtnDanger}`}
              onClick={() => {
                onBulkRemove(selectedArray);
                onClearSelection();
              }}
            >
              <TrashIcon size={12} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : null}

      {filteredEntries.length > 0 ? (
        <div className={styles.list} role="list" aria-label="Papers library">
          {filteredEntries.map((entry) => {
            const isSelected = selectedIds.has(entry.id);
            const assignedProjects = getEntryProjectIds(entry)
              .map((id) => projectMap.get(id))
              .filter((project): project is ProjectRecord => project !== undefined);
            const externalHref = entry.doi ? "https://doi.org/" + entry.doi : entry.url;
            const isCopied = copiedId === entry.id;

            return (
              <article
                key={entry.id}
                className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
                role="listitem"
              >
                <div className={styles.cardCheckWrap}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={isSelected}
                    aria-label={`Select ${entry.title}`}
                    onChange={() => onToggleSelectRow(entry.id)}
                  />
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.cardTitleRow}>
                    <h2 className={styles.cardTitle}>{entry.title}</h2>
                    {externalHref ? (
                      <a
                        className={styles.externalLink}
                        href={externalHref}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {entry.doi ? "DOI" : "Link"}
                      </a>
                    ) : null}
                  </div>

                  <div className={styles.metaRow}>
                    <span className={styles.typePill}>
                      {SOURCE_CONFIG[entry.sourceType]?.label ?? entry.sourceType}
                    </span>
                    <span className={styles.citeKey}>{`@${entry.key}`}</span>
                    {entry.year !== null ? (
                      <span className={styles.metaYear}>{entry.year}</span>
                    ) : null}
                    {entry.peerReviewed ? (
                      <span className={styles.statusPillPeer}>Peer-reviewed</span>
                    ) : null}
                    {entry.openAccess ? (
                      <span className={styles.statusPillOpen}>Open access</span>
                    ) : null}
                  </div>

                  <p className={styles.formatted}>{formatCitationLine(entry, citationStyle)}</p>

                  <div className={styles.assignRow}>
                    {assignedProjects.length > 0 ? (
                      assignedProjects.map((project) => (
                        <span key={project.id} className={styles.fileChip}>
                          <img
                            className={styles.fileChipIcon}
                            src={KIND_ICON_SRC[project.kind]}
                            alt=""
                            aria-hidden="true"
                          />
                          <span className={styles.fileChipLabel}>{project.title}</span>
                          <button
                            type="button"
                            className={styles.fileChipRemove}
                            aria-label={`Unassign ${project.title}`}
                            onClick={() => onToggleProject(entry.id, project.id)}
                          >
                            <CloseIcon size={10} />
                          </button>
                        </span>
                      ))
                    ) : (
                      <span className={styles.unassignedLabel}>Unassigned</span>
                    )}

                    <div className={styles.assignAnchor} data-papers-popover>
                      <button
                        type="button"
                        className={styles.assignBtn}
                        aria-haspopup="menu"
                        aria-expanded={openAssignId === entry.id}
                        onClick={() =>
                          setOpenAssignId((prev) => (prev === entry.id ? null : entry.id))
                        }
                      >
                        <PlusIcon size={11} />
                        <span>Assign file</span>
                      </button>

                      {openAssignId === entry.id ? (
                        <div className={styles.popover} role="menu" aria-label="Assign to files">
                          <div className={styles.popoverHeading}>Assigned files</div>
                          {projects.length > 0 ? (
                            projects.map((project) => {
                              const checked = getEntryProjectIds(entry).includes(project.id);
                              return (
                                <button
                                  key={project.id}
                                  type="button"
                                  role="menuitemcheckbox"
                                  aria-checked={checked}
                                  className={styles.popoverItem}
                                  onClick={() => onToggleProject(entry.id, project.id)}
                                >
                                  <img
                                    className={styles.fileChipIcon}
                                    src={KIND_ICON_SRC[project.kind]}
                                    alt=""
                                    aria-hidden="true"
                                  />
                                  <span className={styles.popoverItemLabel}>{project.title}</span>
                                  <span className={styles.popoverCheck}>
                                    {checked ? <CheckIcon size={13} /> : null}
                                  </span>
                                </button>
                              );
                            })
                          ) : (
                            <div className={styles.popoverEmpty}>No files available yet</div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={`${styles.actionBtn} ${isCopied ? styles.actionBtnCopied : ""}`}
                    aria-label={`Copy citation for ${entry.title}`}
                    onMouseEnter={(event) =>
                      tooltip.show({
                        text: isCopied ? "Copied" : "Copy citation",
                        anchor: event.currentTarget,
                        preferred: "bottom"
                      })
                    }
                    onMouseLeave={tooltip.hide}
                    onClick={() => {
                      tooltip.hide();
                      void handleCopySingle(entry);
                    }}
                  >
                    {isCopied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                  </button>
                  <button
                    type="button"
                    className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                    aria-label={`Remove ${entry.title}`}
                    onMouseEnter={(event) =>
                      tooltip.show({
                        text: "Remove citation",
                        anchor: event.currentTarget,
                        preferred: "bottom"
                      })
                    }
                    onMouseLeave={tooltip.hide}
                    onClick={() => {
                      tooltip.hide();
                      onRemove(entry);
                    }}
                  >
                    <TrashIcon size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <span className={styles.emptyIconWrap} aria-hidden="true">
            <FileTextIcon size={18} />
          </span>
          <p className={styles.emptyTitle}>
            {allCount === 0 ? "No papers in your library yet" : "No matching papers"}
          </p>
          <p className={styles.emptyHint}>
            {allCount === 0
              ? "Paste a URL, DOI, or ISBN into the citation bar above, or import a .bib, .ris, or .csv file."
              : "Adjust your search query, metric filter, or file scope to see more citations."}
          </p>
          {hasLocalFilters ? (
            <button type="button" className={styles.emptyBtn} onClick={onResetFilters}>
              Reset filters
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
