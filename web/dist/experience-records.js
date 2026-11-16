import { editorialText } from './editorial-copy.js';
import {validFirstReading} from './first-reading.js';
// One storage boundary for the five dialogue experiences (토끼·길동·왕자·창남·신하).
// It follows the existing record stores: a version check, a recovery copy of
// unreadable data, and a save result that is never shown as success on failure.
export const experienceStorageKey = 'iyagi-experience-records-v1';
export const experienceRecoveryPrefix = `${experienceStorageKey}-recovery-`;
export const sharedDeviceNote = '같은 기기를 쓰는 다른 사람도 이 기록을 열 수 있어요.';
const kinds = ['tokki-experience', 'character-experience'];
const statuses = ['active', 'retried', 'finished'];
const lineKinds = ['mine', 'meaning', 'transition', 'reply'];
const textLimit = 5000;

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const text = (value, max = textLimit) => typeof value === 'string' && value.length <= max;
const plainObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);


function validSnapshot(s) {
  return plainObject(s) && ['workTitle', 'title', 'roleName'].every(key => text(s[key], 200)) &&
    (s.ending === null || text(s.ending)) &&
    Array.isArray(s.lines) && s.lines.length <= 400 && s.lines.every(line => plainObject(line) && lineKinds.includes(line.kind) && text(line.label, 200) && text(line.text)) &&
    Array.isArray(s.readings) && s.readings.length <= 20 && s.readings.every(r => plainObject(r) && ['title', 'label', 'text'].every(key => text(r[key])) && text(r.response, 1000) && (r.marked === undefined || text(r.marked)) && (r.thoughtChange === undefined || text(r.thoughtChange, 100)) && (r.thoughtBasis === undefined || text(r.thoughtBasis)) && (r.discussionChange === undefined || text(r.discussionChange, 100)) && (r.discussionReason === undefined || text(r.discussionReason, 1000))) &&
    (s.drafts === undefined || (Array.isArray(s.drafts) && s.drafts.length <= 20 && s.drafts.every(value => text(value, 2000))));
}

export function validExperienceRecord(r) {
  return plainObject(r) && text(r.id, 100) && r.id.length > 0 && kinds.includes(r.kind) && text(r.work, 100) && text(r.role, 100) && text(r.script, 200) &&
    (r.parentId === null || (text(r.parentId, 100) && r.parentId !== r.id)) && statuses.includes(r.status) &&
    Number.isFinite(r.createdAt) && Number.isFinite(r.updatedAt) && plainObject(r.attempt) && plainObject(r.ui) && (r.ui.firstReading === undefined || (validFirstReading(r.ui.firstReading) && r.ui.firstReading.key === `${r.work === 'tokki-palace' ? 'palace-draft-v4' : r.work}/${r.role}`)) &&
    (r.annotations === undefined || (plainObject(r.annotations) && Object.keys(r.annotations).length <= 20 && Object.values(r.annotations).every(a => plainObject(a) && Object.keys(a).every(k => ['mark', 'change', 'discussionChange', 'discussionReason'].includes(k)) && (a.discussionReason === undefined || text(a.discussionReason, 1000)) && (a.discussionChange === undefined || ['same', 'clearer', 'changed'].includes(a.discussionChange)) && (a.change === undefined || ['same', 'clearer', 'changed'].includes(a.change)) && (a.mark === undefined || (plainObject(a.mark) && ((Number.isInteger(a.mark.page) && a.mark.page >= 0 && Number.isInteger(a.mark.block) && a.mark.block >= 0) || (Number.isInteger(a.mark.turn) && a.mark.turn >= 0 && ['said', 'heard'].includes(a.mark.part)))))))) &&
    plainObject(r.responses) && Object.values(r.responses).every(value => text(value, 1000)) && validSnapshot(r.snapshot);
}

