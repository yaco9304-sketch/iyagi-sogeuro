import { teacherDashboard, teacherViewLabels } from './teacher-dashboard.js';
import { ensembleWorks, ensembleVersion, ensembleWritingVersion } from './ensemble-content.js';
import { newHostKey } from './friend-host-key.js';

const sessionKey = 'iyagi-ensemble-teacher-v1';
const roles = { 'palace-draft-v4': 'rabbit', 'honggildong-v3': 'gildong', 'happy-prince-v1': 'prince-statue', 'everlasting-shirt-v1': 'shirt-changnam', 'emperor-clothes-v1': 'emperor-minister' };

export function mountTeacherWorkspace(root, { errorElement, studentBase = '' } = {}) {
  let teacher = {}, snapshot = null, writing = null, recovery = null;
  let navigation = ['home'];
  const fieldValues = new Map();
  let busy = false, polling = false, active = false, timer, previous = '';
  try { teacher = JSON.parse(sessionStorage.getItem(sessionKey)) || {}; } catch {}

  const message = text => { if (errorElement) errorElement.textContent = text; };
  function remember() {
    try { sessionStorage.setItem(sessionKey, JSON.stringify(teacher)); }
    catch { message('교사 복구 열쇠를 적어 두세요. 이 탭에 수업 정보를 보관하지 못했어요.'); }
  }
  function render() {
    for (const field of root.querySelectorAll('input,select,textarea')) fieldValues.set(field.id, field.value);
    const html = teacherDashboard({ works: ensembleWorks, teacher, snapshot, busy, writing, recovery, studentBase, navigation });
    if (html === previous) return;
    const focused = root.contains(document.activeElement) ? document.activeElement.id : null;
    const opened = [...root.querySelectorAll('details[open]')].map(e => e.id).filter(Boolean);
    root.innerHTML = html;
    previous = html;
    const modal = root.closest('#teacher-dialog');
    if (modal) modal.dataset.teacherView = navigation.at(-1);
    for (const [id, value] of fieldValues) {
      const field = [...root.querySelectorAll('input,select,textarea')].find(e => e.id === id);
      if (field) field.value = value;
    }
    for (const id of opened) {
      const detail = [...root.querySelectorAll('details')].find(e => e.id === id);
      if (detail) detail.open = true;
    }
    if (focused) [...root.querySelectorAll('[id]')].find(e => e.id === focused)?.focus({ preventScroll: true });
  }
  async function request(path, body, token = teacher.token) {
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(path, {
        method: body ? 'POST' : 'GET', signal: controller.signal, cache: 'no-store',
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const value = await response.json();
      if (!response.ok) { const error = new Error(value.message || '다시 전해 주세요.'); error.status = response.status; throw error; }
      return value;
    } catch (error) {
      if (error.name === 'AbortError' || error instanceof TypeError) throw new Error('서버 응답을 확인하지 못했어요. 잠시 뒤 다시 연결해 주세요.');
      throw error;
    } finally { clearTimeout(timeout); }
  }
  async function poll() {
    if (!active || !teacher.code || polling || busy) return;
    polling = true;
    const code = teacher.code;
    try {
      const result = await request(`/api/classes/${code}`);
      if (teacher.code !== code) return;
      snapshot = result.snapshot;
      if (active) render();
    } catch (error) { if (active && teacher.code === code) message(error.message); }
    finally { polling = false; }
  }
  async function send(path, body) {
    if (busy) return;
    busy = true; message('');
    if (!teacher.pending) teacher.pending = { path, body: { ...body, requestId: crypto.randomUUID() } };
    remember(); render();
    try {
      const pending = teacher.pending, result = await request(pending.path, pending.body);
      if (result.token) { teacher.code = result.snapshot.code; teacher.token = result.token; teacher.key = pending.body.teacherKey; }
      snapshot = result.snapshot || snapshot; recovery = result.recovery || null;
      if (result.token) navigation = ['home','before','prepare'];
      else if (pending.body.type === 'start') navigation = ['home','during','monitor'];
      else if (pending.body.type === 'close') navigation = ['home','after','writing'];
      if (result.deleted) writing = { deleted: true, records: [] };
      teacher.pending = null; remember();
    } catch (error) {
      message(error.message);
      if ([400, 403, 404, 409].includes(error.status)) { teacher.pending = null; remember(); }
    } finally { busy = false; render(); }
  }
  function download(value, filename) {
    const url = URL.createObjectURL(new Blob([typeof value === 'string' ? value : JSON.stringify(value, null, 2)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  root.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(event.target);
    if (event.target.id === 'create') await send('/api/classes', {
      episode: data.get('episode'), role: roles[data.get('episode')],
      groups: Number(data.get('groups')), activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, teacherKey: newHostKey(),
    });
    else if (event.target.id === 'recover-teacher') await send(`/api/classes/${data.get('class-code')}/teacher`, { teacherKey: data.get('teacher-key') });
  });
  root.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-teacher-back') || button.dataset.teacherView) {
      const leaving = navigation.at(-1);
      if (button.hasAttribute('data-teacher-back')) navigation.pop();
      else if (Object.hasOwn(teacherViewLabels, button.dataset.teacherView)) navigation.push(button.dataset.teacherView);
      render(); (root.closest('dialog') ? root : document.scrollingElement).scrollTop = 0;
      const target = button.hasAttribute('data-teacher-back') ? root.querySelector(`[data-teacher-view="${leaving}"]`) : null;
      (target || root.querySelector('#teacher-view-title'))?.focus({ preventScroll: true });
      return;
    }
    if (busy) return;
    try {
      if (button.dataset.command) {
        if (button.dataset.command === 'close' && !confirm('진행 중인 활동도 마칩니다. 수업을 마칠까요?')) return;
        await send(`/api/classes/${teacher.code}/commands`, { type: button.dataset.command,
          ...(button.dataset.group ? { group: Number(button.dataset.group) } : {}), ...(button.dataset.player ? { player: button.dataset.player } : {}) });
        return;
      }
      switch (button.dataset.do) {
        case 'teacher-retry': await send(); break;
        case 'teacher-refresh': await poll(); break;
        case 'teacher-new': teacher = {}; snapshot = writing = recovery = null; navigation = ['home','before','create']; remember(); render(); break;
        case 'writing-load': writing = await request(`/api/classes/${teacher.code}/writing`); render(); break;
        case 'writing-download': download(writing, `수업-${teacher.code}-글.json`); break;
        case 'writing-text': { const file = await request(`/api/classes/${teacher.code}/writing/text`); download(file.text, file.filename); break; }
        case 'writing-delete': if (confirm('서버에 모은 대사와 감상을 삭제할까요? 학생 기기의 초안은 남아요.')) await send(`/api/classes/${teacher.code}/writing/delete`, {}); break;
      }
    } catch (error) { message(error.message); }
  });
  render();
  return {
    start() { if (active) return; active = true; render(); poll(); timer = setInterval(poll, 1500); },
    stop() { active = false; clearInterval(timer); timer = null; },
  };
}
