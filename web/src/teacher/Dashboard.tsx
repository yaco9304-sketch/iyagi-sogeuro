import { ServerTime, ReadingMonitor, learningReasons } from './ReadingMonitor.js';
import { ReadingReview, ReadingResults, focusReadingRecord, type ReadingTarget } from './ReadingReview.js';
import { ClassDiscoveries } from './ClassDiscoveries.js';
import { ExchangeSelect, ResponseHistory } from '../components/FeedbackNote.js';
import { canRecoverReply } from '../contracts/writing-feedback.js';
import type { Writing } from '../contracts/teacher.js';
import {ClassTeacher, ObservationGuide, Reflection} from './ClassTeacher.tsx';
import { ClassArrival } from "./ClassArrival.tsx";
import { ClassInvitation } from './ClassInvitation.tsx';
import { LiveGroups } from './LiveGroups.tsx';
import { WritingObservations } from './LessonSupport.js';
import { TeacherPrinceSynopsis } from './TeacherPrinceSynopsis.tsx';
import { TestSeats } from './TestSeats.tsx';
import type {ClassTeacherStore} from '../services/class-teacher-store.ts';
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { workId } from '../contracts/common.js';
import type { WorkId } from '../contracts/common.js';
import type { Command, TeacherGroup } from '../contracts/teacher.js';
import { teacherViewLabels, works } from '../services/teacher-store.js';
import type { TeacherStore, TeacherView } from '../services/teacher-store.js';

