import { bibNames, roles, type Contributor, type Details } from "./citationDetails";

export type SortField = "publish" | "title" | "date-added";
export type SortDirection = "asc" | "desc";
export type FilterKey = "peer-reviewed" | "open-access" | "auto-metadata";

export interface SourceTypeDef {
  key: string;
  label: string;
  placeholder: string;
  tabIndex?: 1 | 2 | 3;
}

export interface CitationTabDef {
  id: string;
  source: string;
  label: string;
}

export interface CitationStyleDef {
  id: string;
  short: string;
  long: string;
  boldPrefix?: string;
  labelRest: string;
}

export interface CitationEntry {
  id: string;
  key: string;
  sourceType: string;
  title: string;
  authors: string[];
  contributors?: Contributor[];
  details?: Details;
  year: number | null;
  venue?: string;
  doi?: string;
  url?: string;
  raw: string;
  peerReviewed: boolean;
  openAccess: boolean;
  addedAt: number;
  projectIds?: string[];
}

export const SOURCES_STORAGE_KEY = "sources-bib-entries-v1";

export const EXTRA_SOURCE_TYPES: SourceTypeDef[] = [
  { key: "ai-chat", label: "AI Chat", placeholder: "Paste chat share URL, model name, or prompt title" },
  { key: "artwork", label: "Artwork", placeholder: "Enter artwork title, artist, or museum URL" },
  { key: "arxiv", label: "arXiv Preprint", placeholder: "Enter arXiv ID (e.g. 2401.12345) or URL" },
  { key: "blog-post", label: "Blog Post", placeholder: "Enter blog post URL, title, or author" },
  { key: "book", label: "Book", placeholder: "Enter ISBN, book title, or author", tabIndex: 2 },
  { key: "book-chapter", label: "Book Chapter", placeholder: "Enter chapter title, book title, or ISBN" },
  { key: "book-review", label: "Book Review", placeholder: "Enter review title, reviewer, or URL" },
  { key: "conference-paper", label: "Conference Paper", placeholder: "Enter paper DOI, title, or proceedings" },
  { key: "database-article", label: "Database Article", placeholder: "Enter database record URL, DOI, or title" },
  { key: "dataset", label: "Dataset", placeholder: "Enter dataset DOI, repository URL, or title" },
  { key: "dictionary-entry", label: "Dictionary Entry", placeholder: "Enter term, dictionary name, or URL" },
  { key: "document", label: "Document", placeholder: "Enter document title, author, or URL" },
  { key: "ebook", label: "E-book", placeholder: "Enter e-book ISBN, DOI, title, or URL" },
  { key: "encyclopedia-entry", label: "Encyclopedia Entry", placeholder: "Enter entry title, encyclopedia, or URL" },
  { key: "figure-chart-graph", label: "Figure / Chart / Graph", placeholder: "Enter figure title, creator, or source URL" },
  { key: "film-movie", label: "Film/Movie (DVD, etc)", placeholder: "Enter film title, director, or year" },
  { key: "grant", label: "Grant", placeholder: "Enter grant number, funder, or title" },
  { key: "hearing", label: "Hearing", placeholder: "Enter hearing title, committee, or URL" },
  { key: "image", label: "Image", placeholder: "Enter image URL, title, or creator" },
  { key: "interview", label: "Interview", placeholder: "Enter interviewee, interviewer, or URL" },
  { key: "journal", label: "Journal Article", placeholder: "Enter DOI, PMID, or article title", tabIndex: 3 },
  { key: "legal-bill", label: "Legal Bill", placeholder: "Enter bill number, jurisdiction, or URL" },
  { key: "legal-case", label: "Legal Case", placeholder: "Enter case name, citation, or docket number" },
  { key: "legislation", label: "Legislation", placeholder: "Enter act/statute title, year, or URL" },
  { key: "letter", label: "Letter", placeholder: "Enter sender, recipient, or archive URL" },
  { key: "magazine-article", label: "Magazine Article", placeholder: "Enter article title, magazine, or URL" },
  { key: "manual-documentation", label: "Manual / Documentation", placeholder: "Enter documentation URL, title, or version" },
  { key: "manuscript-archive", label: "Manuscript / Archival Material", placeholder: "Enter archival title, collection, or call number" },
  { key: "map", label: "Map", placeholder: "Enter map title, cartographer, or URL" },
  { key: "musical-score", label: "Musical Score", placeholder: "Enter score title, composer, or publisher" },
  { key: "news-article", label: "News Article", placeholder: "Enter headline, publication, or article URL" },
  { key: "pamphlet", label: "Pamphlet", placeholder: "Enter pamphlet title, organization, or year" },
  { key: "patent", label: "Patent", placeholder: "Enter patent number, title, or inventor" },
  { key: "performance", label: "Performance", placeholder: "Enter performance title, venue, or date" },
  { key: "periodical-issue", label: "Periodical Issue", placeholder: "Enter periodical title, volume, or issue" },
  { key: "personal-communication", label: "Personal Communication", placeholder: "Enter sender name, medium, or date" },
  { key: "podcast-audio", label: "Podcast / Audio Recording", placeholder: "Enter episode URL, show, or title" },
  { key: "preprint", label: "Preprint", placeholder: "Enter preprint DOI, server ID, or URL" },
  { key: "presentation-talk", label: "Presentation / Conference Talk", placeholder: "Enter talk title, speaker, or conference" },
  { key: "pubmed-pmc", label: "PubMed / PMC Article", placeholder: "Enter PMID, PMCID, DOI, or URL" },
  { key: "reddit-post", label: "Reddit Post / Comment", placeholder: "Enter Reddit post or comment URL" },
  { key: "regulation", label: "Regulation", placeholder: "Enter regulation number, agency, or URL" },
  { key: "report", label: "Report", placeholder: "Enter report title, agency, or URL" },
  { key: "review", label: "Review", placeholder: "Enter review title, author, or URL" },
  { key: "social-media-post", label: "Social Media Post", placeholder: "Enter post URL, handle, or caption" },
  { key: "software", label: "Software", placeholder: "Enter repository URL, package name, or version" },
  { key: "song", label: "Song", placeholder: "Enter song title, artist, or album" },
  { key: "speech", label: "Speech", placeholder: "Enter speech title, speaker, or URL" },
  { key: "standard", label: "Standard", placeholder: "Enter standard number (e.g. ISO 9001) or title" },
  { key: "ted-talk", label: "TED Talk", placeholder: "Enter TED Talk URL, speaker, or title" },
  { key: "thesis", label: "Thesis (or Dissertation)", placeholder: "Enter repository URL, title, or author" },
  { key: "tiktok-video", label: "TikTok Video", placeholder: "Enter TikTok URL or creator handle" },
  { key: "treaty", label: "Treaty", placeholder: "Enter treaty title, parties, or year" },
  { key: "tv-radio-broadcast", label: "TV/Radio Broadcast", placeholder: "Enter program title, episode, or network" },
  { key: "video", label: "Video", placeholder: "Enter video URL, title, or creator" },
  { key: "website", label: "Website", placeholder: "Enter or Paste a URL", tabIndex: 1 },
  { key: "wikipedia-article", label: "Wikipedia Article", placeholder: "Enter Wikipedia URL or article title" },
  { key: "x-twitter-post", label: "X / Twitter Post", placeholder: "Enter X / Twitter post URL or handle" },
  { key: "youtube-video", label: "YouTube Video", placeholder: "Enter YouTube URL or video title" }
];

