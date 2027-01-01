import { expect, it, vi } from "vitest";
import { arxivId, lookupCitation, patentNumberFromUrl, pageMetadata, sourceFromUrl, sourceUrl } from "../src/editor/workspace/citationLookup";
import { isAllowedMetadataUrl } from "../scripts/metadata-proxy.mjs";
import { parseContributor, visibleDetails } from "../src/editor/workspace/citationDetails";
import { buildBibtexForEntries, createCitationEntry, DEFAULT_STYLE } from "../src/editor/workspace/sourcesData";

it("accepts website links without treating reference text or other schemes as links", () => {
  expect(sourceUrl("example.org/a(b)")?.href).toBe("https://example.org/a(b)");
  for (const input of ["10.1234/abc", "A book", "javascript:alert(1)", "https://", "ftp://example.org"]) {
    expect(sourceUrl(input)).toBeNull();
  }
});

it("detects source types from well-known hosts and paths", () => {
  const cases: [string, string | undefined][] = [
    ["https://youtu.be/abc", "youtube-video"],
    ["https://m.youtube.com/watch?v=abc", "youtube-video"],
    ["https://arxiv.org/abs/2401.12345", "arxiv"],
    ["https://en.wikipedia.org/wiki/Graph", "wikipedia-article"],
    ["https://www.ted.com/talks/some_talk", "ted-talk"],
    ["https://www.ted.com/about", undefined],
    ["https://github.com/user/repo", "software"],
    ["https://www.bbc.co.uk/news/123", "news-article"],
    ["https://example.org/paper.pdf", "document"],
    ["https://notyoutube.com/watch", undefined],
    ["https://example.org/page", undefined]
  ];
  for (const [url, source] of cases) expect(sourceFromUrl(new URL(url)), url).toBe(source);
});

it("detects source types from page metadata, most specific first", async () => {
  const detect = async (head: string) => (await pageMetadata(`<head>${head}</head>`)).source;
  expect(await detect('<meta name="citation_journal_title" content="J"><meta name="citation_conference_title" content="C">'))
    .toBe("conference-paper");
  expect(await detect('<meta name="citation_journal_title" content="J">')).toBe("journal");
  expect(await detect('<script type="application/ld+json">{"@type":["WebPage","NewsArticle"]}</script>'))
    .toBe("news-article");
  expect(await detect('<meta property="og:type" content="video.other">')).toBe("video");
  expect(await detect('<meta property="og:type" content="website">')).toBeUndefined();
});

it("prefers scholarly metadata and keeps multiple authors in order", async () => {
  expect(await pageMetadata(`<head><title>Site</title>
    <meta name="citation_title" content="Graphs &amp; Proofs">
    <meta name="citation_author" content="Li, Mei">
    <meta name="citation_author" content="A. Smith">
    <meta property="og:site_name" content="Mathematics">
    <meta name="citation_date" content="2023/01/12">
    <meta name="citation_doi" content="https://doi.org/10.1234/test"></head>`))
    .toEqual({ title: "Graphs & Proofs", authors: "Li, Mei; A. Smith", venue: "Mathematics", year: "2023",
      doi: "10.1234/test", details: { date: "2023-01-12" } });
});

it("reads structured articles and tolerates malformed JSON", async () => {
  expect(await pageMetadata(`<script type="application/ld+json">invalid</script>
    <script type="application/ld+json">{"@graph":[{"@type":"NewsArticle","headline":"News",
    "author":{"name":"Ali"},"datePublished":"2024-05-10"}]}</script>`))
    .toEqual({ source: "news-article", title: "News", authors: "Ali", year: "2024", details: { date: "2024-05-10" } });
});

it("looks up DOI links through Crossref", async () => {
  const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ message: {
    title: ["Geometry"], author: [{ given: "Ada", family: "Li" }], published: { "date-parts": [[2022]] },
    volume: "5", issue: "2", page: "35-50", type: "book-chapter"
  } }));
  try {
    expect(await lookupCitation(new URL("https://doi.org/10.1234/abc"), new AbortController().signal))
      .toEqual({ source: "book-chapter", title: "Geometry", authors: "Ada Li", year: "2022", details: { volume: "5", number: "2", pages: "35-50" } });
    expect(request.mock.calls[0]?.[0]).toBe("https://api.crossref.org/works/10.1234%2Fabc");
  } finally {
    request.mockRestore();
  }
});

it("exports contributor roles in order and only the selected type's fields", () => {
  const entry = createCitationEntry("Proofs", "book-chapter");
  entry.contributors = [
    parseContributor("van Leeuwen, Mei"),
    { role: "author", organization: true, given: "", family: "Math Society" },
    parseContributor("Sam Li", "editor"),
    parseContributor("Ali", "translator")
  ];
  entry.details = visibleDetails(entry.sourceType, { isbn: "123", number: "3", publisher: "Press" });
  const output = buildBibtexForEntries([entry], DEFAULT_STYLE);
  expect(output).toContain("author = {van Leeuwen, Mei and {Math Society}}");
  expect(output).toContain("editor = {Li, Sam}");
  expect(output).toContain("translator = {Ali}");
  expect(output).toContain("isbn = {123}");
  expect(output).not.toContain("number =");
});

