import type { QuizDocument } from "../../compiler/index";

export type HomeNavId = "recents" | "my-files" | "lesson" | "community";

export type ProjectKind = "quiz" | "docs" | "present" | "riviw";

export type AppRoute =
  | { view: "home"; nav: HomeNavId }
  | { view: "project"; kind: ProjectKind; projectId: string };

export interface ProjectRecord {
  id: string;
  title: string;
  kind: ProjectKind;
  subject: string;
  fixtureUrl?: string | undefined;
  createdAt: number;
  updatedAt: number;
}

export interface HomeState {
  projects: ProjectRecord[];
  openTabIds: string[];
  activeTabId: string | null;
  untitledCount: number;
  documents: Record<string, QuizDocument>;
}

export interface HomeNavItem {
  id: HomeNavId;
  label: string;
  iconSrc: string;
  dividerBefore?: boolean;
}

export interface FeaturePillItem {
  id: ProjectKind;
  label: string;
  iconSrc: string;
  prompt: string;
}

export const HOME_STORAGE_KEY = "rilet.home.state.v1";

export const DEFAULT_PROJECT_ID = "physics-quiz";

export const DEFAULT_FIXTURE_URL = "/fixtures/physics-quiz/quiz.json";

export const SYSTEM_TEST_PROJECT_ID = "quiz-system-test";

export const SYSTEM_TEST_FIXTURE_URL = "/fixtures/quiz-system-test/quiz.json";

export const HOME_NAV_ITEMS: HomeNavItem[] = [
  { id: "recents", label: "Recents", iconSrc: "/icon/ico-page-recent.svg" },
  { id: "my-files", label: "My Files", iconSrc: "/icon/ico-page-files.svg" },
  { id: "lesson", label: "Lesson", iconSrc: "/icon/ico-page-lesson.svg" },
  {
    id: "community",
    label: "Community",
    iconSrc: "/icon/ico-page-community.svg",
    dividerBefore: true
  }
];

export const FEATURE_PILLS: FeaturePillItem[] = [
  {
    id: "riviw",
    label: "Riviw",
    iconSrc: "/icon/ico-feat-riviw.svg",
    prompt: "Review my latest draft and suggest clear improvements"
  },
  {
    id: "quiz",
    label: "Quiz",
    iconSrc: "/icon/ico-feat-quiz.svg",
    prompt: "Build me a quiz for modern physics about Schrodinger"
  },
  {
    id: "present",
    label: "Present",
    iconSrc: "/icon/ico-feat-present.svg",
    prompt: "Create a clean presentation deck on "
  },
  {
    id: "docs",
    label: "Docs",
    iconSrc: "/icon/ico-feat-docs.svg",
    prompt: "Write a structured study doc about "
  }
];

export const PROMPT_EXAMPLES: string[] = [
  "Build me a quiz for modern physics about Schrodinger...",
  "Summarize my organic chemistry notes into study cards...",
  "Create a presentation deck on linear transformations...",
  "Review my essay draft and tighten the conclusion...",
  "Generate practice problems for multivariable calculus..."
];

export const KIND_LABELS: Record<ProjectKind, string> = {
  quiz: "Quiz",
  docs: "Docs",
  present: "Present",
  riviw: "Riviw"
};

export const KIND_ICON_SRC: Record<ProjectKind, string> = {
  quiz: "/icon/ico-feat-quiz.svg",
  docs: "/icon/ico-feat-docs.svg",
  present: "/icon/ico-feat-present.svg",
  riviw: "/icon/ico-feat-riviw.svg"
};

export function createDefaultHomeState(now = Date.now()): HomeState {
  const defaultProject: ProjectRecord = {
    id: DEFAULT_PROJECT_ID,
    title: "Functions, Graphs & Interactive Proof",
    kind: "quiz",
    subject: "Physics",
    fixtureUrl: DEFAULT_FIXTURE_URL,
    createdAt: now - 3_600_000,
    updatedAt: now - 600_000
  };
  const systemTestProject: ProjectRecord = {
    id: SYSTEM_TEST_PROJECT_ID,
    title: "Waves & Optics System Test",
    kind: "quiz",
    subject: "Physics",
    fixtureUrl: SYSTEM_TEST_FIXTURE_URL,
    createdAt: now - 3_900_000,
    updatedAt: now - 900_000
  };
  return {
    projects: [defaultProject, systemTestProject],
    openTabIds: [DEFAULT_PROJECT_ID],
    activeTabId: null,
    untitledCount: 1,
    documents: {}
  };
}

