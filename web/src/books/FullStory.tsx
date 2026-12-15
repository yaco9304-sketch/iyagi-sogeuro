import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { fullStories, fullStoryEdition } from '../../dist/full-story.js';
import { KeepLastWords } from '../components/KeepLastWords.js';
import { SentencePicker } from './SentencePicker.js';
import { OriginalPages } from './OriginalPages.js';
import { fullStoryPages } from './full-story-pages.js';
import { fitStoryPages, leafAt } from './fit-story-pages.js';
import type { Illustration, StoryLeaf, StoryPlace } from './fit-story-pages.js';
import type { WorkId } from '../contracts/common.js';

function savedPlace(key: string, count: number): StoryPlace {
  let page = 0;
  try {
    const saved = Number(localStorage.getItem(key));
    if (Number.isInteger(saved) && saved >= 0 && saved < count) page = saved;
    const anchor: unknown = JSON.parse(localStorage.getItem(key + ':place') ?? 'null');
    if (anchor && typeof anchor === 'object' && 'page' in anchor && anchor.page === page && 'offset' in anchor &&
        typeof anchor.offset === 'number' && Number.isSafeInteger(anchor.offset) && anchor.offset >= 0) return {page, offset: anchor.offset};
  } catch { /* The old page number is sufficient when there is no usable anchor. */ }
  return {page, offset: 0};
}

function Plate({art}: {art: Illustration}) {
  const [playing, setPlaying] = useState(false);
  return <figure className="modern-story-plate">
    {playing && art.motion
      ? <video className="full-story-illustration" src={art.motion} poster={art.src} aria-label={art.alt} controls playsInline preload="none"/>
      : <img className="full-story-illustration" src={art.src} alt={art.alt} width={art.width} height={art.height} decoding="async"/>}
    {art.motion && <button type="button" className="original-switch" aria-expanded={playing}
      onClick={() => setPlaying(open => !open)}>{playing ? '삽화 보기' : '이 장면 영상 보기'}</button>}
  </figure>;
}

