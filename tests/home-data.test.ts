import { describe, expect, it } from "vitest";
import {
  buildAppRoutePath,
  closeProjectTab,
  createDefaultHomeState,
  createLesson,
  createProjectRecord,
  DEFAULT_PROJECT_ID,
  deleteProject,
  deriveTitleFromPrompt,
  duplicateProject,
  filterProjects,
  formatRelativeTime,
  HOME_STORAGE_KEY,
  inferProjectKind,
  openProjectTab,
  parseAppRoute,
  readHomeState,
  renameProject,
  SYSTEM_TEST_FIXTURE_URL,
  SYSTEM_TEST_PROJECT_ID,
  updateLesson,
  writeHomeState
} from "../src/editor/home/data";

describe("home data", () => {
  it("keeps files when a chapter is removed and clears stale assignments", () => {
    const state = createLesson(createDefaultHomeState());
    const id = state.activeTabId!;
    const grouped = updateLesson(state, id, {
      projectIds: [DEFAULT_PROJECT_ID, SYSTEM_TEST_PROJECT_ID],
      chapters: [{ id: "one", title: "Intro" }, { id: "two", title: "Exercises" }],
      chapterByProject: { [DEFAULT_PROJECT_ID]: "one", [SYSTEM_TEST_PROJECT_ID]: "two", missing: "one" }
    });
    const edited = updateLesson(grouped, id, {
      chapters: [{ id: "two", title: "Practice" }],
      durationMinutes: -3
    });
    expect(edited.lessons[0]).toMatchObject({
      projectIds: [DEFAULT_PROJECT_ID, SYSTEM_TEST_PROJECT_ID],
      chapterByProject: { [SYSTEM_TEST_PROJECT_ID]: "two" },
      durationMinutes: null
    });
    expect(edited.lessons[0]?.chapterByProject).toEqual({ [SYSTEM_TEST_PROJECT_ID]: "two" });
    expect(deleteProject(edited, SYSTEM_TEST_PROJECT_ID).lessons[0]?.chapterByProject).toEqual({});
    expect(updateLesson(edited, id, { projectIds: [] }).lessons[0]?.chapterByProject).toEqual({});
  });

  it("opens lessons alongside files and keeps unique references to all four kinds", () => {
    let state = createDefaultHomeState();
    const ids: string[] = [];
    for (const kind of ["riviw", "quiz", "present", "docs"] as const) {
      const result = createProjectRecord(state, { kind });
      ids.push(result.project.id);
      state = result.state;
    }
    const opened = createLesson(state);
    const id = opened.lessons[0]!.id;
    expect(opened.activeTabId).toBe(id);
    expect(parseAppRoute(buildAppRoutePath({ view: "lesson", lessonId: id })))
      .toEqual({ view: "lesson", lessonId: id });
    const edited = updateLesson(opened, id, { title: "  Optics  ", projectIds: [...ids, ...ids, "missing"] });
    expect(edited.lessons[0]).toMatchObject({ title: "Optics", projectIds: ids });
    const closed = closeProjectTab(edited, id);
    expect(closed.activeTabId).toBe(state.activeTabId);
    expect(openProjectTab(closed, id).openTabIds).toEqual(opened.openTabIds);
    expect(deleteProject(edited, ids[0]!).lessons[0]?.projectIds).toEqual(ids.slice(1));
    expect(updateLesson(edited, id, { projectIds: [] }).projects).toEqual(state.projects);
  });

  it("seeds the default quiz projects with only physics-quiz open and Home active", () => {
    const state = createDefaultHomeState(1_000_000);
    expect(state.projects).toHaveLength(2);
    expect(state.projects[0]?.id).toBe(DEFAULT_PROJECT_ID);
    expect(state.projects[1]).toMatchObject({
      id: SYSTEM_TEST_PROJECT_ID,
      kind: "quiz",
      subject: "Physics",
      title: "Waves & Optics System Test",
      fixtureUrl: SYSTEM_TEST_FIXTURE_URL
    });
    expect(state.openTabIds).toEqual([DEFAULT_PROJECT_ID]);
    expect(state.activeTabId).toBeNull();
  });

  it("merges missing seed fixture projects into cached localStorage state", () => {
    const previousWindow = globalThis.window;
    const storage = new Map<string, string>();
    const cached = {
      projects: [
        {
          id: DEFAULT_PROJECT_ID,
          title: "Functions, Graphs & Interactive Proof",
          kind: "quiz",
          subject: "Physics",
          fixtureUrl: "/fixtures/physics-quiz/quiz.json",
          createdAt: 1000,
          updatedAt: 2000
        }
      ],
      openTabIds: [DEFAULT_PROJECT_ID],
      activeTabId: null,
      untitledCount: 2,
      documents: {}
    };
    storage.set(HOME_STORAGE_KEY, JSON.stringify(cached));
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (key: string) => storage.get(key) ?? null,
          setItem: (key: string, value: string) => storage.set(key, value)
        }
      }
    });
    try {
      const state = readHomeState();
      expect(state.projects.map((p) => p.id)).toEqual([
        DEFAULT_PROJECT_ID,
        SYSTEM_TEST_PROJECT_ID
      ]);
      expect(state.untitledCount).toBe(2);
      expect(state.lessons).toEqual([]);
      const opened = createLesson(state);
      const saved = updateLesson(opened, opened.activeTabId!, {
        projectIds: [DEFAULT_PROJECT_ID],
        description: "Learn about wave motion",
        durationMinutes: 45,
        chapters: [{ id: "one", title: "Introduction" }],
        chapterByProject: { [DEFAULT_PROJECT_ID]: "one" }
      });
      writeHomeState(saved);
      expect(readHomeState()).toEqual(saved);
      storage.set(HOME_STORAGE_KEY, JSON.stringify({
        ...saved,
        lessons: [{ id: opened.activeTabId, title: "Legacy", projectIds: [DEFAULT_PROJECT_ID], updatedAt: 1 }]
      }));
      expect(readHomeState().lessons[0]).toMatchObject({
        title: "Legacy", projectIds: [DEFAULT_PROJECT_ID], chapters: [], chapterByProject: {},
        description: "", durationMinutes: null
      });
    } finally {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: previousWindow
      });
    }
  });

  it("infers project kinds and derives clean titles from prompts", () => {
    expect(inferProjectKind("Review my essay draft")).toBe("riviw");
    expect(inferProjectKind("Create a presentation deck on optics")).toBe("present");
    expect(inferProjectKind("Summarize my biology notes")).toBe("docs");
    expect(inferProjectKind("Build me a quiz about waves")).toBe("quiz");

    expect(deriveTitleFromPrompt("  build me a quiz!  ")).toBe("Build me a quiz");
    expect(deriveTitleFromPrompt("")).toBe("Untitled Project");
    expect(deriveTitleFromPrompt("a".repeat(60), 20)).toBe(`A${"a".repeat(19)}...`);
  });

  it("creates, opens, closes, renames, duplicates, and deletes projects", () => {
    const base = createDefaultHomeState(10_000);
    const created = createProjectRecord(base, { kind: "docs", now: 20_000 });
    expect(created.project.title).toBe("Untitled Project 1");
    expect(created.state.projects).toHaveLength(3);
    expect(created.state.activeTabId).toBe(created.project.id);
    expect(created.state.documents[created.project.id]?.blocks).toHaveLength(1);

    const renamed = renameProject(created.state, created.project.id, "  Linear Algebra  ", 30_000);
    expect(renamed.projects.find((p) => p.id === created.project.id)?.title).toBe("Linear Algebra");
    expect(renamed.documents[created.project.id]?.title).toBe("Linear Algebra");

    const duplicated = duplicateProject(renamed, created.project.id, 40_000);
    expect(duplicated.projects).toHaveLength(4);
    expect(duplicated.projects[0]?.title).toBe("Linear Algebra (Copy)");

    const closed = closeProjectTab(duplicated, created.project.id);
    expect(closed.openTabIds).not.toContain(created.project.id);
    expect(closed.activeTabId).toBe(DEFAULT_PROJECT_ID);

    const reopened = openProjectTab(closed, created.project.id);
    expect(reopened.activeTabId).toBe(created.project.id);

    const deleted = deleteProject(reopened, created.project.id);
    expect(deleted.projects.some((p) => p.id === created.project.id)).toBe(false);
    expect(deleted.documents[created.project.id]).toBeUndefined();
    expect(deleted.activeTabId).toBe(DEFAULT_PROJECT_ID);
  });

  it("filters and sorts projects by search query and kind", () => {
    const base = createDefaultHomeState(10_000);
    const withDocs = createProjectRecord(base, {
      title: "Chemistry Notes",
      kind: "docs",
      now: 20_000
    }).state;
    const withDeck = createProjectRecord(withDocs, {
      title: "Physics Slides",
      kind: "present",
      now: 30_000
    }).state;

    expect(filterProjects(withDeck.projects, "", "all").map((p) => p.title)).toEqual([
      "Physics Slides",
      "Chemistry Notes",
      "Functions, Graphs & Interactive Proof",
      "Waves & Optics System Test"
    ]);
    expect(filterProjects(withDeck.projects, "physics", "all")).toHaveLength(3);
    expect(filterProjects(withDeck.projects, "", "docs").map((p) => p.title)).toEqual([
      "Chemistry Notes"
    ]);
  });

  it("formats relative timestamps", () => {
    const now = 10_000_000;
    expect(formatRelativeTime(now - 5_000, now)).toBe("Just now");
    expect(formatRelativeTime(now - 5 * 60_000, now)).toBe("5m ago");
    expect(formatRelativeTime(now - 3 * 3_600_000, now)).toBe("3h ago");
    expect(formatRelativeTime(now - 2 * 86_400_000, now)).toBe("2d ago");
  });

  it("builds and parses distinct URLs for home sections and project types", () => {
    expect(buildAppRoutePath({ view: "home", nav: "recents" })).toBe("/");
    expect(buildAppRoutePath({ view: "home", nav: "my-files" })).toBe("/my-files");
    expect(buildAppRoutePath({ view: "home", nav: "lesson" })).toBe("/lesson");
    expect(buildAppRoutePath({ view: "home", nav: "community" })).toBe("/community");
    expect(buildAppRoutePath({ view: "home", nav: "citations-papers" })).toBe("/citations/papers");
    expect(buildAppRoutePath({ view: "home", nav: "citations-groups" })).toBe("/citations/groups");
    expect(buildAppRoutePath({ view: "home", nav: "citations-duplicates" })).toBe(
      "/citations/duplicates"
    );
    expect(buildAppRoutePath({ view: "project", kind: "riviw", projectId: "draft-1" })).toBe(
      "/riviw/draft-1"
    );
    expect(buildAppRoutePath({ view: "project", kind: "quiz", projectId: "physics-quiz" })).toBe(
      "/quiz/physics-quiz"
    );
    expect(buildAppRoutePath({ view: "project", kind: "present", projectId: "deck-1" })).toBe(
      "/present/deck-1"
    );
    expect(buildAppRoutePath({ view: "project", kind: "docs", projectId: "notes-1" })).toBe(
      "/docs/notes-1"
    );

    expect(parseAppRoute("/")).toEqual({ view: "home", nav: "recents" });
    expect(parseAppRoute("/recents")).toEqual({ view: "home", nav: "recents" });
    expect(parseAppRoute("/my-files/")).toEqual({ view: "home", nav: "my-files" });
    expect(parseAppRoute("/lesson")).toEqual({ view: "home", nav: "lesson" });
    expect(parseAppRoute("/community")).toEqual({ view: "home", nav: "community" });
    expect(parseAppRoute("/citations")).toEqual({ view: "home", nav: "citations-papers" });
    expect(parseAppRoute("/citations/papers")).toEqual({ view: "home", nav: "citations-papers" });
    expect(parseAppRoute("/citations/groups")).toEqual({ view: "home", nav: "citations-groups" });
    expect(parseAppRoute("/citations/duplicates")).toEqual({
      view: "home",
      nav: "citations-duplicates"
    });
    expect(parseAppRoute("/riviw/draft-1")).toEqual({
      view: "project",
      kind: "riviw",
      projectId: "draft-1"
    });
    expect(parseAppRoute("/quiz/physics-quiz")).toEqual({
      view: "project",
      kind: "quiz",
      projectId: "physics-quiz"
    });
    expect(parseAppRoute("/present/deck-1")).toEqual({
      view: "project",
      kind: "present",
      projectId: "deck-1"
    });
    expect(parseAppRoute("/docs/notes-1")).toEqual({
      view: "project",
      kind: "docs",
      projectId: "notes-1"
    });
    expect(parseAppRoute("/project/physics-quiz")).toEqual({ view: "home", nav: "recents" });
    expect(parseAppRoute("/unknown")).toEqual({ view: "home", nav: "recents" });
  });
});