export function createStarterDocument(
  id: string,
  title: string,
  kind: ProjectKind
): QuizDocument {
  return {
    id,
    title,
    subject: KIND_LABELS[kind],
    language: "en",
    version: "1.0",
    scoring: {
      totalPoints: 0,
      passingScore: 0,
      allowPartialCredit: false
    },
    blocks: [
      {
        id: `${id}-hero`,
        index: "01",
        kind: "markdown",
        variant: "hero",
        label: KIND_LABELS[kind],
        title,
        subtitle: "Starter draft ready for editing",
        description: "Add questions, sections, or use the AI chat sidebar to build out this document."
      }
    ]
  };
}

export function inferProjectKind(prompt: string): ProjectKind {
  const lower = prompt.toLowerCase();
  if (lower.includes("review") || lower.includes("riviw") || lower.includes("tighten")) {
    return "riviw";
  }
  if (lower.includes("presentation") || lower.includes("deck") || lower.includes("slide")) {
    return "present";
  }
  if (lower.includes("doc") || lower.includes("essay") || lower.includes("summary") || lower.includes("summarize")) {
    return "docs";
  }
  return "quiz";
}

export function deriveTitleFromPrompt(prompt: string, maxLength = 48): string {
  const cleaned = prompt.replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
  if (!cleaned) {
    return "Untitled Project";
  }
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (capitalized.length <= maxLength) {
    return capitalized;
  }
  return `${capitalized.slice(0, maxLength).trim()}...`;
}

export function createProjectRecord(
  state: HomeState,
  options: {
    title?: string | undefined;
    kind?: ProjectKind | undefined;
    subject?: string | undefined;
    now?: number | undefined;
  } = {}
): { state: HomeState; project: ProjectRecord } {
  const now = options.now ?? Date.now();
  const kind = options.kind ?? "quiz";
  const hasExplicitTitle = typeof options.title === "string" && options.title.trim().length > 0;
  const title = hasExplicitTitle
    ? options.title!.trim()
    : `Untitled Project ${state.untitledCount}`;
  const id = `project-${now.toString(36)}-${state.untitledCount}`;
  const project: ProjectRecord = {
    id,
    title,
    kind,
    subject: options.subject ?? KIND_LABELS[kind],
    createdAt: now,
    updatedAt: now
  };
  const doc = createStarterDocument(id, title, kind);
  return {
    project,
    state: {
      ...state,
      projects: [project, ...state.projects],
      openTabIds: [...state.openTabIds, id],
      activeTabId: id,
      untitledCount: state.untitledCount + 1,
      documents: {
        ...state.documents,
        [id]: doc
      }
    }
  };
}

export function openProjectTab(state: HomeState, projectId: string): HomeState {
  const exists = state.projects.some((item) => item.id === projectId);
  if (!exists) {
    return state;
  }
  const openTabIds = state.openTabIds.includes(projectId)
    ? state.openTabIds
    : [...state.openTabIds, projectId];
  return {
    ...state,
    openTabIds,
    activeTabId: projectId
  };
}

export function closeProjectTab(state: HomeState, projectId: string): HomeState {
  const idx = state.openTabIds.indexOf(projectId);
  if (idx === -1) {
    return state;
  }
  const openTabIds = state.openTabIds.filter((id) => id !== projectId);
  let activeTabId = state.activeTabId;
  if (activeTabId === projectId) {
    activeTabId = openTabIds.length > 0 ? openTabIds[Math.max(0, idx - 1)] ?? null : null;
  }
  return {
    ...state,
    openTabIds,
    activeTabId
  };
}

export function renameProject(
  state: HomeState,
  projectId: string,
  nextTitle: string,
  now = Date.now()
): HomeState {
  const trimmed = nextTitle.trim();
  if (!trimmed) {
    return state;
  }
  const projects = state.projects.map((item) =>
    item.id === projectId ? { ...item, title: trimmed, updatedAt: now } : item
  );
  const existingDoc = state.documents[projectId];
  const documents = existingDoc
    ? { ...state.documents, [projectId]: { ...existingDoc, title: trimmed } }
    : state.documents;
  return {
    ...state,
    projects,
    documents
  };
}

export function duplicateProject(
  state: HomeState,
  projectId: string,
  now = Date.now()
): HomeState {
  const source = state.projects.find((item) => item.id === projectId);
  if (!source) {
    return state;
  }
  const id = `project-${now.toString(36)}-${state.untitledCount}`;
  const title = `${source.title} (Copy)`;
  const copy: ProjectRecord = {
    id,
    title,
    kind: source.kind,
    subject: source.subject,
    fixtureUrl: source.fixtureUrl,
    createdAt: now,
    updatedAt: now
  };
  const sourceDoc = state.documents[projectId];
  const nextDoc: QuizDocument = sourceDoc
    ? { ...sourceDoc, id, title }
    : createStarterDocument(id, title, source.kind);
  return {
    ...state,
    projects: [copy, ...state.projects],
    untitledCount: state.untitledCount + 1,
    documents: source.fixtureUrl && !sourceDoc
      ? state.documents
      : { ...state.documents, [id]: nextDoc }
  };
}

