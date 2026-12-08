import { Fragment, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fullStories, fullStoryEdition } from '../../dist/full-story.js';
import { KeepLastWords } from '../components/KeepLastWords.js';
import { OriginalPages } from './OriginalPages.js';
import { fullStoryPages } from './full-story-pages.js';
import type { WorkId } from '../contracts/common.js';

function savedPage(key: string, count: number) {
  try {
    const page = Number(localStorage.getItem(key));
    if (Number.isInteger(page) && page >= 0 && page < count) return page;
  } catch { /* The reader can open with storage disabled. */ }
  return 0;
}

export function FullStoryButton({ work, title }: { work: WorkId; title: string }) {
  const book = fullStories[work];
  const key = `iyagi-${fullStoryEdition}:${work}`;
  const pages = useMemo(() => fullStoryPages(book.chapters), [book]);
  const [index, setIndex] = useState(0);
  const [original, setOriginal] = useState(false);
  const [opened, setOpened] = useState(false);
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const storyContent = useRef<HTMLDivElement>(null);
  const contents = useRef<HTMLDetailsElement>(null);
  const page = pages[index];

  useLayoutEffect(() => {
    const reader = dialog.current;
    if (!opened || !reader) return;
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    if (storyContent.current) storyContent.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [opened, index, work, original]);

  function open() {
    setOriginal(false);
    setIndex(savedPage(key, pages.length));
    setOpened(true);
  }

  function turn(next: number) {
    if (contents.current) contents.current.open = false;
    if (next === index) heading.current?.focus();
    setIndex(next);
    try { localStorage.setItem(key, String(next)); } catch { /* Page turns still work in memory. */ }
  }

  return <>
    <button className="story-button quiet" type="button" data-full-story={work} ref={trigger}
      aria-haspopup="dialog" aria-controls={id} onClick={open}>원작 전체 읽기 <small>· 현대어판</small></button>
    {createPortal(<dialog className="full-story-reader" id={id} ref={dialog} aria-labelledby={`${id}-title`}
      onClose={() => { setOpened(false); trigger.current?.focus({ preventScroll: true }); }}>
      <header>
        <h2 id={`${id}-title`}>{title} · {original ? '판본 원문' : '현대어판'}</h2>
        <button type="button" className="original-switch" onClick={() => setOriginal(!original)}>{original ? '현대어로 읽기' : '판본 원문 보기'}</button>
        <button type="button" onClick={() => dialog.current?.close()}>닫기</button>
      </header>
      {opened && original && <OriginalPages key={work} work={work} close={() => dialog.current?.close()} />}
      {opened && !original && page && <>
        <div className="full-story-content" ref={storyContent} role="region" aria-label="이야기 본문과 목차" tabIndex={0}>
          <article key={index} aria-labelledby={`${id}-chapter`}>
            <h3 id={`${id}-chapter`} aria-label={`${page.title}, ${index + 1}쪽`} tabIndex={-1} ref={heading}>{page.title}</h3>
            {page.paragraphs.map((paragraph, number) => {
              const illustration = book.illustrations.find(({ at }) => paragraph.includes(at));
              const motion = illustration && 'motion' in illustration && typeof illustration.motion === 'string'
                ? illustration.motion : null;
              return <Fragment key={number}>
                <p><KeepLastWords text={paragraph} /></p>
                {illustration && <img className="full-story-illustration" src={illustration.src} alt={illustration.alt}
                  width={illustration.width} height={illustration.height} decoding="async" />}
                {motion && illustration && <details onToggle={({ currentTarget }) => {
                  if (!currentTarget.open) currentTarget.querySelector('video')?.pause();
                }}>
                  <summary>이 장면 영상 보기</summary>
                  <video className="full-story-illustration" aria-label={illustration.alt} src={motion}
                    width={1280} height={720} poster={illustration.src} controls playsInline preload="none" />
                </details>}
              </Fragment>;
            })}
          </article>
          <details ref={contents}>
            <summary>목차</summary>
            <ol>{pages.flatMap((part, number) => number === 0 || pages[number - 1]?.chapter !== part.chapter
              ? [<li key={part.chapter}><button type="button" aria-current={page.chapter === part.chapter ? 'location' : undefined}
                onClick={() => turn(number)}>{part.title}</button></li>] : [])}</ol>
          </details>
        </div>
        <nav aria-label="전체 이야기 쪽 넘기기">
          <button type="button" disabled={index === 0} onClick={() => turn(index - 1)}>앞쪽</button>
          <span>{index + 1} / {pages.length}쪽</span>
          {index + 1 < pages.length
            ? <button type="button" onClick={() => turn(index + 1)}>다음 쪽</button>
            : <button type="button" onClick={() => dialog.current?.close()}>읽기 마치기</button>}
        </nav>
      </>}
    </dialog>, document.body)}
  </>;
}
