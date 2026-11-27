import type { ReactNode } from 'react';
import { InformationDialog } from '../components/InformationDialog.js';

export function ScenePassage({ pages, index, turnPage, onChoose, allowEarlyChoice = false }: { pages: string[]; index: number; turnPage(index: number): void; onChoose(): void; allowEarlyChoice?: boolean }) {
  const last = index === pages.length - 1;
  return <article className="scene-passage" aria-label="장면 읽기">
    <p className="prose scene-passage-copy" id="scene-passage" data-scene-passage tabIndex={-1}>{pages[index]}</p>
    <nav className="scene-reading-nav" aria-label="장면의 쪽 넘기기">
      {pages.length > 1 ? <><button type="button" disabled={index === 0} onClick={() => turnPage(index - 1)}>앞쪽</button><span aria-live="polite" aria-atomic="true">{index + 1} / {pages.length}쪽</span></> : null}
      {allowEarlyChoice && !last && <button type="button" onClick={() => turnPage(index + 1)}>다음 쪽</button>}
      <button type="button" className="primary" onClick={allowEarlyChoice || last ? onChoose : () => turnPage(index + 1)}>{allowEarlyChoice || last ? '행동 고르기' : '다음 쪽'}</button>
    </nav>
  </article>;
}

export function SceneComposer({ modal, filled, children }: { modal: boolean; filled: boolean; children: ReactNode }) {
  return modal
    ? <div id="write-own"><InformationDialog title="내 말로 덧붙이기" label={filled ? '덧붙인 말 고치기' : '내 말 덧붙이기'}>{children}</InformationDialog></div>
    : <details id="write-own"><summary>내 말로 덧붙이기</summary>{children}</details>;
}
