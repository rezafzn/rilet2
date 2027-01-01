# DESIGN.md

Living design specification for Rilet's sidebar and UI prototypes. All tokens, geometry, and interaction rules in this file mirror the current source of truth in [sidebar.html](exp/sidebar/sidebar.html). Update this document whenever tokens or components change.

---

## 1. Design Tokens

### Brand & Surfaces

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--primary` | `#2633fe` | Active rail icon, active rail indicator bar (never used on text input focus borders) |
| `--primary-soft` | `#eef0ff` | Rail icon hover/active background, Edit empty-state icon container |
| `--primary-border` | `#a5aaff` | Resize handle hover/active indicator, quote accent bar |
| `--bg-canvas` | `#f7f7f8` | Outer page background |
| `--bg-surface` | `#ffffff` | Sidebar shell, panel headers, tree body, open branch ring fill, copy button |
| `--bg-subtle` | `#fafafa` | Pinned bottom commit inspector background |
| `--bg-hover` | `#f4f4f5` | Row hover fill, neutral badges, sync pill, icon button hover |
| `--bg-active` | `#ececef` | Active row fill (`aria-current="page"`) — intentionally darker than hover |
| `--bg-tooltip` | `#18181b` | Floating truncation preview tooltip background |
| `--border-surface` | `#e4e4e7` | Shell right border, elevated header border, inspector top divider, copy button border |
| `--border-divider` | `#f0f0f2` | Subtle resting header bottom border, icon rail right divider |
| `--border-line` | `#d4d4d8` | Default neutral tree connector stems and elbows (`2px`) |

### Text & Icon Colors

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--text-primary` | `#18181b` | Panel titles, root labels, active rows, inspector title, tooltips |
| `--text-branch` | `#27272a` | Branch row labels, commit headline text |
| `--text-secondary` | `#52525b` | Default leaf labels, inspector description, copy button text |
| `--text-muted` | `#71717a` | Timestamps, SHAs, count pills, author meta, empty state copy |
| `--text-tooltip` | `#fafafa` | Tooltip text |
| `--triangle-default` | `#71717a` | Disclosure triangle resting fill |
| `--triangle-hover` | `#27272a` | Disclosure triangle hover fill |
| `--icon-default` | `#71717a` | Leaf icon resting stroke, commit node dot border, header icon buttons |
| `--icon-hover` | `#27272a` | Leaf icon hover and active stroke |
| `--focus-ring` | `#2563eb` | Keyboard `:focus-visible` outline (`2px`, `offset: -2px`) |

### Branch Connector Semantics (History)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--line-open` | `#16a34a` | Open/active branch elbow (`::before`) and hollow fork ring border |
| `--line-open-soft` | `#86efac` | Nested commits' stems and elbows inside an open branch |
| `--line-merged` | `#7c3aed` | Merged branch elbow, return stem into merge commit, solid dot & merge diamond |
| `--line-merged-soft` | `#c4b5fd` | Nested commits' stems and elbows inside a merged branch |

### Semantic Status & Diff Accents

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--accent-add` | `#15803d` | Diff addition count (`+N`) |
| `--accent-add-bar` | `#16a34a` | HEAD node dot fill, active branch dot, diff bar add blocks |
| `--accent-add-bg` | `#dcfce7` | HEAD node dot halo (`box-shadow: 0 0 0 3px`) |
| `--accent-del` | `#b91c1c` | Diff deletion count (`-N`) |
| `--accent-del-bar` | `#dc2626` | Diff bar delete blocks |
| `--accent-head-text` | `#166534` | `HEAD` branch tag text, copied SHA button text |
| `--accent-head-bg` | `#f0fdf4` | `HEAD` branch tag background, copied SHA button fill |
| `--accent-head-border` | `#bbf7d0` | `HEAD` branch tag border, copied SHA button border |
| `--accent-merged-text` | `#5b21b6` | `merged` branch tag text |
| `--accent-merged-bg` | `#f5f3ff` | `merged` branch tag background |

