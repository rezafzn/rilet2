import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getBlockHeading,
  getQuizCardType,
  parseQuizDocument,
  type QuizBlock,
  type QuizDocument
} from "../../compiler/index";
import { ChatSidebar, type TagRequest } from "../chat/ChatSidebar";
import {
  buildAppRoutePath,
  closeProjectTab,
  createLesson,
  createProjectRecord,
  createStarterDocument,
  deleteProject,
  deriveTitleFromPrompt,
  duplicateProject,
  inferProjectKind,
  openProjectTab,
  parseAppRoute,
  readHomeState,
  renameProject,
  updateLesson,
  writeHomeState,
  type AppRoute,
  type HomeNavId,
  type HomeState,
  type ProjectKind
} from "../home/data";
import { HomeSidebar } from "../home/HomeSidebar";
import { HomeView } from "../home/HomeView";
import { CloseIcon, HomeIcon, PanelRightIcon, PlusIcon } from "../icons/Icons";
import { QuizWorkspace } from "../quiz/QuizWorkspace";
import type { OutlineIconKind, OutlineNode } from "../sidebar/data";
import type { WorkspaceFileKey } from "../sidebar/FilesPanel";
import { Sidebar, type SidebarTab } from "../sidebar/Sidebar";
import { TooltipProvider } from "../theme/Tooltip";
import {
  DEFAULT_ARTIFACT,
  DEFAULT_LEVELS,
  PRESETS,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
  type ArtifactState,
  type ColorState,
  type ExternalSpec,
  type SavedTheme,
  type StyleLevel,
  type StyleMap
} from "../toolbar/data";
import { Toolbar } from "../toolbar/Toolbar";
import { DesignWorkspace } from "../workspace/DesignWorkspace";
import { LessonWorkspace } from "../workspace/LessonWorkspace";
import { SourcesWorkspace } from "../workspace/SourcesWorkspace";
import styles from "./App.module.css";

function iconForBlock(block: QuizBlock): OutlineIconKind {
  const type = getQuizCardType(block);
  if (type === "markdown") {
    return "sparkles";
  }
  if (type === "artifact_quiz" || type === "interactive_tool") {
    return "layers";
  }
  return "terminal";
}

