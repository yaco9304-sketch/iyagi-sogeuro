import { useEffect, useId, useRef, useState } from 'react';
import { FeedbackEnvelope } from './FeedbackEnvelope.js';
import { containsQuote, quoteFragments } from '../../dist/feedback-exchange.js';
import { newLocalId } from '../../dist/local-id.js';
import { object } from '../contracts/common.ts';
import { parseNote } from '../contracts/writing-feedback.ts';
import type { Exchange, FeedbackNotice, Reply, WritingNote } from '../contracts/writing-feedback.js';

export function QuotePicker({exchange, selected, onChoose, startOpen = false}: {exchange: Exchange; selected: string; startOpen?: boolean; onChoose(text: string): void}) {
  const [words, setWords] = useState(false);
  return <details className="feedback-quotes" open={startOpen || undefined}><summary>한 구절 고르기</summary>
    <button type="button" aria-pressed={words} onClick={() => setWords(!words)}>낱말로 고르기</button>
    {exchange.lines.map((line, i) => <fieldset key={i}><legend>{line.speaker}</legend>
      {(words ? line.text.split(/\s+/u) : quoteFragments(line.text)).map((phrase: string, j: number) => <button key={j} type="button" aria-pressed={selected === phrase}
        onClick={() => onChoose(selected === phrase ? '' : phrase)}>{phrase}</button>)}
    </fieldset>)}
  </details>;
}

export function ResponseHistory({responses, currentRevision}: Pick<WritingNote, 'responses'> & {currentRevision?: number}) {
  return <>{responses.map(r => <div className="feedback-response" key={r.feedbackRevision}>
    <p className="small">선생님 답장에 남긴 생각</p>
    {r.question && r.feedbackRevision !== currentRevision && <p>{r.question}</p>}
    {r.quote && <blockquote>{r.quote}</blockquote>}{r.text && <p className="student-text">{r.text}</p>}
    {r.keep && <p>처음 생각을 그대로 두었어요.</p>}
  </div>)}</>;
}

export function ExchangeSelect({exchanges, selected, onSelect}: {exchanges: Exchange[]; selected: string; onSelect(id: string): void}) {
  const id = useId();
  const current = exchanges.find(e => e.id === selected) ?? exchanges[0];
  if (!current) return null;
  return <div className="feedback-context">
    {exchanges.length > 1 ? <><label htmlFor={id}>함께 다시 볼 장면이나 구절</label>
      <select id={id} value={current.id} onChange={event => onSelect(event.currentTarget.value)}>
        {exchanges.map((e, index) => <option key={e.id} value={e.id}>{index + 1}. {e.title}{e.lines[0] && e.lines[0].text !== e.title ? ' · ' + e.lines[0].text : ''}</option>)}
      </select></> : null}
    <details><summary>답장에 담길 장면 보기</summary><ExchangeLines exchange={current}/></details>
  </div>;
}
function ExchangeLines({exchange}: {exchange: Exchange}) {
  return <dl className="remembered-exchange">{exchange.lines.map((line, i) => <div key={i}><dt>{line.speaker}</dt><dd className="student-text">{line.text}</dd></div>)}</dl>;
}

function feedbackError(error: unknown, fallback: string) {
  if (error instanceof TypeError || (error instanceof DOMException && ['AbortError', 'TimeoutError'].includes(error.name))) {
    return '연결을 확인하고 다시 시도해 주세요.';
  }
  return error instanceof Error ? error.message : fallback;
}

