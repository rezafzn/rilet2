# Rilet

Workspace for creating, reviewing, and organizing interactive learning materials (`Riviw`, `Quiz`, `Present`, and `Docs`) with a built-in cross-file citation manager.

## Features

- **Home & Navigation**: `Recents`, `My Files`, `Lesson`, `Community`, and **Citation Manager** (`Papers`, `Paper Groups`, `Duplicates`).
- **Project Types & Routes**:
  - `/` — Recents
  - `/my-files` — Local project library with type filters
  - `/lesson` and `/lesson/<id>` — Lesson builder grouping files across all four project types
  - `/community` — Community placeholder
  - `/citations/papers`, `/citations/groups`, `/citations/duplicates` — Citation Manager views
  - `/{riviw|quiz|present|docs}/<id>` — Open project workspace
- **Citation Manager (`Papers`)**:
  - Full-width citation entry bar with **Auto** (WebGL waving royal-blue gradient + automatic URL/DOI/ISBN detection), `Website`, `Book`, `Journal`, `Pre-Formatted`, and additional source types.
  - Shared citation database across workspaces (`projectIds` linked to files), `.bib`/`.ris`/`.csv` import, bibliography styles (APA 7, IEEE, MLA, Chicago, Harvard, and more), sort, and filter.
  - Single-line snapped summary/filter bar (`Total papers`, `Assigned`, `Unassigned`, `Peer-reviewed`, search, file scope filter, and select-all) with bulk assignment and removal.
- **Compiler & Workspace**:
  - `src/compiler/` — Pure block model and HTML/CSS/JS compiler with zero React or editor dependencies.
  - `src/editor/` — Vite + React 19 + TypeScript + CSS Modules workspace.

## Getting Started

```sh
pnpm install
pnpm dev
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Build production output to `dist/app/` |
| `pnpm preview` | Preview the production build |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint and repository checks (`boundaries`, `comments`, `markdown`, `secrets`) |
| `pnpm test` | Run Vitest unit and integration tests |
| `pnpm check` | Run `typecheck`, `lint`, and `test` |

## Repository Structure

```text
src/
  compiler/   Pure block model and compiler
  editor/     React workspace (app, home, sidebar, quiz, toolbar, chat, workspace, theme, icons)
public/
  icon/       Static SVG icons served at /icon/*
  fixtures/   Sample quiz fixtures and interactive artifacts
scripts/      Repository checks and Vite metadata proxy
tests/        Vitest test suite
exp/          Scratch front-end prototypes (excluded from checks)
```

## Docs

- [PRD.md](./PRD.md) — Product requirements
- [DESIGN.md](./DESIGN.md) — Design tokens, typography, spacing, and interaction rules
- [AGENTS.md](./AGENTS.md) — Repository rules, CI gates, and verification commands
