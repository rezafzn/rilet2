import type { Details } from "./citationDetails";

export { sourceUrl } from "./citationUrl";

export interface CitationFields {
  title: string;
  authors: string;
  venue: string;
  year: string;
  doi: string;
  details?: Details;
  source?: string;
}

export function doiFromUrl(url: URL): string {
  if (!/^(?:dx\.)?doi\.org$/.test(url.hostname)) return "";
  try {
    const doi = decodeURIComponent(url.pathname.slice(1));
    return /^10\.\d{4,9}\/\S+$/i.test(doi) ? doi : "";
  } catch {
    return "";
  }
}

function fields(title = "", authors = "", venue = "", date = "", doi = "", extra: Details = {}): Partial<CitationFields> {
  const year = date.match(/\b\d{4}\b/)?.[0];
  const fullDate = date.match(/^\d{4}[-/]\d{2}[-/]\d{2}/)?.[0]?.replaceAll("/", "-");
  const details = Object.fromEntries(Object.entries({ ...extra, date: fullDate }).filter(([, value]) => value));
  return {
    ...(Object.keys(details).length && { details }),
    ...(title && { title }),
    ...(authors && { authors }),
    ...(venue && { venue }),
    ...(year && { year }),
    ...(doi && { doi: doi.replace(/^https?:[/]{2}(?:dx\.)?doi\.org[/]/i, "") })
  };
}

function names(value: unknown): string {
  return [value].flat().map(person => {
    if (typeof person === "string") return person;
    if (!person || typeof person !== "object") return "";
    if ("name" in person && typeof person.name === "string") return person.name;
    const given = "given" in person ? person.given : "";
    const family = "family" in person ? person.family : "";
    return [given, family].filter(part => typeof part === "string" && part).join(" ");
  }).filter(Boolean).join("; ");
}

export async function pageMetadata(html: string): Promise<Partial<CitationFields>> {
  const { Parser } = await import("htmlparser2");
  const meta = new Map<string, string[]>();
  const get = (key: string) => meta.get(key)?.[0] ?? "";
  let tag = "";
  let text = "";
  let structured: Partial<CitationFields> = {};
  const schemaTypes: string[] = [];
  const parser = new Parser({
    onopentag(name, attrs) {
      if (name === "body") parser.pause();
      if (name === "meta") {
        const key = (attrs.name || attrs.property)?.toLowerCase();
        const value = attrs.content?.trim();
        if (key && value) {
          const scheme = attrs.scheme?.toLowerCase();
          for (const name of [key, key + ":" + (scheme ?? "")]) {
            const values = meta.get(name) ?? [];
            values.push(value);
            meta.set(name, values);
          }
        }
      }
      if (name === "title" || (name === "script" && attrs.type === "application/ld+json")) {
        tag = name;
        text = "";
      }
    },
    ontext(chunk) {
      if (tag) text += chunk;
    },
    onclosetag(name) {
      if (name !== tag) return;
      tag = "";
      if (name === "title") {
        meta.set("title", [text.trim()]);
        return;
      }
      try {
        const data = JSON.parse(text);
        for (const item of [data?.["@graph"] ?? data].flat()) {
          schemaTypes.push(...[item?.["@type"]].flat().filter((type): type is string => typeof type === "string"));
          if (!/Article|Posting|WebPage|Book|Report/i.test(item?.["@type"])) continue;
          const title = item.headline || item.name;
          structured = {
            ...structured,
            ...fields(typeof title === "string" ? title : "", names(item.author),
              names(item.publisher), String(item.datePublished))
          };
        }
      } catch {
        return;
      }
    }
  });
  parser.end(html);
  const base = fields(get("og:title") || get("twitter:title") || get("title"),
      meta.get("author")?.join("; ") || get("dc.creator"), get("og:site_name"),
      get("article:published_time") || get("date"));
  const citation = fields(get("citation_title"), meta.get("citation_author")?.join("; "),
      get("citation_journal_title") || get("citation_publisher"),
      get("citation_publication_date") || get("citation_date"), get("citation_doi"), {
        publisher: get("citation_publisher"), volume: get("citation_volume"), number: get("citation_issue"),
        pages: [get("citation_firstpage"), get("citation_lastpage")].filter(Boolean).join("–"),
        isbn: get("citation_isbn"), issn: get("citation_issn"), language: get("citation_language")
      });
  const patent = patentMetadata(meta);
  const details = { ...base.details, ...structured.details, ...citation.details, ...patent.details };
  const source = patent.title ? "patent" : sourceFromSchema(schemaTypes) ?? sourceFromMeta(meta);
  return {
    ...base, ...structured, ...citation, ...patent,
    ...(Object.keys(details).length && { details }),
    ...(source && { source })
  };
}

