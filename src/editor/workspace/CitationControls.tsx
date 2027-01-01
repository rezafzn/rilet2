import { useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon, GripDotsIcon, PlusIcon, TrashIcon } from "../icons/Icons";
import { contributorName, parseContributor, roles, type Contributor } from "./citationDetails";
import { SOURCE_CONFIG } from "./sourcesData";
import styles from "./SourcesWorkspace.module.css";

export function SourcePicker({ source, onChange }: { source: string; onChange: (key: string) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const options = Object.entries(SOURCE_CONFIG).filter(([key, item]) =>
    key !== "auto" && item.label.toLowerCase().includes(query?.trim().toLowerCase() ?? ""));
  function close() {
    setQuery(null);
    trigger.current?.focus();
  }
  function select(key: string) {
    onChange(key);
    close();
  }
  return (
    <div className={styles.sourcePicker}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setQuery(null);
      }}
      onKeyDown={event => {
        if (query === null) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("input, section button"));
          const index = items.indexOf(event.target as HTMLElement);
          items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
        }
      }}>
      <button type="button" ref={trigger} aria-expanded={query !== null}
        onClick={() => setQuery(query === null ? "" : null)}>
        {SOURCE_CONFIG[source]?.label} <ChevronDownIcon />
      </button>
      {query !== null && (
        <section aria-label="Citation type">
          <input autoFocus placeholder="Search source types" aria-label="Search source types" value={query}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (options[0]) select(options[0][0]);
              }
            }} />
          <div>
            {options.map(([key, item]) => (
              <button key={key} type="button" aria-pressed={source === key} onClick={() => select(key)}>
                {item.label} {source === key && <CheckIcon />}
              </button>
            ))}
            {!options.length && <p>No matching source types</p>}
          </div>
        </section>
      )}
    </div>
  );
}

export type PersonRow = Contributor & { id: number };

export function Contributors({ people, onChange }: { people: PersonRow[]; onChange: (rows: PersonRow[]) => void }) {
  const nextId = useRef(-1);
  const dragging = useRef<number | null>(null);
  function move(from: number, to: number) {
    const rows = [...people];
    const person = rows[from];
    if (!person || !rows[to] || from === to) return;
    rows.splice(from, 1);
    rows.splice(to, 0, person);
    onChange(rows);
  }
  return (
    <fieldset className={styles.contributors}>
      <legend>Contributors</legend>
      {people.map((person, index) => {
        const update = (patch: Partial<Contributor>) =>
          onChange(people.map(row => row === person ? { ...row, ...patch } : row));
        const label = `${person.role} ${index + 1}`;
        const toggle = person.organization ? "Switch to person" : "Switch to organization";
        return (
          <div className={styles.personRow} key={person.id}
            onDragOver={event => event.preventDefault()}
            onDrop={event => {
              event.preventDefault();
              if (dragging.current !== null) move(dragging.current, index);
            }}>
            <span>{person.role}</span>
            {!person.organization && (
              <input aria-label={`Given names, ${label}`} placeholder="Given names" value={person.given}
                onChange={event => update({ given: event.target.value })} />
            )}
            <input aria-label={`${person.organization ? "Organization" : "Family name"}, ${label}`}
              placeholder={person.organization ? "Organization name" : "Family name"} value={person.family}
              onChange={event => update({ family: event.target.value })} />
            <button type="button" title={toggle} aria-label={`${toggle}, ${label}`}
              onClick={() => update(person.organization ? parseContributor(person.family, person.role) :
                { organization: true, given: "", family: contributorName(person) })}>
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                {person.organization ? <path d="M4 18V2h12v16H4Zm3-12h2m2 0h2m-6 4h2m2 0h2m-4 8v-4h2v4" /> :
                  <><circle cx="10" cy="6" r="3.5" /><path d="M3 18a7 7 0 0 1 14 0" /></>}
              </svg>
            </button>
            <button type="button" aria-label={`Remove ${label}`} onClick={() => onChange(people.filter(row => row !== person))}>
              <TrashIcon size={15} />
            </button>
            <button type="button" draggable title="Drag or use ↑ and ↓ to reorder" aria-label={`Reorder ${label}`}
              onDragStart={event => {
                dragging.current = index;
                event.dataTransfer.setData("text/plain", String(person.id));
              }}
              onDragEnd={() => { dragging.current = null; }}
              onKeyDown={event => {
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault();
                  move(index, index + (event.key === "ArrowUp" ? -1 : 1));
                }
              }}>
              <GripDotsIcon />
            </button>
          </div>
        );
      })}
      <div className={styles.addPeople}>
        {roles.map(role => (
          <button type="button" key={role} onClick={() =>
            onChange([...people, { ...parseContributor("", role), id: nextId.current-- }])}>
            <PlusIcon /> Add {role}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