export const DEFAULT_TABS: CitationTabDef[] = [
  { id: "tab-auto", source: "auto", label: "Auto" },
  { id: "tab-website", source: "website", label: "Website" },
  { id: "tab-book", source: "book", label: "Book" },
  { id: "tab-journal", source: "journal", label: "Journal" },
  { id: "tab-preformatted", source: "preformatted", label: "Pre-Formatted" }
];

export const SOURCE_CONFIG: Record<string, { label: string; placeholder: string }> = {
  auto: { label: "Auto", placeholder: "Paste any URL, DOI, ISBN, or citation" },
  website: { label: "Website", placeholder: "Enter or Paste a URL" },
  book: { label: "Book", placeholder: "Enter ISBN, book title, or author" },
  journal: { label: "Journal", placeholder: "Enter DOI, PMID, or article title" },
  preformatted: { label: "Pre-Formatted", placeholder: "Paste a pre-formatted citation" }
};

for (const item of EXTRA_SOURCE_TYPES) {
  if (!SOURCE_CONFIG[item.key]) {
    SOURCE_CONFIG[item.key] = { label: item.label, placeholder: item.placeholder };
  }
}

export const CITATION_STYLES: CitationStyleDef[] = [
  { id: "ama", short: "AMA", long: "(American Medical Association)", boldPrefix: "AMA", labelRest: " (American Medical Association)" },
  { id: "acs", short: "American Chemical Society", long: "", labelRest: "American Chemical Society" },
  { id: "apa-6", short: "APA 6", long: "(American Psychological Association 6th ed.)", boldPrefix: "APA 6", labelRest: " (American Psychological Association 6th ed.)" },
  { id: "apa-7", short: "APA 7", long: "(American Psychological Association 7th ed.)", boldPrefix: "APA 7", labelRest: " (American Psychological Association 7th ed.)" },
  { id: "chicago-18-author-date", short: "Chicago 18 (author-date)", long: "(Chicago Manual of Style 18th edition)", boldPrefix: "Chicago Manual of Style", labelRest: " 18th edition (author-date)" },
  { id: "chicago-18-shortened", short: "Chicago 18 (shortened)", long: "(Chicago Manual of Style 18th edition)", boldPrefix: "Chicago Manual of Style", labelRest: " 18th edition (shortened notes)" },
  { id: "cse-name-year", short: "CSE Name-Year", long: "(Council of Science Editors, author-date)", labelRest: "Council of Science Editors, Name-Year (author-date)" },
  { id: "harvard", short: "Harvard", long: "", labelRest: "Harvard" },
  { id: "harvard-au", short: "Harvard", long: "(Australia style)", labelRest: "Harvard (Australia style)" },
  { id: "harvard-ctr-13", short: "Harvard", long: "(Cite Them Right 13th edition)", labelRest: "Harvard (Cite Them Right 13th edition)" },
  { id: "ieee", short: "IEEE", long: "", labelRest: "IEEE" },
  { id: "mhra", short: "MHRA", long: "(Modern Humanities Research Association)", boldPrefix: "MHRA", labelRest: " (Modern Humanities Research Association)" },
  { id: "mla-8", short: "MLA 8", long: "(Modern Language Association 8th edition)", boldPrefix: "MLA 8", labelRest: " (Modern Language Association 8th edition)" },
  { id: "mla-9", short: "MLA 9", long: "(Modern Language Association 9th edition)", boldPrefix: "MLA 9", labelRest: " (Modern Language Association 9th edition)" },
  { id: "oscola", short: "OSCOLA", long: "(Oxford University Standard for Citation)", boldPrefix: "OSCOLA", labelRest: " (Oxford University Standard for Citation)" },
  { id: "vancouver", short: "Vancouver", long: "", labelRest: "Vancouver" }
];

