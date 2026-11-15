import { TeacherFeedback } from './teacher-feedback.js';
import { lessonSequence } from './lesson-sequence.js';
import { thoughtChanges, discussionChanges } from './reading-support.js';
import { readingWritingVersion } from './class-writing-policy.js';
import { roleActivityInfo } from './role-activity-info.js';
import { dialogueActivity, isDialogueActivity, dialogueForRole, dialogueDefinitionFor, rosterVersion } from './dialogue-activity.js';
import { readingActivity, isReadingActivity } from './reading-activity.js';
import { episodes, getEpisode, roleFor } from './episode-registry.js';
const root = document.querySelector('#classroom'), status = document.querySelector('#class-status');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const key = 'iyagi-teacher-class-v1';
// Collected writing shown on this screen belongs to one class and one teacher token. A new class,
// a recovery elsewhere (this token retired) or leaving the class drops it.
let writingView = null;
const writingKey = () => session ? `${session.code}:${session.token}` : '';
const teacherFeedback = new TeacherFeedback({ root, context: () => session && !revoked ? { key: writingKey(), code: session.code } : null, records: () => writingView?.key === writingKey() ? writingView.value?.records || [] : [], request, render });
function writingPanel() {
  if (!writingView || writingView.key !== writingKey() || revoked) { writingView = null; return ''; }
  const problem = writingView.error ? `<p class="problem" role="alert">${escape(writingView.error)}</p>` : '';
  const value = writingView.value; if (!value) return problem || '<p role="status">학생 글을 불러오고 있어요.</p>';
  if (value.deleted) return '<p role="status">서버 수집 글을 지웠습니다.</p><p class="small">학생 기기에 남은 글은 지우지 않았습니다.</p>';
  const text = v => v ? escape(v) : '글로 남기지 않음';
  return `${problem}<p>제출 ${value.records.length}건 · 보관 종료 ${escape(new Date(value.expiresAt).toLocaleDateString('ko-KR'))}</p><button id="writing-download-text">읽기 쉬운 글 내려받기 (TXT)</button><button id="writing-download">분석용 자료 내려받기 (JSON)</button><p class="small">내려받은 글은 학생이 제출한 그대로예요. 점수나 성취 판정이 아니에요.</p>${state?.closed ? '<button id="writing-delete">서버 수집 글 지우기</button>' : '<p class="small">서버 수집 글은 수업을 마친 뒤 지울 수 있습니다.</p>'}${value.records.map(r => `<details id="writing-${escape(r.round)}-${escape(r.participant)}"><summary>${r.group}모둠 ${escape(r.nickname)} · 제출 ${r.revision}회</summary>${state?.writingVersion === readingWritingVersion ? '' : `<h3>직접 쓴 대사</h3>${r.speeches.length ? r.speeches.map(v => `<p>${escape(v.text)}</p><p class="small">고른 뜻: ${escape(v.meaning)} · 들은 대답: ${escape(v.response)}</p>`).join('') : '<p>직접 쓴 대사 없음</p>'}`}<h3>원작과 연결한 감상</h3>${r.reflections.length ? r.reflections.map(v => `<p>${escape(v.title)}</p><p>${text(v.text)}</p>${v.mark ? `<blockquote>표시한 말 · ${escape(v.mark.text)}</blockquote>` : ''}${v.change ? `<p>원작을 읽고 · ${escape(thoughtChanges[v.change])}</p>` : ''}${v.discussionChange ? `<p>토의 뒤 · ${escape(discussionChanges[v.discussionChange])}</p>` : ''}${v.discussionReason ? `<p>토의 뒤 판단한 까닭 · ${text(v.discussionReason)}</p>` : ''}${v.source ? `<details><summary>함께 제출한 근거 대목</summary>${v.source.blocks ? v.source.blocks.map(b => `<p class="small">${escape(b.label)}</p><p>${escape(b.text)}</p>`).join('') : `<p class="small">${escape(v.source.label)}</p><p>${escape(v.source.text)}</p>`}</details>` : ''}` ).join('') : '<p>제출한 감상 없음</p>'}${r.history?.length ? `<h3>앞서 제출한 글 ${r.history.length}개</h3>${r.history.map(h => `<p class="small">${h.revision}회째 제출</p>${h.reflections.map(v => `<p>${text(v.text)}</p>${v.mark ? `<blockquote>표시한 말 · ${escape(v.mark.text)}</blockquote>` : ''}${v.change ? `<p>원작을 읽고 · ${escape(thoughtChanges[v.change])}</p>` : ''}${v.discussionChange ? `<p>토의 뒤 · ${escape(discussionChanges[v.discussionChange])}</p>` : ''}${v.discussionReason ? `<p>토의 뒤 판단한 까닭 · ${text(v.discussionReason)}</p>` : ''}`).join('')}${h.speeches.map(v => `<p class="small">대사: ${escape(v.text)}</p>`).join('')}`).join('')}` : ''}${teacherFeedback.form(r)}</details>`).join('')}`;
}
const stageNotice = document.createElement('p'); stageNotice.className = 'sr-only'; stageNotice.id = 'class-stage-notice'; stageNotice.setAttribute('role', 'status'); stageNotice.setAttribute('aria-live', 'polite'); root.before(stageNotice);
let priorStages = {}, priorCode = null;
let saved; try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
// The teacher key lets a new tab or device take the class back. It lives in this tab's
// session and on paper, never in a link or on a student's screen.
const keyAlphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', keyPattern = /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;
function newTeacherKey() {
  const chars = [];
  while (chars.length < 12) { const [n] = crypto.getRandomValues(new Uint8Array(1)); if (n < 248) chars.push(keyAlphabet[n % 31]); }
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8).join('')}`;
}
let session = saved?.session && /^\d{6}$/.test(saved.session.code) && /^[a-f0-9]{64}$/.test(saved.session.token) ? { code: saved.session.code, token: saved.session.token, ...(keyPattern.test(saved.session.teacherKey) ? { teacherKey: saved.session.teacherKey } : {}) } : null;
let pending = saved?.pending?.body?.requestId ? saved.pending : null;
let state = null, busy = false, polling = false, error = '', unavailable = false, recovery = null, revoked = false;
// The setup screen shows either the new-class form or the take-back form, one at a time.
// #reclaim is its own page, so Back returns to the new-class form.
let reclaiming = Boolean(pending?.path?.endsWith('/teacher')) || (location.hash === '#reclaim' && !session), reclaimCode = pending?.path?.endsWith('/teacher') ? pending.path.split('/')[3] : '';
const leaveReclaim = () => { if (location.hash === '#reclaim') history.replaceState(null, '', location.pathname + location.search); };
let draft = pending?.path === '/api/classes' ? { episode: pending.body.episode, role: pending.body.role, groups: pending.body.groups, activityVersion: pending.body.activityVersion } : { episode: episodes[0].id, role: episodes[0].roles[0].id, groups: 6 };
function remember() { try { sessionStorage.setItem(key, JSON.stringify({ session, pending })); } catch { status.textContent = '이 기기에서 수업을 기억하지 못해요. 이 탭을 열어 두세요.'; } }
async function request(path, body) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(path, { method: body ? 'POST' : 'GET', signal: controller.signal, cache: 'no-store', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(session ? { Authorization: `Bearer ${session.token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const value = await response.json();
    if (!response.ok) throw Object.assign(new Error(value.message), { status: response.status });
    return value;
  } finally { clearTimeout(timer); }
}
// Progress is counted against the students taking part: four, or three when the teacher decided so.
const size = g => g.participation?.count ?? 4;
const groupActions = (g, disabled) => `<div class="group-actions"><button data-class-command="${g.paused ? 'resume' : 'pause'}" data-group="${g.number}" ${disabled}>${g.paused ? '이 모둠 계속하기' : '이 모둠 잠시 멈추기'}</button><button data-class-command="close" data-group="${g.number}" ${disabled}>이 모둠 마치기</button></div>`;
// New gildong classes: counts and the names still to finish, never what anyone chose.
function dialogueGroup(g, disabled) {
  const c = g.counts, n = size(g), progress = { first: `${c.first}/${n}명 첫 판단`, discuss: `${c.discussed}/${n}명 토의 마침`, final: `${c.final}/${n}명 다시 판단`, branch: `${c.ended}/${n}명 끝까지 · ${c.read}/${n}명 다 읽음`, compare: `${c.compared}/${n}명 비교 마침`, wrap: `${c.done}/${n}명 마무리` }[g.stage] || '';
  return `<p class="small">${progress}</p>${g.waiting?.length ? `<p class="small">기다리는 학생 · ${g.waiting.map(escape).join('、')}</p>` : ''}${groupActions(g, disabled)}<p class="small">${g.rosterVersion ? '돌아오지 못한 학생은 먼저 복구코드를 주세요. 어려우면 그 학생을 이번 활동에서 빼고 남은 학생과 이어 가거나, 이 모둠만 마칠 수 있어요.' : '돌아오지 못한 학생은 먼저 복구코드를 주세요. 복구가 어려우면 이 모둠만 마칠 수 있어요.'}</p>`;
}
// Roster edition classes (class-roster-v1): a teacher-decided start with three, and continuing without a
// student who left. Nothing is chosen in anyone's place, so the card says what happens to that seat.
function rosterLobby(g, disabled) {
  if (!g.rosterVersion || g.phase !== 'lobby') return g.phase === 'lobby' && g.players.length < 4 ? `<p class="small">${4 - g.players.length}명 더 들어오면 함께 시작합니다.</p>` : '';
  if (g.players.length === 3) return `<div class="roster-three"><p class="small">기본은 4명입니다. 오늘 이 모둠이 3명이면 3명으로 시작할 수 있어요. 시작한 뒤에는 이 모둠에 새 학생이 들어올 수 없어요.</p><button data-class-command="start-three" data-group="${g.number}" data-players="${g.players.map(p => escape(p.id)).join(',')}" ${disabled || (!g.canStartThree ? 'disabled' : '')}>3명으로 시작</button>${g.canStartThree ? '' : '<p class="small">세 명 모두 준비하고 연결되면 누를 수 있어요.</p>'}</div>`;
  if (g.players.length && g.players.length < 3) return `<div class="roster-alternatives"><p class="small">${g.players.length}명으로는 시작할 수 없어요. 3명 이상이어야 서로의 까닭을 듣고 비교할 수 있어요.</p><ul class="small"><li>다른 모둠에 빈자리가 있으면, 학생이 ‘함께 하기’ 화면에서 방을 나간 뒤 같은 수업 코드로 그 모둠을 골라 참가합니다.</li><li>함께할 모둠이 없으면 혼자 하기로 같은 작품을 읽게 합니다.</li><li>시작하지 않은 모둠은 수업을 마칠 때 함께 끝납니다.</li></ul></div>`;
  return g.players.length < 4 ? `<p class="small">${4 - g.players.length}명 더 들어오면 함께 시작합니다.</p>` : '';
}
function rosterPlaying(g, labels) {
  const p = g.participation; if (!g.rosterVersion || !p) return '';
  const start = p.startedWith?.decision === 'teacher-three' ? ' · 선생님이 3명으로 시작' : '';
  return `<p class="small" data-roster-summary>참여 ${p.count}명${p.excluded.length ? ` · 빠짐 ${p.excluded.length}명` : ''}${start}</p>${p.excluded.length ? `<p class="small">빠진 학생의 선택은 프로그램이 대신 정하지 않습니다. 남은 ${p.count}명이 모두 마치면 다음 단계로 갑니다.</p>` : ''}`;
}
function memberLine(g, p, labels) {
  const out = g.participation?.excluded.find(x => x.id === p.id);
  if (out) return `${escape(p.nickname)} · 빠짐(${escape(labels[out.stage] || out.stage)} 단계에서) · ${p.connected ? '다시 연결됨 · 이번 활동은 읽기만 해요' : '연결 끊김'}`;
  return `${escape(p.nickname)} · ${!p.connected ? '연결 끊김' : g.phase === 'lobby' ? p.ready ? '준비됨' : '준비 전' : '참가 중'}`;
}
function connectionHelp(g, disabled) {
  const out = id => g.participation?.excluded.find(x => x.id === id);
  const lost = g.players.filter(p => !p.connected && !out(p.id)), back = (g.participation?.excluded || []).filter(x => x.readmittable);
  if (!lost.length && !back.length) return '';
  const exclude = p => g.rosterVersion && g.phase === 'playing' ? g.participation?.canExclude ? `<button data-class-command="exclude" data-group="${g.number}" data-player="${p.id}" ${disabled}>이번 활동에서 빼기</button>` : '<span class="small">남는 학생이 3명보다 적어 뺄 수 없어요. 복구코드를 주거나 이 모둠을 마쳐 주세요.</span>' : '';
  return `<details id="help-${g.number}"><summary>연결 도움</summary>${lost.map(p => `<p>${escape(p.nickname)} <button data-class-command="${g.phase === 'lobby' ? 'remove' : 'recover'}" data-group="${g.number}" data-player="${p.id}" ${disabled}>${g.phase === 'lobby' ? '빈자리로 바꾸기' : '복구코드 받기'}</button>${exclude(p)}</p>`).join('')}${back.map(x => `<p>${escape(x.nickname)} · 아직 같은 단계예요 <button data-class-command="readmit" data-group="${g.number}" data-player="${x.id}" ${disabled}>다시 넣기</button></p>`).join('')}${g.rosterVersion && g.phase === 'playing' ? '<p class="small">빼면 그 학생은 이번 활동에서 읽기만 해요. 단계가 넘어간 뒤에는 다시 넣지 않아요. 그 학생이 지난 단계에서 할 일을 프로그램이 대신 채우지 않기 때문이에요.</p>' : ''}</details>`;
}
function render() {
  if (teacherFeedback.composing && !revoked) return;
  teacherFeedback.sync();
  root.classList.toggle('class-setup', !session);
  const focusButton = document.activeElement?.closest('[data-class-command]');
  const focusCommand = focusButton && { type: focusButton.dataset.classCommand, group: focusButton.dataset.group, player: focusButton.dataset.player };
  const editing = document.activeElement?.matches('[data-feedback-text]') ? { id: document.activeElement.id, start: document.activeElement.selectionStart, end: document.activeElement.selectionEnd } : null;
  const focused = document.activeElement?.id, opened = [...root.querySelectorAll('details[open]')].map(d => d.id);
  const feedback = `${error ? `<p class="problem" role="alert">${escape(error)}</p>` : ''}${pending ? '<button id="class-retry">같은 요청 다시 전하기</button>' : ''}${revoked && session ? '<button id="class-forget">이 화면에서 수업 놓기</button>' : ''}`;
  if (!session) {
    const episode = getEpisode(draft.episode);
    const requestedActivity = pending?.path === '/api/classes' ? pending.body : null;
    const dialogue = requestedActivity ? dialogueDefinitionFor(requestedActivity) : dialogueForRole(episode.id, draft.role);
    const reading = isReadingActivity(requestedActivity);
    const locked = busy || pending;
    if (reclaiming) {
      root.innerHTML = `<header class="setup-heading"><h1>열어 둔 수업 이어받기</h1></header>${feedback}
      <form id="teacher-reclaim-form"><p>수업을 연 탭이나 기기를 잃었을 때 씁니다. 학생의 자리와 진행은 그대로 남습니다. 이어받으면 이전 교사 화면은 더 쓸 수 없습니다.</p>
        <fieldset class="reclaim-fields" ${locked ? 'disabled' : ''}><label for="reclaim-code">수업 코드</label><input id="reclaim-code" name="code" inputmode="numeric" autocomplete="off" pattern="\\d{6}" maxlength="6" required value="${escape(reclaimCode)}">
        <label for="reclaim-key">교사 복구 열쇠</label><input id="reclaim-key" name="teacherKey" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" required placeholder="ABCD-EFGH-JKMN">
        <button type="submit" class="primary">수업 이어받기</button></fieldset>
      </form><p class="reclaim-back">${locked ? '<span aria-disabled="true">새 수업 준비로 돌아가기</span>' : '<a id="reclaim-cancel" href="#">새 수업 준비로 돌아가기</a>'}</p>`;
      return finishRender(opened, focused, focusCommand);
    }
    root.innerHTML = `<header class="setup-heading"><h1>수업 준비</h1></header>${feedback}
    <form id="teacher-create">
      <fieldset class="work-index" ${locked ? 'disabled' : ''}><legend>함께 읽을 작품</legend>
        ${episodes.map(e => `<label class="work-index-row" for="teacher-work-${e.id}"><input id="teacher-work-${e.id}" type="radio" name="episode" value="${e.id}" ${e.id === episode.id ? 'checked' : ''}><span class="work-index-title">${escape(e.title)}</span></label>`).join('')}
      </fieldset>
      <section class="lesson-options" aria-labelledby="lesson-work-title"><h2 id="lesson-work-title">${escape(episode.title)}</h2>
        <fieldset class="teacher-roles" aria-describedby="lesson-scope" ${locked ? 'disabled' : ''}><legend>함께 될 인물</legend><div class="teacher-role-list">${episode.roles.map(r => `<label for="teacher-role-${r.id}"><input id="teacher-role-${r.id}" name="role" type="radio" value="${r.id}" ${r.id === draft.role ? 'checked' : ''}><span>${escape(r.name)}</span></label>`).join('')}</div></fieldset>
      </section>
      <div class="lesson-notes"><p class="small" id="lesson-scope" data-lesson-scope>${reading ? '<strong>제비로 읽는 두 번의 부탁</strong>' : dialogue ? `<strong>수업 장면 · ${escape(dialogue.work.title)}</strong><br>${escape(dialogue.work.location)}` : escape(roleActivityInfo(episode.id, draft.role, { shared: true }).situation)}</p><p class="small" data-role-format>${reading ? '앞서 요청한 심화 읽기 수업을 같은 판본으로 다시 엽니다.' : escape(dialogue ? roleActivityInfo(episode.id, draft.role).label : roleActivityInfo(episode.id, draft.role, { shared: true }).label)}</p>${dialogue ? `<p class="small" data-lesson-description>${escape(dialogue.labels.lesson)}${dialogue.activityVersion === 'prince-dialogue-v2' ? ' 왕자가 처음 부탁하는 밤을 다뤄요. 혼자 하기의 세 밤 전체를 진행하지는 않아요.' : ''}${dialogue.activityVersion === 'gildong-dialogue-v1' ? ' 아버지 앞 대화를 다뤄요. 혼자 하기의 떠나는 날과 하직 장면은 진행하지 않아요.' : ''}</p>` : ''}</div>
      <div class="group-count"><label for="teacher-groups">모둠 수</label><div class="group-count-controls"><button id="groups-less" type="button" aria-label="모둠 하나 줄이기" ${locked || draft.groups <= 1 ? 'disabled' : ''}>−</button><input id="teacher-groups" name="groups" type="number" min="1" max="10" value="${draft.groups}" required aria-describedby="group-capacity" ${locked ? 'disabled' : ''}><button id="groups-more" type="button" aria-label="모둠 하나 늘리기" ${locked || draft.groups >= 10 ? 'disabled' : ''}>+</button><span>모둠</span></div><p id="group-capacity">한 모둠 4명 · 총 ${draft.groups * 4}명</p></div>
      <footer class="setup-footer"><p>제출 글은 교사가 확인하며 30일 보관합니다. 학생들은 수업 코드 하나로 참가합니다.</p><div class="setup-actions">${locked ? '<span class="reclaim-link" aria-disabled="true">열어 둔 수업 이어받기</span>' : '<a class="reclaim-link" id="reclaim-open" href="#reclaim">열어 둔 수업 이어받기</a>'}<button type="submit" class="primary" ${locked ? 'disabled' : ''}>수업 열기 <span aria-hidden="true">→</span></button></div></footer>
    </form>`;
  } else if (!state) root.innerHTML = `<h1>수업을 불러오고 있어요</h1>${feedback}${unavailable ? '<button id="class-forget">새 수업 준비</button>' : '<button id="class-refresh">다시 연결</button>'}`;
  else {
    const episode = getEpisode(state.episode), ready = state.groups.filter(g => g.canStart).length;
    const labels = { lobby: '준비 중', first: '첫 선택', discuss: '함께 이야기', final: '다시 선택', branch: '내 결과 읽기', compare: '결과 비교', wrap: isReadingActivity(state) ? '읽기 마침' : '원작과 내 생각', reading: '각자 읽기·두 번째 부탁', original: '원작과 내 생각', closed: '종료' };
    const stages = Object.fromEntries(state.groups.map(g => [g.number, g.phase === 'closed' ? 'closed' : g.stage]));
    if (priorCode === state.code) { const changed = Object.entries(stages).filter(([number, stage]) => priorStages[number] !== stage).map(([number, stage]) => `${number}모둠 · ${labels[stage]}`); if (changed.length) stageNotice.textContent = changed.join(' / '); }
    else stageNotice.textContent = '';
    priorStages = stages; priorCode = state.code;
    const disabled = busy || pending || unavailable ? 'disabled' : '';
    root.innerHTML = `<header class="class-banner"><div><p class="eyebrow">${state.closed ? '마친 수업' : '함께 읽는 수업'} · ${escape(roleFor(state.episode, state.role).name)}</p><h1>${escape(episode.title)}</h1><p class="small">${state.groups.reduce((n,g) => n + g.players.length, 0)}명 참가 · ${state.groups.length}모둠</p></div><div><span class="small">학생에게 알려 줄 수업 코드</span><div class="join-code">${state.code}</div><button id="class-copy">참가 링크 복사</button></div></header>${feedback}
    ${recovery ? `<section class="recovery" role="status">${recovery.group}모둠 ${escape(recovery.nickname)} · 5분 안에 사용<p>방 코드 <strong>${recovery.room}</strong> / 복구코드 <strong>${recovery.code}</strong></p><p class="small">학생 화면에서 ‘함께 하기’ → ‘복구코드로 이어하기’로 들어갑니다. 수업 코드 대신 위의 모둠 방 코드를 알려 주세요.</p><button id="hide-class-recovery">닫기</button></section>` : ''}
    ${session.teacherKey ? `<details id="teacher-key" class="teacher-key"><summary>교사 복구 열쇠 · 적어 두세요 (학생에게 보이지 않게)</summary><p class="teacher-key-value" data-teacher-key>${escape(session.teacherKey)}</p><p class="small">이 화면을 잃으면 다른 탭이나 기기의 수업 준비 화면에서 ‘열어 둔 수업 이어받기’에 수업 코드와 이 열쇠를 넣습니다. 화면을 띄워 보여 줄 때는 접어 두세요.</p><button id="teacher-key-copy">열쇠 복사</button></details>` : '<p class="small" data-teacher-key-missing>이 수업은 복구 열쇠 없이 열렸어요. 이 탭을 닫지 마세요.</p>'}
    ${state.writingVersion ? `<p class="small">학생이 제출한 글을 교사만 확인합니다. 수업을 연 날부터 30일 보관하며, 아래에서 내려받고 삭제할 수 있습니다.</p><section id="teacher-writing"><button id="writing-load">${writingView?.value ? '학생 글 새로 불러오기' : '학생 글 보기'}</button><div id="writing-content">${writingPanel()}</div></section>` : ''}
    ${state.closed ? `<p>${state.writingVersion ? `학생이 제출한 글은 서버에 ${escape(new Date(state.retentionUntil).toLocaleDateString('ko-KR'))}까지 보관됩니다${state.writingDeleted ? '(지금은 지운 상태)' : ''}. 제출하지 않은 글과 쓰던 글은 각 학생 기기에만 남습니다.` : '개인 기록은 각 학생 기기에 남습니다.'} 탭을 닫아도 기기 글은 지워지지 않으니, 공용 기기라면 학생 화면에서 내려받기·지우기를 고르게 해 주세요.</p><button id="class-forget">다음 수업 준비</button>` : `<div class="class-actions"><button class="primary" data-class-command="start" ${disabled || (!ready ? 'disabled' : '')}>준비된 ${ready}모둠 시작</button><button data-class-command="pause" ${disabled}>전체 잠시 멈추기</button><button data-class-command="resume" ${disabled}>멈춘 모둠 계속하기</button></div>`}
    ${isDialogueActivity(state) ? `<details id="dialogue-teacher-guide"><summary>발문·관찰 안내</summary><p data-guide-moment="first">첫 판단 뒤: “${escape(dialogueDefinitionFor(state).labels.prompt)}” 한 번만 물어보세요.</p><p data-guide-moment="compare">원작 비교 때: “${escape(dialogueDefinitionFor(state).labels.comparePrompt)}”</p><p data-guide-moment="reply">반응을 읽은 뒤: “상대가 알게 된 것은 무엇이고, 아직 모르는 것은 무엇일까?”</p><p>같은 선택도 까닭이 다를 수 있습니다. 토의 뒤 선택을 유지해도 괜찮습니다. 갈래를 다 읽으면 친구가 들은 말과 원작의 공통 대목을 비교합니다.</p><p>${state.writingVersion ? '학생이 제출한 글은 이 수업의 교사가 확인합니다. 제출하지 않은 초안은 학생 기기에 남습니다.' : '직접 쓴 글은 학생 기기에만 남습니다.'} 다른 기기로 복구하면 고른 행동부터 이어집니다. 완료 표시는 이해 점수가 아닙니다.</p></details>` : ''}${state.activityVersion === readingActivity ? `<details id="reading-teacher-guide"><summary>발문·관찰 안내</summary><ol><li>판단: “어느 대목 때문에 골랐니?” 다시 본 쪽과 자기 이유가 연결되는지 듣습니다.</li><li>토의: 앞에서 각자 겪은 일을 먼저 말하고 친구의 이유를 확인하게 합니다. 선택을 유지해도 설명이 깊어질 수 있습니다.</li><li>결과: 같은 결과면 각자의 까닭을 비교합니다. 일어난 일과 추측을 구별합니다.</li><li>원작: “제비는 무엇을 잃고 무엇을 지켰을까?” 또는 도시와 천사의 판단을 비교합니다. 필요하면 모둠이 한 질문을 정해 다른 해석을 나눕니다.</li></ol><p>한 번에 한 질문만 제시하세요. 말하기와 선택 쓰기 중 편한 방식을 씁니다. 모든 모둠을 동시에 평가하지 않고, 못 들은 수행은 미관찰로 남깁니다. 인물을 이해하는 것과 그 행동에 찬성하는 것은 다릅니다. ‘마침’은 이해 점수가 아닙니다.</p></details>` : ''}
    ${lessonSequence(state.episode)}
    <div class="class-groups">${state.groups.map(g => `<section class="class-group"><div class="group-heading"><h2>${g.number}모둠</h2><span class="group-stage">${g.paused && g.phase !== 'closed' ? '잠시 멈춤 · ' : ''}${labels[g.phase === 'closed' ? 'closed' : g.stage]}${g.stage === 'wrap' ? ` · ${g.counts.done}/${size(g)} 마무리` : ''}</span></div>${g.phase !== 'lobby' ? rosterPlaying(g, labels) : ''}<ul class="group-members">${g.players.map(p => `<li>${memberLine(g, p, labels)}${p.facilitator && !isReadingActivity(state) && !isDialogueActivity(state) ? ' · 쪽 넘김' : ''}</li>`).join('')}</ul>${isDialogueActivity(state) && g.phase === 'playing' ? dialogueGroup(g, disabled) : ''}${isReadingActivity(state) && g.phase === 'playing' ? `<p class="small">${g.stage === 'reading' ? `${g.initialCount}/${size(g)}명 첫 판단` : g.stage === 'discuss' ? `${g.counts.discussed}/${size(g)}명 토의 마침` : g.stage === 'final' ? `${g.counts.read}/${size(g)}명 결과 읽음` : g.stage === 'compare' ? `${g.counts.compared}/${size(g)}명 비교 마침` : `${g.counts.done}/${size(g)}명 마무리`}</p>${['discuss','compare'].includes(g.stage) ? `<button data-class-command="reading-advance" data-group="${g.number}" ${disabled || (!g.canAdvance ? 'disabled' : '')}>${g.stage === 'discuss' ? '다시 고르기 열기' : '원작 읽기 열기'}</button>` : ''}` : ''}${g.rosterVersion && !isDialogueActivity(state) && g.phase === 'playing' ? groupActions(g, disabled) : ''}${rosterLobby(g, disabled)}${!state.closed && g.phase !== 'closed' ? connectionHelp(g, disabled) : ''}</section>`).join('')}</div>
    <p class="small">${isDialogueActivity(state) ? `${state.rosterVersion ? '모둠 친구들이' : '네 명이'} 각자 판단하고, 서로의 까닭을 들은 뒤 다시 고릅니다. 각자 이야기를 다 읽으면 함께 비교합니다.` : isReadingActivity(state) ? '읽는 쪽은 각자 넘깁니다. 토의와 결과 비교를 마치면 다음 장을 열어 주세요.' : `각 모둠의 첫 참가자가 쪽을 넘깁니다.${state.rosterVersion ? ' 그 학생을 이번 활동에서 빼면 남은 학생에게 넘어갑니다.' : ''}`} ${state.writingVersion ? '제출한 글은 서버에 보관됩니다. 기기 글을 지워도 교사 수집본은 남습니다.' : '개인 생각과 메모는 교사 화면에 전송하지 않습니다.'} 탭을 닫아도 학생 글은 그 기기에 남습니다. 공용 기기에서는 마친 뒤 학생이 마침 화면이나 ‘내 기록’에서 글을 내려받거나 지울지 직접 고르게 해 주세요.</p>${state.closed ? '' : `<details id="class-ending"><summary>수업 마치기</summary><p>진행 중인 활동도 종료됩니다. 학생들이 마무리했는지 확인해 주세요.</p><button data-class-command="close" ${disabled}>수업 종료</button></details>`}`;
  }
  finishRender(opened, focused, focusCommand);
  if (editing) document.getElementById(editing.id)?.setSelectionRange(editing.start, editing.end);
}
function finishRender(opened, focused, focusCommand) {
  opened.forEach(id => { const el = document.getElementById(id); if (el) el.open = true; });
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  else if (focusCommand) [...root.querySelectorAll('[data-class-command]')].find(b => b.dataset.classCommand === focusCommand.type && b.dataset.group === focusCommand.group && b.dataset.player === focusCommand.player)?.focus({ preventScroll: true });
}
async function send(previous = null, body = null, path = null) {
  if (busy || (!previous && pending)) return;
  busy = true; error = '';
  pending = previous || { path: path || (session ? `/api/classes/${session.code}/commands` : '/api/classes'), body: { ...body, requestId: crypto.randomUUID() } }; remember(); render();
  try {
    const sent = pending, value = await request(sent.path, sent.body);
    // A new class keeps the key it was opened with; a recovery keeps the key that was typed.
    if (value.token) session = { code: value.snapshot.code, token: value.token, ...(keyPattern.test(sent.body.teacherKey) ? { teacherKey: sent.body.teacherKey } : {}) };
    state = value.snapshot; recovery = value.recovery || null; unavailable = false; revoked = false; reclaiming = false; leaveReclaim(); pending = null; remember();
  } catch (e) { error = e.status ? e.message : '연결이 끊겼습니다. 같은 요청을 다시 전해 주세요.'; if (e.status && e.status < 500) pending = null; remember(); }
  finally { busy = false; render(); }
}
async function poll() {
  if (!session || polling || busy) return; polling = true;
  const active = session;
  try {
    const value = await request(`/api/classes/${session.code}`); if (session !== active || busy || (state && value.snapshot.version < state.version)) return;
    const changed = JSON.stringify(state) !== JSON.stringify(value.snapshot) || error;
    state = value.snapshot; error = ''; unavailable = false;
    if (changed) render();
  } catch (e) { if (session !== active) return; const message = e.status ? e.message : '연결을 확인하고 있습니다.'; unavailable = true; const lost = e.status === 401; if (error !== message || revoked !== lost) { error = message; revoked = lost; render(); } }
  finally { polling = false; }
}
function updateGroupCount() {
  root.querySelector('#teacher-groups').value = draft.groups;
  root.querySelector('#group-capacity').textContent = `한 모둠 4명 · 총 ${draft.groups * 4}명`;
  root.querySelector('#groups-less').disabled = draft.groups <= 1;
  root.querySelector('#groups-more').disabled = draft.groups >= 10;
}
root.addEventListener('change', e => {
  if (e.target.name === 'episode') { draft.episode = e.target.value; draft.role = getEpisode(draft.episode).roles[0].id; delete draft.activityVersion; render(); }
  else if (e.target.name === 'role') { draft.role = e.target.value; delete draft.activityVersion; render(); }
  else if (e.target.name === 'activityVersion') draft.activityVersion = e.target.value || undefined;
  else if (e.target.id === 'teacher-groups' && e.target.validity.valid) { draft.groups = Number(e.target.value); updateGroupCount(); }
});
root.addEventListener('submit', e => { if (e.target.id !== 'teacher-create') return; e.preventDefault(); const data = new FormData(e.target); draft = { episode: String(data.get('episode')), role: String(data.get('role')), groups: Number(data.get('groups')), ...(data.get('activityVersion') ? { activityVersion: String(data.get('activityVersion')) } : {}) }; const dialogue = dialogueForRole(draft.episode, draft.role); if (dialogue) {draft.activityVersion = dialogue.activityVersion;draft.writingVersion='class-writing-v1';} else draft.writingVersion = readingWritingVersion; send(null, { ...draft, rosterVersion, teacherKey: newTeacherKey() }); });
root.addEventListener('submit', e => {
  if (e.target.id !== 'teacher-reclaim-form') return; e.preventDefault();
  const data = new FormData(e.target), code = String(data.get('code')).trim(); reclaimCode = code;
  const plain = String(data.get('teacherKey')).toUpperCase().replace(/[\s-]/g, '');
  const teacherKey = `${plain.slice(0, 4)}-${plain.slice(4, 8)}-${plain.slice(8)}`;
  if (!/^\d{6}$/.test(code) || !keyPattern.test(teacherKey)) { error = '수업 코드 6자리와 열쇠 12자를 확인해 주세요.'; render(); return; }
  send(null, { teacherKey }, `/api/classes/${code}/teacher`);
});
root.addEventListener('click', async e => {
  const button = e.target.closest('button'); if (!button || button.disabled) return;
  if (button.id === 'groups-less' || button.id === 'groups-more') {
    if (busy || pending) return;
    draft.groups = Math.max(1, Math.min(10, draft.groups + (button.id === 'groups-more' ? 1 : -1))); updateGroupCount();
  } else if (button.id === 'class-retry') send(pending);
  else if (button.id === 'class-refresh') poll();
  else if (button.id === 'class-forget') { session = null; state = null; pending = null; error = ''; revoked = false; unavailable = false; reclaiming = false; remember(); render(); }
  else if (button.id === 'teacher-key-copy') { try { await navigator.clipboard.writeText(session.teacherKey); status.textContent = '교사 복구 열쇠를 복사했습니다.'; } catch { status.textContent = '열쇠를 직접 적어 두세요.'; } }
  else if (button.id === 'hide-class-recovery') { recovery = null; render(); }
  else if (button.id === 'class-copy') {
    const link = new URL(`index.html#class:${state.code}`, location.href).href;
    try { await navigator.clipboard.writeText(link); status.textContent = '학생 참가 링크를 복사했습니다.'; } catch { status.textContent = `학생 참가 주소: ${link}`; }
  } else if (button.dataset.classCommand) {
    const type = button.dataset.classCommand;
    if (type === 'close' && !confirm(button.dataset.group ? `${button.dataset.group}모둠 활동을 마칠까요? 마치지 않은 학생은 미완료로 남아요.` : '이 수업의 모든 모둠 활동을 종료할까요?')) return;
    if (type === 'start-three' && !confirm(`${button.dataset.group}모둠을 3명으로 시작할까요? 시작한 뒤에는 이 모둠에 새 학생이 들어올 수 없어요.`)) return;
    if (type === 'exclude' && !confirm('이 학생을 이번 활동에서 뺄까요? 남은 학생끼리 이어 가고, 이 학생은 이번 활동을 읽기만 해요. 단계가 넘어가면 다시 넣을 수 없어요.')) return;
    send(null, { type, ...(button.dataset.group ? { group: Number(button.dataset.group), ...(type === 'start-three' ? { players: button.dataset.players.split(',') } : { player: button.dataset.player }) } : {}) });
  }
});
window.addEventListener('hashchange', () => {
  const next = location.hash === '#reclaim' && !session;
  if (next === reclaiming || busy || pending) return;
  reclaiming = next; error = ''; render();
  root.querySelector(reclaiming ? '#reclaim-code' : '#reclaim-open')?.focus();
});
render(); poll(); setInterval(poll, 1500);

