# AGENTS.md

CI level: Lite

Single source of truth for every coding agent working in this repository. Agent-specific files (`CLAUDE.md`, `GEMINI.md`) are thin pointers with no unique content.

## Scope

- `src/` holds production code: `src/editor/` (Vite + React + TypeScript + CSS Modules workspace) and `src/compiler/` (pure block model and HTML/CSS/JS compiler with zero React or studio dependency).
- `exp/` holds scratch front-end prototypes and is excluded from lint, type, test, and markdown rules.
- `dist/icon/` holds static SVG icons. Build outputs go to ignored directories (`dist/app/`, `dist/assets/`).
- Product requirements live in `PRD.md`. Design tokens and geometry live in `DESIGN.md`.
- Four project types exist across the app: `Riviw` (`riviw`), `Quiz` (`quiz`), `Present` (`present`), and `Docs` (`docs`).
- App routes: `/` (Recents), `/my-files`, `/lesson`, `/community`, and `/{riviw|quiz|present|docs}/<id>` for open projects.

## Working rules

- CodeGraph first. Check for `.codegraph/` at the repository root; if missing, run `codegraph init -y`. Before using grep, find, or file reads to understand or locate code, query CodeGraph (`codegraph_explore` MCP tool where available, otherwise `codegraph explore "<symbols or question>"`). If `codegraph` is not installed, ask the user to install it.
- Empirical answers. Every claim about the code, its behavior, a bug, or a fix must rest on evidence gathered in the current session (command output, test result, file path and line number, or reproduction). Label any unverified claim `not verified` and give the command that would verify it.
- One problem, lowest layer. Solve problems in codebase structure, types, lint, or tests before adding prose. Whenever an agent is corrected, convert the correction into a mechanical gate when possible; add a prose rule only when no mechanical option exists.
- No quick fixes. Do not paper over symptoms with timers, sleeps, retries, or polling to dodge a race. Fix the root cause.
- Keep `AGENTS.md` updated whenever a gate or CI level changes. Raising the CI level gets its own branch and PR; lowering it happens only when explicitly requested by the user.

## Rules map

| Rule | Mechanism | Enforcing file | Check command |
| --- | --- | --- | --- |
| Strict type and compiler settings | TypeScript compiler | `tsconfig.json` | `pnpm run typecheck` |
| One folder per feature (`src/editor/<feature>/`) | Structural check script | `scripts/check-boundaries.mjs` | `pnpm run lint` |
| Import ban: `src/` must not import `exp/` | ESLint `no-restricted-imports` | `eslint.config.mjs` | `pnpm run lint` |
| Import ban: `src/compiler/` must not import `src/editor/` or React | ESLint `no-restricted-imports` | `eslint.config.mjs` | `pnpm run lint` |
| No unsolicited markdown files | Allowlist check script | `scripts/check-markdown.mjs` | `pnpm run lint` |
| No secrets in repository | Pattern scan script + `.gitignore` | `scripts/check-secrets.mjs`, `.gitignore` | `pnpm run lint` |
| Unit and integration tests | Vitest runner | `tests/policy.test.ts` | `pnpm test` |
| Terse single-line commit messages (max 72 chars, no body) | Git `commit-msg` hook | `.githooks/commit-msg` | `git config core.hooksPath` |
| Protected default branch (`main`) | Remote branch protection (pending remote) | `.github/workflows/ci.yml` | Configure on host once remote is added |
| Every correction becomes a gate | Review discipline | `AGENTS.md` | Manual check on PR review |
| CodeGraph index present | Local index | `.codegraph/` | `codegraph index` |
| No comments in code (`src/`, `scripts/`, `tests/`) | TypeScript lexer + CSS scanner script | `scripts/check-comments.mjs` | `pnpm run lint` |
| No hardcoded colors, sizes, or fonts outside token files | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| No timers or sleeps that hide races | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| Property-based tests for invariants | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| PR description check (`Gates passed`, `Invariants verified`) | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| Branch-name check in CI | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| Advisory AI verification on every PR | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| Preview deploys, staging auto-deploy, smoke tests, rollback doc | `prose only` (gate added in Full) | `AGENTS.md` | Added at Full |
| Visual regression against Figma, owned-branch commit hook, release readiness, gradual rollout, observability, rehearsed rollback, incident log | `prose only` (gate added in Professional) | `AGENTS.md` | Added at Professional |

## Verification

Run before finishing any change:

```sh
pnpm run check && pnpm run build
```
