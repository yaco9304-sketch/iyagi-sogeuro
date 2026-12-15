import { echoEdition } from '../../dist/ensemble-picture-editions.js';
import { PlayedPaths } from '../books/PlayedPaths.js';
import { choiceEcho } from '../../dist/ensemble-echoes.js';
import { compareChoice, playedLine } from '../books/choice-comparison.js';
import { RevealEnding } from '../books/EndingCard.js';
import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sceneLine } from '../../dist/prince-scene-lines.js';
import { characterPortrait } from '../../dist/character-portrait.js';
import { simpleChoice } from './choice-language.js';
import { ownDecisions } from '../../dist/ensemble-engine.js';
import { ensembleEndingPassage } from '../../dist/ensemble-learning.js';
import { KeepLastWords } from '../components/KeepLastWords.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { SceneImage } from './Elements.js';
import { decisionConsequence } from './choice-effects.ts';
import { usePaperTurn } from './usePaperTurn.js';
import { useFittedPassages } from './useFittedPassages.js';
import type { StoryEvent } from '../contracts/ensemble.js';
import type { ExtractScreen, ScreenProps } from './Student.js';

type Page = { kind: 'ending' } | { kind: 'portrait' | 'outcome' | 'source'; offset: number; text: string } | { kind: 'history'; start: number; end: number };
export type EndingPosition = { page: Page | null; top: number; trigger: string };
type Props = Pick<ScreenProps<ExtractScreen<'ending'>>, 'screen' | 'store'> & {
  teacherReply?: ReactNode;
  position: EndingPosition | null;
  onRead(): void;
  onWrite?: ((position: EndingPosition) => void) | undefined;
  onRemember?: ((id: number, position: EndingPosition) => void) | undefined;
};