root.addEventListener('click', async event => {
  const id = event.target.closest('button')?.id; if (!['writing-load', 'writing-download', 'writing-download-text', 'writing-delete'].includes(id) || !session || revoked || unavailable) return;
  const key = writingKey(), code = session.code;
  const save = (blob, name) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  // The readable copy is written by the server from its own edition data.
  if (id === 'writing-download-text') {
    try { const value = await request(`/api/classes/${code}/writing/text`); if (writingKey() === key) save(new Blob([value.text], { type: 'text/plain;charset=utf-8' }), value.filename); }
    catch (e) { if (writingKey() !== key) return; writingView = { ...writingView, key, error: e.status ? e.message : '연결이 끊겼습니다. 다시 눌러 주세요.' }; render(); }
    return;
  }
  if (id === 'writing-download') {
    if (writingView?.key !== key || !writingView.value) return;
    save(new Blob([JSON.stringify(writingView.value, null, 2)], { type: 'application/json;charset=utf-8' }), `수업-${code}-학생글.json`); return;
  }
  if (id === 'writing-delete' && !confirm('서버에 모은 이 수업의 학생 글을 모두 지울까요? 되돌릴 수 없습니다. 학생 기기의 글은 그대로 남습니다.')) return;
  writingView = { key, value: writingView?.key === key ? writingView.value : null }; render();
  try {
    if (id === 'writing-delete') await request(`/api/classes/${code}/writing/delete`, { requestId: crypto.randomUUID() });
    const value = await request(`/api/classes/${code}/writing`);
    if (writingKey() !== key) return;
    writingView = { key, value };
  } catch (e) { if (writingKey() !== key) return; writingView = { key, value: writingView?.key === key ? writingView.value : null, error: e.status ? e.message : '연결이 끊겼습니다. 다시 눌러 주세요.' }; }
  render();
});
