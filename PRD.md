# PRD: Interactive Teaching Material Studio

Oct 9, 2026 · @Reza

Teaching Material Studio is a browser-based, IDE-style workspace where teachers build interactive HTML/JavaScript lessons and quizzes by editing blocks directly or by chatting with an AI assistant, then share them with students as a single link.

## Problem and opportunity

Teachers who want interactive material (graded quizzes, simulations, drag-and-drop exercises) today choose between rigid quiz tools with fixed question types and hand-written HTML/JavaScript that most teachers cannot produce.

- **Quiz platforms** are easy but limited: the teacher cannot embed a custom simulation or visualisation next to a question.
- **Code editors** (VS Code and similar) are unlimited but assume programming skill and give no teaching-specific structure.
- **AI chatbots** can generate HTML, but the output is a pasted blob: no persistent project, no targeted edits, no way to point at question 7 and say "fix this".

The opportunity is a tool with the structure of an IDE (files, outline, search, project view) and the guidance of an AI collaborator, so a teacher can get from idea to a working interactive lesson in minutes and keep full control of the result.

## Goals, non-goals and success metrics

The product succeeds if a non-programmer teacher publishes a working interactive lesson in their first session. The targets below are proposed starting points to validate in beta, not commitments.

**Goals**

- Let teachers create interactive lessons and quizzes without writing code.
- Keep everything inspectable: every block can be switched to its HTML/JavaScript source.
- Make the AI assistant precise: it edits exactly the blocks the teacher references.
- Produce output that runs in any modern browser and can be shared by link.

**Non-goals (v1)**

- A full learning management system (rosters, grading workflows, parent portals).
- Real-time multi-user co-editing.
- Native mobile authoring; students use phones, but teachers author on desktop.
- General-purpose web development beyond teaching content.

| Metric | Proposed target | Why it matters |
| --- | --- | --- |
| Time to first published lesson (new teacher) | Under 20 minutes | Proves non-programmers can succeed |
| Lessons published per active teacher per month | 4 or more | Shows repeat use in a school term |
| AI edits accepted without manual rework | 70% or more | Measures assistant precision |
| Student page load on a mid-range phone | Under 3 seconds | Classroom Wi-Fi is often poor |
| Week-4 teacher retention | 40% or more | Signals real classroom fit |

## Users

| Persona | Who they are | Job to be done |
| --- | --- | --- |
| Teacher (primary) | School or tutoring teacher, comfortable with slides and documents, little or no coding | Turn a lesson plan into an interactive activity students can use on their own device |
| Teacher-power user | Teacher or instructional designer who knows some HTML/JS | Customise behaviour in code while keeping the editor's structure |
| Student | Learner aged roughly 10 and up, on a phone, tablet or laptop | Open a link, complete the activity, and see feedback immediately |
| School admin (later) | IT lead or department head | Control data, accounts and sharing across a school |

## Workspace at a glance

&#91;embedded content: workspace layout · 3 panels\]

Selecting blocks with the @ icon sends their numbers to the AI chat, so the assistant edits only those blocks. The left sidebar switches between four views; the canvas and chat stay visible throughout.

## Left sidebar requirements

A narrow icon rail switches the left panel between four views. Priorities: P0 = needed for MVP, P1 = beta, P2 = after v1.

| View | Requirement | Priority |
| --- | --- | --- |
| Files | Tree of project files (lesson pages, images, audio, data files) with create, rename, move, delete | P0 |
| Files | Attached files: teacher uploads PDFs, images, spreadsheets, and the AI can read them as context | P0 |
| Files | Per-file size limit and storage quota shown in the panel | P1 |
| Search and Replace | Search across all lesson files, with match case, whole word and regex options | P0 |
| Search and Replace | Replace in one match or all, with a preview of each change and undo | P0 |
| Search and Replace | Scope filter: current page, selected blocks, whole project | P1 |
| Outline | Auto-built tree of headings, sections and numbered questions; the current screen shows an "Introduction" entry with a filter box | P0 |
| Outline | Click an entry to scroll the canvas to it; drag entries to reorder sections | P1 |
| Outline | Filter box searches outline entries by text | P0 |
| Settings | Project settings: title, language, theme, accessibility defaults, scoring rules | P0 |
| Settings | Account, AI model and usage, sharing defaults | P1 |

