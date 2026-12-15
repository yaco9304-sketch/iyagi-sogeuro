import type { ReactNode } from 'react';
import { useEffect, useId, useState } from 'react';
import { BookDialog } from './BookDialog.js';

type Props = { stamp:string; ready:boolean; answered?:boolean; title?:string; children:ReactNode };
export function FeedbackEnvelope({stamp,ready,answered,title='선생님이 보낸 답장',children}:Props) {
  const key = 'iyagi-feedback-opened:' + stamp, description = useId();
  const [open, setOpen] = useState(false), [seen,setSeen] = useState(() => {
    try { return localStorage.getItem(key) === '1'; } catch { return false; }
  });
  useEffect(() => {
    if (!open || !ready) return;
    setSeen(true);
    try {localStorage.setItem(key,'1');} catch { /* Reading also works in memory. */ }
  }, [key,open,ready]);
  const unread = !seen && !answered;
  return <><button type="button" className="feedback-envelope" data-unread={unread} aria-label="선생님 답장 보기"
    aria-describedby={description} aria-haspopup="dialog" onClick={()=>setOpen(true)}>
    <span className="envelope-icon" aria-hidden="true"/><span>{unread ? '새 편지' : '읽은 편지'} · 선생님 답장 보기</span>
  </button><span id={description} className="reread-sr">{unread ? '아직 열지 않은 편지' : '열어 본 편지'}</span>
    {open && <BookDialog title={title} close={()=>setOpen(false)}><div className="opened-letter">{children}</div></BookDialog>}</>;
}

// Older classroom formats identify the writing revision but can replace its feedback text.
export function LegacyFeedbackEnvelope({round,participant,revision,message,children}: {round:string; participant:string; revision:number; message:string; children:ReactNode}) {
  let digest = 2166136261;
  for (const letter of message) digest = Math.imul(digest ^ letter.charCodeAt(0),16777619);
  const stamp = JSON.stringify([round,participant,revision,digest >>> 0]);
  return <FeedbackEnvelope key={stamp} stamp={stamp} ready>{children}</FeedbackEnvelope>;
}
