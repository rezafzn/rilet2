import { describe, expect, it } from "vitest";
import {
  buildBibtexForEntries,
  buildChromeTabPath,
  CITATION_STYLES,
  createCitationEntry,
  DEFAULT_STYLE,
  EXTRA_SOURCE_TYPES,
  filterEntries,
  formatBibliographyText,
  parseImportFile,
  sortEntries
} from "../src/editor/workspace/sourcesData";

describe("sourcesData", () => {
  it("contains all 59 source types and 16 popular citation styles", () => {
    expect(EXTRA_SOURCE_TYPES).toHaveLength(59);
    expect(CITATION_STYLES).toHaveLength(16);
    expect(DEFAULT_STYLE.short).toBe("APA 7");
  });

  it("builds valid SVG Chrome tab path commands", () => {
    const geom = buildChromeTabPath(20, 120, 0.5, 40.5, 14, 13, { tail: 1.5, fillBottom: 43 });
    expect(geom.fillD).toContain("M 7 40.5");
    expect(geom.fillD.endsWith("Z")).toBe(true);
    expect(geom.strokeD).toContain("M 5.5 40.5");
  });

  it("creates entries and detects URL, DOI, and year", () => {
    const entry = createCitationEntry(
      "Quantum mechanics notes 2024 10.1000/xyz123 https://example.com/notes",
      "journal",
      new Set(["open-access"]),
      1700000000000
    );
    expect(entry.doi).toBe("10.1000/xyz123");
    expect(entry.url).toBe("https://example.com/notes");
    expect(entry.year).toBe(2024);
    expect(entry.peerReviewed).toBe(true);
    expect(entry.openAccess).toBe(true);
  });

  it("parses BibTeX, RIS, CSV, and TXT imports", () => {
    const bib = `@article{knuth1984,\n  title = {Literate Programming},\n  author = {Donald E. Knuth},\n  journal = {The Computer Journal},\n  year = {1984}\n}`;
    const bibEntries = parseImportFile("refs.bib", bib, "website", 100);
    expect(bibEntries).toHaveLength(1);
    expect(bibEntries[0]?.title).toBe("Literate Programming");
    expect(bibEntries[0]?.year).toBe(1984);
    expect(bibEntries[0]?.authors).toEqual(["Donald E. Knuth"]);

    const ris = `TY  - JOUR\nTI  - Sample Article\nAU  - Doe, Jane\nPY  - 2022\nER  -`;
    const risEntries = parseImportFile("refs.ris", ris, "website", 200);
    expect(risEntries).toHaveLength(1);
    expect(risEntries[0]?.title).toBe("Sample Article");
    expect(risEntries[0]?.year).toBe(2022);

    const csv = `title\nFirst Entry 2021\nSecond Entry 2023`;
    const csvEntries = parseImportFile("refs.csv", csv, "book", 300);
    expect(csvEntries).toHaveLength(2);
    expect(csvEntries[0]?.sourceType).toBe("book");
  });

  it("filters, sorts, formats, and exports BibTeX", () => {
    const a = createCitationEntry("Beta Paper 2023", "journal", new Set(), 1000);
    const b = createCitationEntry("Alpha Preprint 2021", "arxiv", new Set(), 2000);

    expect(filterEntries([a, b], new Set(["peer-reviewed"]))).toHaveLength(1);
    expect(filterEntries([a, b], new Set(["open-access"]))).toHaveLength(1);

    expect(sortEntries([a, b], "title", "asc")[0]?.title).toBe("Alpha Preprint 2021");
    expect(sortEntries([a, b], "publish", "desc")[0]?.year).toBe(2023);
    expect(sortEntries([a, b], "date-added", "desc")[0]?.id).toBe(b.id);

    const formatted = formatBibliographyText([a], DEFAULT_STYLE);
    expect(formatted).toContain("APA 7");
    expect(formatted).toContain("Beta Paper 2023");

    const exported = buildBibtexForEntries([a], DEFAULT_STYLE);
    expect(exported).toContain("@article{");
    expect(exported).toContain("title = {Beta Paper 2023}");
  });
});
