import type { ReactNode } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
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
const roleStakes: Record<string, string> = {
  rabbit: '용궁에 끌려왔지만, 재치 있는 말로 살아 돌아갈 길을 찾아야 해요.',
  turtle: '병든 용왕을 살리려 데려온 토끼가 간을 두고 왔다고 말해요.',
  king: '병을 고치려 기다렸는데, 토끼가 간을 육지에 두고 왔다고 해요.',
  minister: '왕좌 곁에서 토끼의 말이 참인지 살피며 용왕께 아뢰어요.',
  gildong: '아버지를 아버지라 부르지 못하는 설움을 안고 길을 정해야 해요.',
  father: '집안의 법도와 길동을 향한 마음 사이에서 말을 골라야 해요.',
  mother: '밤마다 눈물짓는 길동의 사정을 가까이에서 지켜보아요.',
  brother: '집을 떠나려는 길동을 마주하고 형으로서 말을 건네요.',
  'prince-statue': '아픈 아이를 돕고 싶지만, 동상이라 직접 갈 수 없어요.',
  'prince-swallow': '따뜻한 이집트로 가는 길에 눈물 흘리는 왕자를 만났어요.',
  'prince-mother': '아픈 아이 곁에서 바느질로 생계를 이어가요.',
  'prince-mayor': '광장의 왕자 동상이 초라해진 모습을 보았어요.',
  'shirt-changnam': '체육 시간에 윗도리를 벗으면 헤진 내복이 드러날까 봐 망설여요.',
  'shirt-teacher': '맨살이 드러날까 움츠린 창남이의 사정을 교실에서 살피려 해요.',
  'shirt-friend': '운동장에서 창남이의 옷차림을 보고 말을 건네는 친구예요.',
  'shirt-mother': '기운 내복을 입혀 보내며 아들의 하루를 걱정하는 어머니예요.',
  'emperor-minister': '베틀에 아무것도 보이지 않지만, 임금님께 보고할 말을 골라야 해요.',
  'emperor-king': '신하들의 칭찬을 들으며 보이지 않는 새 옷 앞에 섰어요.',
  'emperor-child': '모두 새 옷을 칭찬하는 행렬 속에서 내가 본 대로 말하려 해요.',
  'emperor-parent': '행렬을 보던 아이가 임금님이 아무것도 안 입었다고 외쳤어요.',
};
type Reading = { kind: 'synopsis' } | { kind: 'perspective'; role: Role; index: number };
const particle = (name: string) => (name.charCodeAt(name.length - 1) - 0xAC00) % 28 ? '이' : '가';
function StoryButton({ action, children, onClick, quiet = true, disabled = false, variant }: { action: string; children: ReactNode; onClick(): void; quiet?: boolean; disabled?: boolean; variant?: 'primary' | 'secondary' | 'quiet' }) {
  return <Button variant={variant ?? (quiet ? 'quiet' : 'primary')} className={action === 'pick-book' ? 'book-back' : undefined} aria-haspopup={action === 'read-synopsis' ? 'dialog' : undefined} data-action={action} onClick={onClick} disabled={disabled}>{children}</Button>;
}
function PhysicalBook({ book, selected }: { book: Book; selected: boolean }) {
  return <span className="shelf-book-body"><span className="shelf-spine" /><span className="book-page-block" /><span className="book-base" />{[3,2,1].map(n => <span key={n} className={`book-flyleaf p${n}`} />)}<span className="book-cover" data-binding={book.binding}><span className="binding-art" /><span className="binding-title">{book.title}</span></span>{selected ? <span className="book-entry-art" style={{ backgroundImage: `url("${book.art}")` }} /> : null}</span>;
}
function Facts({ facts, role, preview, lines }: { facts: { known: string; purpose: string; constraint: string; unknown: string } | null | undefined; role: Role; preview: ReturnType<typeof connectedResume>; lines: readonly string[] }) {
  return preview ? <section data-resume-context><h2>{preview.title}</h2><p>저장한 이야기에서 이어가요.</p><p>{preview.text}</p></section>
    : facts ? <><dl className="role-briefing-facts" data-role-briefing>{[['내가 아는 일', facts.known], ['해 보고 싶은 일', facts.purpose], ['걸리는 것', facts.constraint]].map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
      <section className="role-briefing-inline" aria-label="장면의 상황"><h2>지금 이 장면</h2>{lines.map(line => <p key={line}>{line}</p>)}<p className="role-briefing-unknown" data-role-unknown>{facts.unknown}</p></section></>
    : <p>{role.situation}</p>;
}
function RoleSheet({ state, store, onSynopsis, onPerspective }: { state: BookState; store: BookStore; onSynopsis(): void; onPerspective(role: Role): void }) {
  if (state.phase.kind !== 'details' || (state.phase.entry !== 'roles' && state.phase.entry !== 'scene-briefing')) return null;
  const { work, role, parent } = state, isScene = state.phase.entry === 'scene-briefing';
  const preview = !parent && !isScene && role.connected ? connectedResume({ work: work.id, role: role.id }) : null;
  const displayRole = preview ? work.roles.find(item => item.name === preview.role) ?? role : role;
  const briefing = parent ? null : isScene || !role.connected ? role.briefing : role.connectedBriefing;
  const available = work.roles.filter(r => parent || r.activity);
  const streamlinedPicker = !isScene;
  const recapLink = work.id === 'palace-draft-v4' ? <StoryButton action="watch-tokki-recap" onClick={() => store.entry('recap')}>영상 다시 보기</StoryButton> : null;
  const readingLinks = <><StoryButton action="read-synopsis" onClick={onSynopsis}>줄거리 읽기</StoryButton>{recapLink}</>;
  const others = !parent && work.roles.some(item => item.reading) ? <nav className="role-briefing-others" aria-label="다른 인물 원작 읽기"><span>다른 인물은 원작에서 읽기</span>{work.roles.filter(item => item.reading).map(item => <button type="button" key={item.id} className="story-button quiet" data-action="perspective-reading" data-role={item.id} data-episode={work.id} aria-haspopup="dialog" onClick={() => onPerspective(item)}>{item.name} 읽기 →</button>)}</nav> : null;
  const heading = isScene ? `지금, 나 · ${role.name}` : parent ? `지난번에는 ${parent.name}${particle(parent.name) === '이' ? '이었어요' : '였어요'}` : '누가 되어 볼까요?';
  const nav = <ChapterNav to="shelf" onBack={store.pick} backAttributes={{ 'data-action': 'pick-book' }} label="인물 고르기 이동" titleClassName="chapter-eyebrow" title={`${work.title}${isScene ? ' · 한 장면' : ''}`} />;
  const startLabel = preview ? preview.complete ? '마친 이야기 다시 읽기' : '이야기 이어가기' : isScene ? '이 장면에서 시작' : `${role.name}${particle(role.name)} 되어 시작`;
  const start = <StoryButton action={isScene ? 'start-scene' : 'start-solo'} onClick={() => store.start(isScene ? 'scene' : 'story')} quiet={false} disabled={state.started}>{startLabel}</StoryButton>;
  if (isScene) return <>{nav}<header className="chapter-header preparation-heading" data-ui-layer="heading"><h1 id="chapter-title" tabIndex={-1}>{heading}</h1></header>
    <div className="role-briefing-portrait" aria-hidden="true"><span className="portrait-stamp" data-portrait={role.id}>{role.name[0]}</span><span>{role.name}</span></div><div className="role-briefing-layout"><section className="role-detail" aria-label="인물의 처지"><Facts facts={briefing?.frame} role={role} preview={null} lines={briefing?.lines ?? []} />{others}</section></div>
    <nav className="role-briefing-reading" aria-label="작품 다시 보기">{readingLinks}</nav><div className="chapter-actions" data-ui-layer="start"><StoryButton action="choose-role" variant="secondary" onClick={() => store.entry('roles')}>← 인물 다시 고르기</StoryButton>{start}</div><p role="status">{state.error}</p></>;
  return <>{nav}<header className="chapter-header preparation-heading" data-ui-layer="heading"><h1 id="chapter-title" tabIndex={-1}>{heading}</h1>{!parent && streamlinedPicker ? <p className="role-picker-subtitle">고른 인물의 눈으로 이야기를 마주하고, 중요한 순간마다 직접 선택을 내립니다.</p> : null}</header>
    {!parent && !streamlinedPicker && work.intro.hook.length ? <p className="role-card-hook">{work.intro.hook.join(' ')}</p> : null}
    <fieldset className="role-picker"><legend className="sr-only">내 인물</legend><div className="role-options role-selection-options role-card-options" data-count={available.length}>{available.map(item => {
      const itemFrame = (item.connectedBriefing ?? item.briefing)?.frame;
      return <label key={item.id} className="role-option">
        <input type="radio" name="role" value={item.id} checked={item.id === role.id} onChange={() => store.chooseRole(item.id)} />
        <span className="role-card-top">
          <span className="role-card-portrait"><span className="portrait-stamp" data-portrait={item.id} aria-hidden="true">{item.name[0]}</span></span>
          <span className="role-card-identity">
            <span className="role-card-head"><span className="choice-title">{item.name}</span><span className="role-selected-chip" aria-hidden="true">선택됨</span></span>
            <span className="role-card-stake">{roleStakes[item.id] ?? item.situation}</span>
          </span>
        </span>
        {streamlinedPicker && itemFrame && available.length <= 2 ? <span className="role-card-facts">
          <span className="role-fact"><span className="role-fact-label">내가 아는 일</span><span className="role-fact-val">{itemFrame.known}</span></span>
          <span className="role-fact"><span className="role-fact-label">걸리는 것</span><span className="role-fact-val">{itemFrame.constraint}</span></span>
        </span> : null}
      </label>;
    })}</div></fieldset>
    <div className="role-footer-bar">
      <section className="role-detail role-card-detail" aria-label={`${displayRole.name}의 처지`}>
        {streamlinedPicker
          ? <><strong className="role-footer-heading">{displayRole.name}의 시점으로 시작합니다</strong><p className="prince-role-stakes">{roleStakes[role.id] ?? role.situation}</p></>
          : <><h2 className="role-card-name">지금, 나 · {displayRole.name}</h2>
            <Facts facts={briefing?.frame} role={role} preview={preview} lines={briefing?.lines ?? []} />
            <div className="role-card-links"><nav className="role-briefing-reading" aria-label="작품 다시 보기">{readingLinks}</nav>{others}</div></>}
      </section>
      <div className="chapter-actions" data-ui-layer="start">{parent ? <StoryButton action="cancel-retry" variant="secondary" onClick={store.cancelRetry}>취소</StoryButton> : <><FullStoryButton key={work.id} work={work.id} title={work.title} />{recapLink}</>}{start}</div>
    </div>
    {!parent && !streamlinedPicker && role.connected ? <details className="short-experience"><summary>한 장면만 체험하려면</summary><StoryButton action="show-scene-situation" onClick={() => store.entry('scene-briefing')}>한 장면의 상황 보기</StoryButton></details> : null}<p role="status">{state.error}</p></>;
}
function Synopsis({ book, close }: { book: Book; close(): void }) {
  return <><header><h2 id="work-synopsis-title" tabIndex={-1}>{book.title} · 줄거리</h2><button type="button" data-synopsis-close aria-label="줄거리 닫기" autoFocus onClick={close}>닫기 ×</button></header><article><p>줄거리는 체험을 마친 뒤 읽어도 좋아요.</p><p className="synopsis-scope">{book.intro.scope}</p>{book.intro.parts.map(part => <section key={part.title}><h3>{part.title}</h3><p>{part.text}</p></section>)}<footer><p>원작 요약</p><p>{book.intro.source}</p><details className="work-reading-route"><summary>책으로 더 읽고 싶다면</summary><p>이 앱에서는 전체 줄거리와 고른 대목을 읽어요. 작품 전문을 모두 싣지는 않았어요.</p><p>{book.route.next}</p><p>학교나 도서관에서 <strong>{book.route.book}</strong>을 찾아보세요. {book.route.bookNote}</p><details><summary>앱이 참고한 원문 자료</summary><p>{book.route.sourceNote}</p><a href={book.route.url} target="_blank" rel="noopener noreferrer">새 탭에서 {book.route.sourceLabel} 보기</a><p>인터넷 연결이 필요해요. 자료를 열었다고 독서를 마친 것으로 기록하지 않아요.</p></details></details></footer></article></>;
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
  return <>{state.phase.kind === 'pick' ? <ChapterNav to="start" href="#" title="이야기 속으로" navAttributes={{ 'data-react-books': '' }} actionsRef={attachUtility} /> : <ChapterNav to="shelf" onBack={store.pick} backAttributes={{ 'data-action': 'pick-book', 'data-book-back-nav': '' }} title="이야기 속으로" navAttributes={{ 'data-react-books': '' }} actionsRef={attachUtility} />}<div className="book-status-slot" ref={attachNotice} />
    <div data-react-books className="book-spread book-plain"><div className="book-copy"><div ref={stage} className="solo-book-stage" data-react-books-stage data-binding-shelf data-shelf-art={state.shelfReady} data-large={large} data-stage={state.phase.kind} data-enter-scene={state.phase.kind === 'opening'}>
      <section className="solo-book-picker" hidden={opened} aria-labelledby={opened ? 'solo-pick-title' : 'chapter-title'}><header className="chapter-header"><p className="chapter-eyebrow">나의 이야기 한 권</p><h1 id={opened ? 'solo-pick-title' : 'chapter-title'} tabIndex={-1}>어떤 책을 펼칠까요?</h1></header><div className="book-title-choices">{books.map(book => <button key={book.id} type="button" className="story-button book-title-button" aria-label={book.title} data-action="open-book" data-book={book.id} data-binding={book.binding} aria-current={state.phase.kind === 'opening' && state.work.id === book.id ? 'true' : undefined} onClick={event => store.open(book.id, parseFloat(getComputedStyle(event.currentTarget).translate.split(' ')[1] || '0') || 0)}><span className="binding-title">{book.title}</span></button>)}</div>
        <div className="shelf-neighbours" aria-hidden="true">{Array.from({length:6},(_,i) => <span key={i} className={`neighbour-cluster cluster-${i}`}><i/><i/><i/></span>)}</div><div className="book-pile" aria-hidden="true" inert>{books.map((book,index) => <div key={book.id} className={`pile-book physical-book book-${index}`} data-work={book.id} data-binding={book.binding} style={state.phase.kind === 'opening' && state.work.id === book.id ? { zIndex: 5 } : undefined}><PhysicalBook book={book} selected={state.phase.kind === 'opening' && state.work.id === book.id} /></div>)}</div><div className="book-motion-actions"><button type="button" className="story-button quiet" data-action="cancel-book" hidden={state.phase.kind !== 'opening'} onClick={store.pick}>책으로 돌아가기</button></div>
      </section>
      {opened && !roles ? <section className="solo-book-details"><button type="button" className="story-button quiet book-back" data-action="pick-book" onClick={store.pick}>← 책 고르기</button>{entry === 'recap' ? <Recap onContinue={() => store.entry('roles')} /> : null}</section> : null}<div ref={attachRole} />{state.phase.kind === 'opening' ? <div className="book-opening-wash" aria-hidden="true" /> : null}
    </div></div></div>{state.resume ? <aside data-react-books className="resume-card"><button type="button" className="story-button quiet" data-action={state.resume.kind === 'record' ? 'read-record' : 'resume'} data-id={state.resume.id} onClick={store.resume}>{state.resume.title} · {state.resume.kind === 'record' ? '지난 기록 보기' : '지난 이야기 이어하기'}</button></aside> : null}
    {createPortal(<RoleSheet state={state} store={store} onSynopsis={() => setReading({kind:'synopsis'})} onPerspective={onPerspective} />, roleDialog)}
    {createPortal(reading?.kind === 'synopsis' ? <Synopsis book={state.work} close={() => setReading(null)} /> : reading?.kind === 'perspective' ? <Perspective book={state.work} reading={reading} close={() => setReading(null)} turn={index => { positions.set(`${state.work.id}:${reading.role.id}`,index); setReading({...reading,index}); readingDialog.scrollTop = 0; }} /> : null, readingDialog)}
  </>;
}