// The classroom key holds its own kind. The solo key validator above stays as it was,
// so an older cached page never meets a record kind it does not know under its key.
const classroomStatuses = ['active', 'finished', 'incomplete'], speechSources = ['authored', 'example', 'unknown'];
export function validClassroomDialogueRecord(r) {
  const c = r?.classroom;
  return plainObject(r) && r.kind === 'classroom-dialogue' && classroomStatuses.includes(r.status) && r.parentId === null &&
    validExperienceRecord({ ...r, kind: 'character-experience', status: 'active' }) &&
    plainObject(c) && ['instance', 'round', 'participant'].every(key => text(c[key], 100) && c[key].length > 0) &&
    (c.first === null || text(c.first, 100)) && (c.final === null || text(c.final, 100)) &&
    plainObject(r.speech) && Object.keys(r.speech).length <= 50 && Object.values(r.speech).every(value => plainObject(value) && speechSources.includes(value.source) && (value.text === undefined || text(value.text, 2000)));
}

// Keep valid unique records; parents that are not present become null.
function cleanCollection(value, validate = validExperienceRecord) {
  const seen = new Set();
  const records = (Array.isArray(value?.records) ? value.records : []).filter(item => {
    if (!validate(item) || seen.has(item.id)) return false;
    seen.add(item.id); return true;
  });
  return { records: linkParents(records), active: cleanActive(value?.active, records) };
}
function linkParents(records) {
  return records.map(item => item.parentId && !records.some(parent => parent.id === item.parentId && parent.work === item.work) ? { ...item, parentId: null } : item);
}
function cleanActive(active, records) {
  return Object.fromEntries(Object.entries(plainObject(active) ? active : {})
    .filter(([work, id]) => records.some(item => item.id === id && item.work === work && item.status === 'active')));
}
function exactCollection(value, validate) {
  if (!plainObject(value) || value.version !== 1 || !Array.isArray(value.records) || !plainObject(value.active)) return false;
  const clean = cleanCollection(value, validate);
  return JSON.stringify(clean.records) === JSON.stringify(value.records) && JSON.stringify(clean.active) === JSON.stringify(value.active);
}
// 'missing' | 'ok' | 'invalid' | 'unsupported'
function parse(raw, validate = validExperienceRecord) {
  if (raw === null) return { state: 'missing', value: { records: [], active: {} } };
  let value;
  try { value = JSON.parse(raw); } catch { return { state: 'invalid', value: cleanCollection(null, validate) }; }
  if (plainObject(value) && value.version !== undefined && value.version !== 1) return { state: 'unsupported' };
  return exactCollection(value, validate) ? { state: 'ok', value: { records: value.records, active: value.active } } : { state: 'invalid', value: cleanCollection(value, validate) };
}

