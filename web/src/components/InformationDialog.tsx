import { useId, useRef } from 'react';
import type { ReactNode } from 'react';

export function InformationDialog({ title, label = title, triggerId, children }: { title: string; label?: string; triggerId?: string; children: ReactNode }) {
  const id = useId(), dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button id={triggerId} type="button" className="story-info-trigger" aria-haspopup="dialog" aria-controls={id} onClick={event => { event.currentTarget.focus({preventScroll: true}); dialog.current?.showModal(); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-10v.1"/></svg>
      <span>{label}</span><span className="story-info-view">보기</span>
    </button>
    <dialog id={id} className="story-info-dialog" ref={dialog} aria-labelledby={`${id}-title`}>
      <header className="story-info-header"><h2 id={`${id}-title`}>{title}</h2><button type="button" className="story-info-close" autoFocus aria-label="안내 닫기" onClick={() => dialog.current?.close()}>닫기 <span aria-hidden="true">×</span></button></header>
      <div className="story-info-body">{children}</div>
      <footer className="story-info-footer"><button type="button" className="story-button" onClick={() => dialog.current?.close()}>닫고 계속하기</button></footer>
    </dialog>
  </>;
}
