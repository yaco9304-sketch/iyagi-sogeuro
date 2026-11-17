import { Synopsis } from './Synopsis.tsx';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { books } from '../contracts/books.js';
import type { Book, Role } from '../contracts/books.js';
import type { BookState, BookStore } from '../services/book-store.js';
import { connectedResume } from '../services/connected-resume.js';
import { animateBook } from './opening.js';
import { Introduction } from './Introduction.js';
import { Recap } from './Recap.js';

const positions = new Map<string, number>();
type Reading = { kind: 'synopsis' } | { kind: 'perspective'; role: Role; index: number };
const particle = (name: string) => (name.charCodeAt(name.length - 1) - 0xAC00) % 28 ? '이' : '가';
function StoryButton({ action, children, onClick, quiet = true, disabled = false }: { action: string; children: ReactNode; onClick(): void; quiet?: boolean; disabled?: boolean }) {
  return <button type="button" className={`story-button${quiet ? ' quiet' : ''}${action === 'pick-book' ? ' book-back' : ''}`} aria-haspopup={action === 'read-synopsis' ? 'dialog' : undefined} data-action={action} onClick={onClick} disabled={disabled}>{children}</button>;
}
function PhysicalBook({ book, selected }: { book: Book; selected: boolean }) {
  return <span className="shelf-book-body"><span className="shelf-spine" /><span className="book-page-block" /><span className="book-base" />{[3,2,1].map(n => <span key={n} className={`book-flyleaf p${n}`} />)}<span className="book-cover" data-binding={book.binding}><span className="binding-art" /><span className="binding-title">{book.title}</span></span>{selected ? <span className="book-entry-art" style={{ backgroundImage: `url("${book.art}")` }} /> : null}</span>;
}
function RoleSheet({ state, store, onSynopsis, onPerspective }: { state: BookState; store: BookStore; onSynopsis(): void; onPerspective(role: Role): void }) {
  if (state.phase.kind !== 'details' || !['roles','briefing','scene-briefing'].includes(state.phase.entry)) return null;
  const { work, role, parent } = state, isScene = state.phase.entry === 'scene-briefing';
  const preview = !parent && !isScene && role.connected ? connectedResume({ work: work.id, role: role.id }) : null;
  const displayRole = preview ? work.roles.find(item => item.name === preview.role) ?? role : role;
  const briefing = parent ? null : isScene || !role.connected ? role.briefing : role.connectedBriefing, facts = briefing?.frame;
  const isBriefing = state.phase.entry === 'briefing' || isScene, available = work.roles.filter(r => parent || r.activity);
  const readingLinks = <><StoryButton action="read-synopsis" onClick={onSynopsis}>줄거리 읽기</StoryButton>{work.id === 'palace-draft-v4' ? <StoryButton action="watch-tokki-recap" onClick={() => store.entry('recap')}>영상 다시 보기</StoryButton> : null}</>;
  return <><StoryButton action="pick-book" onClick={store.pick}>← 책 고르기</StoryButton><p className="chapter-eyebrow">{work.title}{isBriefing ? isScene ? ' · 한 장면' : role.connected ? ' · 연결 사건' : '' : ''}</p><header className="chapter-header preparation-heading" data-ui-layer="heading"><h1 id="chapter-title" tabIndex={-1}>{isBriefing ? `지금, 나 · ${preview?.role ?? role.name}` : parent ? `지난번에는 ${parent.name}${particle(parent.name) === '이' ? '이었어요' : '였어요'}` : '누가 되어 볼까요?'}</h1></header>
    {isBriefing ? <div className="role-briefing-layout"><div className="role-briefing-portrait" aria-hidden="true"><span className="portrait-stamp" data-portrait={displayRole.id}>{displayRole.name[0]}</span><span>{displayRole.name}</span></div><section className="role-detail" aria-label="인물의 처지">{preview ? <section data-resume-context><h2>{preview.title}</h2><p>저장한 이야기에서 이어가요.</p><p>{preview.text}</p></section> : facts ? <dl className="role-briefing-facts" data-role-briefing>{[['내가 아는 일', facts.known],['해 보고 싶은 일', facts.purpose],['걸리는 것', facts.constraint]].map(([label,text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl> : <p>{role.situation}</p>}{briefing && !preview ? <section className="role-briefing-inline" aria-label="장면의 상황"><h2>지금 이 장면</h2>{briefing.lines.map(line => <p key={line}>{line}</p>)}{facts ? <p className="role-briefing-unknown" data-role-unknown>{facts.unknown}</p> : null}</section> : null}{!parent && work.roles.some(role => role.reading) ? <nav className="role-briefing-others" aria-label="다른 인물 원작 읽기"><span>다른 인물은 원작에서 읽기</span>{work.roles.filter(role => role.reading).map(role => <button type="button" key={role.id} className="story-button quiet" data-action="perspective-reading" data-role={role.id} data-episode={work.id} aria-haspopup="dialog" onClick={() => onPerspective(role)}>{role.name} 읽기 →</button>)}</nav> : null}</section></div> : <fieldset className="role-picker"><legend className="sr-only">내 인물</legend><div className="role-options role-selection-options">{available.map(item => <label key={item.id} className="role-option"><input type="radio" name="role" value={item.id} checked={item.id === role.id} onChange={() => store.chooseRole(item.id)} /><span className="portrait-stamp" data-portrait={item.id} aria-hidden="true">{item.name[0]}</span><span className="choice-title">{item.name}</span></label>)}</div></fieldset>}
    {isBriefing ? <nav className="role-briefing-reading" aria-label="작품 다시 보기">{readingLinks}</nav> : null}<div className="chapter-actions" data-ui-layer="start">{isBriefing ? <><StoryButton action="choose-role" onClick={() => store.entry('roles')}>← 인물 다시 고르기</StoryButton><StoryButton action={isScene ? 'start-scene' : 'start-solo'} onClick={() => store.start(isScene ? 'scene' : 'story')} quiet={false} disabled={state.started}>{preview ? preview.complete ? '마친 이야기 다시 읽기' : '이야기 이어가기' : isScene ? '이 장면에서 시작' : `${role.name}${particle(role.name)} 되어 시작`}</StoryButton></> : <>{readingLinks}<StoryButton action="show-role-situation" onClick={() => store.entry('briefing')} quiet={false}>{role.name}의 상황 보기 →</StoryButton></>}{parent ? <StoryButton action="cancel-retry" onClick={store.cancelRetry}>취소</StoryButton> : null}</div>
    {!parent && role.connected && isBriefing && !isScene ? <details className="short-experience"><summary>한 장면만 체험하려면</summary><StoryButton action="show-scene-situation" onClick={() => store.entry('scene-briefing')}>한 장면의 상황 보기</StoryButton></details> : null}<p role="status">{state.error}</p>
  </>;
}

function Perspective({ book, reading, close, turn }: { book: Book; reading: Extract<Reading,{kind:'perspective'}>; close(): void; turn(index: number): void }) {
  const pages = reading.role.passages.flatMap(r => r.pages.map((blocks, page) => ({ r, blocks, page }))), current = pages[reading.index]; if (!current) return null;
  const { r, blocks, page } = current, hasSummary = blocks.some(b => b.text.startsWith('줄거리 요약:'));
  const time = hasSummary ? r.time.replace('해당 장면 발췌', '해당 장면') + ' · 줄거리 요약 포함' : r.time;
  return <><header><p>{book.title} · 원작 읽기</p><button type="button" data-perspective="close" aria-label="관점 읽기 닫기" autoFocus onClick={close}>닫기</button></header><h2 id="perspective-title" tabIndex={-1}>{r.title}</h2><p className="perspective-time">{time}</p><p className="perspective-context">{r.context}</p><article aria-label="원작 대목">{blocks.map((b,i) => <p key={i}>{b.speaker ? <><strong>{b.speaker}</strong> </> : null}{b.text}</p>)}</article><p className="perspective-question">{r.question}</p><footer><p>{r.readingLabel}{hasSummary ? ' + 줄거리 요약' : ''} · {page+1}/{r.pages.length}쪽</p><nav aria-label="원작 쪽 이동"><button type="button" data-perspective="prev" disabled={reading.index === 0} onClick={() => turn(reading.index-1)}>← 앞쪽</button><button type="button" data-perspective="next" disabled={reading.index === pages.length-1} onClick={() => turn(reading.index+1)}>다음 쪽 →</button></nav></footer><details><summary>원작 위치</summary><p>{r.location}</p></details></>;
}
export function Books({ store, roleDialog, readingDialog, utility, notice }: { store: BookStore; roleDialog: HTMLDialogElement; readingDialog: HTMLDialogElement; utility: HTMLElement; notice: HTMLElement }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), stage = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState<Reading | null>(null), [large, setLarge] = useState(false);
  const attachRole = useCallback((node: HTMLDivElement | null) => { if (node && roleDialog.parentNode !== node) node.append(roleDialog); }, [roleDialog]);
  const attachUtility = useCallback((node: HTMLSpanElement | null) => { if (node && utility.parentNode !== node) node.append(utility); }, [utility]);
  const attachNotice = useCallback((node: HTMLDivElement | null) => { if (node && notice.parentNode !== node) node.append(notice); }, [notice]);
  const opened = state.phase.kind === 'details', entry = state.phase.kind === 'details' ? state.phase.entry : null, roles = entry === 'roles' || entry === 'briefing' || entry === 'scene-briefing';
  useLayoutEffect(() => { if (state.phase.kind === 'opening' && stage.current) return animateBook(stage.current, state, store.settle); }, [state.phase, store]);
  useLayoutEffect(() => { roleDialog.className = roles ? 'solo-book-details solo-role-dialog' : 'solo-role-dialog'; if (roles && !roleDialog.open) roleDialog.showModal(); else if (!roles && roleDialog.open) roleDialog.close(); }, [roles, roleDialog]);
  useLayoutEffect(() => { if (state.focus.revision) { if (roleDialog.open) roleDialog.scrollTop = 0; stage.current?.querySelector<HTMLElement>(state.focus.selector)?.focus({ preventScroll: true }); } }, [state.focus, roleDialog]);
  useLayoutEffect(() => {
    readingDialog.className = reading?.kind === 'perspective' ? 'perspective-reader' : 'work-synopsis';
    readingDialog.id = reading?.kind === 'perspective' ? 'book-perspective-reader' : 'work-synopsis'; readingDialog.setAttribute('aria-labelledby', reading?.kind === 'perspective' ? 'perspective-title' : 'work-synopsis-title');
    if (reading && !readingDialog.open) readingDialog.showModal(); else if (!reading && readingDialog.open) readingDialog.close();
    if (reading?.kind === 'perspective') readingDialog.querySelector<HTMLElement>('#perspective-title')?.focus({ preventScroll: true });
  }, [reading, readingDialog]);
  useEffect(() => {
    const close = () => { if (!readingDialog.open) setReading(null); }, cancel = (event: Event) => { const current = store.getSnapshot(); if (current.phase.kind === 'details' && ['briefing','scene-briefing'].includes(current.phase.entry)) { event.preventDefault(); store.entry('roles'); } else store.pick(); };
    const roleClosed = () => { if (roleDialog.open) return; const current = store.getSnapshot(); if (current.phase.kind === 'details' && ['roles','briefing','scene-briefing'].includes(current.phase.entry)) store.pick(); };
    let pressedOutside = false;
    const outside = (event: PointerEvent) => { const r = roleDialog.getBoundingClientRect(); return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom; };
    const down = (event: PointerEvent) => { pressedOutside = outside(event); };
    const up = (event: PointerEvent) => { if (pressedOutside && outside(event)) { event.preventDefault(); cancel(event); } pressedOutside = false; };
    roleDialog.addEventListener('pointerdown', down); roleDialog.addEventListener('pointerup', up);
    readingDialog.addEventListener('close', close); roleDialog.addEventListener('cancel', cancel); roleDialog.addEventListener('close', roleClosed);
    const updateLarge = () => setLarge(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--read-scale')) > 1.2);
    const observer = new MutationObserver(updateLarge); observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] }); updateLarge();
    return () => { observer.disconnect(); roleDialog.removeEventListener('pointerdown', down); roleDialog.removeEventListener('pointerup', up); readingDialog.removeEventListener('close', close); roleDialog.removeEventListener('cancel', cancel); roleDialog.removeEventListener('close', roleClosed); };
  }, [store, readingDialog, roleDialog]);
  const onPerspective = (role: Role) => { const key = `${state.work.id}:${role.id}`, count = role.passages.reduce((sum,r) => sum+r.pages.length,0); if (count) setReading({ kind: 'perspective', role, index: Math.min(count-1, positions.get(key) || 0) }); };
  return <><nav data-react-books className="chapter-nav" aria-label="이야기 이동">{state.phase.kind === 'pick' ? <a href="#">← 첫 화면</a> : <button type="button" className="story-button quiet" data-action="pick-book" data-book-back-nav onClick={store.pick}>← 책 고르기</button>}<span className="book-utilities" ref={attachUtility} /></nav><div className="book-status-slot" ref={attachNotice} />
    <div data-react-books className="book-spread book-plain"><div className="book-copy"><div ref={stage} className="solo-book-stage" data-react-books-stage data-binding-shelf data-shelf-art={state.shelfReady} data-large={large} data-stage={state.phase.kind} data-enter-scene={state.phase.kind === 'opening'}>
      <section className="solo-book-picker" hidden={opened} aria-labelledby={opened ? 'solo-pick-title' : 'chapter-title'}><header className="chapter-header"><p className="chapter-eyebrow">나의 이야기 한 권</p><h1 id={opened ? 'solo-pick-title' : 'chapter-title'} tabIndex={-1}>어떤 책을 펼칠까요?</h1></header><div className="book-title-choices">{books.map(book => <button key={book.id} type="button" className="story-button book-title-button" aria-label={book.title} data-action="open-book" data-book={book.id} data-binding={book.binding} aria-current={state.phase.kind === 'opening' && state.work.id === book.id ? 'true' : undefined} onClick={event => store.open(book.id, parseFloat(getComputedStyle(event.currentTarget).translate.split(' ')[1] || '0') || 0)}><span className="binding-title">{book.title}</span></button>)}</div>
        <div className="shelf-neighbours" aria-hidden="true">{Array.from({length:6},(_,i) => <span key={i} className={`neighbour-cluster cluster-${i}`}><i/><i/><i/></span>)}</div><div className="book-pile" aria-hidden="true" inert>{books.map((book,index) => <div key={book.id} className={`pile-book physical-book book-${index}`} data-work={book.id} data-binding={book.binding} style={state.phase.kind === 'opening' && state.work.id === book.id ? { zIndex: 5 } : undefined}><PhysicalBook book={book} selected={state.phase.kind === 'opening' && state.work.id === book.id} /></div>)}</div><div className="book-motion-actions"><button type="button" className="story-button quiet" data-action="cancel-book" hidden={state.phase.kind !== 'opening'} onClick={store.pick}>책으로 돌아가기</button></div>
      </section>
      {opened && !roles ? <section className="solo-book-details"><button type="button" className="story-button quiet book-back" data-action="pick-book" onClick={store.pick}>← 책 고르기</button>{entry === 'intro' ? <Introduction key={state.work.id} book={state.work} onContinue={() => store.entry('roles')} onSynopsis={() => setReading({ kind: 'synopsis' })} onVideo={() => store.entry('recap')} /> : entry === 'recap' ? <Recap onContinue={() => store.entry('roles')} /> : null}</section> : null}<div ref={attachRole} />{state.phase.kind === 'opening' ? <div className="book-opening-wash" aria-hidden="true" /> : null}
    </div></div></div>{state.resume ? <aside data-react-books className="resume-card"><button type="button" className="story-button quiet" data-action={state.resume.kind === 'record' ? 'read-record' : 'resume'} data-id={state.resume.id} onClick={store.resume}>{state.resume.title} · {state.resume.kind === 'record' ? '지난 기록 보기' : '지난 이야기 이어하기'}</button></aside> : null}
    {createPortal(<RoleSheet state={state} store={store} onSynopsis={() => setReading({kind:'synopsis'})} onPerspective={onPerspective} />, roleDialog)}
    {createPortal(reading?.kind === 'synopsis' ? <Synopsis book={state.work} close={() => setReading(null)} /> : reading?.kind === 'perspective' ? <Perspective book={state.work} reading={reading} close={() => setReading(null)} turn={index => { positions.set(`${state.work.id}:${reading.role.id}`,index); setReading({...reading,index}); readingDialog.scrollTop = 0; }} /> : null, readingDialog)}
  </>;
}
