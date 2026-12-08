import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { WorkId } from '../contracts/common.js';
import { fullStoryPages } from './full-story-pages.js';

const editions = {
  'palace-draft-v4': { kind: 'scan', title: '토생전 필사본', pages: 69 },
  'honggildong-v3': { kind: 'text', title: '경판 30장본 · 옛한글', file: 'honggildong', language: 'ko' },
  'happy-prince-v1': { kind: 'text', title: 'The Happy Prince · 영어 원문', file: 'prince', language: 'en' },
  'everlasting-shirt-v1': { kind: 'text', title: '만년 샤쓰 · 원문', file: 'shirt', language: 'ko' },
  'emperor-clothes-v1': { kind: 'text', title: 'Keiserens nye Klæder · 덴마크어 원문', file: 'emperor', language: 'da' },
} as const satisfies Record<WorkId, {kind: 'scan'; title: string; pages: number} | {kind: 'text'; title: string; file: string; language: string}>;

function ManuscriptPage({page, focusHeading}: {page: number; focusHeading(): void}) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  const retryButton = useRef<HTMLButtonElement>(null);
  const retry = useCallback(() => {
    if (document.activeElement === retryButton.current) focusHeading();
    setState('loading'); setAttempt(n => n + 1);
  }, [focusHeading]);
  useEffect(() => {
    if (state !== 'failed') return;
    window.addEventListener('online', retry);
    const timer = attempt < 2 && navigator.onLine ? window.setTimeout(retry, 4000 * (attempt + 1)) : undefined;
    return () => { window.clearTimeout(timer); window.removeEventListener('online', retry); };
  }, [state, attempt, retry]);
  if (state === 'failed') return <p role="alert">{page}쪽을 불러오지 못했어요. <button type="button" ref={retryButton} onClick={retry}>다시 불러오기</button></p>;
  return <>{state === 'loading' && <p role="status">{page}쪽을 불러오는 중이에요.</p>}
    <img className="original-manuscript" src={'originals/tosaeng/' + page + '.webp' + (attempt ? '?retry=' + attempt : '')}
      alt={'토생전 필사본 ' + page + '쪽'} onLoad={() => setState('ready')} onError={() => setState('failed')} /></>;
}

export function OriginalPages({work, close}: {work: WorkId; close(): void}) {
  const edition = editions[work];
  const key = 'iyagi-original-v1:' + work;
  const [index, setIndex] = useState(() => {
    try { const n = Number(localStorage.getItem(key)); return Number.isSafeInteger(n) && n >= 0 ? n : 0; }
    catch { return 0; }
  });
  const [pages, setPages] = useState<ReturnType<typeof fullStoryPages>>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const pane = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useCallback(() => heading.current?.focus({preventScroll: true}), []);
  const total = edition.kind === 'scan' ? edition.pages : pages.length;
  const position = total ? Math.min(index, total - 1) : 0;
  useEffect(() => {
    if (edition.kind === 'scan') return;
    const request = new AbortController();
    void (async () => {
      try {
        const response = await fetch('originals/' + edition.file + '.txt', {signal: request.signal});
        if (!response.ok) throw Error();
        const text = (await response.text()).trim();
        if (!text || text.startsWith('<')) throw Error();
        if (!request.signal.aborted) setPages(fullStoryPages([[edition.title, text]]));
      } catch { if (!request.signal.aborted) setFailed(true); }
    })();
    return () => request.abort();
  }, [edition, attempt]);
  useLayoutEffect(() => {
    if (pane.current) pane.current.scrollTop = 0;
    heading.current?.focus({preventScroll: true});
  }, [position, total]);
  function turn(next: number) {
    setIndex(next);
    try { localStorage.setItem(key, String(next)); } catch { /* Still works in memory. */ }
  }
  return <>
    <div ref={pane} className="full-story-content" role="region" tabIndex={0} aria-label="판본 원문">
      <article><h3 tabIndex={-1} ref={heading} aria-label={edition.title + (total ? ', ' + (position + 1) + '쪽' : '')}>{edition.title}</h3>
        {edition.kind === 'scan'
          ? <ManuscriptPage key={position} page={position + 1} focusHeading={focusHeading}/>
          : failed ? <p role="alert">원문을 불러오지 못했어요. <button type="button" onClick={() => {focusHeading(); setFailed(false); setAttempt(attempt + 1);}}>다시 열기</button></p>
          : !total ? <p role="status">원문을 여는 중이에요.</p>
          : <div lang={edition.language}>{pages[position]?.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>}
      </article>
    </div>
    {total > 0 && <nav aria-label="원문 쪽 넘기기">
      <button type="button" disabled={position === 0} onClick={() => turn(position - 1)}>앞쪽</button>
      <span>{position + 1} / {total}쪽</span>
      {position + 1 < total ? <button type="button" onClick={() => turn(position + 1)}>다음 쪽</button>
        : <button type="button" onClick={close}>읽기 마치기</button>}
    </nav>}
  </>;
}
