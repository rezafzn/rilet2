import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpIcon,
  CopyIcon,
  MoreVerticalIcon,
  PlusIcon,
  RenameIcon,
  TrashIcon
} from "../icons/Icons";
import { SourcesWorkspace } from "../workspace/SourcesWorkspace";
import {
  FEATURE_PILLS,
  KIND_ICON_SRC,
  KIND_LABELS,
  PROMPT_EXAMPLES,
  filterProjects,
  formatRelativeTime,
  type HomeNavId,
  type LessonRecord,
  type ProjectKind,
  type ProjectRecord
} from "./data";
import styles from "./Home.module.css";

interface HomeViewProps {
  lessons: LessonRecord[];
  onCreateLesson: () => void;
  activeNav: HomeNavId;
  projects: ProjectRecord[];
  searchQuery: string;
  onOpenProject: (projectId: string) => void;
  onCreateProject: (kind: ProjectKind) => void;
  onSubmitPrompt: (prompt: string) => void;
  onRenameProject: (projectId: string, nextTitle: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
}

const KIND_FILTERS: Array<{ id: ProjectKind | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "quiz", label: "Quiz" },
  { id: "docs", label: "Docs" },
  { id: "present", label: "Present" },
  { id: "riviw", label: "Riviw" }
];

export function HomeView({
  lessons,
  onCreateLesson,
  activeNav,
  projects,
  searchQuery,
  onOpenProject,
  onCreateProject,
  onSubmitPrompt,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject
}: HomeViewProps) {
  const [promptValue, setPromptValue] = useState("");
  const [promptFocused, setPromptFocused] = useState(false);
  const [placeholder, setPlaceholder] = useState(PROMPT_EXAMPLES[0] ?? "");
  const [kindFilter, setKindFilter] = useState<ProjectKind | "all">("all");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");

  const promptInputRef = useRef<HTMLInputElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const typingStateRef = useRef({ index: 0, charIndex: 0, deleting: false });

  useEffect(() => {
    if (activeNav !== "recents") {
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setPlaceholder(PROMPT_EXAMPLES[0] ?? "");
      return;
    }
    if (promptFocused || promptValue.length > 0) {
      return;
    }

    let timerId: number | null = null;
    const tick = () => {
      const state = typingStateRef.current;
      const current = PROMPT_EXAMPLES[state.index] ?? "";
      if (!state.deleting) {
        state.charIndex += 1;
        setPlaceholder(current.slice(0, state.charIndex));
        if (state.charIndex >= current.length) {
          state.deleting = true;
          timerId = window.setTimeout(tick, 1600);
          return;
        }
        timerId = window.setTimeout(tick, 42);
      } else {
        state.charIndex -= 1;
        setPlaceholder(current.slice(0, Math.max(0, state.charIndex)));
        if (state.charIndex <= 0) {
          state.deleting = false;
          state.index = (state.index + 1) % PROMPT_EXAMPLES.length;
          timerId = window.setTimeout(tick, 320);
          return;
        }
        timerId = window.setTimeout(tick, 22);
      }
    };

    timerId = window.setTimeout(tick, 450);
    return () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [activeNav, promptFocused, promptValue]);

  useEffect(() => {
    if (!openMenuId) {
      return;
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest("[data-card-menu]")) {
        setOpenMenuId(null);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenuId]);

  useEffect(() => {
    if (renamingId) {
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    }
  }, [renamingId]);

  const filteredProjects = useMemo(
    () => filterProjects(projects, searchQuery, activeNav === "my-files" ? kindFilter : "all"),
    [projects, searchQuery, activeNav, kindFilter]
  );

  const handlePromptSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = promptValue.trim();
    if (!trimmed) {
      return;
    }
    setPromptValue("");
    onSubmitPrompt(trimmed);
  };

  const commitRename = (projectId: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameProject(projectId, trimmed);
    }
    setRenamingId(null);
  };

  const renderProjectCard = (project: ProjectRecord) => {
    const isRenaming = renamingId === project.id;
    const isMenuOpen = openMenuId === project.id;

    return (
      <article
        key={project.id}
        className={styles.projectCard}
        tabIndex={0}
        role="button"
        aria-label={`Open ${project.title}`}
        onClick={() => {
          if (!isRenaming && !isMenuOpen) {
            onOpenProject(project.id);
          }
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) {
            return;
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpenProject(project.id);
          }
        }}
      >
        <div className={styles.cardTop}>
          <div className={styles.cardIconWrap} aria-hidden="true">
            <img className={styles.cardIcon} src={KIND_ICON_SRC[project.kind]} alt="" />
          </div>
          <div className={styles.cardMenuWrap} data-card-menu>
            <button
              type="button"
              className={styles.cardMenuBtn}
              aria-label={`Actions for ${project.title}`}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={(event) => {
                event.stopPropagation();
                setOpenMenuId((prev) => (prev === project.id ? null : project.id));
              }}
            >
              <MoreVerticalIcon size={14} />
            </button>
            {isMenuOpen ? (
              <div className={styles.cardMenu} role="menu">
                <button
                  type="button"
                  className={styles.cardMenuItem}
                  role="menuitem"
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenMenuId(null);
                    setRenameDraft(project.title);
                    setRenamingId(project.id);
                  }}
                >
                  <RenameIcon size={13} />
                  <span>Rename</span>
                </button>
                <button
                  type="button"
                  className={styles.cardMenuItem}
                  role="menuitem"
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenMenuId(null);
                    onDuplicateProject(project.id);
                  }}
                >
                  <CopyIcon size={13} />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  className={`${styles.cardMenuItem} ${styles.cardMenuDanger}`}
                  role="menuitem"
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenMenuId(null);
                    onDeleteProject(project.id);
                  }}
                >
                  <TrashIcon size={13} />
                  <span>Delete</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.cardBody}>
          {isRenaming ? (
            <input
              ref={renameInputRef}
              type="text"
              className={styles.renameInput}
              value={renameDraft}
              aria-label="Rename project"
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => setRenameDraft(event.target.value)}
              onBlur={() => commitRename(project.id)}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Enter") {
                  commitRename(project.id);
                } else if (event.key === "Escape") {
                  setRenamingId(null);
                }
              }}
            />
          ) : (
            <h3 className={styles.cardTitle}>{project.title}</h3>
          )}
          <div className={styles.cardMeta}>
            <span className={styles.cardMetaKind}>{KIND_LABELS[project.kind]}</span>
            <span>{formatRelativeTime(project.updatedAt)}</span>
          </div>
        </div>
      </article>
    );
  };

  const renderFeaturePills = (surface = false) => (
    <div className={styles.recentsFeatures} role="group" aria-label="New project">
      {FEATURE_PILLS.map((pill) => (
        <button
          key={pill.id}
          type="button"
          className={`${styles.featurePill} ${surface ? styles.featurePillSurface : ""}`}
          aria-label={`New ${pill.label} project`}
          onClick={() => onCreateProject(pill.id)}
        >
          <img
            className={styles.featurePillIcon}
            src={pill.iconSrc}
            alt=""
            aria-hidden="true"
          />
          <span>{pill.label}</span>
        </button>
      ))}
    </div>
  );

  if (activeNav === "recents") {
    return (
      <main className={styles.workspace} aria-label="Home workspace">
        <section className={styles.recentsView} aria-label="Recents">
          <div className={styles.recentsHero}>
            <div className={styles.heroBlobs} aria-hidden="true">
              <span className={`${styles.heroBlob} ${styles.heroBlob1}`} />
              <span className={`${styles.heroBlob} ${styles.heroBlob2}`} />
              <span className={`${styles.heroBlob} ${styles.heroBlob3}`} />
              <span className={`${styles.heroBlob} ${styles.heroBlob4}`} />
            </div>
            <div className={styles.heroNoise} aria-hidden="true" />

            <div className={styles.recentsHeroInner}>
              <div className={styles.recentsHeroTop}>
                <h1 className={styles.recentsGreeting}>Hello Reza!</h1>
                {renderFeaturePills(false)}
              </div>

              <form className={styles.aiChatForm} onSubmit={handlePromptSubmit} autoComplete="off">
                <input
                  ref={promptInputRef}
                  type="text"
                  className={styles.aiChatInput}
                  value={promptValue}
                  placeholder={placeholder}
                  aria-label="Ask AI"
                  onFocus={() => setPromptFocused(true)}
                  onBlur={() => setPromptFocused(false)}
                  onChange={(event) => setPromptValue(event.target.value)}
                />
                <button
                  type="submit"
                  className={styles.aiChatSend}
                  disabled={promptValue.trim().length === 0}
                  aria-label="Send message"
                  title="Send"
                >
                  <ArrowUpIcon size={16} />
                </button>
              </form>
            </div>
          </div>

          <div className={styles.sectionBody}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeadingGroup}>
                <h2 className={styles.sectionTitle}>Projects</h2>
                <span className={styles.sectionCount}>{filteredProjects.length}</span>
              </div>
            </div>

            {filteredProjects.length > 0 ? (
              <div className={styles.projectGrid}>{filteredProjects.map(renderProjectCard)}</div>
            ) : (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>No matching projects</p>
                <p className={styles.emptyHint}>
                  Try another search or start a new project from the prompt bar above
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  if (activeNav === "my-files") {
    return (
      <main className={styles.workspace} aria-label="My Files">
        <section className={styles.filesView}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeadingGroup}>
              <h1 className={styles.filesTitle}>My Files</h1>
              <span className={styles.sectionCount}>{filteredProjects.length} local</span>
            </div>
            {renderFeaturePills(true)}
          </div>

          <div className={styles.filterRow} role="tablist" aria-label="Filter files by type">
            {KIND_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={kindFilter === filter.id}
                className={`${styles.filterChip} ${kindFilter === filter.id ? styles.filterChipActive : ""}`}
                onClick={() => setKindFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {filteredProjects.length > 0 ? (
            <div className={styles.projectGrid}>{filteredProjects.map(renderProjectCard)}</div>
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>No files here yet</p>
              <p className={styles.emptyHint}>
                Start from the prompt bar on Recents or adjust your type filter
              </p>
            </div>
          )}
        </section>
      </main>
    );
  }

  if (activeNav === "lesson") {
    const visible = lessons
      .filter((lesson) => `${lesson.title} ${lesson.description}`.toLowerCase().includes(searchQuery.trim().toLowerCase()))
      .sort((a, b) => b.updatedAt - a.updatedAt);
    return (
      <main className={styles.workspace} aria-label="Lesson">
        <section className={styles.filesView}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeadingGroup}>
              <h1 className={styles.filesTitle}>Lesson</h1>
              <span className={styles.sectionCount}>{visible.length}</span>
            </div>
            <button type="button" className={styles.newProjectBtn} onClick={onCreateLesson}>
              <PlusIcon size={14} />
              <span>New Lesson</span>
            </button>
          </div>

          {visible.length ? (
            <div className={styles.projectGrid}>
              {visible.map((lesson) => (
                <button key={lesson.id} type="button" className={styles.projectCard}
                  onClick={() => onOpenProject(lesson.id)}>
                  <span className={styles.cardTop}>
                    <span className={styles.cardIconWrap}>
                      <img className={styles.cardIcon} src="/icon/ico-page-lesson.svg" alt="" />
                    </span>
                    <span className={styles.sectionCount}>{formatRelativeTime(lesson.updatedAt)}</span>
                  </span>
                  <span className={styles.cardTitle}>{lesson.title}</span>
                  <span className={styles.cardMeta}>
                    {lesson.projectIds.length} {lesson.projectIds.length === 1 ? "file" : "files"}
                    {lesson.durationMinutes && <span>{lesson.durationMinutes} min</span>}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>{lessons.length ? "No matching lessons" : "No lessons yet"}</p>
              <p className={styles.emptyHint}>
                {lessons.length ? "Try another search" : "Create your first lesson to organize Riviw, Quiz, Present, and Docs together"}
              </p>
            </div>
          )}
        </section>
      </main>
    );
  }

  if (activeNav === "citations-papers") {
    return (
      <SourcesWorkspace
        mode="papers"
        projects={projects}
      />
    );
  }

  if (activeNav === "citations-groups") {
    return (
      <main className={styles.workspace} aria-label="Paper Groups">
        <section className={styles.placeholderView}>
          <h1 className={styles.workspaceTitle}>Paper Groups</h1>
          <p className={styles.workspaceHint}>
            Organize and manage citation collections across your files here
          </p>
        </section>
      </main>
    );
  }

  if (activeNav === "citations-duplicates") {
    return (
      <main className={styles.workspace} aria-label="Duplicates">
        <section className={styles.placeholderView}>
          <h1 className={styles.workspaceTitle}>Duplicates</h1>
          <p className={styles.workspaceHint}>
            Review and merge duplicate citations across your files here
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.workspace} aria-label="Community">
      <section className={styles.placeholderView}>
        <h1 className={styles.workspaceTitle}>Community</h1>
        <p className={styles.workspaceHint}>
          Shared templates and community projects will appear here
        </p>
      </section>
    </main>
  );
}
