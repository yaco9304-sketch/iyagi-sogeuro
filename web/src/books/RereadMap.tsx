import { PlayedPaths } from './PlayedPaths.js';
import { useState } from 'react';
import { BookDialog } from '../components/BookDialog.js';
import { RevealEnding } from './EndingCard.js';
import { books } from '../contracts/books.js';
import type { Book, Role } from '../contracts/books.js';
import { sourceStops } from './reading-inquiry.js';
import { bookTrails, catalog, comparedTrail } from '../services/rereading.js';
import type { ShelfHistory, Trail } from '../services/rereading.js';
import { experienceComparisonHref } from '../../dist/experience-comparison.js';
import { FullStoryButton } from './FullStory.js';

export function SpineMarks({book, history}: {book: Book; history:ShelfHistory}) {
  const trails = bookTrails(book, history);
  const played = book.roles.filter(r => trails.some(t => t.record.role === r.id));
  if (!played.length) return null;
  return <span className="shelf-stitch" aria-hidden="true"><i className="shelf-ribbon"/><span>{played.map(r =>
    <b key={r.id} title={r.name}>{r.name[0]}</b>)}</span></span>;
}

function Path({trail,book,trails}: {trail:Trail; book:Book; trails:Trail[]}) {
  const fork = comparedTrail(trail,trails);
  const {stops, record} = trail;
  const matched = stops.reduce((last,s,i) => s.comparison && !s.comparison.nearby ? i : last,-1);
  const branch = fork ? stops.findIndex(s=>s.turn===fork.id) : -1;
  const [at,choose] = useState(branch >= 0 ? branch : matched >= 0 ? matched : Math.max(0,stops.length-1));
  const step = stops[at];
  const replay = step?.href && <a className="reread-replay" href={step.href}>이 순간부터 다시 해 보기 →</a>;
  return <article className="walked-ending">
    <img src={trail.art} alt="" decoding="async"/>
    <div><h3>{trail.title}</h3>
      {step && <><label className="reread-stop-picker">다시 볼 선택
        <select value={at} onChange={e => choose(Number(e.currentTarget.value))}>{stops.map((s,i) =>
          <option key={i} value={i}>{i+1}. {s.scene} · {s.action}</option>)}</select></label>
        {fork && branch===at ? <section className="map-paths" aria-label="두 번 읽은 장면">
          <h4>{fork.later ? '이 선택이 뒤에 남긴 차이' : '처음 달라진 순간'}</h4>
          <PlayedPaths fork={fork}/>
        </section> : <><p className="walked-choice" aria-live="polite">{step.action}</p>
          {fork && branch>=0 && <button className="reread-link" type="button" onClick={()=>choose(branch)}>처음 달라진 순간 보기</button>}</>}</>}
      <div className="walked-actions">{replay}<RevealEnding key={record.id + '/' + at} work={book.id} title={trail.title} outcome={record.snapshot.ending} moment={step?.comparison} replay={replay}/></div>
    </div>
  </article>;
}

export function NotebookButton({history,book}: {history:ShelfHistory; book?:Book}) {
  const notes = book ? history.notes.filter(n => n.work === book.id) : history.notes;
  const [opened, show] = useState(false), [page, setPage] = useState(0);
  const index = Math.max(0,Math.min(page,notes.length-1)), note = notes[index];
  const sourceBook = book ?? books.find(b => b.id === note?.work);
  return <><button type="button" className="reread-link" aria-haspopup="dialog" onClick={() => {setPage(0); show(true);}}>
    나의 문장 수첩{notes.length ? ' · ' + notes.length : ''}</button>
    {opened && <BookDialog title={book ? book.title + ' · 나의 문장 수첩' : '나의 문장 수첩'} close={() => show(false)}>
      {!note && <p>원작에서 간직하고 싶은 문장을 만나면 ‘문장 담기’를 눌러 보세요.</p>}
      {note && <article className="notebook-leaf" aria-live="polite"><small>{book ? '' : sourceBook?.title + ' · '}{note.source}</small>{note.quote && <blockquote>{note.quote}</blockquote>}{note.memo && <p>내 메모 · {note.memo}</p>}</article>}
      {notes.length > 1 && <nav className="sentence-turn" aria-label="수첩 쪽 넘기기"><button type="button" disabled={!index} onClick={()=>setPage(index-1)}>앞쪽</button><span>{index+1} / {notes.length}</span><button type="button" disabled={index+1>=notes.length} onClick={()=>setPage(index+1)}>다음 쪽</button></nav>}
      {sourceBook && <FullStoryButton work={sourceBook.id} title={sourceBook.title}/>}
    </BookDialog>}
  </>;
}