type State = ReturnType<TeacherStore['getSnapshot']>;
type Props = { classStore:ClassTeacherStore;store: TeacherStore; container: HTMLElement; errorElement: Element | null; studentBase: string; onError:((message:string)=>void)|null };
type TaskProps = { view: TeacherView; description?: string; store: TeacherStore; id?: string };
function Task({ view, description, store, id }: TaskProps) {
  return <button id={id ?? `teacher-open-${view}`} type="button" className="teacher-task" data-teacher-view={view} onClick={() => store.navigate(view)}><span><strong>{teacherViewLabels[view]}</strong>{description ? <small>{description}</small> : null}</span><span aria-hidden="true">→</span></button>;
}
function Unavailable({ store }: { store: TeacherStore }) {
  return <><p>수업을 열거나 이어받으면 사용할 수 있습니다.</p><div className="teacher-task-menu"><Task view="create" store={store} /><Task view="recover" store={store} /></div></>;
}
function Controls({ store, locked, command, children, disabled = false }: { store: TeacherStore; locked: boolean; command: Command; children: string; disabled?: boolean }) {
  return <button type="button" data-command={command.type} data-group={command.group} data-player={command.player} disabled={locked || disabled} onClick={() => { void store.command(command); }}>{children}</button>;
}
function groupStatus(g: TeacherGroup) { return g.phase === 'closed' ? '수업 마침' : g.paused ? '잠시 멈춤' : g.phase === 'playing' ? '체험 중' : g.canStart ? '시작 준비됨' : '입장 중'; }
function pairProgress(group: TeacherGroup, pair: NonNullable<TeacherGroup['ensemble']>['pairs'][number]) {
  if (pair.ended) return '체험 마침';
  if (pair.simultaneous) return '두 인물이 각자 고르는 중';
  const player = group.players.find(member => member.id === pair.waitingFor);
  return player ? `${player.nickname} 차례${player.connected ? '' : ' · 연결 끊김'}` : '다음 차례 확인 중';
}
function During({ state, store, checkOnly, onFilter }: { state: State; store: TeacherStore; checkOnly: boolean; onFilter: (value: boolean) => void }) {
  const groups = state.snapshot?.groups ?? [];
  return <>
    <ServerTime at={state.checkedAt} offline={state.offline} refresh={store.refresh} />
    {state.snapshot && <ReadingMonitor snapshot={state.snapshot} offline={state.offline} store={store} />}
    <LiveGroups checkOnly={checkOnly} onFilter={onFilter} groups={groups.map(group => ({
      number: group.number,
      status: groupStatus(group),
      readingChecks:state.offline ? 0 : group.live.filter(live=>learningReasons(live).length>0).length,
      progress: group.ensemble?.pairs.map(pair => ({ label: `${pair.number}쌍 · ${pair.title}`, detail: pairProgress(group, pair) })) ?? [],
      disconnected: state.offline || group.phase === 'closed' ? [] : group.players.filter(player => !player.connected).map(player => player.nickname),
      writing: `감상 ${group.ensemble?.done ?? 0}/4명 제출`,
      insight: group.insight,
    }))} openGroup={group => store.navigate('group', group)} />
    <div className="teacher-task-menu"><Task view="monitor" description="전체 수업 운영" store={store} /><Task view="writing" description="전체 모둠의 제출 글 확인" store={store} /></div>
  </>;
}
function GroupTest({ state, store, locked, group, studentBase }: { state: State; store: TeacherStore; locked: boolean; group: TeacherGroup; studentBase: string }) {
  if (!state.test || state.snapshot?.closed) return null;
  return <TestSeats group={group.number} seats={state.test.seats} canFill={group.phase === 'lobby' && group.players.length < 4} locked={locked} page={`${studentBase}ensemble.html`} fill={() => { void store.fillTest(group.number); }} onBlocked={() => store.notify('새 탭이 막혔어요. 브라우저에서 이 사이트의 팝업을 허용해 주세요.')} />;
}
function Monitor({ state, store, locked, group, studentBase }: { state: State; store: TeacherStore; locked: boolean; group?: TeacherGroup; studentBase: string }) {
  const s = state.snapshot;
  if (!s) return null;
  return <>
    <ServerTime at={state.checkedAt} offline={state.offline} refresh={store.refresh} />
    {group && <ReadingMonitor snapshot={{...s,groups:[group]}} offline={state.offline} store={store} />}
    <button id="teacher-live-writing" type="button" data-teacher-view="writing" onClick={() => {
      store.navigate('writing', group?.number);
    }}>{group ? `${group.number}모둠 학생 글 확인` : '학생 글 바로 확인'}</button>
    {!group ? <nav className="teacher-controls" aria-label="전체 수업 진행">{!s.closed ? <><Controls store={store} locked={locked} command={{ type: 'pause' }}>전체 잠시 멈춤</Controls><Controls store={store} locked={locked} command={{ type: 'resume' }}>전체 계속하기</Controls><Controls store={store} locked={locked} command={{ type: 'close' }}>수업 마치기</Controls></> : <p>수업을 마쳤습니다. 글을 내려받은 뒤 새 수업을 준비할 수 있습니다.</p>}</nav> : null}
    {state.recovery && (!group || state.recovery.group === group.number) ? <aside className="recovery-result" role="status"><strong>{state.recovery.group}모둠 {state.recovery.nickname} 자리 복구</strong><p>방 코드 {state.recovery.room} / 복구코드 {state.recovery.code} · 5분 안에 입력</p></aside> : null}
    {!group ? <div className="teacher-section-heading"><h2 id="teacher-groups">모둠 진행</h2><span>학생 준비와 연결 상태가 자동으로 갱신됩니다.</span></div> : null}
    <div className="groups teacher-groups">{(group ? [group] : s.groups).map(g => <section key={g.number} className="group teacher-group" data-state={g.paused ? 'paused' : g.phase}>
      <header><h3>{g.number}모둠</h3><span className="group-state">{groupStatus(g)}</span></header>
      <ul className="teacher-roster">{g.players.map((p, i) => <li key={p.id} data-test-player={state.test?.seats.some(seat => seat.player === p.id) || undefined}><span><strong>{p.nickname}</strong><small>{i < 2 ? '첫째' : '둘째'} 쌍</small></span><span className="member-status" data-connected={p.connected}>{p.connected ? p.ready ? '준비됨' : g.phase === 'playing' ? '참여 중' : '준비 전' : '연결 끊김'}</span>{!p.connected && g.phase === 'playing' ? <Controls store={store} locked={locked} command={{ type: 'recover', group: g.number, player: p.id }}>복구코드</Controls> : null}{!p.connected && g.phase === 'lobby' ? <Controls store={store} locked={locked} command={{ type: 'remove', group: g.number, player: p.id }}>빈자리로</Controls> : null}</li>)}{Array.from({ length: Math.max(0, 4 - g.players.length) }, (_, i) => <li key={`empty-${i}`} className="empty-seat">학생을 기다리고 있습니다</li>)}</ul>
      {g.ensemble?.pairs.map(pair => <div key={pair.number}>
        <p className="pair-progress"><strong>{pair.number}쌍</strong> {pair.title}<span>{pairProgress(g, pair)}</span></p>
        {pair.members.length ? <ul className="teacher-roster" aria-label={`${pair.number}쌍 읽기와 제출 상태`}>
          {pair.members.map(member => {
            const student = g.players.find(player => player.id === member.id);
            if (!student) return null;
            return <li key={member.id}>
              <strong>{student.nickname}</strong>
              <span>결말 원작 대목 {member.read ? '확인함' : '확인 전'}, {!member.submitted ? '감상 미제출' : member.basis === 'source' ? '원작 연결 감상 제출' : member.basis === 'choice' ? '선택 감상 제출' : '감상 제출'}</span>
            </li>;
          })}
        </ul> : null}
      </div>)}
      <GroupTest state={state} store={store} locked={locked} group={g} studentBase={studentBase} />
      <footer><span>감상 {g.ensemble?.done ?? 0}/4명 제출</span>{g.phase === 'playing' ? <Controls store={store} locked={locked} command={{ type: g.paused ? 'resume' : 'pause', group: g.number }}>{g.paused ? '모둠 계속' : '모둠 멈춤'}</Controls> : null}</footer>
    </section>)}</div>
  </>;
}
function PairFeedback({record, store, locked}: {record: Writing['records'][number]; store: TeacherStore; locked: boolean}) {
  const key = record.round + ':' + record.participant, draft = store.feedbackDraft(record), id = 'feedback-' + record.round + '-' + record.participant;
  return <form className="teacher-feedback-form" data-teacher-feedback={key} onSubmit={e => {e.preventDefault(); void store.feedbackSend(key);}}>
    <label htmlFor={id}>{record.nickname}에게 답장 쓰기</label>
    <p className="small">학생이 남긴 구절이나 생각 하나를 짚고, 다시 읽어 볼 질문을 건네세요. 이 학생에게만 보여요.</p>
    <ExchangeSelect exchanges={record.exchanges} selected={draft.exchangeId} onSelect={value => store.feedbackExchange(key, value)}/>
    {record.feedback?.text && <><p className="small">앞서 보낸 답장</p><blockquote>{record.feedback.text}</blockquote></>}
    <ResponseHistory responses={record.feedback?.responses ?? []}/>
    {draft.changed && <button type="button" data-feedback-review={key} onClick={() => store.feedbackReview(key)}>최신 글과 답장 확인 후 이어 쓰기</button>}
    <textarea id={id} data-feedback-text maxLength={1000} rows={3} value={draft.text} onChange={e => store.feedbackWrite(key, e.currentTarget.value)}
      onCompositionStart={() => store.feedbackComposition(true)} onBlur={() => store.feedbackComposition(false)}
      onCompositionEnd={e => {store.feedbackWrite(key, e.currentTarget.value); store.feedbackComposition(false);}}/>
    <button type="submit" disabled={locked || draft.busy || (!draft.text.trim() && !record.feedback?.text)}>{draft.pending ? '같은 답장 다시 보내기' : !draft.text.trim() && record.feedback?.text ? '보낸 답장 지우기' : '학생에게 답장 보내기'}</button>
    <p role="status" data-feedback-status>{draft.message}</p>
  </form>;
}
function WritingPanel({ state, store, locked }: { state: State; store: TeacherStore; locked: boolean }) {
  const writing = state.writing, group = state.writingGroup;
  const records = writing?.records.filter(record => group === null || record.group === group) ?? [];
  const [filter, setFilter] = useState<'all' | 'submitted' | 'waiting'>('all');
  const [target,setTarget]=useState<ReadingTarget|null>(state.focusStudent ? {participant:state.focusStudent} : null);
  useLayoutEffect(()=>{
    if (!target || locked) return;
    const details=document.getElementById('teacher-writing-'+target.participant);
    if (details instanceof HTMLDetailsElement) {
      focusReadingRecord(details,target.taskId);
      setTarget(null);
    }
  },[target,locked,writing]);
  const submitted = records.filter(record => record.reflections.length).length;
  const visible = records.filter(record => filter === 'all' || Boolean(record.reflections.length) === (filter === 'submitted'));
  return <section className="teacher-writing" id="teacher-writing" tabIndex={-1}>
    {state.recovery && state.snapshot?.groups.some(g => g.number === state.recovery?.group && g.phase === 'closed') && <aside className="recovery-result" role="status">
      <strong>{state.recovery.group}모둠 {state.recovery.nickname}의 답장 복구</strong>
      <p>방 코드 {state.recovery.room} / 복구코드 {state.recovery.code}</p>
      <p>학생이 5분 안에 ‘함께 하기’의 ‘복구코드로 이어하기’에서 입력하면 내 기록이 열립니다.</p>
    </aside>}
    <div className="teacher-section-heading"><p>학생이 전한 대사와 메모, 결말에서 남긴 생각{writing?.guide && ' · 새 글과 답은 자동으로 나타납니다.'}</p><button type="button" data-do="writing-load" disabled={locked || state.snapshot?.deleted || writing?.deleted} onClick={() => { void store.writingAction('load'); }}>{writing ? '새로 불러오기' : '학생 글 보기'}</button></div>
    {state.snapshot?.deleted || writing?.deleted ? <p role="status">서버 수집 글을 지웠습니다.</p> : !writing ? <p className="small">{locked ? '학생 글을 불러오고 있어요.' : '작성 중인 초안은 수집하지 않습니다.'}</p> : <>
      {group === null && <div className="footer-actions">
        <button type="button" data-do="writing-download" disabled={locked} onClick={() => { void store.writingAction('json'); }}>전체 기록 내려받기</button>
        <button type="button" data-do="writing-text" disabled={locked} onClick={() => { void store.writingAction('text'); }}>읽기용 문서 내려받기</button>
      </div>}
      {writing.guide && records.length>0 && <ReadingResults guide={writing.guide} records={records} open={next=>{setFilter('all');setTarget(next);}} />}
      {records.some(r => r.reflections.some(x => x.meaning)) && <ObservationGuide />}
      {records.length > 0 && <div className="teacher-filters" role="group" aria-label="학생 글 표시">
        <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>전체 학생 {records.length}</button>
        <button type="button" aria-pressed={filter === 'submitted'} onClick={() => setFilter('submitted')}>감상 제출 {submitted}</button>
        <button type="button" aria-pressed={filter === 'waiting'} onClick={() => setFilter('waiting')}>감상 제출 전 {records.length - submitted}</button>
      </div>}
      {!visible.length && <p role="status">{filter === 'waiting' && records.length ? '모든 학생이 감상을 제출했습니다.' : '아직 제출한 글이 없습니다. 학생이 제출한 뒤 새로 불러오세요.'}</p>}
      {visible.map(record => <details key={record.participant} className="student-writing" id={`teacher-writing-${record.participant}`}>
        <summary>{record.group}모둠 {record.pair ? `${record.pair}쌍 · ` : ''}{record.nickname}<span>대사 {record.speeches.length}{record.privateNotes.length > 0 && ` · 메모 ${record.privateNotes.length}`} · 감상 {record.reflections.length}</span></summary>
        {record.speeches.map((speech, i) => <div key={i}><p className="small">{speech.meaning}</p><blockquote>{speech.text}</blockquote></div>)}
        {record.privateNotes.map((note, i) => <div key={i}><p className="small">짝에게 전하지 않은 메모 · {note.meaning}</p><blockquote>{note.text}</blockquote></div>)}
        {record.reflections.map((value, i) => <Reflection value={value} key={i} />)}
        {!record.speeches.length && !record.privateNotes.length && !record.reflections.length && <p>아직 전한 대사나 제출한 감상이 없습니다.</p>}
        {writing.guide && state.snapshot?.groups.find(g=>g.number===record.group)?.live.filter(l=>l.id===record.participant).map(live=>
          <ReadingReview key={live.id} row={record} guide={writing.guide!} store={store} live={live} locked={locked || state.offline} />)}
        {record.reflections.length > 0 && <WritingObservations key={[state.snapshot?.code,record.round,record.participant,record.revision].join('/')} checks={record.observationMask} earlier={record.earlierObservations} save={(i,checked) => store.saveObservation(record,i,checked)} disabled={locked} />}
                {record.reflections.length > 0 && <PairFeedback store={store} record={record} locked={locked}/>}
        {canRecoverReply(state.snapshot?.groups,record.group,record.participant,record.feedback) && <Controls store={store} locked={locked}
          command={{type:'recover',group:record.group,player:record.participant}}>답장을 다시 열 복구코드 받기</Controls>}
      </details>)}
    </>}
  </section>;
}

