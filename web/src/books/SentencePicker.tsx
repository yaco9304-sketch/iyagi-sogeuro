import { useMemo, useState } from 'react';
import { fullStories } from '../../dist/full-story.js';
import { ReadingNotes } from '../../dist/reading-notes.js';
import type { WorkId } from '../contracts/common.js';
import { BookDialog } from '../components/BookDialog.js';

export function SentencePicker({work, chapter, firstWords, close, onSaved}: {work:WorkId; chapter:number; firstWords:string; close():void; onSaved():void}) {
  const book = fullStories[work], [title = '', prose = ''] = book.chapters[chapter] ?? [];
  const sentences = useMemo(() => {
    const matches = [...prose.matchAll(/[^.!?。！？\n]+(?:[.!?。！？]+[”’"」』]*|(?=\n|$))/gu)];
    return matches.map(m => ({offset:m.index! + m[0].length - m[0].trimStart().length, text:m[0].trim()})).filter(s => s.text.length > 0);
  }, [prose]);
  const offset = firstWords ? prose.indexOf(firstWords.slice(0,18)) : 0;
  const initial = Math.max(0,sentences.findIndex(s => s.offset + s.text.length > offset));
  const [index, choose] = useState(initial), [notes] = useState(() => new ReadingNotes(() => localStorage));
  const sentence = sentences[index], scope = 'bookshelf:' + work;
  const slot = (i:number) => chapter + '/' + sentences[i]?.offset;
  const [memo, edit] = useState<string>(() => notes.entry(scope,slot(initial)).note.memo);
  const [error, warn] = useState('');
  function select(i:number) { choose(i); edit(notes.entry(scope,slot(i)).note.memo); warn(''); }
  function save() {
    if (!sentence) return;
    const passage = {page:String(chapter), title:title + ' · 현대어판', text:sentence.text, start:sentence.offset, end:sentence.offset + sentence.text.length,
      blocks:[{kind:'original',label:'원작 현대어판',text:sentence.text}]};
    if (!notes.update(scope,slot(index),{passage,memo:memo.trim()})) {warn(notes.entry(scope,slot(index)).warning);return;}
    window.dispatchEvent(new Event('iyagi-book-note'));onSaved();close();
  }
  const group = Math.floor(index / 4) * 4;
  return <BookDialog title="문장 담기" close={close}><p>{title} · 현대어판</p>
    <fieldset className="sentence-options"><legend>간직할 문장</legend>{sentences.slice(group,group+4).map((s,i)=>
      <label key={s.offset}><input type="radio" name="book-sentence" checked={index===group+i} onChange={()=>select(group+i)}/>{s.text}</label>)}</fieldset>
    {sentences.length > 4 && <nav className="sentence-turn" aria-label="문장 더 보기"><button type="button" disabled={!group} onClick={()=>select(group-1)}>앞 문장</button>
      <button type="button" disabled={group+4>=sentences.length} onClick={()=>select(group+4)}>다음 문장</button></nav>}
    <label className="sentence-memo">내 메모 (선택)<textarea rows={2} maxLength={500} value={memo} onChange={e=>edit(e.target.value)}/></label>
    <button type="button" className="story-button primary" disabled={!sentence} onClick={save}>수첩에 담기</button>{error && <p role="status">{error}</p>}
  </BookDialog>;
}
