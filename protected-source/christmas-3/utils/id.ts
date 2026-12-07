/**
 * Generates a short unique id for list items created in the Creator Studio.
 * @returns a unique string id
 */
export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Splits free text into non-empty paragraphs.
 * @param text - text separated by blank lines
 * @returns array of paragraphs
 */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}
