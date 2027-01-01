import { useId, useRef, useState, type DragEvent } from "react";
import app from "../app/App.module.css";
import { ChatSidebar } from "../chat/ChatSidebar";
import {
  filterProjects,
  KIND_ICON_SRC,
  KIND_LABELS,
  type LessonChanges,
  type LessonChapter,
  type LessonRecord,
  type ProjectRecord
} from "../home/data";
import home from "../home/Home.module.css";
import { ArrowUpIcon, CheckIcon, ChevronDownIcon, CloseIcon, GripDotsIcon, PanelRightIcon, PlusIcon, SearchIcon, TrashIcon } from "../icons/Icons";
import toolbar from "../toolbar/Toolbar.module.css";
import styles from "./LessonWorkspace.module.css";

interface LessonWorkspaceProps {
  lesson: LessonRecord;
  projects: ProjectRecord[];
  onChange: (changes: LessonChanges) => void;
  onOpenProject: (id: string) => void;
}

function FileLabel({ file }: { file: ProjectRecord }) {
  return (
    <>
      <span className={home.cardIconWrap}>
        <img className={home.cardIcon} src={KIND_ICON_SRC[file.kind]} alt="" draggable={false} />
      </span>
      <span className={styles.fileTitle}>{file.title}</span>
      <span className={home.cardMetaKind}>{KIND_LABELS[file.kind]}</span>
    </>
  );
}

