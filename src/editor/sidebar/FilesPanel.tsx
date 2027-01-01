import { useRef, useState } from "react";
import { BookOpenIcon, DocumentLinesIcon, FileTextIcon } from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { useHorizontalTreeScroller } from "./useHorizontalTreeScroller";
import styles from "./Sidebar.module.css";

export type WorkspaceFileKey = "main" | "DESIGN.md" | "sources.bib";

interface FilesPanelProps {
  active: boolean;
  projectTitle: string;
  activeFile: WorkspaceFileKey;
  onSelectFile: (file: WorkspaceFileKey) => void;
}

export function FilesPanel({
  active,
  projectTitle,
  activeFile,
  onSelectFile
}: FilesPanelProps) {
  const tooltip = useTooltip();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const treeRef = useRef<HTMLUListElement | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useHorizontalTreeScroller(
    scrollRef,
    treeRef,
    { row: styles.treeRow ?? "", label: styles.treeLabel ?? "", panel: styles.treePanel ?? "" },
    [active, projectTitle, activeFile]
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

  return (
    <section
      className={styles.panel}
      id="panel-files-view"
      role="tabpanel"
      aria-labelledby="tab-files"
      hidden={!active}
    >
      <header className={`${styles.cardHeader} ${scrolled ? styles.isElevated : ""}`}>
        <div className={styles.panelTitle}>
          <span>Files</span>
        </div>
      </header>

      <div
        ref={scrollRef}
        className={`${styles.cardBody} ${styles.filesTree}`}
        onScroll={(event) => {
          setScrolled(event.currentTarget.scrollTop > 2);
          tooltip.hide();
        }}
      >
        <ul ref={treeRef} className={styles.treeList}>
          <li>
            <button
              type="button"
              className={styles.treeRow}
              data-file="main"
              aria-current={activeFile === "main" ? "page" : undefined}
              onClick={() => onSelectFile("main")}
              onMouseEnter={(event) => showRowTooltip(event.currentTarget, projectTitle, 500)}
              onMouseLeave={tooltip.hide}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) {
                  showRowTooltip(event.currentTarget, projectTitle, 0);
                }
              }}
              onBlur={tooltip.hide}
            >
              <span className={styles.treeSlot} aria-hidden="true">
                <DocumentLinesIcon size={14} />
              </span>
              <span className={styles.treeLabel}>{projectTitle}</span>
            </button>
          </li>
          <li className={styles.filesDivider} role="separator" aria-hidden="true" />
          <li>
            <button
              type="button"
              className={styles.treeRow}
              data-file="DESIGN.md"
              aria-current={activeFile === "DESIGN.md" ? "page" : undefined}
              onClick={() => onSelectFile("DESIGN.md")}
              onMouseEnter={(event) => showRowTooltip(event.currentTarget, "DESIGN.md", 500)}
              onMouseLeave={tooltip.hide}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) {
                  showRowTooltip(event.currentTarget, "DESIGN.md", 0);
                }
              }}
              onBlur={tooltip.hide}
            >
              <span className={styles.treeSlot} aria-hidden="true">
                <FileTextIcon size={14} />
              </span>
              <span className={styles.treeLabel}>DESIGN.md</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={styles.treeRow}
              data-file="sources.bib"
              aria-current={activeFile === "sources.bib" ? "page" : undefined}
              onClick={() => onSelectFile("sources.bib")}
              onMouseEnter={(event) => showRowTooltip(event.currentTarget, "sources.bib", 500)}
              onMouseLeave={tooltip.hide}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) {
                  showRowTooltip(event.currentTarget, "sources.bib", 0);
                }
              }}
              onBlur={tooltip.hide}
            >
              <span className={styles.treeSlot} aria-hidden="true">
                <BookOpenIcon size={14} />
              </span>
              <span className={styles.treeLabel}>sources.bib</span>
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