export const DEFAULT_STYLE: CitationStyleDef = CITATION_STYLES[3] as CitationStyleDef;

export const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: "publish", label: "Publish" },
  { field: "title", label: "Title" },
  { field: "date-added", label: "Date Added" }
];

export const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: "peer-reviewed", label: "Peer-reviewed only" },
  { key: "open-access", label: "Open access" },
  { key: "auto-metadata", label: "Auto-fetch metadata" }
];

export interface TabPathOptions {
  tail?: number;
  fillBottom?: number;
}

export function buildAutoUnionPath(
  tabLeft: number,
  tabRight: number,
  yTop: number,
  yBase: number,
  rt: number,
  rb: number,
  pillLeft: number,
  pillRight: number,
  pillBottom: number
): string {
  const height = Math.max(8, yBase - yTop);
  const span = Math.max(2, tabRight - tabLeft);
  const rTop = Math.max(0, Math.min(rt, span * 0.5, height - 2));
  const rBot = Math.max(0, Math.min(rb, height - rTop - 2));
  const pillR = Math.max(0, (pillBottom - yBase) * 0.5);
  const capL = pillLeft + pillR;
  const capR = pillRight - pillR;
  const xFootL = Math.max(capL, tabLeft - rBot);
  const xFootR = Math.min(capR, tabRight + rBot);

  return [
    `M ${capL} ${yBase}`,
    `L ${xFootL} ${yBase}`,
    `A ${rBot} ${rBot} 0 0 0 ${tabLeft} ${yBase - rBot}`,
    `L ${tabLeft} ${yTop + rTop}`,
    `A ${rTop} ${rTop} 0 0 1 ${tabLeft + rTop} ${yTop}`,
    `L ${tabRight - rTop} ${yTop}`,
    `A ${rTop} ${rTop} 0 0 1 ${tabRight} ${yTop + rTop}`,
    `L ${tabRight} ${yBase - rBot}`,
    `A ${rBot} ${rBot} 0 0 0 ${xFootR} ${yBase}`,
    `L ${capR} ${yBase}`,
    `A ${pillR} ${pillR} 0 0 1 ${capR} ${pillBottom}`,
    `L ${capL} ${pillBottom}`,
    `A ${pillR} ${pillR} 0 0 1 ${capL} ${yBase}`,
    "Z"
  ].join(" ");
}

