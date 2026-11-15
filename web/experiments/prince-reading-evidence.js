import reading from '../../output/development/numeric-game-review-2026-11-12/manuscript/reading-pages.json' with { type: 'json' };

// Only dialogue explicitly presented as a translation is eligible; summaries stay chapter-level evidence.
export function princeSourceQuotes(page) {
  const source = reading.pages[page];
  if (!source?.kind.includes('옮김')) return [];
  return [...source.text.matchAll(/“([^”]+)”/g)].map((match, quote) => ({ page, quote, text: match[1] }));
}
export function princeEvidenceLine(mark) {
  if (!Number.isInteger(mark?.page) || !Number.isInteger(mark?.quote)) return null;
  const line = princeSourceQuotes(mark.page)[mark.quote];
  return line ? { ...line, label: '원작 대사 · 제작진 한국어 옮김', title: reading.pages[mark.page].title } : null;
}
