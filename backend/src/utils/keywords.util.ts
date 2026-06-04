export function normalizeKeywords(keywords?: string[]) {
  return [...new Set((keywords ?? []).map((k) => k.trim()).filter(Boolean))];
}
