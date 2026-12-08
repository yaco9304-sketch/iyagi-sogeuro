import type { ReactNode } from 'react';
import { InformationDialog } from '../components/InformationDialog.js';
import { useFittedPassages as useFittedScenePassages } from './useFittedPassages.js';

export { useFittedScenePassages };

export function ScenePassage({ text, layout, sample, first, firstPageReply }: {
  text: string; layout: ReturnType<typeof useFittedScenePassages>; sample: string; first: boolean; firstPageReply: ReactNode;
}) {
  return <article className="scene-passage" aria-label="장면 읽기" ref={layout.leaf}>
    {firstPageReply && <div className="scene-first-reply" ref={layout.firstPageHeader} inert={!first}>{firstPageReply}</div>}
    <div className="scene-passage-leaf">
      <p className="prose scene-passage-copy" id="scene-passage" data-scene-passage tabIndex={-1}>{text}</p>
      <p className="prose scene-passage-copy scene-passage-probe" ref={layout.probe} aria-hidden="true">{sample}</p>
    </div>
  </article>;
}

export function ScenePageNavigation({ count, index, previous, next }: { count: number; index: number; previous(): void; next(): void }) {
  const left = index * 2 + 1;
  return <>
    <nav className="scene-reading-nav" aria-label="장면의 쪽 넘기기">
      <button type="button" disabled={index === 0} onClick={previous}><span aria-hidden="true">‹ </span>앞쪽</button>
      <button type="button" onClick={next}>{index === count - 1 ? '행동 고르기' : '다음 쪽'}<span aria-hidden="true"> ›</span></button>
    </nav>
    <div className="scene-folios" role="status" aria-atomic="true">
      <span aria-hidden="true">{left}</span><span aria-hidden="true">{left + 1}</span>
      <span className="sr-only">이 장면 전체 {count * 2}쪽 중 {left}쪽과 {left + 1}쪽</span>
    </div>
  </>;
}

export function SceneComposer({ modal, filled, children }: { modal: boolean; filled: boolean; children: ReactNode }) {
  return modal
    ? <div id="write-own"><InformationDialog title="내 말로 덧붙이기" label={filled ? '덧붙인 말 고치기' : '내 말 덧붙이기'}>{children}</InformationDialog></div>
    : <details id="write-own"><summary>내 말로 덧붙이기</summary>{children}</details>;
}
