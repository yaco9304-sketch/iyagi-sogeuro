export function passagePages(text: string, target = 220): string[] {
  const pages: string[] = [];
  const paragraphs = text.split(/(\n[\t ]*\n+)/u);
  for (let i = 0; i < paragraphs.length; i += 2) {
    const paragraph = paragraphs[i] ?? '';
    const separator = paragraphs[i + 1] ?? '';
    const sentences = paragraph.match(/[\s\S]+?(?:[.!?。！？]+[”’"'」』)]*(?:\s+|$)|$)/gu) ?? [];
    let page = '';
    for (const sentence of sentences) {
      if (page.trim() && sentence.trim() && page.length + sentence.length > target) {
        pages.push(page);
        page = '';
      }
      page += sentence;
    }
    if (page.trim() || pages.length === 0) pages.push(page + separator);
    else pages[pages.length - 1] += page + separator;
  }
  return pages;
}

export type FittedPassage = { page: number; offset: number; text: string };

export function fitPassages(pages: readonly string[], fits: (text: string) => boolean): FittedPassage[] {
  const fitted: FittedPassage[] = [];
  pages.forEach((text, page) => {
    if (fits(text) || !text.trim()) {
      fitted.push({ page, offset: 0, text });
      return;
    }
    const boundaries = [...text.matchAll(/\S+\s*|\s+/gu)].map(word => word.index + word[0].length);
    let offset = 0;
    while (offset < text.length) {
      const remaining = boundaries.filter(end => end > offset);
      let low = 0, high = remaining.length;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (fits(text.slice(offset, remaining[middle]))) low = middle + 1;
        else high = middle;
      }
      // Keep words intact whenever they fit. A long unbroken word still has to turn a page.
      let end = remaining[low - 1];
      if (end === undefined) {
        const characters = Array.from(text.slice(offset, remaining[0]));
        let prefix = characters[0] ?? '';
        for (const character of characters.slice(1)) {
          if (!fits(prefix + character)) break;
          prefix += character;
        }
        end = offset + Math.max(1, prefix.length);
      }
      fitted.push({ page, offset, text: text.slice(offset, end) });
      offset = end;
    }
  });
  return fitted;
}
