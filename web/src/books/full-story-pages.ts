import { passagePages } from '../experience/prince-passages.ts';

const pageSize = 360;
type StoryPage = { chapter: number; title: string; paragraphs: string[] };

export function fullStoryPages(chapters: readonly (readonly string[])[]): StoryPage[] {
  const pages: StoryPage[] = [];
  for (const [chapter, [title = '', text = '']] of chapters.entries()) {
    let paragraphs: string[] = [], length = 0;
    for (const paragraph of text.split('\n\n').flatMap(paragraph => passagePages(paragraph, pageSize))) {
      if (paragraphs.length && length + paragraph.length > pageSize) {
        pages.push({ chapter, title, paragraphs });
        paragraphs = [];
        length = 0;
      }
      paragraphs.push(paragraph);
      length += paragraph.length;
    }
    if (paragraphs.length) pages.push({ chapter, title, paragraphs });
  }
  return pages;
}