// The localStorage getter itself may throw (SecurityError, e.g. some file:// or blocked-storage settings).
export function safeLocalStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export class ExperienceRecords {
  constructor(storage = safeLocalStorage(), { key = experienceStorageKey, validate = validExperienceRecord } = {}) {
    this.key = key; this.validate = validate;
    this.storage = storage; this.records = []; this.active = {};
    // ok | recovered | failed | preserve | unsupported
    this.mode = 'ok';
    this.touched = new Set(); this.removed = new Set(); this.activeChanges = {}; this.copiedRaw = null;
    if (!storage) { this.mode = 'failed'; return; }
    let raw;
    try { raw = storage.getItem(this.key); } catch { this.mode = 'failed'; return; }
    const result = parse(raw, this.validate);
    if (result.state === 'unsupported') { this.mode = 'unsupported'; return; }
    if (result.state === 'invalid') {
      if (!this.backup(raw)) { this.mode = 'preserve'; return; }
      this.records = result.value.records; this.active = result.value.active;
      try { this.write({ records: this.records, active: this.active }); this.mode = 'recovered'; } catch { this.mode = 'failed'; }
      return;
    }
    this.records = result.value.records; this.active = result.value.active;
  }
  // A copy counts only once it reads back, so a failed attempt is retried and a kept one is not repeated.
  backup(raw) {
    if (raw === this.copiedRaw) return true;
    try {
      const key = `${this.key}-recovery-${crypto.randomUUID()}`;
      this.storage.setItem(key, raw);
      if (this.storage.getItem(key) !== raw) return false;
      this.copiedRaw = raw;
      return true;
    } catch { return false; }
  }
  write(value) {
    const serialized = JSON.stringify({ version: 1, active: value.active, records: value.records });
    this.storage.setItem(this.key, serialized);
    if (this.storage.getItem(this.key) !== serialized) throw Error('not stored');
    return true;
  }
  get blocked() { return ['preserve', 'unsupported'].includes(this.mode); }
  get saved() { return ['ok', 'recovered'].includes(this.mode); }
  get(id) { return this.records.find(item => item.id === id) || null; }
  list() { return [...this.records].sort((a, b) => b.updatedAt - a.updatedAt); }
  activeFor(work) { return this.get(this.active[work]) || null; }
  children(id) { return this.records.filter(item => item.parentId === id); }
  // The record itself and its earlier attempts, oldest first.
  chain(id) {
    const result = [];
    for (let item = this.get(id); item && !result.includes(item); item = item.parentId ? this.get(item.parentId) : null) result.unshift(item);
    return result;
  }
  put(record, { active } = {}) {
    if (!this.validate(record)) throw Error('체험 기록 형식을 확인해 주세요.');
    const existing = this.get(record.id);
    const value = { ...existing, ...record, ui: { ...existing?.ui, ...record.ui }, createdAt: existing?.createdAt ?? record.createdAt, updatedAt: Math.max(Date.now(), (existing?.updatedAt || 0) + 1) };
    this.records = [...this.records.filter(item => item.id !== value.id), value];
    this.touched.add(value.id); this.removed.delete(value.id);
    if (active === true) this.setActiveLocal(value.work, value.id);
    if (active === false && this.active[value.work] === value.id) this.setActiveLocal(value.work, null);
    return this.save();
  }
  setActive(work, id) { this.setActiveLocal(work, id); return this.save(); }
  setActiveLocal(work, id) {
    this.activeChanges[work] = id;
    if (id) this.active = { ...this.active, [work]: id };
    else { const { [work]: _, ...rest } = this.active; this.active = rest; }
  }
  // True only when none of the ids is left in storage. On failure the memory view goes back to
  // what storage still holds, so a list never hides a record that a reload would show again.
  remove(ids) {
    const set = new Set(ids);
    const before = { records: this.records, active: this.active, touched: new Set(this.touched), removed: new Set(this.removed), activeChanges: { ...this.activeChanges }, mode: this.mode };
    // Children outside the removed set are kept and rewritten with parentId null.
    for (const item of this.records) if (!set.has(item.id) && set.has(item.parentId)) this.touched.add(item.id);
    this.records = linkParents(this.records.filter(item => !set.has(item.id)));
    for (const id of set) { this.removed.add(id); this.touched.delete(id); }
    for (const [work, id] of Object.entries(this.active)) if (set.has(id)) this.setActiveLocal(work, null);
    if (this.save()) return true;
    const left = this.storedIds([...set]);
    if (left && !left.length) return true;
    Object.assign(this, before);
    return false;
  }
  // Which of these ids storage holds now; null when storage cannot be read.
  storedIds(ids) {
    if (!this.storage || this.mode === 'unsupported') return null;
    try {
      const latest = parse(this.storage.getItem(this.key), this.validate);
      if (latest.state === 'unsupported') return null;
      return ids.filter(id => latest.value.records.some(item => item.id === id));
    } catch { return null; }
  }
  // Re-read before writing so another tab's attempts are kept, not overwritten.
  save() {
    if (this.blocked || !this.storage) { if (!this.storage) this.mode = 'failed'; return false; }
    try {
      const latest = parse(this.storage.getItem(this.key), this.validate);
      if (latest.state === 'unsupported') { this.mode = 'unsupported'; return false; }
      if (latest.state === 'invalid' && !this.backup(this.storage.getItem(this.key))) { this.mode = 'preserve'; return false; }
      const mine = new Map(this.records.filter(item => this.touched.has(item.id)).map(item => [item.id, item]));
      const records = linkParents([...latest.value.records.filter(item => !this.removed.has(item.id) && !mine.has(item.id)), ...mine.values()]);
      let active = { ...latest.value.active };
      for (const [work, id] of Object.entries(this.activeChanges)) {
        if (id) active[work] = id; else delete active[work];
      }
      active = cleanActive(active, records);
      this.write({ records, active });
      this.records = records; this.active = active;
      if (this.mode === 'failed') this.mode = 'ok';
      if (latest.state === 'invalid') this.mode = 'recovered';
      return true;
    } catch {
      this.mode = 'failed';
      return false;
    }
  }
}

