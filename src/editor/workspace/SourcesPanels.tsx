import { memo, useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, CloseIcon, SearchIcon, TrashIcon } from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import {
  EXTRA_SOURCE_TYPES,
  formatCitationLine,
  SOURCE_CONFIG,
  type CitationEntry,
  type CitationStyleDef,
  type SourceTypeDef
} from "./sourcesData";
import styles from "./SourcesWorkspace.module.css";

interface SourceTypesModalProps {
  open: boolean;
  activeSource: string;
  onSelect: (item: SourceTypeDef) => void;
  onClose: () => void;
}

export const SourceTypesModal = memo(function SourceTypesModal({
  open,
  activeSource,
  onSelect,
  onClose
}: SourceTypesModalProps) {
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (open) {
      setQuery("");
      searchRef.current?.focus();
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? EXTRA_SOURCE_TYPES.filter((item) => item.label.toLowerCase().includes(q)) : EXTRA_SOURCE_TYPES;
  }, [query]);

  const grid = useMemo(
    () =>
      matches.length > 0 ? (
        <div className={styles.sourceModalGrid} role="listbox" aria-label="Source types">
          {matches.map((item) => {
            const isActive = item.key === activeSource;
            return (
              <button
                key={item.key}
                type="button"
                className={`${styles.sourceModalItem} ${isActive ? styles.isModalActive : ""}`}
                role="option"
                aria-selected={isActive}
                onClick={() => onSelect(item)}
              >
                <span className={styles.sourceModalItemLabel}>{item.label}</span>
                {isActive && <CheckIcon size={13} />}
              </button>
            );
          })}
        </div>
      ) : null,
    [matches, activeSource, onSelect]
  );

  return (
    <div
      className={`${styles.sourceModalBackdrop} ${open ? styles.isOpen : ""}`}
      id="sourceTypesModal"
      aria-hidden={!open}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={styles.sourceModal} role="dialog" aria-modal="true" aria-labelledby="sourceTypesModalTitle">
        <header className={styles.sourceModalHeader}>
          <div className={styles.sourceModalTitleWrap}>
            <h2 className={styles.sourceModalTitle} id="sourceTypesModalTitle">
              More source types
            </h2>
            <span className={styles.sourceModalCount}>{matches.length}</span>
          </div>
          <button
            type="button"
            className={styles.sourceModalClose}
            aria-label="Close source types modal"
            onClick={onClose}
          >
            <CloseIcon size={15} />
          </button>
        </header>
        <div className={styles.sourceModalSearchWrap}>
          <div className={styles.sourceModalSearchBox}>
            <SearchIcon size={14} />
            <input
              ref={searchRef}
              type="text"
              className={styles.sourceModalSearchInput}
              placeholder="Search source types (e.g. arXiv, Patent, YouTube, Legal Case)..."
              autoComplete="off"
              spellCheck={false}
              aria-label="Search source types"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button
              type="button"
              className={`${styles.sourceModalSearchClear} ${query.length > 0 ? styles.isVisible : ""}`}
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                searchRef.current?.focus();
              }}
            >
              <CloseIcon size={12} />
            </button>
          </div>
        </div>
        <div className={styles.sourceModalBody}>
          {grid ?? <p className={styles.sourceModalEmpty}>{`No source types match "${query.trim()}"`}</p>}
        </div>
      </div>
    </div>
  );
});

interface EntryListProps {
  entries: CitationEntry[];
  citationStyle: CitationStyleDef;
  onRemove: (entry: CitationEntry) => void;
}

export const EntryList = memo(function EntryList({ entries, citationStyle, onRemove }: EntryListProps) {
  const tooltip = useTooltip();
  if (entries.length === 0) {
    return null;
  }
  return (
    <div className={styles.entryList} role="list" aria-label="Bibliography entries">
      {entries.map((entry) => (
        <article key={entry.id} className={styles.entryCard} role="listitem">
          <div className={styles.entryContent}>
            <div className={styles.entryTitle}>{entry.title}</div>
            <div className={styles.entryMeta}>
              <span className={styles.entryTag}>{SOURCE_CONFIG[entry.sourceType]?.label ?? entry.sourceType}</span>
              <span>{`@${entry.key}`}</span>
              {entry.year !== null && <span>{entry.year}</span>}
              {entry.peerReviewed && <span className={styles.entryTag}>Peer-reviewed</span>}
              {entry.openAccess && <span className={styles.entryTag}>Open access</span>}
            </div>
            <div className={styles.entryFormatted}>{formatCitationLine(entry, citationStyle)}</div>
          </div>
          <button
            type="button"
            className={styles.entryDeleteBtn}
            aria-label={`Remove ${entry.title}`}
            onMouseEnter={(event) =>
              tooltip.show({ text: "Remove citation", anchor: event.currentTarget, preferred: "bottom" })
            }
            onFocus={(event) =>
              tooltip.show({ text: "Remove citation", anchor: event.currentTarget, preferred: "bottom" }, 0)
            }
            onMouseLeave={tooltip.hide}
            onBlur={tooltip.hide}
            onClick={() => {
              tooltip.hide();
              onRemove(entry);
            }}
          >
            <TrashIcon size={13} />
          </button>
        </article>
      ))}
    </div>
  );
});