type Forms = { episode: WorkId; groups: string; code: string; key: string };
export function Dashboard({ classStore,store, container, errorElement, studentBase, onError }: Props) {
  const [checkClass, setCheckClass] = useState<string | null>(null);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const shared = useSyncExternalStore(classStore.subscribe, classStore.getSnapshot);
  const studentMenu = Boolean(container.closest('#teacher-dialog'));
  const directSetup = !studentMenu && new URLSearchParams(location.search).get('setup') === 'ensemble';
  const [mode,setMode]=useState<'ensemble'|'classroom'>(()=>shared.pending || (!directSetup && shared.session && !state.session.credentials) ? 'classroom' : 'ensemble');
  const [page, setPage] = useState<'menu'|'management'|'teacher-manual'|'student-manual'>(() => directSetup || state.session.pending || shared.pending ? 'management' : 'menu');
  const view = state.navigation.at(-1) ?? 'home', parent = state.navigation.at(-2), s = state.snapshot;
  const credentials = state.session.credentials, locked = state.busy || state.session.pending !== null;
  const [forms, setForms] = useState<Forms>({ episode: 'palace-draft-v4', groups: '1', code: '', key: '' });
  useLayoutEffect(() => { const message=mode==='ensemble'?state.error:'';if(onError)onError(message);else if(errorElement)errorElement.textContent=message; }, [errorElement, state.error, mode, onError]);
  useLayoutEffect(() => {
    const modal = container.closest<HTMLElement>('#teacher-dialog');
    if (page !== 'management') {
      if (modal) modal.dataset.teacherView = page;
      return;
    }
    if (mode !== 'ensemble') return;
    if (modal) modal.dataset.teacherView = view;
    if (!state.navigationRevision) return;
    const scroller = container.closest('dialog') ? container : document.scrollingElement;
    if (scroller) scroller.scrollTop = 0;
    const backTarget = state.returnTo ? container.querySelector<HTMLElement>(state.returnTo) : null;
    (backTarget ?? container.querySelector<HTMLElement>('#teacher-view-title'))?.focus({ preventScroll: true });
    backTarget?.scrollIntoView({ block: 'nearest' });
  }, [container, view, state.navigationRevision, state.returnTo, mode, page]);
  useLayoutEffect(() => {
    if (directSetup && !state.session.pending && !shared.pending) store.navigate('before');
  }, [directSetup, store]);
  function openPage(next: typeof page) {
    setPage(next);
    requestAnimationFrame(() => {
      container.scrollTop = 0;
      container.querySelector<HTMLElement>(next === 'menu' ? '.teacher-home button' : '#teacher-section-title')?.focus();
    });
  }
  const modePicker=<fieldset className="teacher-mode"><legend>수업 방식</legend>{([{id:'ensemble',label:'서로 다른 인물 맡기'},{id:'classroom',label:'같은 인물 맡기'}] satisfies {id:'ensemble'|'classroom';label:string}[]).map(item=><label key={item.id}><input type="radio" name="teacher-mode" value={item.id} checked={mode===item.id} data-teacher-mode={item.id} onChange={()=>setMode(item.id)}/>{item.label}</label>)}</fieldset>;
  const home = mode === 'ensemble' ? view === 'home' : shared.navigation.at(-1) === 'home';
  const lesson = mode === 'ensemble' ? s : shared.snapshot;
  const quick = (page === 'menu' || home) && lesson ? (
    <div className="teacher-lesson-summary">
      <div>
        <p>{lesson.closed ? '마친 수업' : '현재 수업'}</p>
        <strong>{works.find(work => work.id === lesson.episode)?.title} · {lesson.code}</strong>
      </div>
      <button type="button" onClick={() => {
        const task = lesson.closed ? 'writing' : 'monitor';
        if (mode === 'ensemble') store.navigate(task);
        else if (task === 'writing') void classStore.openWriting();
        else classStore.navigate(task);
        if (page === 'menu') openPage('management');
      }}>{lesson.closed ? '학생 글 바로 보기' : '모둠 진행 바로 보기'}</button>
    </div>
  ) : null;
  const studentHelp = <button type="button" onClick={() => openPage('student-manual')}>
    <strong>학생용 매뉴얼</strong><span>혼자 하기, 수업 참가, 내 자리로 돌아가기</span>
  </button>;
  if (page === 'menu') return (
    <>{quick}<nav className="teacher-home" aria-label="메뉴 모음">
      {studentMenu && studentHelp}
      <button id="teacher-management" type="button" onClick={() => openPage('management')}>
        <strong>수업 관리</strong><span>수업 열기, 모둠 진행, 학생 글 확인</span>
      </button>
      <button type="button" onClick={() => openPage('teacher-manual')}>
        <strong>교사용 매뉴얼</strong><span>수업 운영, 토의 이끌기, 학생 글 관리</span>
      </button>
      {!studentMenu && studentHelp}
    </nav></>
  );
  const back = <button type="button" className="teacher-menu-back" onClick={() => openPage('menu')}>← 메뉴 모음</button>;
  if (page === 'teacher-manual') return (
    <section className="teacher-help">
      {back}
      <h1 id="teacher-section-title" tabIndex={-1}>교사용 매뉴얼</h1>
      <details open><summary>수업 열기와 학생 참가</summary><p>수업 관리에서 방식을 고른 뒤 ‘수업 전’에서 수업을 여세요. 학생에게 참가 코드와 모둠 번호를 알려 주세요.</p></details>
      <details>
        <summary>토의 이끌기와 원작 읽기</summary>
        <ol>
          <li>첫 선택 뒤에는 인물이 어떤 말이나 상황 때문에 그렇게 행동할지 물어보세요.</li>
          <li>토의 뒤에는 처음 선택을 유지해도 됩니다. 친구의 근거와 자기 근거를 견주어 보게 하세요.</li>
          <li>마무리에서는 원작의 말을 짚고, 그 말에서 알 수 있는 점과 인물에 대한 생각을 쓰게 하세요.</li>
        </ol>
        <a href={`${studentBase}teacher-guide.html#작품별`} target="_blank" rel="noopener">작품별로 살필 점 · 새 탭</a>
      </details>
      <details>
        <summary>행복한 왕자 수업 안내</summary>
        <p>1차시에 전체 줄거리와 첫 부탁 대목을 먼저 살핀 뒤, 혼자 하기와 모둠 수업으로 이어 갑니다. 교사 화면에서 바로 줄거리를 열어 함께 볼 수 있습니다.</p>
        <TeacherPrinceSynopsis />
      </details>
      <details>
        <summary>수록 작품 전체 줄거리 열기</summary>
        <p>다섯 작품의 전체 줄거리와 원문 안내를 수업 전이나 수업 중에 바로 열어 확인할 수 있습니다.</p>
        <div className="footer-actions">{works.map(w => <TeacherPrinceSynopsis key={w.id} episode={w.id} action="teacher-work-synopsis" />)}</div>
      </details>
      <details><summary>연결이 끊겼을 때</summary><p>‘수업 중’의 모둠 진행에서 학생 복구코드를 만들 수 있습니다. 교사 화면을 잃었으면 ‘수업 전’에서 수업 코드와 교사 복구 열쇠로 이어받으세요.</p></details>
      <details><summary>학생 글 내려받기</summary><p>‘수업 후’에서 제출한 글을 불러와 TXT 또는 JSON으로 내려받으세요. 수업을 마친 뒤 서버의 수집 글을 지울 수 있습니다.</p></details>
    </section>
  );
  if (page === 'student-manual') return (
    <section className="teacher-help">
      {back}
      <h1 id="teacher-section-title" tabIndex={-1}>학생용 매뉴얼</h1>
      <details open><summary>혼자 시작하기</summary><p>첫 화면에서 ‘혼자 하기’를 눌러요. 책과 인물을 고르고, 그 인물이라면 어떻게 할지 골라요.</p></details>
      <details><summary>수업에 들어가기</summary><p>첫 화면에서 ‘함께 하기’를 누르고, 선생님이 알려 준 수업 코드를 입력해요. 별명을 쓰고 우리 모둠 번호를 골라 ‘참가’를 눌러요.</p></details>
      <details><summary>내 자리로 돌아가기</summary><p>쓰던 브라우저에서 다시 들어가요. 자리를 찾지 못하면 ‘복구코드로 돌아가기’를 누르고 선생님이 알려 준 방 코드와 복구코드를 입력해요.</p></details>
    </section>
  );
  const live = (mode === 'ensemble' ? view : shared.navigation.at(-1)) ?? 'home';
  const managementHeader = (['during','monitor','writing','group'].includes(live)) && lesson ? <div className="teacher-live-toolbar">
    {back}<details><summary id="teacher-section-title" tabIndex={-1}>{mode === 'ensemble' ? '서로 다른 인물 맡기' : '같은 인물 맡기'} · 수업 방식</summary>{modePicker}</details>
  </div> : <>{back}<h2 id="teacher-section-title" tabIndex={-1}>수업 관리</h2>{modePicker}{quick}</>;
  if (mode === 'classroom') return <>{managementHeader}<ClassTeacher store={classStore} studentBase={studentBase} /></>;
  const workGuide = (episode: typeof forms.episode) => {
    const title = works.find(w => w.id === episode)?.title ?? '작품';
    return <details className="teacher-prince-guide">
      <summary>{episode === 'happy-prince-v1' ? '행복한 왕자 수업 안내' : `${title} 줄거리와 수업 안내`}</summary>
      <p>{episode === 'happy-prince-v1'
        ? '1차시 전체 줄거리와 첫 부탁 대목을 확인한 뒤, 두 쌍의 역할 분담 체험과 원작 비교로 이어 갑니다.'
        : '전체 줄거리와 체험 전 원작 대목을 확인한 뒤, 두 쌍의 역할 분담 체험과 원작 비교로 이어 갑니다.'}</p>
      <TeacherPrinceSynopsis episode={episode} />
    </details>;
  };
  const creationForm = <><form id="create" className="form-grid" onSubmit={event => { event.preventDefault(); void store.create(forms.episode, Number(forms.groups)); }}><label htmlFor="dashboard-episode">함께 읽을 작품</label><select id="dashboard-episode" name="episode" value={forms.episode} onChange={event => setForms({ ...forms, episode: workId(event.currentTarget.value) })}>{works.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}</select><label htmlFor="dashboard-groups">모둠 수 (한 모둠에 4명)</label><input id="dashboard-groups" name="groups" type="number" min="1" max="10" required value={forms.groups} onChange={event => setForms({ ...forms, groups: event.currentTarget.value })} /><p className="small">{works.find(w => w.id === forms.episode)?.title} · 서로 다른 인물 · {forms.groups || '0'}모둠</p><button type="submit" className="primary" disabled={locked}>수업 열기</button><p className="small">한 모둠의 네 명이 두 쌍으로 나뉩니다. 대사는 같은 쌍의 상대와 교사에게, 감상은 교사에게 보입니다. 제출한 글은 30일 보관합니다.</p></form>{workGuide(forms.episode)}</>;
  let body;
  if (view === 'home') body = <div className="teacher-task-menu"><Task view="before" description="수업 열기·참가 준비" store={store} /><Task view="during" description="모둠 진행·연결 복구" store={store} /><Task view="after" description="제출 글·기록 관리" store={store} /></div>;
  else if (view === 'before') body = credentials
    ? <div className="teacher-task-menu"><Task view="prepare" description="참가 코드와 시작 준비" store={store} /><Task view="key" description="다른 기기에서 이어받기" store={store} /></div>
    : <>{creationForm}<Task view="recover" description="수업 코드와 복구 열쇠 입력" store={store} /></>;
  else if (view === 'create') body = creationForm;
  else if (view === 'during' && s) body = <During checkOnly={checkClass === s.code} onFilter={value => setCheckClass(value ? s.code : null)} state={state} store={store} />;
  else if (view === 'after') body = credentials ? <div className="teacher-task-menu"><Task view="writing" description="대사·감상 확인과 내려받기" store={store} /><Task view="storage" description="수집 글 삭제·새 수업 준비" store={store} /></div> : <Unavailable store={store} />;

  else if (view === 'recover') body = <form id="recover-teacher" className="form-grid" onSubmit={event => { event.preventDefault(); void store.recover(forms.code, forms.key); }}><label htmlFor="dashboard-class-code">수업 코드</label><input id="dashboard-class-code" name="class-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={forms.code} onChange={event => setForms({ ...forms, code: event.currentTarget.value })} /><label htmlFor="dashboard-teacher-key">교사 복구 열쇠</label><input id="dashboard-teacher-key" name="teacher-key" autoComplete="off" required value={forms.key} onChange={event => setForms({ ...forms, key: event.currentTarget.value })} /><button type="submit" disabled={locked}>이어받기</button></form>;
  else if (!credentials) body = <Unavailable store={store} />;
  else if (!s) body = <><p>수업에 연결하고 있습니다.</p><button type="button" data-do="teacher-refresh" onClick={() => { void store.refresh(); }}>다시 연결</button></>;
  else if (view === 'prepare') body = <><div className="teacher-preparation-grid"><div><p>{s.groups.filter(g => g.canStart).length}/{s.groups.length}모둠 시작 준비됨</p>{!s.closed ? <Controls store={store} locked={locked} command={{ type: 'start' }} disabled={!s.groups.some(g => g.canStart)}>준비된 모둠 시작</Controls> : <p>마친 수업입니다.</p>}</div>{!s.closed && <ClassInvitation key={s.code} code={s.code} title={works.find(work => work.id === s.episode)?.title ?? '함께 읽는 수업'} studentBase={studentBase} previewHref={s.groups.length === 1 ? `${studentBase}ensemble.html?class=${s.code}` : `${studentBase}index.html#class:${s.code}`} />}{state.test && !s.closed ? <div className="teacher-test-groups">{s.groups.map(g => <GroupTest key={g.number} state={state} store={store} locked={locked} group={g} studentBase={studentBase} />)}</div> : null}</div><ClassArrival groups={s.groups} openGroup={group => store.navigate('group', group)} />{workGuide(s.episode)}</>;
  else if (view === 'key') body = <section id="teacher-recovery-key">{credentials.key ? <><p><strong>{credentials.key}</strong></p><p className="small">다른 기기에서 수업을 이어받을 때 필요합니다. 교사만 보관해 주세요.</p></> : <p>복구 열쇠 없이 연 수업입니다. 현재 교사 탭을 유지해 주세요.</p>}</section>;
  else if (view === 'monitor') body = <><Monitor state={state} store={store} locked={locked} studentBase={studentBase} />{workGuide(s.episode)}</>;
  else if (view === 'group') {
    const group = s.groups.find(item => item.number === state.group);
    body = group ? <Monitor state={state} store={store} locked={locked} group={group} studentBase={studentBase} /> : <p>모둠을 찾지 못했습니다.</p>;
  }
  else if (view === 'writing') body = <WritingPanel state={state} store={store} locked={locked} />;
  else if (view === 'storage') body = <section id="teacher-storage">{state.writing?.deleted ? <p role="status">서버 수집 글을 지웠습니다.</p> : null}<p>제출한 글은 30일 보관합니다. 수업을 마친 뒤 내려받고 삭제할 수 있습니다.</p>{s.closed ? <><button type="button" data-do="writing-delete" disabled={locked} onClick={() => { void store.writingAction('delete'); }}>서버 수집 글 삭제</button><button type="button" data-do="teacher-new" disabled={locked} onClick={store.newClass}>새 수업 준비</button></> : null}</section>;
  else body = null;
  return <>{managementHeader}<div className="teacher-view" data-teacher-screen={view}>{parent ? <button type="button" id="teacher-view-back" className="teacher-back" data-teacher-back onClick={store.back}>← {teacherViewLabels[parent]}</button> : null}<h1 id="teacher-view-title" tabIndex={-1}>{view === 'group' ? `${state.group}모둠 진행·연결 복구` : view === 'writing' && state.writingGroup ? `${state.writingGroup}모둠 학생 글` : view === 'home' ? '수업 운영' : teacherViewLabels[view]}</h1>{s ? <p className="teacher-context">{works.find(w => w.id === s.episode)?.title} · 수업 {s.code} · {s.closed ? '마침' : '진행 중'}</p> : null}{state.session.pending ? <><p className="connection-note" role="status">전송 결과를 확인하지 못했습니다. 같은 요청을 다시 전하면 중복 실행하지 않습니다.</p><button type="button" data-do="teacher-retry" disabled={state.busy} onClick={() => { void store.retry(); }}>같은 요청 다시 전하기</button></> : null}<div className="teacher-function-content">{body}{(view === 'during' || view === 'after') && s && <ClassDiscoveries map={s.discoveries}/>}</div></div></>;
}