let shared = null;
export const sharedExperienceRecords = () => (shared ||= new ExperienceRecords());

export function statusText(store) {
  return {
    recovered: '지난 체험 기록 일부를 열지 못해 원본 사본을 남겼어요.',
    failed: '이 기기에 보관하지 못했어요. 글을 내려받아 가져가세요.',
    preserve: '지난 체험 기록을 열지 못해 그대로 두었어요. 이번 글은 보관되지 않아요.',
    unsupported: '지원하지 않는 기록 형식이라 원본을 그대로 두었어요. 이번 글은 보관되지 않아요.',
  }[store?.mode] || '';
}
const actionButton = (action, label, extra = '') => `<button type="button" class="story-button" data-record-action="${action}" ${extra}>${label}</button>`;
export function saveStatusMarkup(store, { download = true } = {}) {
  const message = statusText(store);
  if (!message) return '';
  return `<div class="experience-save-status" data-experience-save="${store.mode}"><p role="status">${escape(message)}</p>${download && !store.saved ? actionButton('download-text', '글 내려받기') : ''}</div>`;
}
export function syncSaveStatus(root, store) {
  if (!store) return;
  const current = root.querySelector('[data-experience-save]');
  const next = saveStatusMarkup(store);
  if (current?.dataset.experienceSave === store.mode && next) return;
  if (!next) { current?.remove(); return; }
  if (current) current.outerHTML = next;
  else root.insertAdjacentHTML('afterbegin', next);
}

export function confirmMarkup(scope) {
  return `<div class="experience-confirm" data-record-confirm role="group" aria-label="지우기 확인"><p>${escape(scope)} 이 기기에서 지울까요? 지우면 되돌릴 수 없어요.</p>${actionButton('delete-confirm', '지우기')}${actionButton('delete-cancel', '취소')}</div>`;
}
// Closing the tab or window does not delete anything; only this button does.
export const closeKeepsNote = '창을 닫아도 이 기록은 지워지지 않아요. 지우려면 아래 단추를 눌러 주세요.';
export const deleteFailedText = '지우지 못했어요. 기록은 아직 이 기기에 남아 있어요.';
// Shown in place of the confirm row after a failed delete: what is left, a retry and a copy to take.
export function deleteFailedMarkup({ download = true } = {}) {
  return `<div class="experience-confirm" data-record-delete-failed role="alert"><p>${deleteFailedText} 다시 지우거나, 글을 내려받아 가져가세요.</p>${actionButton('delete-confirm', '다시 지우기')}${download ? actionButton('download-text', '글 내려받기') : ''}${actionButton('delete-cancel', '그대로 두기')}</div>`;
}

