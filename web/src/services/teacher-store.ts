import { readingUpdates } from './reading-updates.ts';
import { observationMarks, type ObservationTarget } from '../contracts/writing-feedback.ts';
import { TeacherFeedback } from '../../dist/teacher-feedback.js';
import { parseFeedbackResult } from '../contracts/class-teacher.ts';
import { parseNote } from '../contracts/writing-feedback.ts';
import { newLocalId } from '../../dist/local-id.js';
import { ensembleWorks, ensembleVersion, ensembleWritingVersion, ensembleReflectionForm } from '../../dist/ensemble-content.js';
import { newHostKey } from '../../dist/friend-host-key.js';
import { classCode, parseResult, parseSession, parseWriting, storedSession } from '../contracts/teacher.js';
import { parseTestMode } from '../contracts/class-teacher.ts';
import type { TestSeat } from '../contracts/class-teacher.ts';
import { object, text, workId, workRoles } from '../contracts/common.js';
import type { WorkId } from '../contracts/common.js';
import type { ClassroomSnapshot, Command, Pending, Recovery, Session, Writing } from '../contracts/teacher.js';

export const teacherViewLabels = {
  home: '교사 공간', before: '수업 전', during: '수업 중', after: '수업 후', create: '새 수업 열기', recover: '진행하던 수업 이어받기', prepare: '참가 준비', key: '교사 복구 열쇠', monitor: '모둠 진행·연결 복구', group: '모둠 상세', writing: '학생 글', storage: '기록 보관·삭제',
};
export type TeacherView = keyof typeof teacherViewLabels;
export const works = Object.entries(ensembleWorks).map(([id, w]) => ({ id: workId(id), title: w.title }));
export const sessionKey = 'iyagi-ensemble-teacher-v1';
type State = { checkedAt:number; offline:boolean; focusStudent:string | null; session: Session; snapshot: ClassroomSnapshot | null; test: { seats: TestSeat[] } | null; writing: Writing | null; recovery: Recovery | null; navigation: TeacherView[]; group: number | null; writingGroup: number | null; busy: boolean; error: string; navigationRevision: number; returnTo: string | null };
class ApiError extends Error { constructor(message: string, readonly status: number) { super(message); } }
function errorMessage(error: unknown) { return error instanceof Error ? error.message : '다시 연결해 주세요.'; }
function download(value: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([typeof value === 'string' ? value : JSON.stringify(value, null, 2)], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function createTeacherStore() {
  let session: Session = { credentials: null, pending: null }, initialError = '';
  try { const saved = sessionStorage.getItem(sessionKey); if (saved) session = parseSession(JSON.parse(saved)); }
  catch { initialError = '이 탭의 수업 정보를 읽지 못했어요. 수업 코드와 교사 복구 열쇠로 이어받아 주세요.'; }
  let state: State = { checkedAt:0, offline:false, focusStudent:null, session, snapshot: null, test: null, writing: null, recovery: null, navigation: ['home'], group: null, writingGroup: null, busy: false, error: initialError, navigationRevision: 0, returnTo: null };
  const listeners = new Set<() => void>();
  let active = false, polling = false, mutation = 0, timer: ReturnType<typeof setInterval> | undefined;
  function update(patch: Partial<State>) { state = { ...state, ...patch }; for (const listener of listeners) listener(); }
  function remember(session: Session) {
    update({ session });
    try { sessionStorage.setItem(sessionKey, JSON.stringify(storedSession(session))); }
    catch { update({ error: '교사 복구 열쇠를 적어 두세요. 이 탭에 수업 정보를 보관하지 못했어요.' }); }
  }
  async function request(path: string, body?: unknown, token = state.session.credentials?.token): Promise<unknown> {
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(path, { method: body ? 'POST' : 'GET', signal: controller.signal, cache: 'no-store', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
      const value: unknown = await response.json();
      if (!response.ok) { const result = object(value); throw new ApiError(typeof result.message === 'string' ? result.message : '다시 전해 주세요.', response.status); }
      return value;
    } catch (error) {
      if (error instanceof TypeError || error instanceof DOMException && error.name === 'AbortError') throw new Error('서버 응답을 확인하지 못했어요. 잠시 뒤 다시 연결해 주세요.');
      throw error;
    } finally { clearTimeout(timeout); }
  }
  const feedback = new TeacherFeedback({
    context: () => state.session.credentials ? {code: state.session.credentials.code, key: state.session.credentials.token} : null,
    records: () => state.writing?.records ?? [],
    request: async (path: string, body: unknown) => {
      const result = parseFeedbackResult(await request(path, body));
      return {...result, feedback: parseNote(result.feedback)};
    },
    render: () => update({}), focus: (selector: string) => requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus()),
  });
  async function poll() {
    const credentials = state.session.credentials;
    if (!active || !credentials || polling || state.busy) return;
    const startedBefore = mutation;
    polling = true;
    try {
      const raw = await request(`/api/classes/${credentials.code}`, undefined, credentials.token), result = parseResult(raw);
      if (!active || state.session.credentials !== credentials || state.busy || mutation !== startedBefore) return;
      if (result.snapshot?.deleted) feedback.drafts.clear();
      update({ checkedAt:Date.now(), offline:false, ...(state.offline ? {error:''} : {}),
        ...(result.snapshot?.deleted ? {writing:null} : {}), snapshot: result.snapshot, test: parseTestMode(object(object(raw).snapshot).test) });
      const {writing,writingGroup,navigationRevision}=state;
      if (writing?.guide && state.navigation.at(-1)==='writing' && result.snapshot && !state.session.pending) {
        const records=await readingUpdates(writing.records,result.snapshot.groups,writingGroup,
          body=>request('/api/classes/'+credentials.code+'/reading-support',body,credentials.token),
          raw=>parseWriting(raw).records);
        if (records && active && startedBefore===mutation && state.session.credentials===credentials &&
            state.writing===writing && navigationRevision===state.navigationRevision) {
          update({writing:{...writing,records}});
        }
      }
    } catch (error) {
      if (active && state.session.credentials === credentials && mutation===startedBefore) {
        const revoked=error instanceof ApiError && [401,403,404,410].includes(error.status);
        if (revoked) feedback.drafts.clear();
        update({offline:true,error:errorMessage(error),...(revoked ? {snapshot:null,writing:null,recovery:null,test:null} : {})});
      }
    }
    finally { polling = false; }
  }
  async function send(next?: Pending) {
    if (state.busy) return;
    const pending = state.session.pending ?? next;
    if (!pending) return;
    mutation++;
    update({ busy: true, error: '' });
    remember({ ...state.session, pending });
    try {
      const raw = await request(pending.path, pending.body), result = parseResult(raw);
      let credentials = state.session.credentials;
      if (result.token) {
        if (!result.snapshot || pending.kind !== 'create' && pending.kind !== 'recover') throw new Error('이어받은 수업 정보를 확인해 주세요.');
        credentials = { code: result.snapshot.code, token: result.token, key: pending.body.teacherKey };
      }
      const navigation: TeacherView[] = result.token ? ['home', 'before', 'prepare'] : pending.kind === 'command' && pending.body.type === 'start' ? ['home', 'during', 'monitor'] : pending.kind === 'command' && pending.body.type === 'close' ? ['home', 'after', 'writing'] : state.navigation;
      update({ ...(result.snapshot ? {checkedAt:Date.now(),offline:false} : {}), snapshot: result.snapshot ?? state.snapshot, ...(result.snapshot ? { test: parseTestMode(object(object(raw).snapshot).test) } : {}), recovery: result.recovery, ...(result.token ? { writing: null, group: null } : {}), ...(result.deleted ? { writing: { guide:null, document: { deleted: true, records: [] }, deleted: true, records: [] } } : {}), ...(navigation !== state.navigation ? { navigation, writingGroup: null, navigationRevision: state.navigationRevision + 1, returnTo: null } : {}) });
      remember({ credentials, pending: null });
    } catch (error) {
      update({ error: errorMessage(error) });
      if (error instanceof ApiError && [400, 403, 404, 409].includes(error.status)) remember({ ...state.session, pending: null });
    } finally { update({ busy: false }); }
  }
  async function writingAction(type: 'load' | 'json' | 'text' | 'delete') {
    const credentials = state.session.credentials;
    if (!credentials || state.busy || state.session.pending) return;
    if (type === 'delete') {
      if (confirm('서버에 모은 대사, 감상, 답장과 읽기 지원 기록을 삭제할까요? 학생 기기의 초안은 남아요.')) await send({ kind: 'delete', path: `/api/classes/${credentials.code}/writing/delete`, body: { requestId: newLocalId() } });
      return;
    }

    mutation++;
    update({ busy: true, error: '' });
    try {
      if (type === 'json') { const fresh = parseWriting(await request(`/api/classes/${credentials.code}/writing`, undefined, credentials.token)); if (state.session.credentials === credentials) { update({writing: fresh}); download(fresh.document, `수업-${credentials.code}-글.json`); } }
      else if (type === 'load') update({ writing: parseWriting(await request(`/api/classes/${credentials.code}/writing`)) });
      else { const file = object(await request(`/api/classes/${credentials.code}/writing/text`)); download(text(file.text), text(file.filename)); }
    } catch (error) { update({ error: errorMessage(error) }); }
    finally { update({ busy: false }); }
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    start() { if (active) return; active = true; void poll(); timer = setInterval(() => { void poll(); }, 1500); },
    stop() { active = false; clearInterval(timer); timer = undefined; },
    navigate(view: TeacherView, group?: number, focusStudent?:string) {
      if (state.navigation.at(-1) === view) return;
      update({ focusStudent:focusStudent ?? null, navigation: [...state.navigation, view], ...(view === 'group' ? { group: group ?? null } : {}), ...(view === 'writing' ? { writingGroup: group ?? null } : {}), navigationRevision: state.navigationRevision + 1, returnTo: null });
      if (view === 'writing') void writingAction('load');
    },
    back() {
      if (state.navigation.length < 2) return;
      const current = state.navigation.at(-1);
      const returnTo = current === 'group' ? `[data-live-group="${state.group}"]` : `[data-teacher-view="${current}"]`;
      update({ navigation: state.navigation.slice(0, -1), navigationRevision: state.navigationRevision + 1, returnTo });
    },
    create(episode: WorkId, groups: number) { return send({ kind: 'create', path: '/api/classes', body: { episode, role: workRoles[episode], groups, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, reflectionForm: ensembleReflectionForm, teacherKey: newHostKey(), requestId: newLocalId() } }); },
    async recover(code: string, key: string) { try { await send({ kind: 'recover', path: `/api/classes/${classCode(code)}/teacher`, body: { teacherKey: key, requestId: newLocalId() } }); } catch (error) { update({ error: errorMessage(error) }); } },
    command(command: Command) {
      if (command.type === 'close' && !confirm('진행 중인 활동도 마칩니다. 수업을 마칠까요?')) return;
      const credentials = state.session.credentials;
      if (credentials) return send({ kind: 'command', path: `/api/classes/${credentials.code}/commands`, body: { ...command, requestId: newLocalId() } });
    },
    // Teacher test mode: fills one group's empty seats. Not kept as a pending request, since sending it
    // again with a new id changes nothing once the group is full.
    async fillTest(group: number) {
      const credentials = state.session.credentials;
      if (!credentials || state.busy || state.session.pending) return;
      mutation++;
      update({ busy: true, error: '' });
      try {
        const raw = await request(`/api/classes/${credentials.code}/commands`, { type: 'test-students', group, requestId: newLocalId() }), result = parseResult(raw);
        if (state.session.credentials === credentials && result.snapshot) update({ snapshot: result.snapshot, test: parseTestMode(object(object(raw).snapshot).test) });
      } catch (error) { update({ error: errorMessage(error) }); }
      finally { update({ busy: false }); }
    },
    feedbackDraft(record: Writing['records'][number]) {
      const d = object(feedback.entry(record));
      return {text: text(d.text), exchangeId: typeof d.exchangeId === 'string' ? d.exchangeId : '', message: typeof d.message === 'string' ? d.message : '',
        busy: d.busy === true, pending: Boolean(d.pending), changed: feedback.changed(d, record)};
    },
    async saveObservation(target: ObservationTarget, index:number, checked:boolean) {
      const session = state.session.credentials;
      if (!session) throw new Error('수업을 다시 열어 주세요.');
      const result = await request(`/api/classes/${session.code}/writing/observations`, {
        round:target.round, participant:target.participant, writingRevision:target.revision, index, checked
      }, session.token);
      const mask = observationMarks(object(result)).observationMask;
      if (state.session.credentials !== session) return;
      const row = state.writing?.records.find(r => r.round === target.round && r.participant === target.participant && r.revision === target.revision);
      if (row) { row.observationMask = mask; update({}); }
    },
    feedbackExchange(key: string, id: string) { feedback.selectExchange(key, id); },
    feedbackWrite(key: string, value: string) { feedback.write(key, value); update({}); },
    feedbackComposition(active: boolean) { feedback.composing = active; },
    feedbackReview(key: string) { feedback.review(key); },
    feedbackSend(key: string) { return feedback.send(key); },
    notify(error: string) { update({ error }); },
    async readingSupport(record: Pick<Writing['records'][number],'round'|'participant'>, body: Record<string,unknown>) {
      const creds=state.session.credentials;
      if (!creds || state.offline || state.busy || state.session.pending) throw new Error('연결을 확인하고 다시 보내 주세요.');
      mutation++;
      update({busy:true});
      try {
        await request('/api/classes/'+creds.code+'/reading-support',{...body,round:record.round,participant:record.participant},creds.token);
        const writing=parseWriting(await request('/api/classes/'+creds.code+'/writing',undefined,creds.token));
        if (state.session.credentials===creds) update({writing});
      } finally {update({busy:false}); void poll();}
    },
    retry: () => send(), refresh: poll, writingAction,
    newClass() { if (state.busy || state.session.pending) return; remember({ credentials: null, pending: null }); update({ checkedAt:0,offline:false,focusStudent:null,snapshot: null, test: null, writing: null, recovery: null, group: null, writingGroup: null, navigation: ['home', 'before'], navigationRevision: state.navigationRevision + 1, returnTo: null }); },
  };
}
export type TeacherStore = ReturnType<typeof createTeacherStore>;