function ModernStory({work, close, personal}: {work: WorkId; close(): void; personal: boolean}) {
  const book = fullStories[work], key = 'iyagi-' + fullStoryEdition + ':' + work;
  const source = useMemo(() => fullStoryPages(book.chapters), [book]);
  const [place, setPlace] = useState(() => savedPlace(key, source.length));
  const [pages, setPages] = useState<(StoryLeaf[] | undefined)[]>([]);
  const currentPlace = useRef(place);
  const getPage = useRef<((page: number) => StoryLeaf[] | undefined) | null>(null);
  const pane = useRef<HTMLDivElement>(null), probe = useRef<HTMLDivElement>(null), fontSize = useRef<HTMLSpanElement>(null);
  const contents = useRef<HTMLDetailsElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const leaves = pages[place.page] ?? [], index = leafAt(leaves, place), leaf = leaves[index];
  const complete = pages.length === source.length && pages.every(parts => parts !== undefined);
  const countBefore = (end: number) => pages.slice(0, end).reduce((count, parts) => count + (parts?.length ?? 0), 0);
  const folio = complete ? countBefore(place.page) + index + 1 : null;
  const id = useId();
  const [collect, setCollect] = useState(false);
  const [saved, setSaved] = useState(false);

  useLayoutEffect(() => {
    const box = pane.current, sample = probe.current, font = fontSize.current;
    if (!box || !sample || !font) return;
    let measured = '', frame = 0;
    const dimensions = () => [box.clientWidth, box.clientHeight, font.getBoundingClientRect().height].join('/');
    function measure(force = false, beforePaint = false) {
      if (!box || !sample || !font || box.clientHeight === 0 || box.clientWidth === 0) return;
      const height = box.clientHeight;
      const signature = dimensions();
      if (!force && measured === signature) return;
      measured = signature;
      cancelAnimationFrame(frame);
      const groups: (StoryLeaf[] | undefined)[] = Array.from({length: source.length});
      const probe = sample;
      function ensure(page: number) {
        const authored = source[page];
        if (!authored) return undefined;
        return groups[page] ??= fitStoryPages([authored], book.illustrations, probe, height, page);
      }
      getPage.current = ensure;
      ensure(currentPlace.current.page);
      const publish = () => setPages(groups.slice());
      if (beforePaint) flushSync(publish);
      else publish();
      let next = 0;
      function fill() {
        if (dimensions() !== signature) { measure(false, true); return; }
        const start = performance.now();
        while (next < source.length) {
          ensure(next++);
          if (performance.now() - start >= 8) break;
        }
        if (next < source.length) frame = requestAnimationFrame(fill);
        else setPages(groups.slice());
      }
      if (groups.some(parts => !parts)) frame = requestAnimationFrame(fill);
    }
    measure();
    const observer = new ResizeObserver(() => measure(false, true));
    observer.observe(box);
    observer.observe(font);
    const fontsReady = () => measure(true, true);
    document.fonts.addEventListener('loadingdone', fontsReady);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', fontsReady);
      getPage.current = null;
    };
  }, [source, book]);

  useLayoutEffect(() => {
    heading.current?.focus({preventScroll: true});
    if (pane.current) pane.current.scrollTop = 0;
  }, [leaf?.page, leaf?.offset]);

  function remember(next: StoryPlace) {
    try {
      localStorage.setItem(key, String(next.page));
      localStorage.setItem(key + ':place', JSON.stringify(next));
    } catch { /* Navigation also works with device storage disabled. */ }
  }
  function turn(next: StoryPlace) {
    const group = getPage.current?.(next.page);
    if (!group) return;
    if (contents.current) contents.current.open = false;
    if (pages[next.page] !== group) setPages(prior => prior.map((parts, i) => i === next.page ? group : parts));
    currentPlace.current = next;
    setPlace(next);
    remember(next);
    heading.current?.focus({preventScroll: true});
  }
  function move(direction: -1 | 1) {
    const adjacent = leaves[index + direction] ?? getPage.current?.(place.page + direction)?.at(direction === 1 ? 0 : -1);
    if (adjacent) turn(adjacent);
  }
  function finish() {
    if (leaf) {
      const length = leaf.paragraphs.reduce((n, p) => n + p.length, leaf.illustration ? 1 : 0);
      remember({page: leaf.page, offset: leaf.offset + Math.max(0, length - 1)});
    }
    close();
  }
  return <>
    <div className="full-story-content modern-story-content" ref={pane} role="region" aria-label="이야기 본문" tabIndex={0}>
      <div className="modern-story-measure" aria-hidden="true" inert>
        <span className="modern-story-font" ref={fontSize}/><div className="modern-story-page full-story-probe" ref={probe}/>
      </div>
      {leaf && <article className="modern-story-page" key={leaf.page + '/' + leaf.offset} aria-labelledby={id}
        data-source-page={leaf.page} data-source-offset={leaf.offset}>
        <h3 id={id} aria-label={folio ? leaf.title + ', ' + folio + '쪽' : leaf.title} tabIndex={-1} ref={heading}>{leaf.title}</h3>
        {leaf.paragraphs.map((p, n) => <p key={n}><KeepLastWords text={p}/></p>)}
        {leaf.illustration && <Plate art={leaf.illustration}/>}
      </article>}
    </div>
    {personal && collect && leaf && <SentencePicker work={work} chapter={leaf.chapter} firstWords={leaf.paragraphs[0] ?? ''} close={() => setCollect(false)} onSaved={() => setSaved(true)}/>}
    <nav aria-label="전체 이야기 쪽 넘기기">
      {personal && <><button type="button" aria-haspopup="dialog" disabled={!leaf} onClick={() => {setCollect(true);setSaved(false);}}>문장 담기</button>
      <span className="reread-sr" role="status">{saved ? '문장 수첩에 담았어요.' : ''}</span></>}
      <button type="button" disabled={!leaf || (place.page === 0 && index === 0)} onClick={() => move(-1)}>앞쪽</button>
      <details className="modern-story-contents" ref={contents}>
        <summary>목차</summary>
        <ol>{source.flatMap((part, n) => n === 0 || source[n - 1]?.chapter !== part.chapter
          ? [<li key={part.chapter}><button type="button" aria-current={leaf?.chapter === part.chapter ? 'location' : undefined}
            onClick={() => turn({page: n, offset: 0})}>{part.title}</button></li>] : [])}</ol>
      </details>
      <span>{folio ? folio + ' / ' + countBefore(pages.length) + '쪽' : '쪽 나누는 중'}</span>
      {leaf && place.page === source.length - 1 && index === leaves.length - 1
        ? <button type="button" onClick={finish}>읽기 마치기</button>
        : <button type="button" disabled={!leaf} onClick={() => move(1)}>다음 쪽</button>}
    </nav>
  </>;
}

export function FullStoryButton({ work, title, personal = true }: { work: WorkId; title: string; personal?: boolean }) {
  const [original, setOriginal] = useState(false), [opened, setOpened] = useState(false);
  const id = useId(), dialog = useRef<HTMLDialogElement>(null), trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (opened && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [opened]);
  const close = () => dialog.current?.close();
  return <>
    <button className="story-button quiet" type="button" data-full-story={work} ref={trigger}
      aria-haspopup="dialog" aria-controls={id} onClick={() => { setOriginal(false); setOpened(true); }}>원작 전체 읽기 <small>· 현대어판</small></button>
    {createPortal(<dialog className="full-story-reader" id={id} ref={dialog} aria-labelledby={id + '-title'}
      onClose={() => { setOpened(false); trigger.current?.focus({ preventScroll: true }); }}>
      <header>
        <h2 id={id + '-title'}>{title} · {original ? '판본 원문' : '현대어판'}</h2>
        <button type="button" className="original-switch" onClick={() => setOriginal(!original)}>{original ? '현대어로 읽기' : '판본 원문 보기'}</button>
        <button type="button" onClick={close}>닫기</button>
      </header>
      {opened && (original ? <OriginalPages key={work} work={work} close={close}/> : <ModernStory key={work} work={work} close={close} personal={personal}/>)}
    </dialog>, document.body)}
  </>;
}