## Project canvas requirements

The centre of the screen shows the open project as a vertical stack of blocks. A project opens in its own tab beside the Home tab (the mockup shows a project called "Raptor 1"). Each block compiles to HTML and JavaScript, so teachers edit visually and can drop to code at any time.

**Block types**

- **Header block:** title, instructions, cover image.
- **Question block:** numbered question text, an optional interactive area (simulation, image, chart, embedded widget), and an answer area.
- **Content block:** rich text, images, video, audio, tables.
- **Custom block:** free HTML/JavaScript written by the teacher or the AI.

**Question types.** A dropdown on each question block selects the type. Multiple choice is P0; true/false, multiple select, short answer, ordering, matching, drag-and-drop and numeric entry are P1.

| Capability | Requirement | Priority |
| --- | --- | --- |
| Select | Checkbox on the floating toolbar selects a block; multiple blocks can be selected for bulk actions and AI references | P0 |
| Edit | Pencil toggles inline editing of text, options and the correct answer | P0 |
| Code view | The code icon shows the block's HTML/JS beside or over the visual view; edits sync both ways | P0 |
| Reference | The @ icon adds the block's number to the AI chat (the mockup shows "@ 1, 3, 7, 9") | P0 |
| Delete | Trash icon deletes a block with a 10-second undo | P0 |
| Add | Plus icon inserts a new block below, with a type picker | P0 |
| Reorder | Up and down arrows move the block; drag-and-drop is P1 | P0 |
| Interactive area | A placeholder region in a question where a teacher or the AI adds a live widget | P0 |
| Live preview | Student view of the lesson in a side panel or full screen, with real scoring | P0 |
| Autosave | Save after every change, with version history | P0 |
| Project tabs | Several projects open at once, closable tabs, Home tab for the project list | P1 |
| Scoring | Per-question points, partial credit, feedback text for right and wrong answers | P1 |

## AI chat requirements

The right panel is a chat with an AI model that can read and change the project. Its defining feature is precision: the teacher points at specific blocks and the assistant edits only those.

| Capability | Requirement | Priority |
| --- | --- | --- |
| Chat | Streaming replies, markdown, code blocks, a message input ("What's for today?") with a send button | P0 |
| Block references | Selecting blocks with the @ toolbar icon, or typing @ in the input, attaches them to the message, shown as a header such as "@ 1, 3, 7, 9" | P0 |
| Scoped edits | When blocks are referenced, the assistant changes only those blocks and says what it changed | P0 |
| Edit checkpoints | Each applied change is marked in the thread (for example "Editing No 1") and links to the exact diff | P0 |
| Undo and revert | One click restores the project to before any checkpoint | P0 |
| Review before apply | Option to preview a change as a diff and accept or reject it | P1 |
| Attachments | The plus button attaches files or images as context (a worksheet photo, a syllabus PDF) | P0 |
| Generate | Create a full lesson, a set of questions or an interactive widget from a prompt or an attached document | P0 |
| Explain | Ask why a block behaves a certain way; the assistant explains the code in plain language | P1 |
| Pedagogy helpers | Adjust reading level, add hints, translate, create variants of a question | P1 |
| Usage | Plan badge on the account icon, with a visible AI usage meter | P1 |

**Rules for AI changes**

- The assistant never edits unreferenced blocks unless the teacher asks for a project-wide change.
- Every change is reversible and listed in version history.
- Generated code runs in the same sandbox as teacher-written code (see Technical approach).

