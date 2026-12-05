import type { ReactNode } from 'react';
import { InformationDialog } from '../components/InformationDialog.js';
import { useFittedPassages as useFittedScenePassages } from './useFittedPassages.js';

export { useFittedScenePassages };

export function ScenePassage({ text, layout, sample }: { text: string; layout: ReturnType<typeof useFittedScenePassages>; sample: string }) {
  return <article className="scene-passage" aria-label="장면 읽기">
    <div className="scene-passage-leaf" ref={layout.leaf}>
      <p className="prose scene-passage-copy" id="scene-passage" data-scene-passage tabIndex={-1}>{text}</p>
      <p className="prose scene-passage-copy scene-passage-probe" ref={layout.probe} aria-hidden="true">{sample}</p>
    </div>
  </article>;
}

export function ScenePageNavigation({ count, index, turnPage, onChoose, details }: { count: number; index: number; turnPage(index: number): void; onChoose(): void; details: ReactNode }) {
  const last = index === count - 1;
  return <nav className="scene-reading-nav" aria-label="장면의 쪽 넘기기">
    {count > 1 ? <button type="button" disabled={index === 0} onClick={() => turnPage(index - 1)}>앞쪽</button> : null}
    <div className="scene-reading-tools"><span className="scene-progress-label" aria-live="polite" aria-atomic="true">{index + 1} / {count}쪽</span>{details}</div>
    <button type="button" className="primary" onClick={last ? onChoose : () => turnPage(index + 1)}>{last ? '행동 고르기' : '다음 쪽'}</button>
  </nav>;
}

export function SceneComposer({ modal, filled, children }: { modal: boolean; filled: boolean; children: ReactNode }) {
  return modal
    ? <div id="write-own"><InformationDialog title="내 말로 덧붙이기" label={filled ? '덧붙인 말 고치기' : '내 말 덧붙이기'}>{children}</InformationDialog></div>
    : <details id="write-own"><summary>내 말로 덧붙이기</summary>{children}</details>;
}