function truncateHeading(text: string, maxLength = 38): string {
  const clean = text.replace(/`/g, "").trim();
  if (clean.length <= maxLength) {
    return clean;
  }
  return `${clean.slice(0, maxLength).trim()}...`;
}

function getFixtureBasePath(fixtureUrl: string | undefined): string | undefined {
  if (!fixtureUrl) {
    return undefined;
  }
  const slashIndex = fixtureUrl.lastIndexOf("/");
  if (slashIndex === -1) {
    return undefined;
  }
  return fixtureUrl.slice(0, slashIndex + 1);
}

function restoreTab(state: HomeState, route: AppRoute): HomeState {
  const home = { ...state, activeTabId: null };
  if (route.view === "home") return home;
  return openProjectTab(home, route.view === "lesson" ? route.lessonId : route.projectId);
}

export function App() {
  const stageRef = useRef<HTMLElement | null>(null);
  const selectedTabRef = useRef<HTMLDivElement>(null);

  const initialRoute = useMemo(() => parseAppRoute(window.location.pathname), []);
  const [homeState, setHomeState] = useState<HomeState>(() => restoreTab(readHomeState(), initialRoute));
  const [homeNav, setHomeNav] = useState<HomeNavId>(() =>
    initialRoute.view === "home" ? initialRoute.nav : initialRoute.view === "lesson" ? "lesson" : "recents"
  );
  const [homeSearch, setHomeSearch] = useState("");
  const [fixtureDocs, setFixtureDocs] = useState<Record<string, QuizDocument>>({});
  const [loadingProjectId, setLoadingProjectId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("outline");
  const [activeFile, setActiveFile] = useState<WorkspaceFileKey>("main");
  const [color, setColor] = useState<ColorState>(() => {
    const saved = readStorage<SavedTheme[]>(STORAGE_KEYS.themes, []);
    return {
      sourceType: "builtin",
      paletteId: "zinc",
      primary: "#18181B",
      bg: "#F7F7F8",
      surface: "#FFFFFF",
      savedThemes: Array.isArray(saved) ? saved : []
    };
  });
  const [artifact, setArtifact] = useState<ArtifactState>(() => {
    const externals = readStorage<ExternalSpec[]>(STORAGE_KEYS.externals, []);
    const list = Array.isArray(externals) ? externals : [];
    return {
      ...DEFAULT_ARTIFACT,
      externals: list,
      activeExternalId: list[0]?.id ?? null
    };
  });
  const [styleSnapshot, setStyleSnapshot] = useState<{
    textStyles: StyleMap;
    levels: StyleLevel[];
  }>(() => ({
    textStyles: PRESETS.clean ? { ...PRESETS.clean.styles } : {},
    levels: DEFAULT_LEVELS
  }));
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [selectedBlockIds, setSelectedBlockIds] = useState<Set<string>>(() => new Set());
  const [tagRequest, setTagRequest] = useState<TagRequest | null>(null);
  const [focusComposerNonce, setFocusComposerNonce] = useState(0);
  const [scrollSignal, setScrollSignal] = useState<{ id: string; nonce: number } | null>(null);

  useEffect(() => {
    writeHomeState(homeState);
  }, [homeState]);

  useEffect(() => {
    const onPopState = () => {
      const route = parseAppRoute(window.location.pathname);
      if (route.view === "home") setHomeNav(route.nav);
      setHomeState((prev) => restoreTab(prev, route));
      setSelectedBlockIds(new Set());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const activeProject = useMemo(
    () =>
      homeState.activeTabId
        ? homeState.projects.find((item) => item.id === homeState.activeTabId) ?? null
        : null,
    [homeState.activeTabId, homeState.projects]
  );

  const activeLesson = homeState.lessons.find((lesson) => lesson.id === homeState.activeTabId);

  useEffect(() => {
    selectedTabRef.current?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [homeState.activeTabId]);

  useEffect(() => {
    const nextPath = activeLesson
      ? buildAppRoutePath({ view: "lesson", lessonId: activeLesson.id })
      : activeProject
      ? buildAppRoutePath({
          view: "project",
          kind: activeProject.kind,
          projectId: activeProject.id
        })
      : buildAppRoutePath({ view: "home", nav: homeNav });
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath);
    }
  }, [activeProject, activeLesson, homeNav]);

  const isHomeActive = !activeProject && !activeLesson;

  const activeQuiz: QuizDocument | null = useMemo(() => {
    if (!activeProject) {
      return null;
    }
    const stored = homeState.documents[activeProject.id];
    if (stored) {
      return stored;
    }
    if (activeProject.fixtureUrl) {
      return fixtureDocs[activeProject.fixtureUrl] ?? null;
    }
    return createStarterDocument(activeProject.id, activeProject.title, activeProject.kind);
  }, [activeProject, fixtureDocs, homeState.documents]);

  const loadFixtureForProject = useCallback(async (projectId: string, fixtureUrl: string) => {
    setLoadingProjectId(projectId);
    setLoadError(null);
    try {
      const response = await fetch(fixtureUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${fixtureUrl}`);
      }
      const json: unknown = await response.json();
      const parsed = parseQuizDocument(json);
      setFixtureDocs((prev) => ({ ...prev, [fixtureUrl]: parsed }));
      setActiveBlockId((prev) => prev ?? parsed.blocks[0]?.id ?? null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load quiz fixture");
    } finally {
      setLoadingProjectId((prev) => (prev === projectId ? null : prev));
    }
  }, []);

  useEffect(() => {
    if (!activeProject || !activeProject.fixtureUrl) {
      setLoadError(null);
      return;
    }
    if (homeState.documents[activeProject.id] || fixtureDocs[activeProject.fixtureUrl]) {
      setLoadError(null);
      return;
    }
    void loadFixtureForProject(activeProject.id, activeProject.fixtureUrl);
  }, [activeProject, fixtureDocs, homeState.documents, loadFixtureForProject]);

  useEffect(() => {
    if (!activeQuiz) {
      setActiveBlockId(null);
      return;
    }
    setActiveBlockId((prev) =>
      prev && activeQuiz.blocks.some((block) => block.id === prev)
        ? prev
        : activeQuiz.blocks[0]?.id ?? null
    );
  }, [activeQuiz]);

  const outlineNodes = useMemo<OutlineNode[] | undefined>(() => {
    if (!activeQuiz) {
      return undefined;
    }
    return [
      {
        id: activeQuiz.id,
        label: activeQuiz.title,
        children: activeQuiz.blocks.map((block) => ({
          id: block.id,
          label: `${block.index} · ${truncateHeading(getBlockHeading(block))}`,
          href: `#${block.id}`,
          icon: iconForBlock(block)
        }))
      }
    ];
  }, [activeQuiz]);

  const openTabs = useMemo(
    () =>
      homeState.openTabIds
        .map((id) => homeState.projects.find((item) => item.id === id)
          ?? homeState.lessons.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => item !== undefined),
    [homeState.openTabIds, homeState.projects, homeState.lessons]
  );

  const handleSelectHome = useCallback(() => {
    setHomeState((prev) => ({ ...prev, activeTabId: null }));
    setSelectedBlockIds(new Set());
  }, []);

  const handleOpenProject = useCallback((projectId: string) => {
    setHomeState((prev) => openProjectTab(prev, projectId));
    setActiveFile("main");
    setSelectedBlockIds(new Set());
  }, []);

  const handleCloseProjectTab = useCallback((projectId: string) => {
    setHomeState((prev) => closeProjectTab(prev, projectId));
    setSelectedBlockIds(new Set());
  }, []);

  const handleCreateProject = useCallback((kind: ProjectKind = "quiz") => {
    setHomeState((prev) => createProjectRecord(prev, { kind }).state);
    setActiveFile("main");
    setSidebarTab("outline");
    setSelectedBlockIds(new Set());
  }, []);

  const handleSubmitPrompt = useCallback((prompt: string) => {
    const kind = inferProjectKind(prompt);
    const title = deriveTitleFromPrompt(prompt);
    setHomeState((prev) => createProjectRecord(prev, { title, kind }).state);
    setActiveFile("main");
    setSidebarTab("outline");
    setSelectedBlockIds(new Set());
  }, []);

  const handleRenameProject = useCallback((projectId: string, nextTitle: string) => {
    setHomeState((prev) => renameProject(prev, projectId, nextTitle));
  }, []);

  const handleDuplicateProject = useCallback((projectId: string) => {
    setHomeState((prev) => duplicateProject(prev, projectId));
  }, []);

  const handleDeleteProject = useCallback((projectId: string) => {
    setHomeState((prev) => deleteProject(prev, projectId));
  }, []);

  const handleUpdateBlocks = useCallback(
    (updater: (prev: QuizBlock[]) => QuizBlock[]) => {
      if (!activeProject) {
        return;
      }
      setHomeState((prev) => {
        const currentDoc =
          prev.documents[activeProject.id] ??
          (activeProject.fixtureUrl ? fixtureDocs[activeProject.fixtureUrl] : undefined) ??
          createStarterDocument(activeProject.id, activeProject.title, activeProject.kind);
        const nextDoc: QuizDocument = {
          ...currentDoc,
          blocks: updater(currentDoc.blocks)
        };
        const now = Date.now();
        return {
          ...prev,
          projects: prev.projects.map((item) =>
            item.id === activeProject.id ? { ...item, updatedAt: now } : item
          ),
          documents: {
            ...prev.documents,
            [activeProject.id]: nextDoc
          }
        };
      });
    },
    [activeProject, fixtureDocs]
  );

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedBlockIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleRemoveSelection = useCallback((id: string) => {
    setSelectedBlockIds((prev) => {
      if (!prev.has(id)) {
        return prev;
      }
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const handleTagInChat = useCallback((block: QuizBlock) => {
    const title = `${block.index} · ${truncateHeading(getBlockHeading(block), 42)}`;
    setChatCollapsed(false);
    setTagRequest((prev) => ({
      card: { id: block.id, label: block.index, title },
      nonce: (prev?.nonce ?? 0) + 1
    }));
    setFocusComposerNonce((prev) => prev + 1);
  }, []);

  const handleSelectOutlineNode = useCallback((id: string) => {
    setActiveBlockId(id);
    setScrollSignal((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);

  const handleColorChange = useCallback((next: ColorState) => {
    setColor(next);
    writeStorage(STORAGE_KEYS.themes, next.savedThemes);
  }, []);

  const handleArtifactChange = useCallback((next: ArtifactState) => {
    setArtifact(next);
    writeStorage(STORAGE_KEYS.externals, next.externals);
  }, []);

  const handleResetArtifact = useCallback(() => {
    setArtifact((prev) => {
      const next: ArtifactState = {
        ...DEFAULT_ARTIFACT,
        externals: prev.externals,
        activeExternalId: prev.activeExternalId
      };
      writeStorage(STORAGE_KEYS.externals, next.externals);
      return next;
    });
  }, []);

  const handleSidebarTabChange = useCallback((tab: SidebarTab) => {
    setSidebarTab(tab);
    if (tab !== "files") {
      setActiveFile("main");
    }
  }, []);

  const handleOpenDesignWorkspace = useCallback(() => {
    setSidebarTab("files");
    setActiveFile("DESIGN.md");
  }, []);

  const projectTitle = activeProject?.title ?? "Functions, Graphs & Interactive Proof";
  const isLoading = activeProject !== null && loadingProjectId === activeProject.id;
  const chatToggle =
    !isHomeActive && chatCollapsed ? (
      <button
        type="button"
        className={styles.reopenBtn}
        aria-label="Open AI chat sidebar"
        onClick={() => setChatCollapsed(false)}
      >
        <PanelRightIcon size={14} />
        <span>AI Chat</span>
      </button>
    ) : null;

  return (
    <TooltipProvider>
      <div className={styles.appShell}>
        <header className={styles.projectTabsBar} aria-label="Project tabs">
          <div className={styles.projectTabsHomeWrap}>
            <button
              type="button"
              className={styles.projectTabsHomeBtn}
              aria-label="Home"
              aria-current={isHomeActive ? "page" : undefined}
              title="Home"
              onClick={handleSelectHome}
            >
              <HomeIcon size={18} />
            </button>
          </div>
          <div className={styles.projectTabsStrip} role="tablist" aria-label="Open projects">
            {openTabs.map((tab) => {
              const selected = !isHomeActive && homeState.activeTabId === tab.id;
              return (
                <div
                  key={tab.id}
                  ref={selected ? selectedTabRef : null}
                  className={styles.projectTab}
                  role="tab"
                  tabIndex={0}
                  aria-selected={selected}
                  title={tab.title}
                  onClick={() => handleOpenProject(tab.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleOpenProject(tab.id);
                    }
                  }}
                >
                  {"projectIds" in tab && <img src="/icon/ico-page-lesson.svg" width={16} alt="Lesson" />}
                  <span className={styles.projectTabLabel}>{tab.title}</span>
                  <button
                    type="button"
                    className={styles.projectTabClose}
                    aria-label={`Close ${tab.title}`}
                    title="Close tab"
                    onKeyDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleCloseProjectTab(tab.id);
                    }}
                  >
                    <CloseIcon size={15} />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              className={styles.projectTabsAddBtn}
              aria-label="New project"
              title="New project"
              onClick={() => handleCreateProject("quiz")}
            >
              <PlusIcon size={16} />
            </button>
          </div>
        </header>

        <div className={styles.workspace}>
          {isHomeActive ? (
            <>
              <HomeSidebar
                activeNav={homeNav}
                onSelectNav={setHomeNav}
                searchQuery={homeSearch}
                onSearchChange={setHomeSearch}
              />
              <HomeView
                activeNav={homeNav}
                lessons={homeState.lessons}
                onCreateLesson={() => {
                  setHomeSearch("");
                  setHomeState((prev) => createLesson(prev));
                }}
                projects={homeState.projects}
                searchQuery={homeSearch}
                onOpenProject={handleOpenProject}
                onCreateProject={handleCreateProject}
                onSubmitPrompt={handleSubmitPrompt}
                onRenameProject={handleRenameProject}
                onDuplicateProject={handleDuplicateProject}
                onDeleteProject={handleDeleteProject}
              />
            </>
          ) : activeLesson ? (
            <LessonWorkspace
              key={activeLesson.id}
              lesson={activeLesson}
              projects={homeState.projects}
              onOpenProject={handleOpenProject}
              onChange={(changes) => setHomeState((prev) => updateLesson(prev, activeLesson.id, changes))}
            />
          ) : (
            <>
              <Sidebar
                outlineNodes={outlineNodes}
                activeBlockId={activeBlockId}
                onSelectOutlineNode={handleSelectOutlineNode}
                activeTab={sidebarTab}
                onTabChange={handleSidebarTabChange}
                projectTitle={projectTitle}
                activeFile={activeFile}
                onSelectFile={setActiveFile}
              />
              <main
                ref={stageRef}
                className={styles.canvasStage}
                data-active-file={activeFile}
              >
                {activeFile === "DESIGN.md" ? (
                  <DesignWorkspace
                    artifact={artifact}
                    color={color}
                    textStyles={styleSnapshot.textStyles}
                    levels={styleSnapshot.levels}
                    onChangeArtifact={handleArtifactChange}
                    onChangeColor={handleColorChange}
                    onResetArtifact={handleResetArtifact}
                    onBack={() => setActiveFile("main")}
                    chatToggle={chatToggle}
                  />
                ) : activeFile === "sources.bib" ? (
                  <SourcesWorkspace
                    onBack={() => setActiveFile("main")}
                    chatToggle={chatToggle}
                    projectId={activeProject?.id}
                    projects={homeState.projects}
                  />
                ) : (
                  <>
                    <Toolbar
                      artifact={artifact}
                      color={color}
                      onArtifactChange={handleArtifactChange}
                      onColorChange={handleColorChange}
                      onStyleSnapshot={setStyleSnapshot}
                      onOpenDesignWorkspace={handleOpenDesignWorkspace}
                      chatToggle={chatToggle}
                    />
                    <QuizWorkspace
                      stageRef={stageRef}
                      quiz={activeQuiz}
                      fixtureBasePath={getFixtureBasePath(activeProject?.fixtureUrl)}
                      loading={isLoading}
                      error={loadError}
                      activeBlockId={activeBlockId}
                      selectedBlockIds={selectedBlockIds}
                      scrollSignal={scrollSignal}
                      onRetryLoad={() => {
                        if (activeProject?.fixtureUrl) {
                          void loadFixtureForProject(activeProject.id, activeProject.fixtureUrl);
                        }
                      }}
                      onUpdateBlocks={handleUpdateBlocks}
                      onSelectActive={setActiveBlockId}
                      onToggleSelect={handleToggleSelect}
                      onRemoveSelection={handleRemoveSelection}
                      onTagInChat={handleTagInChat}
                    />
                  </>
                )}
              </main>
              <ChatSidebar
                collapsed={chatCollapsed}
                onCollapse={() => setChatCollapsed(true)}
                tagRequest={tagRequest}
                focusComposerNonce={focusComposerNonce}
              />
            </>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