export function chooseMarkup({ kicker, restorable }) {
  return `<section class="palace-original experience-choose" data-experience-entry="choose"><p class="palace-kicker">${escape(kicker)}</p><h1 id="chapter-title" tabindex="-1">지난 활동이 이 기기에 남아 있어요</h1><p>${restorable ? '이어 하면 앞서 쓴 글이 다시 보여요.' : '이야기 원고가 바뀌어 이어 할 수 없어요. 지난 기록은 읽을 수 있어요.'}</p><p class="palace-write-note" data-shared-device-note>${sharedDeviceNote}</p><div class="experience-record-actions">${restorable ? actionButton('resume', '이어 하기') : actionButton('open-record', '지난 기록 읽기')}${actionButton('start-new', '새로 시작')}</div></section>`;
}

export function doneMarkup({ roleName, said, thoughts, store, stored, confirm, deleted, deleteFailed, scope }) {
  if (deleted) return `<section class="palace-original experience-done"><h1 id="chapter-title" tabindex="-1">이 기기에서 지웠어요</h1><p role="status" data-record-deleted>이 기기에서 지웠어요.</p><div class="experience-record-actions"><a class="story-button" href="#solo">책장으로</a></div></section>`;
  return `<section class="palace-original experience-done"><h1 id="chapter-title" tabindex="-1">활동을 마쳤어요</h1><p>${escape(roleName)} · 한 말 ${said}번 · 글로 남긴 생각 ${thoughts}개</p>${stored ? `<p class="palace-write-note" data-shared-device-note>${sharedDeviceNote} ${closeKeepsNote}</p>` : ''}<div class="experience-record-actions">${stored ? actionButton('open-record', '내 기록 보기') : ''}${actionButton('download-text', '글 내려받기')}${stored ? actionButton('delete-ask', '이 기기에서 지우기', `aria-expanded="${Boolean(confirm || deleteFailed)}"`) : ''}<a class="story-button" href="#solo">책장으로</a></div>${stored && deleteFailed ? deleteFailedMarkup({ download: false }) : stored && confirm ? confirmMarkup(scope) : ''}${saveStatusMarkup(store, { download: false })}</section>`;
}

export function statusLabel(record, restorable) {
  if (!restorable) return '이전 원고 · 읽기 전용';
  return statusNames[record.status];
}
const statusNames = { active: '진행 중', retried: '다시 해 본 앞 시도', finished: '마침', incomplete: '미완료' };

function transcript(snapshot) {
  return snapshot.lines.length ? `<ol class="experience-transcript">${snapshot.lines.map(line => `<li data-line="${line.kind}">${line.label ? `<span class="palace-speaker">${escape(line.label)}</span>` : ''}${escape(line.text)}</li>`).join('')}</ol>` : '<p>아직 한 말이 없어요.</p>';
}

