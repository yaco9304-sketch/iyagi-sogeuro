import { passagePages } from "./prince-passages.js";
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { InformationDialog } from '../components/InformationDialog.js';

export function PrincePassage({ text, onChoose }: { text: string; onChoose(): void }) {
  const pages = useMemo(() => passagePages(text), [text]), [position, setPosition] = useState(0);
  const index = Math.min(position, pages.length - 1);
  return <article className="prince-passage" aria-label="장면 읽기">
    <div className="prince-passage-copy"><p className="prose" data-prince-passage>{pages[index]}</p></div>
    <nav className="prince-reading-nav" aria-label="장면의 부분 넘기기"><button type="button" disabled={index === 0} onClick={() => setPosition(index - 1)}>← 앞부분</button><span aria-live="polite">{index + 1} / {pages.length}</span>{index < pages.length - 1 ? <button type="button" onClick={() => setPosition(index + 1)}>다음 부분 →</button> : <button type="button" className="primary" onClick={onChoose}>행동 고르기</button>}</nav>
  </article>;
}
export function PrinceExchange({ enabled, role, children }: { enabled: boolean; role: string; children: ReactNode }) {
  return enabled ? <div className="prince-previous"><InformationDialog title="방금 오간 말과 행동" label={`${role}의 말과 행동`}>{children}</InformationDialog></div> : children;
}
export function PrinceDecision({ mode, children }: { mode: 'standard' | 'reading' | 'decision' | 'partner'; children: ReactNode }) {
  if (mode === 'standard') return children;
  return <div className="prince-action-panel" hidden={mode === 'reading'}>{children}</div>;
}

export function PrinceComposer({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return enabled ? <div id="write-own"><InformationDialog title="내 말로 덧붙이기">{children}</InformationDialog></div> : <details id="write-own"><summary>내 말로 덧붙이기</summary>{children}</details>;
}
