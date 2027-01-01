export function sourceUrl(input: string): URL | null {
  if (/\s/.test(input)) return null;
  const bare = !/^https?:[/]{2}/i.test(input);
  if (bare && !/^[^/:?#]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(input)) return null;
  try {
    const url = new URL(bare ? "https://" + input : input);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}