export function buildChromeTabPath(
  left: number,
  right: number,
  yTop: number,
  yBase: number,
  rt: number,
  rb: number,
  options: TabPathOptions = {}
): { strokeD: string; fillD: string } {
  const height = Math.max(8, yBase - yTop);
  const span = Math.max(2, right - left);
  const rTop = Math.max(0, Math.min(rt, span * 0.5, height - 2));
  const rBot = Math.max(0, Math.min(rb, height - rTop - 2));

  const xFootL = left - rBot;
  const xFootR = right + rBot;

  const contour = [
    `M ${xFootL} ${yBase}`,
    `A ${rBot} ${rBot} 0 0 0 ${left} ${yBase - rBot}`,
    `L ${left} ${yTop + rTop}`,
    `A ${rTop} ${rTop} 0 0 1 ${left + rTop} ${yTop}`,
    `L ${right - rTop} ${yTop}`,
    `A ${rTop} ${rTop} 0 0 1 ${right} ${yTop + rTop}`,
    `L ${right} ${yBase - rBot}`,
    `A ${rBot} ${rBot} 0 0 0 ${xFootR} ${yBase}`
  ];

  const tail = options.tail ?? 0;
  const strokeD = tail
    ? [
        `M ${xFootL - tail} ${yBase}`,
        `L ${xFootL} ${yBase}`,
        ...contour.slice(1),
        `L ${xFootR + tail} ${yBase}`
      ].join(" ")
    : contour.join(" ");

  const fillBottom = options.fillBottom ?? yBase;
  const fillD = [...contour, `L ${xFootR} ${fillBottom}`, `L ${xFootL} ${fillBottom}`, "Z"].join(" ");

  return { strokeD, fillD };
}

export function makeEntryKey(title: string, year: number | null, addedAt: number): string {
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 14) || "ref";
  const yr = year ? String(year) : String(new Date(addedAt).getFullYear());
  return `${slug}${yr}`;
}

