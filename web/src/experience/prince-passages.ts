export function passagePages(text: string, limit = 100): string[] {
  const sentences = text.match(/.+?(?:[.!?。！？](?:\s+|$)|$)/gsu) ?? [text];
  const pages: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    const pieces = sentence.length > limit ? sentence.match(/\S+\s*|\s+/gu) ?? [sentence] : [sentence];
    for (const piece of pieces) {
      if (current && current.length + piece.length > limit) { pages.push(current); current = ''; }
      current += piece;
    }
  }
  if (current || !pages.length) pages.push(current);
  return pages;
}
