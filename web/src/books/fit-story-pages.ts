import { fitPassages } from '../experience/prince-passages.js';
import { lastWordsRange } from '../components/KeepLastWords.js';
import type { fullStoryPages } from './full-story-pages.js';

export type StoryPlace = {page: number; offset: number};
export type Illustration = {at: string; src: string; alt: string; width: number; height: number; motion?: string};
export type StoryLeaf = StoryPlace & {chapter: number; title: string; paragraphs: string[]; illustration?: Illustration};

function measureText(p: HTMLParagraphElement, text: string) {
  const tail = lastWordsRange(text);
  if (!tail) { p.textContent = text; return; }
  const span = document.createElement('span');
  span.className = 'reading-last-words';
  span.textContent = text.slice(tail.start, tail.end);
  p.replaceChildren(text.slice(0, tail.start), span, text.slice(tail.end));
}

// Bookmarks address the old edition's page and an offset within it. A plate occupies one offset.
export function fitStoryPages(source: ReturnType<typeof fullStoryPages>, illustrations: readonly Illustration[], probe: HTMLElement, height: number, firstPage = 0) {
  const leaves: StoryLeaf[] = [];
  const style = getComputedStyle(probe);
  const width = probe.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  const gap = parseFloat(style.rowGap);
  const headings = new Map<string, HTMLHeadingElement>();
  const paragraphs = new Map<string, HTMLParagraphElement>();
  const heights = new Map<string, number>();
  for (const page of source) {
    if (!headings.has(page.title)) {
      const heading = document.createElement('h3');
      heading.textContent = page.title;
      headings.set(page.title, heading);
    }
    for (const text of page.paragraphs) {
      if (!paragraphs.has(text)) {
        const paragraph = document.createElement('p');
        measureText(paragraph, text);
        paragraphs.set(text, paragraph);
      }
    }
  }
  // Measure all full paragraphs in one layout. Only oversized paragraphs need extra probes.
  const sample = document.createElement('p');
  sample.textContent = '가';
  probe.replaceChildren(...headings.values(), ...paragraphs.values(), sample);
  const line = sample.getBoundingClientRect().height;
  const titles = new Map([...headings].map(([title, el]) => [title, el.getBoundingClientRect().height]));
  for (const [text, el] of paragraphs) heights.set(text, el.getBoundingClientRect().height);
  probe.replaceChildren(sample);
  function textHeight(text: string) {
    const known = heights.get(text);
    if (known !== undefined) return known;
    measureText(sample, text);
    const measured = sample.getBoundingClientRect().height;
    heights.set(text, measured);
    return measured;
  }
  for (const [index, {title, chapter, paragraphs}] of source.entries()) {
    const page = firstPage + index;
    const headingHeight = padding + titles.get(title)!;
    const capacity = Math.max(height, Math.ceil(headingHeight + gap + line));
    let used = headingHeight, offset = 0;
    const empty = (): StoryLeaf => ({page, offset, title, chapter, paragraphs: []});
    let leaf = empty();
    const flush = () => {
      if (leaf.paragraphs.length || leaf.illustration) leaves.push(leaf);
      leaf = empty();
      used = headingHeight;
    };
    for (const text of paragraphs) {
      const fits = (part: string) => used + gap + textHeight(part) <= capacity;
      if (!fits(text) && leaf.paragraphs.length) flush();
      const chunks = fitPassages([text], fits);
      for (const [index, chunk] of chunks.entries()) {
        if (index) flush();
        leaf.paragraphs.push(chunk.text);
        offset += chunk.text.length;
        used += gap + textHeight(chunk.text);
      }
      const art = illustrations.find(art => text.includes(art.at));
      if (art) {
        const plateHeight = Math.min(width, 432) * art.height / art.width;
        if (height - used < plateHeight + (art.motion ? 44 : 0) + 16) flush();
        leaf.illustration = art;
        offset++;
        flush();
      }
    }
    flush();
  }
  probe.replaceChildren();
  return leaves;
}

export function leafAt(leaves: StoryLeaf[], place: StoryPlace) {
  for (let i = leaves.length - 1; i >= 0; i--) {
    const leaf = leaves[i];
    if (leaf && (leaf.page < place.page || (leaf.page === place.page && leaf.offset <= place.offset))) return i;
  }
  return 0;
}
