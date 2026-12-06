import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ensembleWork } from '../../dist/ensemble-content.js';
import { ensembleEndingPassage } from '../../dist/ensemble-learning.js';
import { object } from '../contracts/common.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { SceneImage } from './Elements.js';
import { useFittedPassages } from './useFittedPassages.js';
import type { ExtractScreen, ScreenProps } from './Student.js';

type Props = Pick<ScreenProps<ExtractScreen<'ending'>>, 'screen' | 'store'> & { onRead(): void; onWrite?: (() => void) | undefined };
type Page = { kind: 'ending' } | { kind: 'outcome' | 'source'; offset: number; text: string } | { kind: 'history'; start: number; end: number };

function isReducedMotion() {
  return document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function EndingBook({ screen, store, onRead, onWrite }: Props) {
  const { learning, scene } = screen;
  const { view, work, art } = scene;
  const { episode, edition, events, seat } = view;
  const title = view.ending?.title ?? view.title;
  const outcome = view.ending?.text || learning?.aftermath || view.text;
  const source = ensembleEndingPassage(episode, edition, view.ending?.id) ?? screen.pages[0];
  const excerpt = source?.text.trim() ?? '';
  const passages = useMemo(() => [outcome, excerpt], [outcome, excerpt]);
  const choices = useMemo(() => {
    const manuscript = ensembleWork(episode, edition);
    const nodes = manuscript ? object(manuscript.nodes) : {};
    return events.filter(event => {
      if (event.actor !== seat) return false;
      const definition = nodes[event.node];
      if (!definition) return true;
      const node = object(definition);
      return node.kind !== 'bridge' && Array.isArray(node.choices) && node.choices.length > 1;
    });
  }, [edition, episode, events, seat]);
  const highlights = [...new Set([learning?.own?.id, choices.at(-1)?.id])];
  const keyChoices = choices.filter(event => highlights.includes(event.id));
  const [reading, setReading] = useState(false);
  const [playing, setPlaying] = useState(() => !isReducedMotion());
  const [ended, setEnded] = useState(false);
  const [selected, setSelected] = useState<Page>({ kind: 'ending' });
  const [rows, setRows] = useState(2);
  const track = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusOnTurn = useRef(false);
  const layout = useFittedPassages(passages, reading);

  useLayoutEffect(() => {
    const pane = layout.leaf.current;
    if (!reading || !pane) return;
    function measure() {
      const available = pane?.clientHeight ?? 0;
      setRows(Math.max(1, Math.min(4, Math.floor(available / 80))));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    return () => observer.disconnect();
  }, [layout.leaf, reading]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const pauseForSettings = () => { if (isReducedMotion()) setPlaying(false); };
    const observer = new MutationObserver(pauseForSettings);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    media.addEventListener('change', pauseForSettings);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', pauseForSettings);
    };
  }, []);

  useEffect(() => {
    const viewport = track.current;
    if (!playing || reading || !viewport) return;
    let lastTime: number | undefined;
    let position = viewport.scrollTop;
    let frame = 0;
    function advance(now: number) {
      if (!viewport?.clientHeight) return;
      const limit = viewport.scrollHeight - viewport.clientHeight;
      if (limit <= 0) return;
      if (lastTime !== undefined) position += Math.min(now - lastTime, 80) * .026;
      lastTime = now;
      viewport.scrollTop = Math.min(position, limit);
      if (position >= limit) {
        setEnded(true);
        setPlaying(false);
      } else frame = requestAnimationFrame(advance);
    }
    function visibility() {
      cancelAnimationFrame(frame);
      lastTime = undefined;
      if (!document.hidden && viewport?.clientHeight) frame = requestAnimationFrame(advance);
    }
    const observer = new ResizeObserver(visibility);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [playing, reading]);

  const pages: Page[] = [{ kind: 'ending' }];
  pages.push(...layout.pages.filter(item => item.page === 0 && item.text.trim()).map(item => ({ kind: 'outcome', offset: item.offset, text: item.text } satisfies Page)));
  for (let start = 0; start < choices.length; start += rows) pages.push({ kind: 'history', start, end: Math.min(choices.length, start + rows) });
  pages.push(...layout.pages.filter(item => item.page === 1 && item.text.trim()).map(item => ({ kind: 'source', offset: item.offset, text: item.text } satisfies Page)));
  if (!excerpt) pages.push({ kind: 'source', offset: 0, text: '' });
  let index = 0;
  pages.forEach((candidate, candidateIndex) => {
    if (candidate.kind === 'history' && selected.kind === 'history' && candidate.start <= selected.start) index = candidateIndex;
    if ((candidate.kind === 'outcome' || candidate.kind === 'source') &&
        (selected.kind === 'outcome' || selected.kind === 'source') &&
        candidate.kind === selected.kind && candidate.offset <= selected.offset) index = candidateIndex;
  });
  const page = pages[index] ?? { kind: 'ending' };
  const last = index === pages.length - 1;
  useLayoutEffect(() => {
    if (focusOnTurn.current) {
      heading.current?.focus({ preventScroll: true });
      focusOnTurn.current = false;
    }
  });

  function turn(next: Page | undefined) {
    if (!next) return;
    focusOnTurn.current = true;
    setSelected(next);
  }
  function readOverview() {
    focusOnTurn.current = true;
    setPlaying(false);
    setReading(true);
  }
  const recapTitle = page.kind === 'ending' ? title : page.kind === 'history' ? '내 선택들' : page.kind === 'outcome' ? '그 뒤에 일어난 일' : '원작과 비교하기';
  const actions = keyChoices.length ? <ul className="ending-key-actions">{keyChoices.map(choice => <li key={choice.id}>{choice.speech ? '“' + choice.speech + '”' : choice.label}</li>)}</ul> : null;
  function history(start: number, end: number) {
    return <ol className="ending-history" start={start + 1}>{choices.slice(start, end).map(choice => <li key={choice.id}><span>{work.scenes[choice.scene]?.title}{episode === 'honggildong-v3' && seat === 1 ? ` · ${choice.role}` : ''}</span>{choice.speech ? '“' + choice.speech + '”' : choice.label}</li>)}</ol>;
  }
  return <div className={`paper-book paper-book--scene ending-book${!art ? ' paper-book--text' : ''}`}>
    <PaperEdges />
    <div className="paper-spread paper-ending" data-ending={view.ending?.id}>
      {art && <div className="paper-leaf paper-illustration ending-art" data-image-fit={art.src.endsWith('/gildong-annex.webp') ? 'contain' : undefined}>
        <SceneImage art={art} scopeKey={`ending:${scene.readingKey}`} store={store} />
      </div>}
      <section className="paper-leaf paper-copy ending-book-copy" aria-label={reading ? '결말 기록' : '결말 크레딧'}>
        {reading ? <div className="ending-book-pages">
          <header className="ending-book-heading">
            <div className="ending-heading-ruler" aria-hidden="true">
              <h1>{title}</h1>{source && <p className="ending-source-label">{source.title}</p>}
            </div>
            <div><h1 ref={heading} id="stage-title" tabIndex={-1}>{recapTitle}</h1>{page.kind === 'source' && source ? <p className="ending-source-label">{source.title}</p> : null}</div>
          </header>
          <div className="ending-overview-content" ref={layout.leaf}>
            {page.kind === 'ending' ? <><h2>내가 고른 행동</h2>{actions}</> : null}
            {page.kind === 'outcome' || page.kind === 'source' ? <p className="ending-roll-prose">{page.text}</p> : null}
            {page.kind === 'history' ? history(page.start, page.end) : null}
            <p ref={layout.probe} className="ending-roll-prose ending-fit-probe" aria-hidden="true" />
          </div>
        </div> : <div className="ending-roll" ref={track} tabIndex={0} role="region" aria-label="결말 읽기" data-playing={playing || undefined} onFocus={event => { if (event.currentTarget === event.target) setPlaying(false); }} onWheel={() => setPlaying(false)} onTouchStart={() => setPlaying(false)}>
          <div className="ending-roll-content">
            <header className="ending-roll-intro"><p>이번 이야기의 {view.role}</p><h1 id="stage-title" tabIndex={-1}>{title}</h1></header>
            <section><h2>내가 고른 행동</h2>{actions}<p className="ending-roll-prose">{outcome}</p></section>
            {choices.length ? <section><h2>내 선택들</h2>{history(0, choices.length)}</section> : null}
            {excerpt ? <section><h2>원작과 비교하기</h2><p className="ending-source-label">{source?.title}</p><blockquote className="ending-roll-prose">{excerpt}</blockquote></section> : null}
          </div>
        </div>}
        {reading ? <nav className="ending-book-nav" aria-label="결말 쪽 넘기기">
          <button type="button" disabled={index === 0} onClick={() => turn(pages[index - 1])}>앞쪽</button>
          <span aria-live="polite">{index + 1} / {pages.length}쪽</span>
          {last && onWrite && <button type="button" onClick={onWrite}>감상 쓰기</button>}
          {last
            ? <button type="button" className="primary" key="open-reading" id="open-reading" onClick={onRead}>원작 더 읽기</button>
            : <button type="button" className="primary" key="next-page" onClick={() => turn(pages[index + 1])}>다음 쪽</button>}
        </nav> : <div className="ending-book-nav">
          <button type="button" onClick={() => {
            if (ended && track.current) track.current.scrollTop = 0;
            setEnded(false);
            setPlaying(!playing);
          }}>{playing ? '일시 정지' : ended ? '다시 재생' : '이어서 재생'}</button>
          <button type="button" id="open-reading" className="ending-reading-shortcut" onClick={onRead}>원작 읽기</button>
          <button type="button" onClick={readOverview}>전체 기록 보기</button>
          {onWrite && <button type="button" className="primary" id="write-from-play" onClick={onWrite}>감상 쓰기</button>}
        </div>}
      </section>
    </div>
  </div>;
}
