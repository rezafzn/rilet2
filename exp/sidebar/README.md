# `sources.bib` Citation Toolbar

Current front-end implementation in [`sidebar.html`](./sidebar.html) (`#sourcesFileWorkspace`), adapted from [`test-citation.html`](./test-citation.html).

## What Is Built

- **Docked top toolbar (`.cite-shell`)**
  - Snapped directly beneath `.dw-header` in `#sourcesFileWorkspace` (full width, zero border-radius, bottom border divider only).
  - Edge-to-edge URL/reference input pill (`.url-pill`) with sliding placeholder text, file import trigger (`#upload-btn` / `#file-import` accepting `.bib,.ris,.txt,.csv`), and submit button (`#entry-btn`).
- **Chrome-style SVG source tabs**
  - Default tabs: `Website`, `Book`, `Journal`, and `Pre-Formatted`, rendered with dynamic SVG vertical walls and rounded fillets that resize smoothly to fit the active label.
  - Amber overflow ear (`#overflow-btn`) opens a searchable **More source types** modal (`#sourceTypesModal`).
- **Searchable source types modal (`#sourceTypesModal`)**
  - 3-column responsive grid with live search, clear button, count badge, empty state, and keyboard/backdrop close.
  - Contains 59 source types (`AI Chat`, `arXiv Preprint`, `Blog Post`, `Book Chapter`, `Conference Paper`, `Dataset`, `Legal Case`, `Patent`, `PubMed / PMC Article`, `Reddit Post / Comment`, `Software`, `TED Talk`, `Thesis (or Dissertation)`, `TikTok Video`, `Wikipedia Article`, `X / Twitter Post`, `YouTube Video`, etc.).
  - Selecting an item other than `Book` or `Journal Article` replaces the first tab (`Website`) with the chosen type, selects it, updates the placeholder, and resizes the tab geometry. Selecting `Website` restores it.
- **Citation style selector (`#style-menu`)**
  - Compact popover matching the main toolbar and `DESIGN.md` sizing (`12.5px` items, `10px` radius, `10.5px` uppercase heading).
  - Scrollable list of `Popular (16)` styles (`AMA`, `American Chemical Society`, `APA 6`, `APA 7` default, `Chicago 18 author-date`, `Chicago 18 shortened notes`, `CSE Name-Year`, `Harvard`, `Harvard Australia`, `Harvard Cite Them Right 13th`, `IEEE`, `MHRA`, `MLA 8`, `MLA 9`, `OSCOLA`, `Vancouver`).
- **Sort menu (`#sort-menu`)**
  - Positioned next to `Filter` with `Publish`, `Title`, and `Date Added`.
  - Each row includes an up/down arrow icon that toggles ascending/descending and highlights the active direction.
- **Filter menu (`#filter-menu`)**
  - Lookup filter checkboxes (`Peer-reviewed only`, `Open access`, `Auto-fetch metadata`), active count badge, and `Reset filters`.
- **Top-right header actions (`.dw-header-actions`)**
  - **Export** (`#sourcesExportBtn`): triggers a `sources.bib` file download.
  - **Copy bibliography** (`#sourcesCopyBibBtn`): copies text to clipboard and toggles a `Copied` confirmation state matching `DESIGN.md`.
- **Feedback toast (`#feedback-pill`)**
  - Displayed in `.cite-workspace-body` for submissions, file imports, source switches, sorting, copy, and export actions.

## What Needs to Be Wired

- **Bibliography store & list rendering:** Render added citation records inside `.cite-workspace-body`, persisted to the workspace `sources.bib` state.
- **Entry submission (`#cite-panel`):** Replace the toast-only handler with URL/DOI/ISBN/PMID metadata lookup and BibTeX entry creation (respecting active `activeSource` and `activeFilters`).
- **File import (`#file-import`):** Parse uploaded `.bib`, `.ris`, `.txt`, and `.csv` files into citation entries.
- **CSL formatting (`#style-menu`):** Connect selected styles to a citation formatter (e.g., `citeproc-js` / CSL engine) and render formatted citations.
- **Sorting & filtering (`#sort-menu`, `#filter-menu`):** Apply `sortState` (`publish`, `title`, `date-added`, `asc`/`desc`) and `activeFilters` to the rendered citation list and lookup queries.
- **Copy & Export (`#sourcesCopyBibBtn`, `#sourcesExportBtn`):** Generate real formatted bibliography text for clipboard copy and valid BibTeX entries for the downloaded `sources.bib` file.
- **Workspace naming / routing:** Currently mounted inside `#sourcesFileWorkspace` (`sources.bib`); connect to the production editor file model when promoting out of `exp/`.