## Publishing and student experience

A lesson is only useful once students can open it, so publishing must take one click.

| Capability | Requirement | Priority |
| --- | --- | --- |
| Share link | Publish creates a public or unlisted URL that runs the lesson with no student sign-in | P0 |
| Student view | Responsive layout, keyboard and touch support, instant feedback, progress indicator | P0 |
| Export | Download the lesson as a single self-contained HTML file or a zip that works offline | P0 |
| Results | Teacher sees per-question statistics and per-student answers for a published link | P1 |
| Access control | Optional password, expiry date, attempt limit | P1 |
| LMS export | SCORM or LTI package for Google Classroom, Moodle, Canvas | P2 |
| Templates | Starter lessons (quiz, flashcards, simulation, worksheet) and a gallery of teacher-shared lessons | P1 |
| Duplicate and remix | Copy any of the teacher's lessons into a new project | P0 |

## Non-functional requirements

| Area | Requirement |
| --- | --- |
| Performance | Editor interactions respond in under 100 ms for projects of up to 100 blocks; published lessons load in under 3 seconds on a mid-range phone over 4G |
| Security | AI-generated and teacher-written code runs in a sandboxed iframe with no access to the editor, other lessons, cookies or account data |
| Privacy | Students are not required to create accounts; no student personal data is collected by default; compliance with child-privacy rules (COPPA, GDPR-K) is reviewed before any results feature ships |
| Accessibility | Editor and published lessons meet WCAG 2.1 AA: keyboard operation, screen-reader labels, colour contrast, captions for media |
| Reliability | Autosave with no data loss on tab close or lost connection; version history for at least 30 days |
| Localization | Interface and lesson content support multiple languages and right-to-left scripts; Indonesian and English first |
| Browser support | Latest two versions of Chrome, Edge, Firefox and Safari; editor on desktop, student view on desktop and mobile |
| Content safety | The AI refuses unsafe content for a school audience, and teachers can report problem outputs |

## Technical approach

These are proposals for engineering to confirm, not final decisions.

- **Project model:** a project is a folder of files. Lesson pages are stored as a structured block document (JSON) that compiles to plain HTML, CSS and JavaScript, so exported lessons have no runtime dependency on the studio.
- **Two-way sync:** visual edits update the block model; code edits in a block's code view are parsed back into it. Code the parser cannot map becomes a Custom block rather than being lost.
- **Sandboxing:** the preview and published lessons run in iframes with a strict content-security policy and a separate origin from the editor.
- **AI integration:** the assistant receives the referenced blocks, the outline and attached files as context, and returns block-level patches instead of whole-file rewrites. This keeps edits scoped and makes diff, accept and undo straightforward.
- **Storage:** projects and version history in cloud storage per account; attached files in object storage with size quotas; published lessons served as static files from a CDN.
- **Front end:** a web app with a desktop-style layout (tabs, side panels, resizable chat); a desktop wrapper can follow later, since the mockup already shows window controls.

## Release plan

&#91;embedded content: release roadmap · 3 phases, 2 gates\]

Phases are ordered but not yet scheduled; dates depend on team size, which is still an open question. Priorities in the requirement tables (P0, P1, P2) map directly to the phases.

## Risks and open questions

| Risk | Impact | Mitigation |
| --- | --- | --- |
| AI edits break a block or change the wrong one | Teachers lose trust | Patch-based edits, scoped references, diff preview, one-click revert |
| Visual and code views drift apart | Corrupted lessons | Custom block fallback, round-trip tests on every block type |
| Student-facing code is a security surface | Data leaks or abuse | Sandboxed origin, strict CSP, no student accounts by default |
| AI cost per teacher grows faster than revenue | Unsustainable margins | Usage meter, plan limits, cache context, smaller models for simple edits |
| Teachers find the IDE layout intimidating | Low activation | Guided first lesson, templates, hide code view until requested |