function makeEntryId(): string {
  return `cit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function bibtexTypeForSource(sourceType: string): string {
  switch (sourceType) {
    case "journal":
    case "pubmed-pmc":
    case "magazine-article":
    case "news-article":
      return "article";
    case "book":
    case "ebook":
      return "book";
    case "book-chapter":
      return "incollection";
    case "conference-paper":
    case "presentation-talk":
      return "inproceedings";
    case "thesis":
      return "phdthesis";
    case "report":
      return "techreport";
    case "manual-documentation":
      return "manual";
    case "arxiv":
    case "preprint":
    case "software":
    case "dataset":
    case "website":
    default:
      return "misc";
  }
}

function extractUrl(text: string): string | undefined {
  const match = text.match(/https?:\/\/[^\s)]+/i);
  return match ? match[0] : undefined;
}

function extractDoi(text: string): string | undefined {
  const match = text.match(/\b10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i);
  return match ? match[0] : undefined;
}

function extractYear(text: string): number | null {
  const match = text.match(/\b(19|20)\d{2}\b/);
  return match ? Number.parseInt(match[0], 10) : null;
}

export function deriveTitleFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split("/").filter(Boolean).pop();
    if (segment) {
      return decodeURIComponent(segment).replace(/[.](?:html?|php|aspx?|pdf)$/i, "").replace(/[-_]+/g, " ");
    }
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function createCitationEntry(
  raw: string,
  sourceType: string,
  activeFilters: Set<FilterKey> = new Set(),
  now = Date.now()
): CitationEntry {
  const trimmed = raw.trim();
  const url = extractUrl(trimmed);
  const doi = extractDoi(trimmed);
  const year = extractYear(trimmed);
  const title = url && trimmed === url ? deriveTitleFromUrl(url) : trimmed;
  const peerReviewed =
    activeFilters.has("peer-reviewed") || sourceType === "journal" || sourceType === "pubmed-pmc";
  const openAccess =
    activeFilters.has("open-access") || sourceType === "arxiv" || sourceType === "preprint";

  return {
    id: makeEntryId(),
    key: makeEntryKey(title, year, now),
    sourceType,
    title,
    authors: [],
    year,
    ...(doi ? { doi } : {}),
    ...(url ? { url } : {}),
    raw: trimmed,
    peerReviewed,
    openAccess,
    addedAt: now
  };
}

function parseBibtexEntries(content: string, now: number): CitationEntry[] {
  const entries: CitationEntry[] = [];
  const blockRe = /@(\w+)\s*\{\s*([^,\s]+)\s*,([\s\S]*?)\n?\}(?=\s*(?:@|$))/g;
  let match: RegExpExecArray | null = blockRe.exec(content);

  while (match !== null) {
    const rawType = (match[1] ?? "misc").toLowerCase();
    const key = (match[2] ?? "").trim();
    const body = match[3] ?? "";

    const fields: Record<string, string> = {};
    const fieldRe = /(\w+)\s*=\s*(?:\{([^}]*)\}|"([^"]*)"|([^,\n]+))/g;
    let fieldMatch: RegExpExecArray | null = fieldRe.exec(body);
    while (fieldMatch !== null) {
      const fKey = (fieldMatch[1] ?? "").toLowerCase();
      const fVal = (fieldMatch[2] ?? fieldMatch[3] ?? fieldMatch[4] ?? "").trim();
      if (fKey && fVal) {
        fields[fKey] = fVal;
      }
      fieldMatch = fieldRe.exec(body);
    }

    const title = fields.title ?? key;
    const authorRaw = fields.author ?? "";
    const authors = authorRaw
      ? authorRaw
          .split(/\s+and\s+/i)
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
    const yearVal = fields.year ? Number.parseInt(fields.year, 10) : null;
    const year = yearVal !== null && Number.isFinite(yearVal) ? yearVal : null;
    const venue = fields.journal ?? fields.booktitle ?? fields.publisher;
    const sourceType =
      rawType === "article"
        ? "journal"
        : rawType === "book"
          ? "book"
          : rawType === "inproceedings"
            ? "conference-paper"
            : rawType === "phdthesis"
              ? "thesis"
              : "website";

    entries.push({
      id: makeEntryId(),
      key: key || makeEntryKey(title, year, now + entries.length),
      sourceType,
      title,
      authors,
      year,
      ...(venue ? { venue } : {}),
      ...(fields.doi ? { doi: fields.doi } : {}),
      ...(fields.url ? { url: fields.url } : {}),
      raw: match[0].trim(),
      peerReviewed: rawType === "article",
      openAccess: false,
      addedAt: now + entries.length
    });

    match = blockRe.exec(content);
  }

  return entries;
}

function parseRisEntries(content: string, now: number): CitationEntry[] {
  const entries: CitationEntry[] = [];
  const records = content.split(/\nER\s*-/i);

  for (const record of records) {
    const lines = record.split(/\r?\n/);
    let title = "";
    const authors: string[] = [];
    let year: number | null = null;
    let venue: string | undefined;
    let doi: string | undefined;
    let url: string | undefined;
    let sourceType = "journal";

    for (const line of lines) {
      const m = line.match(/^([A-Z0-9]{2})\s*-\s*(.+)$/);
      if (!m) {
        continue;
      }
      const tag = m[1];
      const val = (m[2] ?? "").trim();
      if (tag === "TY") {
        if (val === "BOOK") {
          sourceType = "book";
        } else if (val === "ELEC") {
          sourceType = "website";
        } else if (val === "CONF") {
          sourceType = "conference-paper";
        }
      } else if ((tag === "TI" || tag === "T1") && !title) {
        title = val;
      } else if (tag === "AU" || tag === "A1") {
        authors.push(val);
      } else if ((tag === "PY" || tag === "Y1") && year === null) {
        year = extractYear(val);
      } else if ((tag === "JO" || tag === "JF" || tag === "T2") && !venue) {
        venue = val;
      } else if (tag === "DO" && !doi) {
        doi = val;
      } else if (tag === "UR" && !url) {
        url = val;
      }
    }

    if (title) {
      entries.push({
        id: makeEntryId(),
        key: makeEntryKey(title, year, now + entries.length),
        sourceType,
        title,
        authors,
        year,
        ...(venue ? { venue } : {}),
        ...(doi ? { doi } : {}),
        ...(url ? { url } : {}),
        raw: record.trim(),
        peerReviewed: sourceType === "journal",
        openAccess: false,
        addedAt: now + entries.length
      });
    }
  }

  return entries;
}

export function parseImportFile(
  fileName: string,
  content: string,
  defaultSource: string,
  now = Date.now()
): CitationEntry[] {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".bib")) {
    return parseBibtexEntries(content, now);
  }
  if (lower.endsWith(".ris")) {
    return parseRisEntries(content, now);
  }
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
  const dataLines = lower.endsWith(".csv") && lines.length > 1 && /title/i.test(lines[0] ?? "") ? lines.slice(1) : lines;
  return dataLines.map((line, index) => createCitationEntry(line, defaultSource, new Set(), now + index));
}

export function filterEntries(entries: CitationEntry[], activeFilters: Set<FilterKey>): CitationEntry[] {
  if (activeFilters.size === 0) {
    return entries;
  }
  return entries.filter((entry) => {
    if (activeFilters.has("peer-reviewed") && !entry.peerReviewed) {
      return false;
    }
    if (activeFilters.has("open-access") && !entry.openAccess) {
      return false;
    }
    return true;
  });
}

export function sortEntries(
  entries: CitationEntry[],
  field: SortField | null,
  dir: SortDirection
): CitationEntry[] {
  if (!field) {
    return entries;
  }
  const mult = dir === "asc" ? 1 : -1;
  return [...entries].sort((a, b) => {
    if (field === "title") {
      return a.title.localeCompare(b.title) * mult;
    }
    if (field === "publish") {
      const ya = a.year ?? 0;
      const yb = b.year ?? 0;
      return (ya - yb) * mult;
    }
    return (a.addedAt - b.addedAt) * mult;
  });
}

export function formatCitationLine(entry: CitationEntry, style: CitationStyleDef): string {
  const authors = entry.authors.length > 0 ? `${entry.authors.join(", ")}. ` : "";
  const year = entry.year ? `(${entry.year}). ` : "";
  const venue = entry.venue ? ` ${entry.venue}.` : "";
  const doiUrl = entry.doi ? "https://doi.org/" + entry.doi : "";
  const ref = doiUrl ? ` ${doiUrl}` : entry.url ? ` ${entry.url}` : "";
  if (style.id === "ieee") {
    return `${authors}"${entry.title},"${venue}${entry.year ? ` ${entry.year}.` : ""}${ref}`.trim();
  }
  return `${authors}${year}${entry.title}.${venue}${ref}`.trim();
}

export function formatBibliographyText(entries: CitationEntry[], style: CitationStyleDef): string {
  const header = `% Bibliography (${style.short}${style.long ? ` ${style.long}` : ""})`;
  if (entries.length === 0) {
    return header;
  }
  return [header, ...entries.map((entry) => formatCitationLine(entry, style))].join("\n\n");
}

export function buildBibtexForEntries(entries: CitationEntry[], style: CitationStyleDef): string {
  const header = `% Exported from sources.bib (${style.short}${style.long ? ` ${style.long}` : ""})`;
  if (entries.length === 0) {
    return `${header}\n`;
  }
  const blocks = entries.map((entry) => {
    const type = bibtexTypeForSource(entry.sourceType);
    const fields: string[] = [`  title = {${entry.title}}`];
    if (entry.contributors) {
      for (const role of roles) {
        const names = bibNames(entry.contributors, role);
        if (names) fields.push(`  ${role} = {${names}}`);
      }
    } else if (entry.authors.length > 0) {
      fields.push(`  author = {${entry.authors.join(" and ")}}`);
    }
    for (const [key, value] of Object.entries(entry.details ?? {})) {
      if (value) fields.push(`  ${key === "patent" ? "number" : key} = {${value}}`);
    }
    if (entry.year !== null) {
      fields.push(`  year = {${entry.year}}`);
    }
    if (entry.venue) {
      const key = type === "article" ? "journal" : type === "inproceedings" || type === "incollection"
        ? "booktitle" : type === "misc" ? "organization" : "howpublished";
      fields.push(`  ${key} = {${entry.venue}}`);
    }
    if (entry.doi) {
      fields.push(`  doi = {${entry.doi}}`);
    }
    if (entry.url) {
      fields.push(`  url = {${entry.url}}`);
    }
    return `@${type}{${entry.key},\n${fields.join(",\n")}\n}`;
  });
  return `${header}\n\n${blocks.join("\n\n")}\n`;
}