export function deleteProject(state: HomeState, projectId: string): HomeState {
  const projects = state.projects.filter((item) => item.id !== projectId);
  if (projects.length === state.projects.length) {
    return state;
  }
  const afterClose = closeProjectTab(state, projectId);
  const nextDocs = { ...state.documents };
  delete nextDocs[projectId];
  return {
    ...afterClose,
    projects,
    documents: nextDocs
  };
}

export function filterProjects(
  projects: ProjectRecord[],
  query: string,
  kind: ProjectKind | "all" = "all"
): ProjectRecord[] {
  const trimmed = query.trim().toLowerCase();
  return [...projects]
    .filter((item) => {
      if (kind !== "all" && item.kind !== kind) {
        return false;
      }
      if (!trimmed) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(trimmed) ||
        item.subject.toLowerCase().includes(trimmed) ||
        KIND_LABELS[item.kind].toLowerCase().includes(trimmed)
      );
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) {
    return "Just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 30) {
    return `${days}d ago`;
  }
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function readHomeState(): HomeState {
  const fallback = createDefaultHomeState();
  try {
    const raw = window.localStorage.getItem(HOME_STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return fallback;
    }
    const data = parsed as Partial<HomeState>;
    const storedProjects = Array.isArray(data.projects)
      ? data.projects.filter(
          (item): item is ProjectRecord =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.title === "string" &&
            typeof item.createdAt === "number" &&
            typeof item.updatedAt === "number"
        )
      : fallback.projects;
    const baseProjects = storedProjects.length > 0 ? storedProjects : fallback.projects;
    const existingIds = new Set(baseProjects.map((item) => item.id));
    const existingFixtureUrls = new Set(
      baseProjects.map((item) => item.fixtureUrl).filter((url): url is string => Boolean(url))
    );
    const missingSeeds = fallback.projects.filter(
      (seed) =>
        Boolean(seed.fixtureUrl) &&
        !existingIds.has(seed.id) &&
        !existingFixtureUrls.has(seed.fixtureUrl!)
    );
    const projects = missingSeeds.length > 0 ? [...baseProjects, ...missingSeeds] : baseProjects;
    const validIds = new Set(projects.map((item) => item.id));
    const openTabIds = Array.isArray(data.openTabIds)
      ? data.openTabIds.filter((id): id is string => typeof id === "string" && validIds.has(id))
      : fallback.openTabIds.filter((id) => validIds.has(id));
    const activeTabId =
      typeof data.activeTabId === "string" && openTabIds.includes(data.activeTabId)
        ? data.activeTabId
        : null;
    const untitledCount =
      typeof data.untitledCount === "number" && data.untitledCount >= 1
        ? Math.floor(data.untitledCount)
        : Math.max(1, projects.length);
    const documents =
      data.documents && typeof data.documents === "object"
        ? (data.documents as Record<string, QuizDocument>)
        : {};
    return {
      projects,
      openTabIds,
      activeTabId,
      untitledCount,
      documents
    };
  } catch {
    return fallback;
  }
}

export function writeHomeState(state: HomeState): void {
  try {
    window.localStorage.setItem(HOME_STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

export function buildAppRoutePath(route: AppRoute): string {
  if (route.view === "project") {
    return `/${route.kind}/${encodeURIComponent(route.projectId)}`;
  }
  if (route.nav === "recents") {
    return "/";
  }
  return `/${route.nav}`;
}

export function parseAppRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (normalized === "/" || normalized === "/recents") {
    return { view: "home", nav: "recents" };
  }
  if (normalized === "/my-files") {
    return { view: "home", nav: "my-files" };
  }
  if (normalized === "/lesson") {
    return { view: "home", nav: "lesson" };
  }
  if (normalized === "/community") {
    return { view: "home", nav: "community" };
  }
  const projectMatch = normalized.match(/^\/(riviw|quiz|present|docs)\/([^/]+)$/);
  if (projectMatch?.[1] && projectMatch[2]) {
    try {
      return {
        view: "project",
        kind: projectMatch[1] as ProjectKind,
        projectId: decodeURIComponent(projectMatch[2])
      };
    } catch {
      return { view: "home", nav: "recents" };
    }
  }
  return { view: "home", nav: "recents" };
}
