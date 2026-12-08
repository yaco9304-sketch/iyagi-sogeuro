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

export function fitPassages(pages: readonly string[], fits: (text: string, leaf: number) => boolean, continuous = false): FittedPassage[] {
  const fitted: FittedPassage[] = [];
  if (continuous && pages.length > 1) {
    // Reflow scene prose across its old page breaks, keeping saved (page, offset) bookmarks.
    const chunks = fitPassages([pages.join('')], fits);
    let page = 0, start = 0;
    return chunks.map(chunk => {
      while (page < pages.length - 1 && start + pages[page]!.length <= chunk.offset) {
        start += pages[page++]!.length;
      }
      return { page, offset: chunk.offset - start, text: chunk.text };
    });
  }
  pages.forEach((text, page) => {
    if (fits(text, fitted.length) || !text.trim()) {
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
        if (fits(text.slice(offset, remaining[middle]), fitted.length)) low = middle + 1;
        else high = middle;
      }
      // Keep words intact whenever they fit. A long unbroken word still has to turn a page.
      let end = remaining[low - 1];
      if (end === undefined) {
        const characters = Array.from(text.slice(offset, remaining[0]));
        let prefix = characters[0] ?? '';
        for (const character of characters.slice(1)) {
          if (!fits(prefix + character, fitted.length)) break;
          prefix += character;
        }
        end = offset + Math.max(1, prefix.length);
      }
      // Share a short tail between the last two pages. Prefer a complete sentence.
      const maxEnd = end;
      const tail = text.slice(maxEnd).trim();
      const sentenceEnd = (cut: number) => /[.!?。！？][”’"'」』)]*\s*$/u.test(text.slice(offset, cut));
      if (tail && (tail.length < Math.max(28, (maxEnd - offset) / 4) || tail.split(/\s+/u).length < 4) && fits(text.slice(end), fitted.length + 1)) {
        const middle = (offset + text.length) / 2;
        const cuts = remaining.slice(0, low).filter(cut => cut < maxEnd && cut > offset);
        cuts.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
        const balanced = cuts.filter(cut => Math.min(cut - offset, text.length - cut) >= (text.length - offset) / 4);
        const substantial = balanced.filter(cut => text.slice(offset, cut).trim().split(/\s+/u).length >= 3
          && text.slice(cut).trim().split(/\s+/u).length >= 3);
        const cut = [...substantial.filter(sentenceEnd), ...substantial, ...balanced].find(cut => fits(text.slice(cut), fitted.length + 1));
        if (cut !== undefined) end = cut;
      } else if (tail && low > 1) {
        const nearby = remaining.slice(0, low).filter(cut => cut - offset >= (maxEnd - offset) * 0.75);
        nearby.reverse();
        end = nearby.find(cut => /\n[\t ]*\n\s*$/u.test(text.slice(offset, cut))) ?? nearby.find(sentenceEnd) ?? maxEnd;
      }
      fitted.push({ page, offset, text: text.slice(offset, end) });
      offset = end;
    }
  });
  return fitted;
}
