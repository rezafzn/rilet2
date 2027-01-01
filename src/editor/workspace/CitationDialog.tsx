import { useEffect, useRef, useState } from "react";
import { doiFromUrl, lookupCitation, patentNumberFromUrl, sourceFromUrl, type CitationFields } from "./citationLookup";
import { deriveTitleFromUrl, SOURCE_CONFIG } from "./sourcesData";
import { Contributors, SourcePicker, type PersonRow } from "./CitationControls";
import {
  contributorName, detailLabels, parseContributor, publicationFields, visibleDetails,
  type Contributor, type DetailKey, type Details
} from "./citationDetails";
import styles from "./SourcesWorkspace.module.css";

export interface CitationDraft extends Omit<CitationFields, "authors"> {
  source: string;
  contributors: Contributor[];
  details: Details;
}

interface CitationDialogProps {
  url: URL;
  initialSource: string;
  onCancel: () => void;
  onSave: (fields: CitationDraft) => void;
}

export function CitationDialog({ url, initialSource, onCancel, onSave }: CitationDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pickedSource, setPickedSource] = useState<string | null>(null);
  const [rows, setRows] = useState<PersonRow[] | null>(null);
  const [detailEdits, setDetailEdits] = useState<Details>({});
  const [today] = useState(() => new Date().toLocaleDateString("sv-SE"));
  const [edits, setEdits] = useState<Partial<CitationFields>>({});
  const [metadata, setMetadata] = useState<Partial<CitationFields> | null>(null);
  const doi = doiFromUrl(url);
  const detectedSource = sourceFromUrl(url) ?? metadata?.source;
  const source = pickedSource ?? detectedSource ?? initialSource;
  const urlPatent = patentNumberFromUrl(url);
  const details = { urldate: today, ...(urlPatent && { patent: urlPatent }), ...metadata?.details, ...detailEdits };
  const people = rows ?? (metadata?.authors ?? "").split(";").map((name, id) => ({ ...parseContributor(name), id }));
  const draft = {
    title: doi ? "" : urlPatent || deriveTitleFromUrl(url.href),
    venue: doi ? "" : url.hostname.replace(/^www\./, ""),
    authors: "",
    year: "",
    doi,
    ...metadata,
    ...edits
  };

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const controller = new AbortController();
    lookupCitation(url, controller.signal).catch(() => ({})).then(result => {
      if (!controller.signal.aborted) setMetadata(result);
    });
    return () => {
      controller.abort();
      element.close();
    };
  }, [url]);

  function detail(key: DetailKey) {
    const date = key === "date" || key === "urldate";
    return (
      <label key={key}>
        {detailLabels[key]}
        <input type={date ? "date" : "text"} value={details[key] ?? ""}
          onChange={event => setDetailEdits({ ...detailEdits, [key]: event.target.value })} />
      </label>
    );
  }

  function field(key: "title" | "venue" | "doi" | "year", caption: string, placeholder = "") {
    return (
      <label>
        {caption}
        <input
          value={key === "year" && details.date ? details.date.slice(0, 4) : draft[key]}
          readOnly={key === "year" && !!details.date}
          placeholder={placeholder}
          required={key === "title"}
          inputMode={key === "year" ? "numeric" : "text"}
          pattern={key === "year" ? "[1-9][0-9]{3}" : undefined}
          maxLength={key === "year" ? 4 : undefined}
          onChange={event => setEdits({ ...edits, [key]: event.target.value })}
        />
      </label>
    );
  }

  return (
    <dialog ref={dialog} className={styles.citationDialog} aria-labelledby="citation-heading" onCancel={onCancel}>
      <form onSubmit={event => {
        event.preventDefault();
        if (draft.title.trim()) onSave({
          ...draft, source,
          year: details.date?.slice(0, 4) || draft.year,
          details: visibleDetails(source, details),
          contributors: people.filter(contributorName).map(({ role, given, family, organization }) =>
            ({ role, given: given.trim(), family: family.trim(), organization }))
        });
      }}>
        <header>
          <h2 id="citation-heading">Add citation</h2>
          <span aria-hidden="true">·</span>
          <SourcePicker source={source} onChange={setPickedSource} />
        </header>
        <section className={styles.citationBody}>
        <p role="status">
          {metadata === null ? "Looking up source details… You can start editing."
            : Object.keys(metadata).length ? "Review the source details and fill in any gaps."
            : "No metadata found. Check the details from the link and fill in the rest."}
          {!pickedSource && detectedSource && ` Detected as ${SOURCE_CONFIG[detectedSource]?.label ?? detectedSource}.`}
        </p>
        {field("title", "Title")}
        <Contributors people={people} onChange={setRows} />
        <div className={styles.publicationGrid}>
          {field("venue", source === "website" ? "Website name" : source === "journal" ? "Journal title" :
            source === "book-chapter" ? "Book title" : "Publication or collection")}
          {detail("language")}
          {detail("date")}
          {field("year", "Year", "YYYY")}
          {publicationFields(source).map(detail)}
          {field("doi", "DOI", "Optional")}
          {detail("urldate")}
        </div>
        <label>Source URL<input readOnly value={url.href} /></label>
        {detail("note")}
        </section>
        <footer>
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="submit" className={styles.btnEntry} disabled={!draft.title.trim()}>Save citation</button>
        </footer>
      </form>
    </dialog>
  );
}