const PROXY_HOSTS = new Set(["patents.google.com", "arxiv.org"]);

export function patentNumberFromUrl(url: URL): string {
  const host = url.hostname.replace(/^www[.]/, "");
  if (host === "patents.google.com") return /^[/]patent[/]([A-Z]{2}\d+)/.exec(url.pathname)?.[1] ?? "";
  const digits = host === "patents.justia.com" ? /^[/]patent[/](\d+)/.exec(url.pathname)?.[1]
    : host === "freepatentsonline.com" ? /^[/](\d+)[.]html?$/.exec(url.pathname)?.[1] : undefined;
  return digits ? "US" + digits : "";
}

const ARXIV_ID = /^[/](?:abs|pdf|html)[/]((?:\d{4}[.]\d{4,5}|[a-z-]+(?:[.][A-Z]{2})?[/]\d{7}))(?:v\d+)?(?:[.]pdf)?[/]?$/;

export function arxivId(url: URL): string | null {
  if (!/^(?:www[.])?arxiv[.]org$/.test(url.hostname)) return null;
  return ARXIV_ID.exec(url.pathname)?.[1] ?? null;
}

function patentMetadata(meta: Map<string, string[]>): Partial<CitationFields> {
  if (meta.get("dc.type")?.[0]?.toLowerCase() !== "patent") return {};
  const inventors = meta.get("dc.contributor:inventor")?.join("; ") ?? "";
  const assignee = meta.get("dc.contributor:assignee")?.[0] ?? "";
  const number = (meta.get("citation_patent_number")?.[0] ?? meta.get("citation_patent_publication_number")?.[0])
    ?.replaceAll(":", "");
  const date = meta.get("dc.date:issue")?.[0] ?? meta.get("dc.date:")?.[0] ?? meta.get("dc.date:datesubmitted")?.[0] ?? "";
  return fields(meta.get("dc.title")?.[0] ?? "", inventors, "", date, "", {
    publisher: assignee,
    ...(number && { patent: number })
  });
}

async function readHead(response: Response): Promise<string> {
  if (!response.headers.get("content-type")?.includes("html") || !response.body) return "";
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let html = "";
  try {
    while (html.length < 512_000) {
      const { value, done } = await reader.read();
      if (done) break;
      html += value;
      if (/<\/head\s*>/i.test(html)) break;
    }
  } finally {
    void reader.cancel().catch(() => undefined);
  }
  return html;
}

async function openAlexArxiv(id: string, signal: AbortSignal): Promise<Partial<CitationFields>> {
  const doi = "10.48550/arXiv." + id;
  const response = await fetch("https://api.openalex.org/works/doi:" + doi, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal
  });
  if (!response.ok) throw new Error("Source unavailable");
  const work = await response.json();
  const authors = (work.authorships ?? []).map((item: { author?: { display_name?: string } }) =>
    item.author?.display_name ?? "").filter(Boolean).join("; ");
  return {
    source: "arxiv",
    ...fields(work.title ?? work.display_name, authors, "arXiv", work.publication_date ?? "", doi, {
      language: work.language
    })
  };
}

async function proxiedMetadata(url: URL, signal: AbortSignal): Promise<Partial<CitationFields>> {
  const response = await fetch("/api/page-metadata?url=" + encodeURIComponent(url.href), {
    credentials: "omit",
    signal
  });
  if (!response.ok || response.headers.get("x-citation-proxy") !== "1") {
    throw new Error("Metadata proxy unavailable");
  }
  return pageMetadata(await readHead(response));
}

