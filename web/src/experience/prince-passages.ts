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
