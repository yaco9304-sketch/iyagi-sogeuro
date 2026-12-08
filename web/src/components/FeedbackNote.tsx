import { useEffect, useId, useRef, useState } from 'react';
import { quoteFragments } from '../../dist/feedback-exchange.js';
import { newLocalId } from '../../dist/local-id.js';
import { object } from '../contracts/common.ts';
import { parseNote } from '../contracts/writing-feedback.ts';
import type { Exchange, FeedbackNotice, Reply, WritingNote } from '../contracts/writing-feedback.js';

export function QuotePicker({exchange, selected, onChoose}: {exchange: Exchange; selected: string; onChoose(text: string): void}) {
  const [words, setWords] = useState(false);
  return <details className="feedback-quotes"><summary>한 구절 고르기</summary>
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

export function StudentFeedback({notice, round, revision, read, send}: {
  notice: FeedbackNotice; round: string; revision?: number | undefined;
  read(round: string): Promise<unknown>; send(reply: Reply): Promise<void>;
}) {
  const [note, setNote] = useState<WritingNote | null>(), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError('');
    void read(round).then(result => {
      const value = parseNote(object(result).feedback);
      if (active) setNote(value);
    }).catch(err => { if (active) setError(err instanceof Error ? err.message : '답장을 다시 열어 주세요.'); });
    return () => { active = false; };
  }, [round, notice.revision, notice.answered, read, attempt]);
  if (error) return <p role="status">{error} <button type="button" onClick={() => setAttempt(n => n + 1)}>답장 다시 불러오기</button></p>;
  if (note === undefined) return <p role="status">선생님 답장을 불러오고 있어요.</p>;
  if (!note) return <p role="status">지금 볼 답장이 없어요.</p>;
  if (!note.text) return <ResponseHistory responses={note.responses}/>;
  return <FeedbackNote key={note.revision} note={note} round={round} revision={revision} send={send}/>;
}
function FeedbackNote({note, round, revision, send}: {note: WritingNote; round: string; revision?: number | undefined; send(reply: Reply): Promise<void>}) {
  const [quote, setQuote] = useState(''), [thought, setThought] = useState(''), [status, setStatus] = useState(''), [busy, setBusy] = useState(false);
  const pending = useRef<Reply | null>(null), lock = useRef(false), id = useId();
  const answered = note.responses.some(r => r.feedbackRevision === note.revision);
  const [sent, setSent] = useState(false);
  async function respond(keep: boolean) {
    if (lock.current || sent || answered) return;
    const reply = {round, feedbackRevision: note.revision, quote: keep ? '' : quote, text: keep ? '' : thought.trim(), keep};
    const last = pending.current;
    const requestId = last && last.text === reply.text && last.quote === reply.quote && last.keep === keep ? last.requestId : newLocalId();
    pending.current = {...reply, requestId}; lock.current = true; setBusy(true); setStatus('');
    try { await send(pending.current); setSent(true); setStatus('선생님께 전했어요.'); }
    catch (error) { setStatus(error instanceof Error ? error.message : '전송을 확인하지 못했어요. 다시 보내 주세요.'); }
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
    {note.exchange && !answered && !sent && <QuotePicker exchange={note.exchange} selected={quote} onChoose={setQuote}/>}
    <ResponseHistory responses={note.responses} currentRevision={note.revision}/>
    {!answered && !sent && <form onSubmit={e => {e.preventDefault(); void respond(false);}}>
      {quote && <blockquote aria-live="polite">짚은 구절 · {quote}</blockquote>}
      <details><summary>한 줄 덧붙이기</summary><label htmlFor={id}>다시 읽고 든 생각</label>
        <textarea id={id} maxLength={500} rows={2} value={thought} onChange={e => setThought(e.currentTarget.value)}/></details>
      <div className="footer-actions">{(quote || thought.trim()) ? <button type="submit" disabled={busy}>선생님께 전하기</button> :
        <button type="button" disabled={busy} onClick={() => void respond(true)}>처음 생각 그대로 두기</button>}</div>
    </form>}
    <p role="status">{status}</p>
  </section>;
}