it("reads patent metadata from Dublin Core tags", async () => {
  expect(await pageMetadata(`<head><title>US7629552B2 - Holder - Google Patents</title>
    <meta name="DC.type" content="patent">
    <meta name="DC.title" content="Collapsible holder ">
    <meta name="DC.date" content="2004-05-03" scheme="dateSubmitted">
    <meta name="DC.date" content="2009-12-08" scheme="issue">
    <meta name="citation_patent_number" content="US:7629552">
    <meta name="DC.contributor" content="Bruce H. Hanson" scheme="inventor">
    <meta name="DC.contributor" content="J. Edward Roth" scheme="inventor">
    <meta name="DC.contributor" content="Lockheed Martin Corp" scheme="assignee"></head>`))
    .toEqual({
      source: "patent", title: "Collapsible holder", authors: "Bruce H. Hanson; J. Edward Roth", year: "2009",
      details: { date: "2009-12-08", publisher: "Lockheed Martin Corp", patent: "US7629552" }
    });
});

it("extracts arXiv identifiers from abstract, pdf and html links only", () => {
  const id = (url: string) => arxivId(new URL(url));
  expect(id("https://arxiv.org/abs/1706.03762")).toBe("1706.03762");
  expect(id("https://arxiv.org/abs/1706.03762v7")).toBe("1706.03762");
  expect(id("https://arxiv.org/pdf/1706.03762v7.pdf")).toBe("1706.03762");
  expect(id("https://arxiv.org/html/2401.12345v2")).toBe("2401.12345");
  expect(id("https://arxiv.org/abs/hep-th/9901001")).toBe("hep-th/9901001");
  expect(id("https://arxiv.org/list/cs.LG/recent")).toBeNull();
  expect(id("https://evilarxiv.org/abs/1706.03762")).toBeNull();
});

it("looks up arXiv papers through OpenAlex", async () => {
  const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({
    title: "Attention Is All You Need", publication_date: "2017-06-12",
    authorships: [{ author: { display_name: "Ashish Vaswani" } }, { author: { display_name: "Noam Shazeer" } }]
  }));
  try {
    expect(await lookupCitation(new URL("https://arxiv.org/abs/1706.03762v7"), new AbortController().signal))
      .toEqual({
        source: "arxiv", title: "Attention Is All You Need", authors: "Ashish Vaswani; Noam Shazeer",
        venue: "arXiv", year: "2017", doi: "10.48550/arXiv.1706.03762", details: { date: "2017-06-12" }
      });
    expect(request.mock.calls[0]?.[0]).toBe("https://api.openalex.org/works/doi:10.48550/arXiv.1706.03762");
  } finally {
    request.mockRestore();
  }
});

it("sends patent pages through the metadata proxy instead of the blocked direct request", async () => {
  const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(
    '<head><meta name="DC.type" content="patent"><meta name="DC.title" content="Holder"></head>',
    { headers: { "content-type": "text/html", "x-citation-proxy": "1" } }
  ));
  try {
    const result = await lookupCitation(new URL("https://patents.google.com/patent/US7629552B2/en"), new AbortController().signal);
    expect(result.title).toBe("Holder");
    expect(request.mock.calls[0]?.[0]).toBe("/api/page-metadata?url=" +
      encodeURIComponent("https://patents.google.com/patent/US7629552B2/en"));
  } finally {
    request.mockRestore();
  }
});

it("only lets the metadata proxy reach known public https hosts", () => {
  expect(isAllowedMetadataUrl("https://patents.google.com/patent/US1/en")).toBe(true);
  expect(isAllowedMetadataUrl("https://patents.justia.com/patent/1")).toBe(false);
  for (const url of [
    "http://patents.google.com/patent/US1", "https://localhost/", "https://127.0.0.1/", "https://169.254.169.254/latest",
    "https://patents.google.com.evil.example/", "https://user:pw@patents.google.com/", "https://patents.google.com:8443/",
    "file:///etc/passwd", "not a url"
  ]) expect(isAllowedMetadataUrl(url), url).toBe(false);
});

it("reads patent metadata published without a date scheme, as on European patents", async () => {
  const result = await pageMetadata(`<head><meta name="DC.type" content="patent">
    <meta name="DC.title" content="Apparatus"><meta name="DC.date" content="1999-11-08" scheme="dateSubmitted">
    <meta name="citation_patent_publication_number" content="EP:1000000:A1">
    <meta name="DC.date" content="2000-05-17"></head>`);
  expect(result.year).toBe("2000");
  expect(result.details).toEqual({ date: "2000-05-17", patent: "EP1000000A1" });
});

it("derives patent numbers and types from links the server cannot read", () => {
  const number = (url: string) => patentNumberFromUrl(new URL(url));
  expect(number("https://patents.google.com/patent/US7629552B2/en")).toBe("US7629552");
  expect(number("https://patents.justia.com/patent/7629552")).toBe("US7629552");
  expect(number("https://www.freepatentsonline.com/7629552.html")).toBe("US7629552");
  expect(number("https://example.org/patent/7629552")).toBe("");
  expect(sourceFromUrl(new URL("https://www.freepatentsonline.com/7629552.html"))).toBe("patent");
  expect(sourceFromUrl(new URL("https://worldwide.espacenet.com/patent/search"))).toBe("patent");
  expect(sourceFromUrl(new URL("https://patentscope.wipo.int/search/en/detail.jsf"))).toBe("patent");
});

it("ignores a server that answers the proxy path with the app's own page", async () => {
  const request = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(
    "<head><title>Rilet</title></head>", { headers: { "content-type": "text/html" } }
  ));
  try {
    await expect(lookupCitation(new URL("https://patents.google.com/patent/US12220874B2"), new AbortController().signal))
      .rejects.toThrow("Metadata proxy unavailable");
  } finally {
    request.mockRestore();
  }
});