function isReducedMotion() {
  return document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function EndingBook({ screen, store, position, onRead, onWrite, onRemember, teacherReply }: Props) {
  const { learning, scene } = screen;
  const { view, work, art } = scene;
  const { episode, edition, events, seat } = view;
  const title = view.ending?.title ?? view.title;
  const endingTitle = <KeepLastWords text={title} />;
  const outcome = view.ending?.text || learning?.aftermath || view.text;
  const source = ensembleEndingPassage(episode, edition, view.ending?.id) ?? screen.pages[0];
  const excerpt = source?.text.trim() ?? '';
  const choices = useMemo<StoryEvent[]>(() => ownDecisions(episode, edition, events, seat), [edition, episode, events, seat]);
  const portrait = useMemo(() => characterPortrait(view, choices), [view, choices]);
  const pair: StoryEvent[] = portrait?.evidence ?? [];
  const pairTitle = portrait ? '두 순간의 ' + portrait.role : '';
  const evidence = portrait ? pair.map(choice => simpleChoice(choice.label)).join('\n') + '\n\n' + portrait.question : '';
  const passages = useMemo(() => [outcome, excerpt, evidence], [outcome, excerpt, evidence]);
  const matched = useMemo(() => {
    const compared = choices.slice().reverse().map(choice => ({choice, source:compareChoice(episode,edition,choice,work.scenes[choice.scene]?.title ?? '')}));
    return compared.find(pair => pair.source && !pair.source.nearby) ?? compared.find(pair => pair.source);
  }, [choices,episode,edition,work]);
  const cardProps = {work:episode, title, outcome, moment:matched?.source, replay:scene.solo && matched &&
    <button type="button" className="reread-link" onClick={() => store.replayChoice(matched.choice.id)}>이 순간부터 다시 해 보기</button>};
  const card = <RevealEnding {...cardProps}/>;
  const finalChoice = choices.at(-1);
  const previousEnding = scene.solo ? screen.previous?.ending : null;
  // Compare two played attempts at their first different decision in the same situation.
  const previous = scene.solo && screen.previous?.edition === edition ? screen.previous : null;
  const fork = previous?.fork;
  const changed = edition === echoEdition ? undefined : previous && choices.find(choice => previous.own.some(old =>
    old.id === choice.id && old.node === choice.node && old.actor === choice.actor && old.action !== choice.action));
  const oldChoice = changed && previous?.own.find(old => old.id === changed.id);
  function playedPath(label: string, choice: StoryEvent, events: StoryEvent[], ending: string) {
    const after = choice.private ? undefined : events.find(event => event.id === choice.id + 1 && event.actor !== choice.actor && !event.private);
    const consequence = decisionConsequence(episode, choice, after);
    const result = consequence ?? (after ? after.role + ' · ' + sceneLine(episode, after, edition).text : ending);
    return <div><dt>{label}</dt><dd>{playedLine(episode,edition,choice)}</dd><dd>{result}</dd></div>;
  }
  const highlights = [...new Set([learning?.own?.id, choices.at(-1)?.id])];
  const keyChoices = choices.filter(event => highlights.includes(event.id));
  const [reading, setReading] = useState(Boolean(position?.page));
  const [playing, setPlaying] = useState(() => !position && !isReducedMotion());
  const [ended, setEnded] = useState(false);
  const [selected, setSelected] = useState<Page>(position?.page ?? { kind: 'ending' });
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
  if (portrait) pages.push(...layout.pages.filter(item => item.page === 2 && item.text.trim()).map(item => ({ kind: 'portrait', offset: item.offset, text: item.text } satisfies Page)));
  for (let start = 0; start < choices.length; start += rows) pages.push({ kind: 'history', start, end: Math.min(choices.length, start + rows) });
  pages.push(...layout.pages.filter(item => item.page === 1 && item.text.trim()).map(item => ({ kind: 'source', offset: item.offset, text: item.text } satisfies Page)));
  if (!excerpt) pages.push({ kind: 'source', offset: 0, text: '' });
  let index = 0;
  pages.forEach((candidate, candidateIndex) => {
    if (candidate.kind === 'history' && selected.kind === 'history' && candidate.start <= selected.start) index = candidateIndex;
    if ('offset' in candidate && 'offset' in selected &&
        candidate.kind === selected.kind && candidate.offset <= selected.offset) index = candidateIndex;
  });
  const swipe = usePaperTurn(layout.leaf, scene.readingKey, pages, index, reading, next => turn(pages[next]));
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
  const recapTitle = page.kind === 'ending' ? endingTitle : page.kind === 'history' ? '내 선택들' : page.kind === 'portrait' ? pairTitle : page.kind === 'outcome' ? '그 뒤에 일어난 일' : '원작과 비교하기';
  const comparison = previousEnding && <p className="ending-previous">
    {fork && previousEnding.id === view.ending?.id
      ? <>지난번과 같은 결말이에요. ‘{fork.scene}’에서 달라진 건 뭘까요?</>
      : <><strong>지난번 결말</strong> {previousEnding.title}</>}
  </p>;
  const actions = keyChoices.length ? <ul className="ending-key-actions">{keyChoices.map(choice => <li key={choice.id}>{playedLine(episode,edition,choice)}</li>)}</ul> : null;
  useLayoutEffect(() => {
    if (position && !position.page && track.current) track.current.scrollTop = position.top;
  }, [position]);
  const currentPosition = (trigger: string): EndingPosition => ({page: reading ? page : null, top: track.current?.scrollTop ?? 0, trigger});
  function history(start: number, end: number) {
    return <ol className="ending-history" start={start + 1}>{choices.slice(start, end).map(choice => {
      const entry = <><span>{work.scenes[choice.scene]?.title}{episode === 'honggildong-v3' && seat === 1 ? ` · ${choice.role}` : ''}</span>{playedLine(episode,edition,choice)}</>;
      return <li key={choice.id}>{onRemember ? <button type="button" className="ending-memory-link" data-remember-choice={choice.id} id={'remember-' + choice.id} onClick={() => onRemember(choice.id, currentPosition('remember-' + choice.id))}>{entry}</button> : entry}</li>;
    })}</ol>;
  }
  return <div className={`paper-book paper-book--scene ending-book${!art ? ' paper-book--text' : ''}`}>
    <PaperEdges />
    <div className="paper-spread paper-ending" data-ending={view.ending?.id} {...(reading ? swipe.handlers : {})}>
      {art && <div className="paper-leaf paper-illustration ending-art" data-image-fit={art.src.endsWith('/gildong-annex.webp') ? 'contain' : undefined}>
        <SceneImage art={art} scopeKey={`ending:${scene.readingKey}`} store={store} />
        {finalChoice && <div className="ending-fork"><div className="ending-fork-result">{fork ? <PlayedPaths fork={fork}/> : changed && oldChoice && previous
            ? <dl className="played-paths" aria-label="같은 순간에 다르게 고른 두 선택">
                {playedPath('지난번 선택', oldChoice, previous.events, previousEnding?.title ?? previous.outcome)}
                {playedPath('이번 선택', changed, events, title)}
              </dl> : <section className="choice-moment" aria-label="마지막 선택과 결말" data-choice-moment={finalChoice.node + '/' + finalChoice.action}>
                <p className="moment-choice"><strong>마지막으로 고른 행동</strong> <span>{playedLine(episode, edition, finalChoice)}</span></p>
                <p className="moment-consequence">{choiceEcho(view, finalChoice, scene.solo) ?? view.text}</p>
              </section>}</div>
          {scene.solo && <button type="button" className="text-button" data-replay-choice={fork?.id ?? changed?.id ?? finalChoice.id} onClick={() => store.replayChoice(fork?.id ?? changed?.id ?? finalChoice.id)}>이 선택부터 다시 해 보기</button>}
        </div>}
      </div>}
      <section className="paper-leaf paper-copy ending-book-copy" aria-label={reading ? '결말 기록' : '결말 크레딧'}>
        {reading ? <div className="ending-book-pages">
          <header className="ending-book-heading">
            <div className="ending-heading-ruler" aria-hidden="true">
              <h1>{endingTitle}</h1>{source && <p className={onWrite ? 'ending-source-label ending-source-link' : 'ending-source-label'}>{source.title}{onWrite ? ' ↗' : ''}</p>}
            </div>
            <div><h1 ref={heading} id="stage-title" tabIndex={-1}>{recapTitle}</h1>{page.kind === 'source' && source ? onWrite
              ? <button className="ending-source-label ending-source-link" id="open-reading" type="button" onClick={onRead} aria-label={source.title + ' 원작 대목 읽기'}>{source.title} ↗</button>
              : <p className="ending-source-label">{source.title}</p> : null}</div>
          </header>
          <div className="ending-overview-content" ref={layout.leaf}>
            {page.kind === 'ending' ? <>{card}{comparison}{!portrait && <><h2>내가 고른 행동</h2>{actions}</>}</> : null}
            {'text' in page ? <p className="ending-roll-prose" data-section={page.kind}>{page.text}</p> : null}
            {page.kind === 'history' ? history(page.start, page.end) : null}
            <p ref={layout.probe} className="ending-roll-prose ending-fit-probe" aria-hidden="true" />
          </div>
        </div> : <div className="ending-roll" ref={track} tabIndex={0} role="region" aria-label="결말 읽기" data-playing={playing || undefined} onFocus={e => { if (e.target === e.currentTarget || e.target instanceof HTMLButtonElement) setPlaying(false); }} onWheel={() => setPlaying(false)} onTouchStart={() => setPlaying(false)}>
          <div className="ending-roll-content">
            <header className="ending-roll-intro"><p>이번 이야기의 {view.role}</p><RevealEnding {...cardProps} heading={<h1 id="stage-title" tabIndex={-1}>{endingTitle}</h1>}/>{comparison}</header>
            <section><h2>내가 고른 행동</h2>{portrait ? <>
              <ul className="ending-key-actions">{pair.map(choice => <li key={choice.id} data-decision={choice.id}>{simpleChoice(choice.label)}</li>)}</ul>
              <div className="ending-portrait" data-portrait={portrait.role}><h3>{pairTitle}</h3><p>{portrait.question}</p></div>
            </> : actions}<p className="ending-roll-prose">{outcome}</p></section>
            {choices.length ? <section><h2>내 선택들</h2>{history(0, choices.length)}</section> : null}
            {excerpt ? <section><h2>원작과 비교하기</h2><p>내가 고른 행동과 원작 인물의 행동은 어디서 같거나 달라졌나요?</p><p className="ending-source-label">{source?.title}</p><blockquote className="ending-roll-prose">{excerpt}</blockquote></section> : null}
          </div>
        </div>}
        {reading ? <nav className="ending-book-nav" aria-label="결말 쪽 넘기기">
          <button type="button" disabled={index === 0} onClick={() => turn(pages[index - 1])}>앞쪽</button>
          {teacherReply}<div className="ending-page-index"><span aria-live="polite">{index + 1} / {pages.length}쪽</span>{choices.length > 0 && <button type="button" className="ending-history-jump" disabled={page.kind === 'history' && page.start === 0} onClick={() => turn(pages.find(item => item.kind === 'history'))}>내 선택들</button>}</div>
          {last && onWrite && source
            ? <button type="button" className="primary" key="write" id="write-from-play" onClick={() => onWrite(currentPosition('write-from-play'))}>감상 쓰기</button>
            : last ? <button type="button" className="primary" key="open-reading" id="open-reading" onClick={onRead}>원작 더 읽기</button>
            : <button type="button" className="primary" key="next-page" onClick={() => turn(pages[index + 1])}>다음 쪽</button>}
        </nav> : <div className="ending-book-nav">
          <button type="button" onClick={() => {
            if (ended && track.current) track.current.scrollTop = 0;
            setEnded(false);
            setPlaying(!playing);
          }}>{playing ? '일시 정지' : ended ? '다시 재생' : '이어서 재생'}</button>
          {teacherReply}<button type="button" id="open-reading" className="ending-reading-shortcut" onClick={onRead}>원작 읽기</button>
          <button type="button" onClick={readOverview}>전체 기록 보기</button>
          {onWrite && <button type="button" className="primary" id="write-from-play" onClick={() => onWrite(currentPosition('write-from-play'))}>감상 쓰기</button>}
        </div>}
      </section>
    </div>
  </div>;
}