export function StudentFeedback({notice, round, participant, revision, read, send, title = '선생님이 보낸 답장'}: {
  title?: string; notice: FeedbackNotice; round: string; participant: string; revision?: number | undefined;
  read(round: string): Promise<unknown>; send(reply: Reply): Promise<void>;
}) {
  const request = JSON.stringify([round, participant, notice.revision]);
  const [loaded, setLoaded] = useState<{request: string; note: WritingNote | null}>();
  const [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  const note = loaded?.request === request ? loaded.note : undefined;
  useEffect(() => {
    let active = true;
    setError('');
    void read(round).then(result => {
      const value = parseNote(object(result).feedback);
      if (active) setLoaded({request, note: value});
    }).catch(err => { if (active) setError(feedbackError(err, '답장을 다시 열어 주세요.')); });
    return () => { active = false; };
  }, [request, round, notice.answered, read, attempt]);
  let content;
  if (error) content = <p role="status">{error} <button type="button" onClick={() => setAttempt(n => n + 1)}>답장 다시 불러오기</button></p>;
  else if (note === undefined) content = <p role="status">선생님 답장을 불러오고 있어요.</p>;
  else if (!note) content = <p role="status">지금 볼 답장이 없어요.</p>;
  else if (!note.text) content = <ResponseHistory responses={note.responses}/>;
  else {
    const scope = 'iyagi-feedback-draft:' + JSON.stringify([round, participant, note.writingRevision]).slice(0, -1) + ',';
    const draftKey = scope + note.revision + ']';
    content = <FeedbackNote key={draftKey} scope={scope} draftKey={draftKey} note={note} round={round} revision={revision} send={send}/>;
  }
  const stamp = JSON.stringify([round,participant,note?.revision ?? notice.revision]);
  return <FeedbackEnvelope key={stamp} stamp={stamp} title={title} ready={Boolean(note && !error)} answered={notice.answered}>{content}</FeedbackEnvelope>;
}
function savedDraft(key: string) {
  try {
    const value = object(JSON.parse(localStorage.getItem(key) ?? '{}'));
    return {quote: typeof value.quote === 'string' ? value.quote : '', thought: typeof value.thought === 'string' ? value.thought : ''};
  } catch { return {quote: '', thought: ''}; }
}
function olderDraftKeys(scope: string, revision: number) {
  try {
    return Object.keys(localStorage).filter(key => key.startsWith(scope) && /^\d+\]$/.test(key.slice(scope.length)))
      .map(key => ({key, revision: Number(key.slice(scope.length, -1))}))
      .filter(draft => draft.revision < revision).sort((a, b) => b.revision - a.revision);
  } catch { return []; }
}
function clearSentDrafts(scope: string, revision: number, current: string) {
  try {
    for (const {key} of olderDraftKeys(scope, revision)) localStorage.removeItem(key);
    localStorage.removeItem(current);
  } catch { /* The server has already accepted the reply. */ }
}
function FeedbackNote({note, round, scope, draftKey, revision, send}: {note: WritingNote; round: string; scope: string; draftKey: string; revision?: number | undefined; send(reply: Reply): Promise<void>}) {
  const [{quote, thought}, setDraft] = useState(() => savedDraft(draftKey));
  const [older, setOlder] = useState(() => olderDraftKeys(scope, note.revision)
    .filter(d => !note.responses.some(r => r.feedbackRevision === d.revision))
    .map(d => ({...d, ...savedDraft(d.key)})).find(d => d.thought || d.quote));
  const [openDraft, setOpenDraft] = useState(() => Boolean(thought));
  const [status, setStatus] = useState(''), [busy, setBusy] = useState(false);
  const pending = useRef<Reply | null>(null), lock = useRef(false), id = useId();
  const answered = note.responses.some(r => r.feedbackRevision === note.revision);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (answered) clearSentDrafts(scope, note.revision, draftKey);
  }, [answered, scope, note.revision, draftKey]);
  function edit(next: {quote: string; thought: string}) {
    setDraft(next);
    try {
      if (next.quote || next.thought) localStorage.setItem(draftKey, JSON.stringify(next));
      else localStorage.removeItem(draftKey);
      setStatus('');
      return true;
    } catch { setStatus('이 기기에 초안을 저장하지 못했어요. 창을 닫기 전에 보내 주세요.'); return false; }
  }
  async function respond(keep: boolean) {
    if (lock.current || sent || answered) return;
    const reply = {round, feedbackRevision: note.revision, quote: keep ? '' : quote, text: keep ? '' : thought.trim(), keep};
    const last = pending.current;
    const requestId = last && last.text === reply.text && last.quote === reply.quote && last.keep === keep ? last.requestId : newLocalId();
    pending.current = {...reply, requestId}; lock.current = true; setBusy(true); setStatus('');
    try {
      await send(pending.current);
      clearSentDrafts(scope, note.revision, draftKey);
      setSent(true); setStatus('선생님께 전했어요.');
    }
    catch (error) { setStatus(feedbackError(error, '전송을 확인하지 못했어요. 다시 보내 주세요.')); }
    finally { lock.current = false; setBusy(false); }
  }
  return <section className="teacher-feedback-received" data-teacher-feedback-received aria-label="선생님 답장">
    {(note.writingRevision > 1 || (revision !== undefined && revision > note.writingRevision)) &&
      <p className="small-note">{revision && revision > note.writingRevision ? '앞서 ' : ''}{note.writingRevision}회째 제출한 글에 대한 답장이에요.</p>}
    {note.thought && <><p className="small-note">{note.thoughtIsQuote ? '내가 짚은 구절' : '내가 남긴 생각'}</p><blockquote className="student-text">{note.thought}</blockquote></>}
    <h3>선생님 답장</h3>
    <p className="user-text">{note.text}</p>
    {note.exchange && <details className="feedback-context"><summary>{note.exchange.id.startsWith('mark-') ? '그때 짚은 구절 보기' : '그때 대화 보기'}</summary>
      <ExchangeLines exchange={note.exchange}/>
    </details>}
    {older && !sent && !answered && <details className="feedback-context">
      <summary>선생님이 답장을 고쳤어요. 이전 초안 보기</summary>
      {older.quote && <blockquote>{older.quote}</blockquote>}
      {older.thought && <p className="student-text">{older.thought}</p>}
      {older.quote && !containsQuote(note.exchange, older.quote) && <p>지금 장면에서 구절을 다시 골라 주세요.</p>}
      {!quote && !thought && (older.thought || containsQuote(note.exchange, older.quote)) && <button type="button" onClick={() => {
        const restoredQuote = containsQuote(note.exchange, older.quote) ? older.quote : '';
        if (edit({quote: restoredQuote, thought: older.thought})) {
          setOpenDraft(Boolean(older.thought));
          if (restoredQuote === older.quote) {
            try { localStorage.removeItem(older.key); } catch { /* The new draft is saved. */ }
            setOlder(undefined);
          }
        }
      }}>이 초안으로 이어 쓰기</button>}
    </details>}
    {note.exchange && !answered && !sent && <QuotePicker exchange={note.exchange} selected={quote} onChoose={quote => edit({quote, thought})}/>}
    <ResponseHistory responses={note.responses} currentRevision={note.revision}/>
    {!answered && !sent && <form onSubmit={e => {e.preventDefault(); void respond(false);}}>
      {quote && <div><blockquote aria-live="polite">짚은 구절 · {quote}</blockquote><button type="button" className="text-button" disabled={busy} onClick={() => edit({quote: '', thought})}>고른 구절 지우기</button></div>}
      <details open={openDraft} onToggle={e => setOpenDraft(e.currentTarget.open)}><summary>한 줄 덧붙이기</summary><label htmlFor={id}>다시 읽고 든 생각</label>
        <textarea id={id} maxLength={500} rows={2} value={thought} disabled={busy} onChange={e => edit({quote, thought: e.currentTarget.value})}/></details>
      <div className="footer-actions">{(quote || thought.trim()) ? <button type="submit" disabled={busy}>선생님께 전하기</button> :
        <button type="button" disabled={busy} onClick={() => void respond(true)}>처음 생각 그대로 두기</button>}</div>
    </form>}
    <p role="status">{status}</p>
  </section>;
}
