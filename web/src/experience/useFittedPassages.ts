import { useLayoutEffect, useRef, useState } from 'react';
import { fitPassages } from './prince-passages.js';
import type { FittedPassage } from './prince-passages.js';

export function useFittedPassages(pages: string[], reading: boolean, continuous = false, hasFirstPageHeader = false) {
  const leaf = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLParagraphElement>(null);
  const firstPageHeader = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<{ source: string[]; pages: FittedPassage[] }>();
  useLayoutEffect(() => {
    const viewport = leaf.current, sample = probe.current, header = hasFirstPageHeader ? firstPageHeader.current : null;
    if (!reading || !viewport || !sample) return;
    const measure = () => {
      const height = viewport.getBoundingClientRect().height;
      if (!height) return;
      const firstHeight = height - (header?.getBoundingClientRect().height ?? 0);
      const original = sample.textContent;
      const fitted = fitPassages(pages, (text, index) => {
        sample.textContent = text;
        return sample.getBoundingClientRect().height <= (index === 0 ? firstHeight : height) + .1;
      }, continuous);
      sample.textContent = original;
      setMeasured(previous => previous?.source === pages && previous.pages.length === fitted.length &&
        previous.pages.every((page, index) => page.text === fitted[index]?.text) ? previous : { source: pages, pages: fitted });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(sample);
    if (header) observer.observe(header);
    document.fonts.addEventListener('loadingdone', measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', measure);
    };
  }, [pages, reading, continuous, hasFirstPageHeader]);
  return { leaf, probe, firstPageHeader, pages: measured?.source === pages ? measured.pages : pages.map((text, page) => ({ page, offset: 0, text })) };
}
