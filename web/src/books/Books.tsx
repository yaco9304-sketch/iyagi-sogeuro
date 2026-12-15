import type { ReactNode } from 'react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { readingQuestions } from './reading-inquiry.js';
import { NotebookButton, RereadEntry, SpineMarks } from './RereadMap.js';
import { bookTrails, shelfHistory } from '../services/rereading.js';
import type { ShelfHistory } from '../services/rereading.js';
import { books } from '../contracts/books.js';
import type { Book, Role } from '../contracts/books.js';
import type { BookState, BookStore } from '../services/book-store.js';
import { connectedResume } from '../services/connected-resume.js';
import { Button } from '../components/Button.js';
import { ChapterNav } from '../components/ChapterNav.js';
import { animateBook } from './opening.js';
import { Recap } from './Recap.js';
import { FullStoryButton } from './FullStory.js';

const positions = new Map<string, number>();
function openingLine(role: Role) {
  return (role.connectedBriefing ?? role.briefing)?.lines[0] ?? role.situation;
}
type Reading = { kind: 'synopsis' } | { kind: 'perspective'; role: Role; index: number };
const particle = (name: string) => (name.charCodeAt(name.length - 1) - 0xAC00) % 28 ? '이' : '가';
function StoryButton({ action, children, onClick, quiet = true, disabled = false, variant }: { action: string; children: ReactNode; onClick(): void; quiet?: boolean; disabled?: boolean; variant?: 'primary' | 'secondary' | 'quiet' }) {
  return <Button variant={variant ?? (quiet ? 'quiet' : 'primary')} className={action === 'pick-book' ? 'book-back' : undefined} aria-haspopup={action === 'read-synopsis' ? 'dialog' : undefined} data-action={action} onClick={onClick} disabled={disabled}>{children}</Button>;
}
function PhysicalBook({ book, selected }: { book: Book; selected: boolean }) {
  return <span className="shelf-book-body"><span className="shelf-spine" /><span className="book-page-block" /><span className="book-base" />{[3,2,1].map(n => <span key={n} className={`book-flyleaf p${n}`} />)}<span className="book-cover" data-binding={book.binding}><span className="binding-art" /><span className="binding-title">{book.title}</span></span>{selected ? <span className="book-entry-art" style={{ backgroundImage: `url("${book.art}")` }} /> : null}</span>;
}
function Facts({ facts, role, preview, lines }: { facts: { known: string; purpose: string; constraint: string; unknown: string } | null | undefined; role: Role; preview: ReturnType<typeof connectedResume>; lines: readonly string[] }) {
  return preview ? <section data-resume-context><p>저장한 장면</p><h2>{preview.title}</h2><p>{preview.text}</p></section>
    : facts ? <><dl className="role-briefing-facts" data-role-briefing>{[['내가 아는 일', facts.known], ['해 보고 싶은 일', facts.purpose], ['걸리는 것', facts.constraint]].map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
      <section className="role-briefing-inline" aria-label="장면의 상황"><h2>지금 이 장면</h2>{lines.map(line => <p key={line}>{line}</p>)}<p className="role-briefing-unknown" data-role-unknown>{facts.unknown}</p></section></>
    : <p>{role.situation}</p>;
}
function RoleSheet({ state, store, history, onSynopsis, onPerspective }: { history:ShelfHistory; state: BookState; store: BookStore; onSynopsis(): void; onPerspective(role: Role): void }) {
  const detailsId = useId(), dialog = useRef<HTMLDialogElement>(null);
  const [showFacts, setShowFacts] = useState(false);
  const trigger = useRef<HTMLInputElement>(null), arrowNavigation = useRef(false);
  useLayoutEffect(() => {
    if (showFacts && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [showFacts]);
  if (state.phase.kind !== 'details' || (state.phase.entry !== 'roles' && state.phase.entry !== 'scene-briefing')) return null;
  const { work, role, parent } = state, isScene = state.phase.entry === 'scene-briefing';
  const preview = !parent && !isScene && role.connected ? connectedResume({ work: work.id, role: role.id }) : null;
  const displayRole = preview ? work.roles.find(item => item.name === preview.role) ?? role : role;
  const briefing = parent ? null : isScene || !role.connected ? role.briefing : role.connectedBriefing;
  const available = work.roles.filter(r => parent || r.activity);
  const streamlinedPicker = !isScene;
  const recapLink = work.id === 'palace-draft-v4' ? <StoryButton action="watch-tokki-recap" onClick={() => store.entry('recap')}>영상으로 줄거리 보기</StoryButton> : null;
  const readingLinks = <><StoryButton action="read-synopsis" onClick={onSynopsis}>줄거리 읽기</StoryButton>{recapLink}</>;
  const others = !parent && work.roles.some(item => item.reading) ? <nav className="role-briefing-others" aria-label="다른 인물 원작 읽기"><span>다른 인물은 원작에서 읽기</span>{work.roles.filter(item => item.reading).map(item => <button type="button" key={item.id} className="story-button quiet" data-action="perspective-reading" data-role={item.id} data-episode={work.id} aria-haspopup="dialog" onClick={() => onPerspective(item)}>{item.name} 읽기 →</button>)}</nav> : null;
  const heading = isScene ? `지금, 나 · ${role.name}` : parent ? `지난번에는 ${parent.name}${particle(parent.name) === '이' ? '이었어요' : '였어요'}` : '누가 되어 볼까요?';
  const nav = <ChapterNav to="shelf" onBack={store.pick} backAttributes={{ 'data-action': 'pick-book' }} label="인물 고르기 이동" titleClassName="chapter-eyebrow" title={`${work.title}${isScene ? ' · 한 장면' : ''}`} />;
  const playFromHere = !preview && !parent && !isScene && role.connected;
  const startLabel = preview ? '저장한 이야기 열기' : isScene ? '이 장면에서 시작' : playFromHere ? '원작 대목 먼저 읽기' : `${role.name}${particle(role.name)} 되어 시작`;
  const frame = (role.connectedBriefing ?? role.briefing)?.frame;
  const start = <>
    <StoryButton action={isScene ? 'start-scene' : 'start-solo'} onClick={() => { dialog.current?.close(); store.start(isScene ? 'scene' : 'story'); }} variant={playFromHere ? 'quiet' : 'primary'} disabled={state.started}>{startLabel}</StoryButton>
    {playFromHere && <StoryButton action="play-now" variant="primary" disabled={state.started} onClick={() => { dialog.current?.close(); store.start('play'); }}>{role.name}{particle(role.name)} 되어 시작</StoryButton>}
  </>;
  if (isScene) return <>{nav}<header className="chapter-header preparation-heading" data-ui-layer="heading"><h1 id="chapter-title" tabIndex={-1}>{heading}</h1></header>
    <div className="role-briefing-portrait" aria-hidden="true"><span className="portrait-stamp" data-portrait={role.id}>{role.name[0]}</span><span>{role.name}</span></div><div className="role-briefing-layout"><section className="role-detail" aria-label="인물의 처지"><Facts facts={briefing?.frame} role={role} preview={null} lines={briefing?.lines ?? []} />{others}</section></div>
    <nav className="role-briefing-reading" aria-label="작품 다시 보기">{readingLinks}</nav><div className="chapter-actions" data-ui-layer="start"><StoryButton action="choose-role" variant="secondary" onClick={() => store.entry('roles')}>← 인물 다시 고르기</StoryButton>{start}</div><p role="status">{state.error}</p></>;
  return <>{nav}<header className="chapter-header preparation-heading" data-ui-layer="heading"><h1 id="chapter-title" tabIndex={-1}>{heading}</h1>{!parent && streamlinedPicker ? <p className="role-picker-subtitle">{readingQuestions[work.id]}</p> : null}</header>
    {!parent && !streamlinedPicker && work.intro.hook.length ? <p className="role-card-hook">{work.intro.hook.join(' ')}</p> : null}
    <fieldset className="role-picker" onKeyDownCapture={event => { arrowNavigation.current = event.key.startsWith('Arrow'); }}
      onKeyUpCapture={() => { arrowNavigation.current = false; }} onPointerDownCapture={() => { arrowNavigation.current = false; }}>
      <legend className="sr-only">내 인물</legend><div className="role-options role-selection-options role-card-options" data-count={available.length}>{available.map(item => {
      const itemFrame = (item.connectedBriefing ?? item.briefing)?.frame;
      return <label key={item.id} className="role-option">
        <input type="radio" name="role" value={item.id} aria-label={item.name} aria-describedby={`role-intro-${item.id}`} checked={item.id === role.id}
          aria-haspopup={itemFrame ? 'dialog' : undefined} onChange={() => store.chooseRole(item.id)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) event.currentTarget.click(); }
          }}
          onClick={event => {
            if (!itemFrame || arrowNavigation.current) return;
            trigger.current = event.currentTarget;
            event.currentTarget.focus({ preventScroll: true });
            setShowFacts(true);
          }} />
        <span className="role-card-top">
          <span className="role-card-portrait"><span className="portrait-stamp" data-portrait={item.id} aria-hidden="true">{item.name[0]}</span></span>
          <span className="role-card-identity">
            <span className="role-card-head"><span className="choice-title">{item.name}</span><span className="role-selected-chip" aria-hidden="true">선택됨</span></span>
            <span className={item.id === role.id ? 'role-card-stake prince-role-stakes' : 'role-card-stake'} id={`role-intro-${item.id}`}>{openingLine(item)}</span>
          </span>
        </span>
      </label>;
    })}</div></fieldset>
    {!parent && <RereadEntry book={work} history={history} start={r => {
      const last = r.connected ? connectedResume({work:work.id,role:r.id}) : null;
      store.chooseRole(r.id);
      store.start(r.connected ? 'play' : 'story', last?.complete ? last.id : undefined);
    }}/>}
    <div className="role-footer-bar">
      {preview && <section className="role-detail role-card-detail" aria-label="저장한 장면">
        <strong className="role-footer-heading">{displayRole.name} · {preview.title}</strong>
      </section>}
      <div className="chapter-actions" data-ui-layer="start">{parent ? <StoryButton action="cancel-retry" variant="secondary" onClick={store.cancelRetry}>취소</StoryButton> : <><FullStoryButton key={work.id} work={work.id} title={work.title} />{recapLink}</>}{!showFacts && start}</div>
    </div>
    {showFacts && frame && createPortal(<dialog className="story-info-dialog role-facts-dialog" ref={dialog} aria-labelledby={detailsId}
      onClose={() => { setShowFacts(false); trigger.current?.focus({ preventScroll: true }); }}>
      <header className="story-info-header"><h2 id={detailsId} tabIndex={-1} autoFocus>{role.name}의 처지</h2></header>
      <div className="story-info-body"><dl className="role-briefing-facts">
        <div><dt>내가 아는 일</dt><dd>{frame.known}</dd></div>
        <div><dt>걸리는 것</dt><dd>{frame.constraint}</dd></div>
      </dl></div>
      <footer className="story-info-footer"><button type="button" className="role-facts-back" onClick={() => dialog.current?.close()}>다른 인물 보기</button>{start}</footer>
    </dialog>, document.body)}
    {!parent && !streamlinedPicker && role.connected ? <details className="short-experience"><summary>한 장면만 체험하려면</summary><StoryButton action="show-scene-situation" onClick={() => store.entry('scene-briefing')}>한 장면의 상황 보기</StoryButton></details> : null}<p role="status">{state.error}</p></>;
}
function Synopsis({ book, close }: { book: Book; close(): void }) {
  return <><header><h2 id="work-synopsis-title" tabIndex={-1}>{book.title} · 줄거리</h2><button type="button" data-synopsis-close aria-label="줄거리 닫기" autoFocus onClick={close}>닫기 ×</button></header><article><p>줄거리는 체험을 마친 뒤 읽어도 좋아요.</p><p className="synopsis-scope">{book.intro.scope}</p>{book.intro.parts.map(part => <section key={part.title}><h3>{part.title}</h3><p>{part.text}</p></section>)}<footer><p>원작 요약</p><details className="work-reading-route"><summary>책으로 더 읽고 싶다면</summary><p>책장에서 작품을 고르면 원작 전체도 읽을 수 있어요.</p><p>{book.route.next}</p><p>학교나 도서관에서 <strong>{book.route.book}</strong>을 찾아보세요. {book.route.bookNote}</p></details></footer></article></>;
}
function Perspective({ book, reading, close, turn }: { book: Book; reading: Extract<Reading,{kind:'perspective'}>; close(): void; turn(index: number): void }) {
  const pages = reading.role.passages.flatMap(r => r.pages.map((blocks, page) => ({ r, blocks, page }))), current = pages[reading.index]; if (!current) return null;
  const { r, blocks, page } = current, hasSummary = blocks.some(b => b.text.startsWith('줄거리 요약:'));
  const time = hasSummary ? r.time.replace('해당 장면 발췌', '해당 장면') + ' · 줄거리 요약 포함' : r.time;
  return <><header><p>{book.title} · 원작 읽기</p><button type="button" data-perspective="close" aria-label="관점 읽기 닫기" autoFocus onClick={close}>닫기</button></header><h2 id="perspective-title" tabIndex={-1}>{r.title}</h2><p className="perspective-time">{time}</p><p className="perspective-context">{r.context}</p><article aria-label="원작 대목">{blocks.map((b,i) => <p key={i}>{b.speaker ? <><strong>{b.speaker}</strong> </> : null}{b.text}</p>)}</article><p className="perspective-question">{r.question}</p><footer><p>{r.readingLabel}{hasSummary ? ' + 줄거리 요약' : ''} · {page+1}/{r.pages.length}쪽</p><nav aria-label="원작 쪽 이동"><button type="button" data-perspective="prev" disabled={reading.index === 0} onClick={() => turn(reading.index-1)}>← 앞쪽</button><button type="button" data-perspective="next" disabled={reading.index === pages.length-1} onClick={() => turn(reading.index+1)}>다음 쪽 →</button></nav></footer></>;
}
export function Books({ store, roleDialog, readingDialog, utility, notice }: { store: BookStore; roleDialog: HTMLDialogElement; readingDialog: HTMLDialogElement; utility: HTMLElement; notice: HTMLElement }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), stage = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState(() => shelfHistory());
  useEffect(() => {
    const refresh = () => setHistory(shelfHistory());
    window.addEventListener('storage',refresh);
    window.addEventListener('pageshow',refresh);
    window.addEventListener('iyagi-book-note',refresh);
    return () => { window.removeEventListener('pageshow',refresh); window.removeEventListener('storage',refresh); window.removeEventListener('iyagi-book-note',refresh); };
  }, []);
  const [reading, setReading] = useState<Reading | null>(null), [large, setLarge] = useState(false);
  const attachRole = useCallback((node: HTMLDivElement | null) => { if (node && roleDialog.parentNode !== node) node.append(roleDialog); }, [roleDialog]);
  const attachUtility = useCallback((node: HTMLSpanElement | null) => { if (node && utility.parentNode !== node) node.append(utility); }, [utility]);
  const attachNotice = useCallback((node: HTMLDivElement | null) => { if (node && notice.parentNode !== node) node.append(notice); }, [notice]);
  const opened = state.phase.kind === 'details', entry = state.phase.kind === 'details' ? state.phase.entry : null, roles = entry === 'roles' || entry === 'scene-briefing';
  useLayoutEffect(() => { if (state.phase.kind === 'opening' && stage.current) return animateBook(stage.current, state, store.settle); }, [state.phase, store]);
  useLayoutEffect(() => {
    roleDialog.className = roles ? 'solo-book-details solo-role-dialog' : 'solo-role-dialog';
    if (!roles) { if (roleDialog.open) roleDialog.close(); return; }
    if (roleDialog.open) return;
    // Settings or the tool menu may be open while the book settles: wait for it to close instead of stacking over it.
    const blocker = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].find(dialog => dialog !== roleDialog && dialog !== readingDialog);
    if (!blocker) { roleDialog.showModal(); return; }
    const show = () => { if (!roleDialog.open) roleDialog.showModal(); };
    blocker.addEventListener('close', show, { once: true });
    return () => blocker.removeEventListener('close', show);
  }, [roles, roleDialog, readingDialog]);
  useLayoutEffect(() => { if (state.focus.revision) { if (roleDialog.open) roleDialog.scrollTop = 0; stage.current?.querySelector<HTMLElement>(state.focus.selector)?.focus({ preventScroll: true }); } }, [state.focus, roleDialog]);
  useLayoutEffect(() => {
    readingDialog.className = reading?.kind === 'perspective' ? 'perspective-reader' : 'work-synopsis';
    readingDialog.id = reading?.kind === 'perspective' ? 'book-perspective-reader' : 'work-synopsis'; readingDialog.setAttribute('aria-labelledby', reading?.kind === 'perspective' ? 'perspective-title' : 'work-synopsis-title');
    if (reading && !readingDialog.open) readingDialog.showModal(); else if (!reading && readingDialog.open) readingDialog.close();
    if (reading?.kind === 'perspective') readingDialog.querySelector<HTMLElement>('#perspective-title')?.focus({ preventScroll: true });
  }, [reading, readingDialog]);
  useEffect(() => {
    const close = () => { if (!readingDialog.open) setReading(null); }, cancel = (event: Event) => { const current = store.getSnapshot(); if (current.phase.kind === 'details' && current.phase.entry === 'scene-briefing') { event.preventDefault(); store.entry('roles'); } else store.pick(); };
    const roleClosed = () => { if (roleDialog.open) return; const current = store.getSnapshot(); if (current.phase.kind === 'details' && ['roles','scene-briefing'].includes(current.phase.entry)) store.pick(); };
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
  return <>{state.phase.kind === 'pick' ? <ChapterNav to="start" href="#" title="이야기 속으로" navAttributes={{ 'data-react-books': '' }} actionsRef={attachUtility}><NotebookButton history={history}/></ChapterNav> : <ChapterNav to="shelf" onBack={store.pick} backAttributes={{ 'data-action': 'pick-book', 'data-book-back-nav': '' }} title="이야기 속으로" navAttributes={{ 'data-react-books': '' }} actionsRef={attachUtility} />}<div className="book-status-slot" ref={attachNotice} />
    <div data-react-books className="book-spread book-plain"><div className="book-copy"><div ref={stage} className="solo-book-stage" data-react-books-stage data-binding-shelf data-shelf-art={state.shelfReady} data-large={large} data-stage={state.phase.kind} data-enter-scene={state.phase.kind === 'opening'}>
      <section className="solo-book-picker" hidden={opened} aria-labelledby={opened ? 'solo-pick-title' : 'chapter-title'}><header className="chapter-header"><p className="chapter-eyebrow">나의 이야기 한 권</p><h1 id={opened ? 'solo-pick-title' : 'chapter-title'} tabIndex={-1}>어떤 책을 펼칠까요?</h1></header><div className="book-title-choices">{books.map(book => <button key={book.id} type="button" className="story-button book-title-button" aria-label={book.title} aria-describedby={bookTrails(book,history).length ? 'shelf-read-' + book.id : undefined} data-action="open-book" data-book={book.id} data-binding={book.binding} aria-current={state.phase.kind === 'opening' && state.work.id === book.id ? 'true' : undefined} onClick={event => store.open(book.id, parseFloat(getComputedStyle(event.currentTarget).translate.split(' ')[1] || '0') || 0)}><span className="binding-title">{book.title}</span><SpineMarks book={book} history={history}/>{bookTrails(book,history).length > 0 && <span className="reread-sr" id={'shelf-read-' + book.id}>끝까지 읽은 인물 · {[...new Set(bookTrails(book,history).map(t=>t.record.snapshot.roleName))].join(', ')}</span>}</button>)}</div>
        <div className="shelf-neighbours" aria-hidden="true">{Array.from({length:6},(_,i) => <span key={i} className={`neighbour-cluster cluster-${i}`}><i/><i/><i/></span>)}</div><div className="book-pile" aria-hidden="true" inert>{books.map((book,index) => <div key={book.id} className={`pile-book physical-book book-${index}`} data-work={book.id} data-binding={book.binding} style={state.phase.kind === 'opening' && state.work.id === book.id ? { zIndex: 5 } : undefined}><PhysicalBook book={book} selected={state.phase.kind === 'opening' && state.work.id === book.id} /></div>)}</div><div className="book-motion-actions"><button type="button" className="story-button quiet" data-action="cancel-book" hidden={state.phase.kind !== 'opening'} onClick={store.pick}>책으로 돌아가기</button></div>
      </section>
      {opened && !roles ? <section className="solo-book-details"><button type="button" className="story-button quiet book-back" data-action="pick-book" onClick={store.pick}>← 책 고르기</button>{entry === 'recap' ? <Recap onContinue={() => store.entry('roles')} /> : null}</section> : null}<div ref={attachRole} />{state.phase.kind === 'opening' ? <div className="book-opening-wash" aria-hidden="true" /> : null}
    </div></div></div>{state.resume ? <aside data-react-books className="resume-card"><button type="button" className="story-button quiet" data-action={state.resume.kind === 'record' ? 'read-record' : 'resume'} data-id={state.resume.id} onClick={store.resume}>{state.resume.title} · {state.resume.kind === 'record' ? '지난 기록 보기' : '지난 이야기 이어하기'}</button></aside> : null}
    {roles && createPortal(<RoleSheet key={`${state.work.id}:${entry}`} state={state} store={store} history={history} onSynopsis={() => setReading({kind:'synopsis'})} onPerspective={onPerspective} />, roleDialog)}
    {createPortal(reading?.kind === 'synopsis' ? <Synopsis book={state.work} close={() => setReading(null)} /> : reading?.kind === 'perspective' ? <Perspective book={state.work} reading={reading} close={() => setReading(null)} turn={index => { positions.set(`${state.work.id}:${reading.role.id}`,index); setReading({...reading,index}); readingDialog.scrollTop = 0; }} /> : null, readingDialog)}
  </>;
}
