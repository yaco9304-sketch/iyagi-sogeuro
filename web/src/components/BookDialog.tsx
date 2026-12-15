import { useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function BookDialog({title, close, children}: {title:string; close():void; children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null), label = useId();
  useLayoutEffect(() => {
    const dialog = ref.current, trigger = document.activeElement;
    dialog?.showModal();
    return () => { dialog?.close(); if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({preventScroll:true}); };
  }, []);
  return createPortal(<dialog ref={ref} className="reread-dialog" aria-labelledby={label}
    onCancel={e => {e.preventDefault(); close();}}>
    <header><h2 id={label}>{title}</h2><button type="button" aria-label={title + ' 닫기'} onClick={close}>닫기</button></header>
    <div className="reread-body">{children}</div>
  </dialog>, document.body);
}