export function RereadEntry({book, history, start}: {book:Book; history:ShelfHistory; start(role:Role):void}) {
  const [open, show] = useState(false), [selected, choose] = useState('');
  const [section, setSection] = useState<'map'|'roles'|'source'>('map');
  const trails = bookTrails(book, history), available = book.roles.filter(r => r.activity);
  const {keys, scenes} = catalog(book);
  const count = new Set(trails.map(t => t.key).filter(key => keys.includes(key))).size;
  const first = trails[0], partner = trails.find(t => t.record.role !== first?.record.role);
  const current = trails.find(t => t.record.id === selected) ?? first;
  const forks = history.forks.filter(f => f.work === book.id).sort((a,b) => b.savedAt-a.savedAt);
  const close = () => show(false);
  return <div className="reread-entry">
    <button type="button" className="reread-link" aria-haspopup="dialog" onClick={() => {choose('');setSection('map');show(true);}}>
      갈림길 지도 <span>{count} / {keys.length}</span></button>
    <NotebookButton book={book} history={history}/>
    {open && <BookDialog title={book.title + ' 갈림길 지도'} close={close}>
      <nav className="map-switch" aria-label="지도에서 살펴보기">
        <button type="button" aria-pressed={section==='map'} onClick={()=>setSection('map')}>내가 걸어온 길</button>
        <button type="button" aria-pressed={section==='roles'} onClick={()=>setSection('roles')}>다른 인물로 읽기</button>
        <button type="button" aria-pressed={section==='source'} onClick={()=>setSection('source')}>원작 속 위치</button>
      </nav>
      {section === 'map' && <>
        {trails.length > 1 && <label className="reread-stop-picker">읽은 결말 <select value={current?.record.id} onChange={e=>choose(e.currentTarget.value)}>
          {trails.map((t,i) => <option value={t.record.id} key={t.record.id}>{t.record.snapshot.roleName} · {t.title} · 기록 {i+1}{!keys.includes(t.key) ? ' (지난 판본)' : ''}</option>)}</select></label>}
        {current ? <Path key={current.record.id} book={book} trail={current} trails={trails}/> : <>
          <ol className="reread-scenes" aria-label="이야기의 장면">{scenes.map((scene,i) => {
            const seen = history.visited.get(book.id)?.has(scene) === true;
            return <li key={scene} data-seen={seen}>{i === 0 || seen ? scene : '아직 만나지 않은 장면'}</li>;
          })}</ol><p>인물의 이야기를 끝까지 읽으면, 여기서 내 선택을 바꿔 볼 수 있어요.</p></>}
        <div className="map-footnotes">{count < keys.length && <small className="unopened-ending">아직 펼치지 않은 길이 있어요.</small>}
          {first && partner && <a className="reread-link" href={experienceComparisonHref(first.record.id,partner.record.id)}>두 인물의 기록 함께 읽기 →</a>}</div>
        {forks.length > 0 && <details className="map-resume"><summary>읽던 갈림길 이어가기 · {forks.length}</summary>
          <ul>{forks.map((f,i) => <li key={f.href}><a href={f.href}>{f.role} · {f.scene}{forks.length > 1 ? ' · 기록 ' + (i+1) : ''}</a></li>)}</ul></details>}
      </>}
      {section === 'source' && <section className="map-source"><h3>원작에서 이 장면은 어디쯤일까?</h3><ol>{scenes.map((scene,i) => {
        const part = sourceStops[book.id][i], chapter = part === undefined ? undefined : book.intro.parts[part];
        return part !== undefined && chapter && <li key={scene}>{scene} → 원작 줄거리 {part+1} / {book.intro.parts.length} · {chapter.title}</li>;
      })}</ol><FullStoryButton work={book.id} title={book.title}/></section>}
      {section === 'roles' && <section className="reread-roles"><h3>다른 인물의 자리에서</h3>
        {available.map(role => <div key={role.id}><strong>{role.name}</strong><p>{(role.connectedBriefing ?? role.briefing)?.frame?.known || role.situation}</p>
          <button type="button" className="reread-link" onClick={() => {close();start(role);}}>{role.name} 맡기</button></div>)}
        {!partner && <p className="small-note">두 인물로 끝까지 읽으면 서로의 기록을 나란히 볼 수 있어요.</p>}
      </section>}
    </BookDialog>}
  </div>;
}