---

## 2. Typography

### Font Stacks

- `--font-sans`: `"Urbanist", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
  - Loaded weights: **`500;600;700`** (weight `400` is intentionally **not** used because it renders too thin for body/UI legibility at small sizes).
  - Global letter-spacing on `body`: **`0.015em`** (compensates for Urbanist's tight geometric sidebearings).
- `--font-mono`: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
  - Loaded weights: **`400;500`**.
  - Explicitly resets `letter-spacing: 0` on monospace UI elements so they do not inherit `0.015em` from `body` (branch row labels use `-0.015em`).
  - Always use `font-variant-numeric: tabular-nums` for counts, timestamps, and diff stats.

### Type Scale

| Role | Font | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Panel title (`Outline`, `Edit`, `History`) | Sans | `14px` | `600` | `1.2` | `0.01em` |
| Tree root row (Outline) | Sans | `14px` | `700` | `1.45` | `0.01em` |
| Tree root row (History) | Mono | `13px` | `600` | `1.45` | `-0.015em` |
| Branch row (Outline) | Sans | `13px` | `600` | `1.45` | `0.015em` |
| Branch row (History) | Mono | `12.5px` | `500` | `1.45` | `-0.015em` |
| Leaf row / default (Outline) | Sans | `13px` | `500` | `1.45` | `0.015em` |
| Leaf row / active (Outline) | Sans | `13px` | `600` | `1.45` | `0.015em` |
| Commit headline | Sans | `12.5px` | `500` | `1.45` | `0.015em` |
| Inspector title | Sans | `12.5px` | `600` | `1.35` | `0.015em` |
| Inspector description | Sans | `12px` | `500` | `1.48` | `0.015em` |
| Truncation tooltip | Sans | `12px` | `600` | `1.4` | `0.015em` |
| Count pill | Sans | `11px` | `600` | `1.2` | `0.02em` |
| Commit time / author meta / inspector footer | Sans | `11px` | `500` | `1–1.2` | `0.015em` |
| Commit SHA / diff stat / branch tag / sync pill | Mono | `10–10.5px` | `500` | `1–1.1` | `0` |

### Text Input & Focus State Rule

For any typable surface (search bars, chat composers, inline rename inputs, and text fields):

- **Do not highlight the container color on focus.** Keep the outer border color, background fill, text color, and leading icon color unchanged when focused (`:focus` / `:focus-within`).
- **No outer focus ring or glow.** Do not add `box-shadow` rings or colored `outline`s around typing boxes.
- **Caret only.** Rely solely on the native blinking text cursor (caret) to indicate active typing focus.

### Tooltip Consistency Rule

All hover/focus tooltips across both sidebars and interactive controls must reuse the single shared portal tooltip (`.truncation-tooltip`):

- **Background / text**: `--bg-tooltip` (`#18181b`) / `--text-tooltip` (`#fafafa`)
- **Geometry**: `padding: 8px 12px`, `border-radius: var(--radius-row)` (`8px`), `font-size: 12px`, `line-height: 1.4`
- **Arrow**: `7×7px` rotated square pointer (`::before`) aligned to the trigger via `--arrow-x` when placed above (`data-placement="top"`) or vertically centered when placed beside (`data-placement="right"`)
- **Shadow & motion**: `0 4px 14px rgba(0, 0, 0, 0.14), 0 1px 2px rgba(0, 0, 0, 0.08)`; fades/slides with `140ms ease` + `140ms var(--ease)`
- **Intent delay**: Wait **`500ms`** on mouse hover (`mouseenter` / `:hover`) before showing any tooltip so quick pointer sweeps never trigger noisy popups. Hide immediately on mouse leave (`0ms` delay) and show immediately on keyboard `:focus-visible` (`0ms` delay).
- **Do not** build separate ad-hoc CSS `::after` tooltips or native-only `title` styling that diverges from this component.

### Descender Safety Rule

