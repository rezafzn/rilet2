export interface TaggedCard {
  id: string;
  label: string;
  title?: string | undefined;
}

export interface TagRequest {
  card: TaggedCard;
  nonce: number;
}

export type ChatSegment =
  | { type: "text"; text: string }
  | { type: "card"; id: string; label: string; title?: string | undefined };

export function normalizeSegments(segments: ChatSegment[]): ChatSegment[] {
  const merged: ChatSegment[] = [];

  for (const segment of segments) {
    if (segment.type === "card") {
      merged.push(
        segment.title
          ? { type: "card", id: segment.id, label: segment.label, title: segment.title }
          : { type: "card", id: segment.id, label: segment.label }
      );
      continue;
    }

    if (segment.text.length === 0) {
      continue;
    }

    const previous = merged[merged.length - 1];
    if (previous && previous.type === "text") {
      previous.text += segment.text;
    } else {
      merged.push({ type: "text", text: segment.text });
    }
  }

  while (merged.length > 0) {
    const first = merged[0];
    if (!first || first.type !== "text") {
      break;
    }
    first.text = first.text.replace(/^\s+/, "");
    if (first.text.length === 0) {
      merged.shift();
    } else {
      break;
    }
  }

  while (merged.length > 0) {
    const last = merged[merged.length - 1];
    if (!last || last.type !== "text") {
      break;
    }
    last.text = last.text.replace(/\s+$/, "");
    if (last.text.length === 0) {
      merged.pop();
    } else {
      break;
    }
  }

  return merged;
}

export function segmentsHaveContent(segments: ChatSegment[]): boolean {
  return segments.some((segment) =>
    segment.type === "card" ? true : segment.text.trim().length > 0
  );
}