function ChapterSelect({ chapters, label, value, onSelect }: {
  chapters: LessonChapter[];
  label: string;
  value: string;
  onSelect: (id: string) => void;
}) {
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  if (!chapters.length) return null;
  const options = [{ id: "", title: "Unassigned" }, ...chapters.map((chapter, index) => ({
    id: chapter.id, title: `${index + 1}. ${chapter.title}`
  }))];
  const current = options.find((option) => option.id === value);
  return (
    <>
      <button ref={trigger} className={styles.destination} aria-label={`${label}: ${current?.title}`}
        aria-haspopup="menu" popoverTarget={menuId} onClick={(event) => {
          event.preventDefault();
          const panel = menu.current;
          if (!panel) return;
          if (panel.matches(":popover-open")) {
            panel.hidePopover();
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          panel.dataset.anchorTop = String(rect.top);
          const above = rect.top > window.innerHeight - rect.bottom;
          panel.style.right = `${Math.max(0, window.innerWidth - rect.right)}px`;
          panel.style.top = above ? "auto" : `${rect.bottom}px`;
          panel.style.bottom = above ? `${window.innerHeight - rect.top}px` : "auto";
          panel.showPopover();
          const selected = panel.querySelector<HTMLButtonElement>('[aria-checked="true"]');
          selected?.focus({ preventScroll: true });
          if (selected) panel.scrollTop = selected.offsetTop - panel.clientHeight / 2;
        }} onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}>
        <span>{current?.title}</span><ChevronDownIcon />
      </button>
      <div id={menuId} ref={menu} popover="auto" role="menu" aria-label={label}
        className={`${toolbar.popover} ${toolbar.isOpen} ${styles.menu}`}
        onKeyDown={(event) => {
          if (event.key === "Tab") {
            event.currentTarget.hidePopover();
            trigger.current?.focus();
            return;
          }
          const items = Array.from(event.currentTarget.querySelectorAll("button"));
          const index = items.indexOf(event.target as HTMLButtonElement);
          const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          const item = items[(next + items.length) % items.length];
          item?.focus({ preventScroll: true });
          if (item) event.currentTarget.scrollTop = item.offsetTop - event.currentTarget.clientHeight / 2;
        }}>
        <div className={toolbar.popoverList}>
          {options.map((option) => (
            <button key={option.id} role="menuitemradio" aria-checked={value === option.id}
              className={toolbar.menuItem} tabIndex={-1} onClick={() => {
                menu.current?.hidePopover();
                trigger.current?.focus();
                onSelect(option.id);
              }}>
              <span className={toolbar.menuItemTruncate}>{option.title}</span>
              <CheckIcon className={toolbar.menuCheck} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

type DragFile = (event: DragEvent, ids: string[]) => void;

function FilePicker({ files, chapters, target, onTarget, onAdd, onCancel, onDragFile }: {
  onDragFile: DragFile;
  files: ProjectRecord[];
  chapters: LessonChapter[];
  target: string;
  onTarget: (id: string) => void;
  onAdd: (ids: string[]) => void;
  onCancel?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [checked, setSelected] = useState<string[]>([]);
  const selected = checked.filter((id) => files.some((file) => file.id === id));
  const results = filterProjects(files, query);
  return (
    <section className={styles.picker} aria-label="Add files">
      <div className={home.sectionHeader}>
        <h2 className={home.sectionTitle}>Add from My Files</h2>
        <ChapterSelect chapters={chapters} label="Add to chapter" value={target} onSelect={onTarget} />
        {onCancel && (
          <button className={home.iconBtn} aria-label="Cancel adding files" onClick={onCancel}>
            <CloseIcon />
          </button>
        )}
      </div>
      <label className={home.searchBox}>
        <SearchIcon className={home.searchIcon} />
        <input type="search" placeholder="Search files by name, subject or type" aria-label="Search files"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className={styles.results}>
        {results.map((file) => (
          <label key={file.id} className={styles.option} draggable={!!chapters.length}
            onDragStart={(event) => onDragFile(event, selected.includes(file.id) ? selected : [file.id])}>
            {!!chapters.length && <GripDotsIcon className={styles.grip} />}
            <input type="checkbox" checked={selected.includes(file.id)}
              onChange={(event) => setSelected(event.target.checked
                ? [...selected, file.id] : selected.filter((id) => id !== file.id))} />
            <FileLabel file={file} />
          </label>
        ))}
        {!results.length && (
          <p className={home.emptyHint}>
            {files.length ? "No matching files" : "Create a file in My Files to add it here."}
          </p>
        )}
      </div>
      <div className={home.sectionHeader}>
        <span className={home.emptyHint}>{selected.length} selected</span>
        <button className={home.newProjectBtn} disabled={!selected.length} onClick={() => onAdd(selected)}>
          <PlusIcon size={14} /> Add to lesson
        </button>
      </div>
    </section>
  );
}

export function LessonWorkspace({ lesson, projects, onChange, onOpenProject }: LessonWorkspaceProps) {
  const [collapsed, setCollapsed] = useState(() => window.matchMedia("(max-width: 48rem)").matches);
  const [destination, setDestination] = useState<string | null>(null);
  const [folded, setFolded] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const { chapters, chapterByProject } = lesson;
  const members = new Set(lesson.projectIds);
  const available = projects.filter((file) => !members.has(file.id));
  const byId = new Map(projects.map((file) => [file.id, file]));
  const picking = destination !== null || !members.size;
  const target = destination ?? "";
  const unassigned = lesson.projectIds.filter((id) => !chapterByProject[id]);

  const startDrag: DragFile = (event, ids) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/x-rilet-files", JSON.stringify(ids));
    setDragged(ids);
  };

  function endDrag() {
    setDragged([]);
    setHovered(null);
  }

  function dropZone(chapterId: string) {
    return {
      "data-hovered": hovered === chapterId,
      onDragOver(event: DragEvent) {
        if (!dragged.length) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setHovered(chapterId);
      },
      onDragLeave(event: DragEvent) {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHovered(null);
      },
      onDrop(event: DragEvent) {
        if (!dragged.length) return;
        event.preventDefault();
        assign(dragged, chapterId);
        if (available.every((file) => dragged.includes(file.id))) setDestination(null);
        endDrag();
      }
    };
  }

  function assign(ids: string[], chapterId: string) {
    const next = { ...chapterByProject };
    for (const id of ids) next[id] = chapterId;
    setFolded((prev) => prev.filter((id) => id !== chapterId));
    onChange({ projectIds: [...new Set([...lesson.projectIds, ...ids])], chapterByProject: next });
  }

  function moveChapter(index: number, offset: number) {
    const next = [...chapters];
    const [chapter] = next.splice(index, 1);
    if (!chapter) return;
    next.splice(index + offset, 0, chapter);
    onChange({ chapters: next });
  }

  function renderFile(id: string) {
    const file = byId.get(id);
    if (!file) return null;
    return (
      <div key={id} className={styles.row} draggable={!!chapters.length}
        onDragStart={(event) => startDrag(event, [id])}>
        <button className={styles.open} onClick={() => onOpenProject(id)}>
          {!!chapters.length && <GripDotsIcon className={styles.grip} />}
          <FileLabel file={file} />
        </button>
        <ChapterSelect chapters={chapters} label={`Move ${file.title} to chapter`}
          value={chapterByProject[id] ?? ""} onSelect={(chapter) => assign([id], chapter)} />
        <button className={home.iconBtn} aria-label={`Remove ${file.title} from lesson`}
          title="Remove from lesson" onClick={() => onChange({
            projectIds: lesson.projectIds.filter((item) => item !== id)
          })}>
          <CloseIcon />
        </button>
      </div>
    );
  }

  return (
    <div className={styles.layout} onDragEnd={endDrag}>
      <main className={styles.main} aria-label="Lesson workspace">
        <header className={styles.header}>
          <img className={home.cardIcon} src="/icon/ico-page-lesson.svg" alt="" />
          <span className={home.sectionTitle}>Lesson</span>
          {collapsed && (
            <button className={app.reopenBtn} aria-label="Open AI chat sidebar" onClick={() => setCollapsed(false)}>
              <PanelRightIcon size={14} /><span>AI Chat</span>
            </button>
          )}
        </header>
        <div className={styles.scroll} onScroll={(event) => {
          const panel = event.currentTarget.querySelector<HTMLElement>("[popover]:popover-open");
          if (panel && panel.previousElementSibling?.getBoundingClientRect().top !== Number(panel.dataset.anchorTop)) {
            panel.hidePopover();
          }
        }}>
        <div className={styles.content}>
          <input className={styles.title} aria-label="Lesson name" defaultValue={lesson.title}
            autoFocus={!members.size} onFocus={(event) => event.currentTarget.select()}
            onBlur={(event) => {
              const title = event.currentTarget.value.trim() || lesson.title;
              event.currentTarget.value = title;
              if (title !== lesson.title) onChange({ title });
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") event.currentTarget.value = lesson.title;
              if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
            }}
          />
          <textarea className={styles.description} aria-label="Lesson description" rows={2}
            placeholder="Describe what learners will learn…" value={lesson.description}
            onChange={(event) => onChange({ description: event.target.value })} />
          <label className={styles.duration}>
            Learning duration
            <input type="number" min={1} step={1} placeholder="—" aria-label="Learning duration in minutes"
              defaultValue={lesson.durationMinutes ?? ""}
              onChange={(event) => {
                const input = event.currentTarget;
                if (input.validity.valid) onChange({ durationMinutes: input.value ? input.valueAsNumber : null });
              }}
              onBlur={(event) => { event.currentTarget.value = String(lesson.durationMinutes ?? ""); }} />
            min
          </label>
          <div className={home.sectionHeader}>
            <div className={home.sectionHeadingGroup}>
              <h2 className={home.sectionTitle}>Lesson files</h2>
              <span className={home.sectionCount}>{members.size}</span>
            </div>
            <div className={styles.actions}>
              <button className={styles.secondary} onClick={() => {
                const id = `chapter-${Date.now().toString(36)}`;
                onChange({ chapters: [...chapters, { id, title: `Chapter ${chapters.length + 1}` }] });
                setEditing(id);
                if (picking) setDestination(id);
              }}>
                <PlusIcon /> New chapter
              </button>
              {!picking && available.length > 0 && (
                <button className={home.newProjectBtn} onClick={() => setDestination("")}>
                  <PlusIcon size={14} /> Add files
                </button>
              )}
            </div>
          </div>
          {picking && (
            <FilePicker files={available} chapters={chapters} target={target} onTarget={setDestination} onDragFile={startDrag}
              {...(members.size ? { onCancel: () => setDestination(null) } : {})}
              onAdd={(ids) => {
                assign(ids, target);
                setDestination(null);
              }}
            />
          )}
          {chapters.map(({ id, title }, index) => {
            const ids = lesson.projectIds.filter((fileId) => chapterByProject[fileId] === id);
            const closed = folded.includes(id);
            return (
              <section key={id} className={styles.chapter} aria-label={title} {...dropZone(id)}>
                <div className={styles.chapterHeader}>
                  <button className={home.iconBtn} aria-expanded={!closed} aria-label={`Toggle ${title}`}
                    onClick={() => setFolded(closed ? folded.filter((item) => item !== id) : [...folded, id])}>
                    <ChevronDownIcon className={closed ? styles.closed : ""} />
                  </button>
                  <img className={home.cardIcon} src="/icon/ico-page-files.svg" alt="" />
                  <input className={styles.chapterName} aria-label={`Chapter ${index + 1} name`}
                    defaultValue={title} autoFocus={editing === id} onFocus={(event) => event.target.select()}
                    onKeyDown={(event) => {
                      if (event.nativeEvent.isComposing) return;
                      if (event.key === "Escape") event.currentTarget.value = title;
                      if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
                    }}
                    onBlur={(event) => {
                      const name = event.target.value.trim() || title;
                      event.target.value = name;
                      setEditing(null);
                      if (name !== title) onChange({ chapters: chapters.map((item) =>
                        item.id === id ? { ...item, title: name } : item) });
                    }} />
                  <span className={home.sectionCount}>{ids.length}</span>
                  {chapters.length > 1 && (
                    <>
                      <button className={home.iconBtn} disabled={!index} aria-label={`Move ${title} up`}
                        onClick={() => moveChapter(index, -1)}><ArrowUpIcon /></button>
                      <button className={home.iconBtn} disabled={index === chapters.length - 1}
                        aria-label={`Move ${title} down`} onClick={() => moveChapter(index, 1)}>
                        <ArrowUpIcon className={styles.down} />
                      </button>
                    </>
                  )}
                  <button className={home.iconBtn} aria-label={`Remove chapter ${title}`}
                    title="Remove chapter and keep files in lesson" onClick={() => {
                      if (target === id) setDestination(null);
                      onChange({ chapters: chapters.filter((item) => item.id !== id) });
                    }}><TrashIcon /></button>
                </div>
                {!closed && (ids.length ? ids.map(renderFile) : (
                  <p className={home.emptyHint}>Drop files here or choose this chapter from the file menu.</p>
                ))}
              </section>
            );
          })}
          {(!!unassigned.length || !!dragged.length) && (
            <section className={styles.unassigned} aria-label="Unassigned" {...dropZone("")}>
              {!!chapters.length && <h3 className={home.sectionTitle}>Unassigned</h3>}
              {unassigned.map(renderFile)}
            </section>
          )}
        </div>
        </div>
      </main>
      <ChatSidebar startEmpty collapsed={collapsed} onCollapse={() => setCollapsed(true)} />
    </div>
  );
}