export async function lookupCitation(url: URL, signal: AbortSignal): Promise<Partial<CitationFields>> {
  const doi = doiFromUrl(url);
  const arxiv = arxivId(url);
  if (arxiv) {
    try {
      return await openAlexArxiv(arxiv, signal);
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  if (PROXY_HOSTS.has(url.hostname)) return proxiedMetadata(url, signal);
  const response = await fetch(doi ? "https://api.crossref.org/works/" + encodeURIComponent(doi) : url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal
  });
  if (!response.ok) throw new Error("Source unavailable");
  if (doi) {
    const { message } = await response.json();
    const parts: number[] = message.published?.["date-parts"]?.[0] ?? [];
    const source = CROSSREF_TYPES[message.type];
    return { ...(source && { source }), ...fields(message.title?.[0], names(message.author),
      message["container-title"]?.[0] || message.publisher,
      parts.map(part => String(part).padStart(2, "0")).join("-"), "", {
        publisher: message.publisher, volume: message.volume, number: message.issue, pages: message.page,
        isbn: message.ISBN?.[0], issn: message.ISSN?.[0], language: message.language
      }) };
  }
  return pageMetadata(await readHead(response));
}

const HOST_SOURCES: [RegExp, string][] = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube-video"],
  [/(^|\.)arxiv\.org$/, "arxiv"],
  [/(^|\.)wikipedia\.org$/, "wikipedia-article"],
  [/(^|\.)reddit\.com$/, "reddit-post"],
  [/(^|\.)(x|twitter)\.com$/, "x-twitter-post"],
  [/(^|\.)tiktok\.com$/, "tiktok-video"],
  [/(^|\.)(facebook|instagram|linkedin|threads)\.(com|net)$|(^|\.)bsky\.app$/, "social-media-post"],
  [/(^|\.)(github|gitlab|bitbucket)\.(com|org)$|(^|\.)(npmjs\.com|pypi\.org|crates\.io)$/, "software"],
  [/(^|\.)(pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov|europepmc\.org)$/, "pubmed-pmc"],
  [/(^|\.)(biorxiv|medrxiv|chemrxiv|ssrn|preprints|researchsquare)\.(org|com)$/, "preprint"],
  [/(^|\.)(patents\.google\.com|patents\.justia\.com|freepatentsonline\.com|worldwide\.espacenet\.com|ppubs\.uspto\.gov|patentcenter\.uspto\.gov|patft\.uspto\.gov|patentimages\.storage\.googleapis\.com|ipindia\.gov\.in|j-platpat\.inpit\.go\.jp)$/, "patent"],
  [/(^|\.)(patentscope\.wipo\.int|register\.epo\.org|data\.epo\.org|pericles\.ipaustralia\.gov\.au|ised-isde\.canada\.ca|cnipa\.gov\.cn|kipris\.or\.kr|pdki-indonesia\.dgip\.go\.id)$/, "patent"],
  [/(^|\.)(podcasts\.apple\.com|open\.spotify\.com|soundcloud\.com)$/, "podcast-audio"],
  [/(^|\.)(vimeo\.com|dailymotion\.com)$/, "video"],
  [/(^|\.)(medium\.com|substack\.com|blogspot\.com|wordpress\.com|dev\.to|hashnode\.dev)$/, "blog-post"],
  [/(^|\.)(britannica\.com|plato\.stanford\.edu|scholarpedia\.org)$/, "encyclopedia-entry"],
  [/(^|\.)(merriam-webster\.com|dictionary\.com|oed\.com|dictionary\.cambridge\.org|wiktionary\.org)$/, "dictionary-entry"],
  [/(^|\.)(openlibrary\.org|goodreads\.com)$/, "book"],
  [/(^|\.)(zenodo\.org|figshare\.com|datadryad\.org|data\.gov|dataverse\.harvard\.edu)$/, "dataset"],
  [/(^|\.)(nytimes|bbc|reuters|theguardian|cnn|apnews|washingtonpost|aljazeera|bloomberg|kompas|detik|tempo|cnbc|npr)\.(com|co\.uk|org|co|co\.id)$/, "news-article"]
];