export function recordViewMarkup(record, { restorable, resumable = restorable, confirm, deleteFailed, childCount, perspectiveEntry = '' }) {
  const s = record.snapshot;
  const scope = childCount ? '이 시도 하나만' : '이 기록을';
  const readings = s.readings.filter(r => r.response.trim() || r.marked || r.thoughtChange || r.discussionChange || r.discussionReason);
  return `<article class="experience-record" data-record-id="${escape(record.id)}" data-record-script="${restorable ? 'same' : 'changed'}"><header class="chapter-header"><p class="chapter-eyebrow">읽기 전용 · ${escape(s.workTitle)}</p><h1 id="chapter-title" tabindex="-1">${escape(s.roleName)}의 체험 기록</h1><p class="chapter-intro">${escape(s.title)} · ${escape(statusLabel(record, restorable))}</p></header>${perspectiveEntry}${restorable ? '' : '<p class="small-note" data-record-script-note>이야기 원고가 바뀌어 당시 문장으로만 읽어요.</p>'}<section><h2>내가 한 말과 들은 대답 · 가상 체험</h2>${transcript(s)}${s.drafts?.length ? `<p class="small-note">아직 전하지 않고 쓰던 말</p>${s.drafts.map(value => `<p class="user-text">${escape(value)}</p>`).join('')}` : ''}${s.ending ? `<p>${escape(s.ending)}</p>` : ''}</section><section><h2>원작 대목과 내 생각</h2>${readings.length ? readings.map(r => `<details class="reading-record" open><summary>${escape(r.title)}</summary><p class="small-note">${escape(editorialText(r.label))}</p><blockquote>${escape(editorialText(r.text))}</blockquote>${r.marked ? `<p class="user-text">표시한 말 · ${escape(r.marked)}</p>` : ''}${r.thoughtChange ? `${r.thoughtBasis ? `<p>체험에서 ‘${escape(r.thoughtBasis)}’를 고를 때 한 생각은, 원작을 읽고 나니</p>` : ''}<p>원작을 읽고 · ${escape(r.thoughtChange)}</p>` : ''}${r.discussionChange ? `<p>토의 뒤 · ${escape(r.discussionChange)}</p>` : ''}${r.discussionReason ? `<p class="user-text">토의 뒤 판단한 까닭 · ${escape(r.discussionReason)}</p>` : ''}${r.response ? `<p class="user-text">내가 쓴 생각 · ${escape(r.response)}</p>` : ''}</details>`).join('') : '<p>글로 남긴 생각이 없어요.</p>'}</section><p class="small-note" data-shared-device-note>${sharedDeviceNote} ${closeKeepsNote}</p><div class="chapter-actions">${resumable && record.status === 'active' ? actionButton('resume', '이어 하기') : ''}${actionButton('download-text', '글 내려받기')}${actionButton('delete-ask', '이 기기에서 지우기', `aria-expanded="${Boolean(confirm || deleteFailed)}"`)}<button type="button" class="story-button secondary" data-action="records">기록 목록</button></div>${deleteFailed ? deleteFailedMarkup({ download: false }) : confirm ? confirmMarkup(childCount ? `${scope}(다시 해 본 뒤 시도 ${childCount}개는 남아요)` : scope) : ''}</article>`;
}

export function recordText(record) {
  const s = record.snapshot;
  const lines = [`${s.workTitle} · 인물 체험 기록`, `인물: ${s.roleName}`, `장면: ${s.title}`, `상태: ${statusNames[record.status]}`, '',
    '내가 한 말과 들은 대답 · 가상 체험'];
  if (!s.lines.length) lines.push('아직 한 말이 없어요.');
  for (const line of s.lines) lines.push(line.label ? `${line.label}: ${line.text}` : line.text);
  if (s.drafts?.length) lines.push('', '아직 전하지 않고 쓰던 말', ...s.drafts);
  if (s.ending) lines.push('', `장면의 끝: ${s.ending}`);
  lines.push('', '원작 대목과 내 생각');
  for (const r of s.readings) lines.push('', `${r.title} · ${editorialText(r.label)}`, editorialText(r.text), ...(r.marked ? [`표시한 말: ${r.marked}`] : []), ...(r.thoughtChange ? [...(r.thoughtBasis ? [`생각을 비교한 기준: 체험에서 ‘${r.thoughtBasis}’를 고를 때 한 생각`] : []), `읽고 난 내 생각: ${r.thoughtChange}`] : []), ...(r.discussionChange ? [`토의 뒤 내 생각: ${r.discussionChange}`] : []), ...(r.discussionReason ? [`토의 뒤 판단한 까닭: ${r.discussionReason}`] : []), `내 생각: ${r.response.trim() || '글로 남기지 않았어요'}`);
  lines.push('', sharedDeviceNote);
  return lines.join('\n');
}
// Several attempts of one activity go into one file, oldest first.
export function downloadRecordText(record, attempts = [record]) {
  const body = attempts.map((item, i) => `${attempts.length > 1 ? `[시도 ${i + 1} / ${attempts.length}]\n` : ''}${recordText(item)}`).join('\n\n----------\n\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = `${record.snapshot.workTitle}-${record.snapshot.roleName}-체험기록.txt`;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