Whenever a label uses `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`, set `line-height: 1.45` and `padding-block: 2px` on `.tree-label`. Never use `line-height: 1` with `Urbanist` + `overflow: hidden`, or descenders (`g`, `p`, `y`) will clip at the bottom.

### Text Selection Rule

Prevent unintended text highlighting on interactive chrome while keeping all editable and readable content selectable:

- **Non-selectable chrome (`-webkit-user-select: none; user-select: none;`)**: Apply globally in [tokens.css](src/editor/theme/tokens.css) to `button`, `[role="button"]`, `[role="tab"]`, `[role="tablist"]`, `[role="menuitem"]`, `[role="menuitemradio"]`, `[role="menuitemcheckbox"]`, `[role="option"]`, `[role="switch"]`, `[role="separator"]`, `[role="treeitem"]`, and `summary`. Also apply it in CSS modules to non-button chrome: tab bars, toolbar strips, headers, drag handles (`.grip`), scroll rails (`.scrollRail`), code editor gutters (`.dwMdGutter`), badges, status pills, chips (`.inlineTag`, `.inlineCardTag`, `.mdChip`, `.answerTag`, `.optionKey`), popover headings, and non-interactive previews/tooltips.
- **Explicitly restored selectable/editable regions (`-webkit-user-select: text; user-select: text;`)**: Restore globally in [tokens.css](src/editor/theme/tokens.css) on text-like `input` elements (excluding `button`, `submit`, `reset`, `checkbox`, `radio`, `range`, and `color`), `textarea`, `[contenteditable="true"]`, and `[contenteditable=""]` so nested inputs/editors inside non-selectable containers (for example, inline rename inputs inside `role="button"` project cards or chat header title inputs) always allow text selection.
- **Selectable content**: Leave prose, headings, descriptions, commit descriptions/SHAs in the inspector, chat messages, `pre`/`code` blocks, markdown editors, and table/metadata values selectable (inheriting default `auto`/`text` selection). Do not force `user-select: text` on bare `<code>` globally, because `<code>` nested inside a `<button>` (such as `.commitSha` in History tree rows) should remain non-selectable.
- **No blanket `body` / `*` suppression**: Never put `user-select: none` on `body` or `*` at rest. Reserve `body.is-resizing` strictly for active pointer-drag resizing.
- **Semantic helpers & prefixing**: Always pair `-webkit-user-select` before `user-select`. Prefer the base rules in [tokens.css](src/editor/theme/tokens.css), CSS module classes, or the `.no-select` / `.select-text` utility classes over ad-hoc inline `style` attributes.
- **Interaction preservation**: Keep `:focus-visible` focus rings, keyboard navigation, and pointer/drag-to-scroll interactions (`touch-action: none` on rails/handles) unchanged.

---

## 3. Spacing, Layout & Radii

### Spacing Scale (`4px` base)

