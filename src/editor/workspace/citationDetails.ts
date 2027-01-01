export const roles = ["author", "editor", "translator"] as const;
export type Role = typeof roles[number];
export interface Contributor {
  role: Role;
  given: string;
  family: string;
  organization: boolean;
}

export function parseContributor(name: string, role: Role = "author"): Contributor {
  const clean = name.trim();
  const comma = clean.indexOf(",");
  const split = comma >= 0 ? comma : clean.lastIndexOf(" ");
  const first = split < 0 ? "" : clean.slice(0, split).trim();
  const last = clean.slice(split + 1).trim();
  return { role, given: comma >= 0 ? last : first, family: comma >= 0 ? first : last, organization: false };
}

export function contributorName(person: Contributor) {
  return [person.given.trim(), person.family.trim()].filter(Boolean).join(" ");
}

export function bibNames(people: Contributor[], role: Role) {
  return people.filter(person => person.role === role && contributorName(person)).map(person =>
    person.organization ? `{${contributorName(person)}}` :
      [person.family.trim(), person.given.trim()].filter(Boolean).join(", ")
  ).join(" and ");
}

export const detailLabels = {
  publisher: "Publisher",
  address: "Publication place",
  edition: "Edition",
  volume: "Volume",
  number: "Issue",
  pages: "Pages or article number",
  patent: "Patent number",
  isbn: "ISBN",
  issn: "ISSN",
  series: "Series",
  language: "Language",
  urldate: "Date accessed",
  date: "Publication date",
  note: "Notes"
};

export type DetailKey = keyof typeof detailLabels;
export type Details = Partial<Record<DetailKey, string>>;

export function publicationFields(source: string): DetailKey[] {
  switch (source) {
    case "book":
    case "ebook":
    case "book-chapter":
      return ["publisher", "address", "edition", "volume", "series", "isbn", "pages"];
    case "journal":
    case "pubmed-pmc":
    case "magazine-article":
    case "news-article":
      return ["volume", "number", "pages", "issn", "publisher"];
    case "patent":
      return ["patent", "publisher", "address"];
    case "conference-paper":
    case "report":
    case "thesis":
      return ["publisher", "address", "series", "pages"];
    default:
      return ["publisher"];
  }
}

export function visibleDetails(source: string, details: Details): Details {
  const keys: DetailKey[] = [...publicationFields(source), "language", "date", "urldate", "note"];
  return Object.fromEntries(keys.flatMap(key => {
    const value = details[key]?.trim();
    return value ? [[key, value]] : [];
  }));
}