const PATH_SOURCES: [RegExp, RegExp, string][] = [
  [/(^|\.)ted\.com$/, /^[/]talks[/]/, "ted-talk"],
  [/(^|\.)kaggle\.com$/, /^[/]datasets[/]/, "dataset"],
  [/(^|\.)books\.google\./, /./, "book"],
  [/(^|\.)google\.[a-z.]+$/, /^[/]books[/]/, "book"],
  [/(^|\.)amazon\.[a-z.]+$/, /[/](dp|gp[/]product)[/]/, "book"],
  [/(^|\.)ieeexplore\.ieee\.org$/, /^[/]document[/]/, "journal"],
  [/(^|\.)(sciencedirect\.com|springer\.com|wiley\.com|tandfonline\.com|jstor\.org|nature\.com|sagepub\.com|plos\.org|mdpi\.com|frontiersin\.org)$/, /./, "journal"]
];

export function sourceFromUrl(url: URL): string | undefined {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const match = HOST_SOURCES.find(([pattern]) => pattern.test(host))
    ?? PATH_SOURCES.find(([hostPattern, path]) => hostPattern.test(host) && path.test(url.pathname));
  if (match) return match[match.length - 1] as string;
  if (/\.pdf$/i.test(url.pathname)) return "document";
  return undefined;
}

const CROSSREF_TYPES: Record<string, string> = {
  "journal-article": "journal",
  "book": "book",
  "monograph": "book",
  "edited-book": "book",
  "reference-book": "book",
  "book-chapter": "book-chapter",
  "book-section": "book-chapter",
  "book-part": "book-chapter",
  "proceedings-article": "conference-paper",
  "posted-content": "preprint",
  "dataset": "dataset",
  "report": "report",
  "dissertation": "thesis",
  "reference-entry": "encyclopedia-entry",
  "standard": "standard",
  "peer-review": "review",
  "journal-issue": "periodical-issue"
};

const SCHEMA_TYPES: [RegExp, string][] = [
  [/^(ScholarlyArticle|MedicalScholarlyArticle)$/, "journal"],
  [/^(NewsArticle|ReportageNewsArticle|AnalysisNewsArticle|OpinionNewsArticle)$/, "news-article"],
  [/^(BlogPosting|LiveBlogPosting)$/, "blog-post"],
  [/^(Book|Audiobook)$/, "book"],
  [/^Chapter$/, "book-chapter"],
  [/^Thesis$/, "thesis"],
  [/^Report$/, "report"],
  [/^Dataset$/, "dataset"],
  [/^(SoftwareSourceCode|SoftwareApplication)$/, "software"],
  [/^(PodcastEpisode|AudioObject)$/, "podcast-audio"],
  [/^VideoObject$/, "video"],
  [/^Movie$/, "film-movie"],
  [/^(MusicRecording|MusicComposition)$/, "song"],
  [/^(Review|CriticReview)$/, "review"],
  [/^(SocialMediaPosting|DiscussionForumPosting)$/, "social-media-post"],
  [/^TechArticle$/, "manual-documentation"],
  [/^Legislation$/, "legislation"],
  [/^(Map)$/, "map"],
  [/^(Painting|Sculpture|VisualArtwork)$/, "artwork"]
];

function sourceFromSchema(types: string[]): string | undefined {
  for (const [pattern, source] of SCHEMA_TYPES) {
    if (types.some(type => pattern.test(type.replace(/^https?:[/]{2}schema\.org[/]/, "")))) return source;
  }
  return undefined;
}

function sourceFromMeta(meta: Map<string, string[]>): string | undefined {
  if (meta.has("citation_conference_title")) return "conference-paper";
  if (meta.has("citation_dissertation_institution")) return "thesis";
  if (meta.has("citation_technical_report_institution")) return "report";
  if (meta.has("citation_inbook_title")) return "book-chapter";
  if (meta.has("citation_journal_title")) return "journal";
  if (meta.has("citation_isbn")) return "book";
  const ogType = meta.get("og:type")?.[0]?.toLowerCase() ?? "";
  if (ogType.startsWith("video")) return "video";
  if (ogType === "book" || ogType.startsWith("books.")) return "book";
  if (ogType === "music.song") return "song";
  return undefined;
}