| Token | Value |
| :--- | :--- |
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-8` | `32px` |

### Border Radii

| Token / Usage | Value |
| :--- | :--- |
| `--radius-row` (tree rows, search box, rail buttons, tooltips) | `8px` |
| Header icon buttons, sync pill, copy SHA button | `6px` |
| Empty state icon box | `10px` |
| Pills, avatars, node dots, branch junction rings | `999px` |
| Active bar | `0 2px 2px 0` |
| Diff blocks, merge diamond | `1.5px` |

### Sidebar Shell Geometry

| Property | Value | Notes |
| :--- | :--- | :--- |
| Default width | `321px` | 75% of original `428px` |
| Minimum width | `240px` | Keyboard `Home` target |
| Maximum width | `min(640px, 100vw)` | Keyboard `End` target |
| Icon rail width | `48px` | Contains `34×34px` rail buttons (`Outline`, `Edit`, `History`) |
| Panel header height | `56px` | Pinned top, elevates (`is-elevated`) when scrolled > `2px` |
| Tree row height | `32px` (`min-height: var(--space-8)`) | Padding `0 8px`, gap `8px`, `16×16px` icon/triangle slot |
| Resize handle | `6px` hit zone (`right: -3px`) | Renders `2px` bar on hover/focus/drag; double-click resets to `321px` |

---

## 4. Tree Connector Geometry Rules

All connector lines use **exact integer `2px`** dimensions to prevent Chromium sub-pixel rounding mismatches between `border-width` and `width`. Never use `1.5px` or `2.5px` on lines/borders that meet.

```
.tree-panel        { margin-left: 11px; }
.tree-children     { padding-left: 20px; }
.tree-item::before { left: -16px; width: 12px; height: 21px; border: 0 0 2px 2px; border-bottom-left-radius: 8px; }
.tree-item::after  { left: -16px; top: 13px; bottom: 0; width: 2px; z-index: 0; }
```

- **Parent triangle center**: `8px` row padding + `8px` half slot = `16px`.
- **Line center**: `11px` panel margin + `20px` children padding − `15px` line center = **`16px`** (exact alignment).
- **Clip safety**: `20px − 19px (dot left edge) = +1px` clearance inside `.tree-panel-inner { overflow: hidden; }`.
- **Tangent match**: `21px` elbow height − `8px` corner radius = **`13px`** where `::after` begins (zero overlap).
- **Layering order (`z-index`)**:
  - `0` — Grey vertical stems (`::after`)
  - `1` — Colored curved elbows (`.tree-item--branch-open::before`, `.tree-item--branch-merged::before`, `.tree-item--merge-commit::before`) so curves glide cleanly over the grey `main` line
  - `2` — Branch markers (`.branch-junction` hollow ring for open branches, solid violet dot for merged branches, `7×7px` rotated diamond for merge commits), positioned on the straight vertical stem at `top: 4px` so they never break the curved corner

---

## 5. Motion & Transitions

| Token / Interaction | Value |
| :--- | :--- |
| `--ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| `--duration` | `200ms` (panel `grid-template-rows` expand/collapse) |
| Row / icon / button hover | `140ms ease` |
| Disclosure triangle rotate | `180ms var(--ease)` (`rotate(-90deg)` when collapsed) |
| Tooltip hover delay | `500ms` (`0ms` on `:focus-visible` and on exit) |
| Tooltip fade/slide | `140ms ease` + `140ms var(--ease)` |
| Scroll edge elevation | `180ms ease` |

All transitions are disabled under `@media (prefers-reduced-motion: reduce)`.

---

## 6. Component & Icon Assets

| View | Icon Asset | Notes |
| :--- | :--- | :--- |
| Outline | [ico-outline.svg](dist/icon/ico-outline.svg) | Inlined with `fill="currentColor"`, default active tab |
| Edit | [ico-edit.svg](dist/icon/ico-edit.svg) | Inlined with `stroke="currentColor"`, placeholder view |
| History | [ico-history.svg](dist/icon/ico-history.svg) | Inlined with `stroke="currentColor"`, commit graph + inspector |

---

## 7. Changelog

- **Text selection rule**: Added global interactive-chrome `user-select: none` and nested editable `user-select: text` restoration rules (with `-webkit-user-select` prefixes and `.no-select` / `.select-text` utilities) in [tokens.css](src/editor/theme/tokens.css), updated CSS modules for non-button chrome/badges/handles/gutters, and documented the rule under Typography & Interaction rules.
- **Tooltip intent delay**: Standardized **`500ms`** mouse hover delay (`0ms` on `:focus-visible` and exit) across Tooltip Consistency Rule and Motion & Transitions, matching [sidebar.html](exp/sidebar/sidebar.html) and [floating-bar.css](exp/sidebar/floating-bar.css).
- **Initial spec**: Consolidated all tokens, `Urbanist`/`JetBrains Mono` typography rules, `321px` resizable sidebar shell, integer `2px` connector math, branch open/merge `z-index` layering, and icon mapping from [sidebar.html](exp/sidebar/sidebar.html).
