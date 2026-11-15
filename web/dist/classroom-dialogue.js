import { roleBriefingMarkup } from './role-briefing-view.js';
import { studentFeedback } from './teacher-feedback.js';
import {mountSoloThoughtPicker} from './solo-to-class.js';
import {mountSoloMemory} from './solo-class-memory.js';
import { readingMark, thoughtChanges, discussionChanges } from './reading-support.js';
import { CharacterExperience } from './character-experience.js';
import { characterChoices, characterMoment, validAuthoredSpeech } from './character-experience-engine.js';
import { ExperienceRecords, safeLocalStorage, saveStatusMarkup, validClassroomDialogueRecord, sharedDeviceNote, closeKeepsNote, confirmMarkup, deleteFailedMarkup, downloadRecordText } from './experience-records.js';
import { isDialogueActivity, dialogueWork, dialogueDefinitionFor, replayDialogue, dialogueStartIds } from './dialogue-activity.js';
import { absentNotice, excludedNotice, excludedTitle, lobbyCount } from './class-roster-ui.js';
export const classroomRecordKey = 'iyagi-class-dialogue-records-v1';
// Records the student removed on this device. Polling must not bring them back.
export const classroomForgottenKey = 'iyagi-class-dialogue-forgotten-v1';
// A submission that may or may not have reached the server. It is sent again under the same request id,
// so a lost reply or a reload never makes a second revision or loses the words. Keyed by record id.
export const classWritingPendingKey = 'iyagi-class-writing-pending-v1';
const markPosition = mark => mark.turn === undefined ? { page: mark.page, block: mark.block } : { turn: mark.turn, part: mark.part };
const reflectionValue = (r, supported, roleLearning = false) => supported ? { text: r.text, mark: r.mark ? markPosition(r.mark) : null, change: r.change || null, discussionChange: r.discussionChange || null, ...(roleLearning ? { discussionReason: r.discussionReason || '' } : {}) } : r.text;
const wordsKey = (speeches, reflections) => JSON.stringify([speeches.map(v => [v.requestId, v.text]).sort(), Object.entries(reflections).sort()]);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const button = (action, label, disabled = false) => `<button type="button" class="story-button" data-dialogue="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;
const startLabel = (work, id) => work.nodes[work.start].choices.find(c => c.id === id)?.label || '';
const sameContext = (a, b) => Boolean(a && b) && a.instance === b.instance && a.round === b.round && a.participant === b.participant;
const sameIds = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
// The words may never have been kept anywhere (a failed save counts too), so this promises nothing.
const unknownNote = '이 기기에서는 그때 쓴 말을 확인할 수 없어요.';
export const classroomRecordId = (round, participant) => `class-${round}-${participant}`;

export class ClassroomDialogue extends CharacterExperience {
  constructor(room, storage = safeLocalStorage()) {
    super(new ExperienceRecords(storage, { key: classroomRecordKey, validate: validClassroomDialogueRecord }), { firstReading:false });
    this.room = room; this.storage = storage; this.configure(dialogueWork.episode);
    this.context = null; this.candidates = []; this.renderKey = ''; this.composing = false; this.stale = false; this.serverKey = null;
    this.forgottenIds = new Set();
    try { const saved = JSON.parse(storage?.getItem(classroomForgottenKey) || '[]'); if (Array.isArray(saved)) saved.filter(id => typeof id === 'string').forEach(id => this.forgottenIds.add(id)); } catch {}
  }
  forgotten(id) { return this.forgottenIds.has(id); }
  // The forgotten list is kept first so polling cannot write the record back after a reload.
  // If either write fails, both go back and the record stays readable.
  forget(id) {
    const had = this.forgottenIds.has(id);
    this.forgottenIds.add(id);
    if (!this.keepForgotten()) { if (!had) this.forgottenIds.delete(id); return false; }
    this.savedSignature = null;
    if (this.store.remove([id])) { this.dropPending(id); return true; }
    if (!had) { this.forgottenIds.delete(id); this.keepForgotten(); }
    return false;
  }
  pendingAll() { try { const v = JSON.parse(this.storage?.getItem(classWritingPendingKey) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } }
  pendingFor(id) { const v = this.pendingAll()[id]; return v && typeof v.code === 'string' && typeof v.body?.requestId === 'string' ? v : null; }
  // Returns false when this device cannot hold the pending copy; the words are still in the device record.
  keepPending(id, value) {
    const all = { ...this.pendingAll(), [id]: value }, text = JSON.stringify(all);
    try { this.storage.setItem(classWritingPendingKey, text); return this.storage.getItem(classWritingPendingKey) === text; } catch { return false; }
  }
  dropPending(id) {
    const all = this.pendingAll(); if (!(id in all)) return;
    delete all[id]; try { this.storage.setItem(classWritingPendingKey, JSON.stringify(all)); } catch {}
  }
  keepForgotten() {
    const value = JSON.stringify([...this.forgottenIds].slice(-200));
    try { this.storage.setItem(classroomForgottenKey, value); return this.storage.getItem(classroomForgottenKey) === value; } catch { return false; }
  }
  candidateFor(item, index) { return this.candidates.find(c => c.sequence === index && c.action === item.action && c.requestId === item.requestId); }
  // Speech comes only from a candidate this device stored for that exact request.
  replay(actions) {
    const attempt = replayDialogue(actions, (item, i) => this.candidateFor(item, i)?.speech, this.definition);
    attempt.id = this.recordId;
    attempt.state.history.forEach((step, i) => {
      const candidate = this.candidateFor(actions[i], i);
      step.requestId = actions[i].requestId;
      step.source = !candidate ? 'unknown' : candidate.speech === undefined ? 'example' : 'authored';
      if (!candidate) step.speech = '';
    });
    return attempt;
  }
  restoreLocal(local) {
    const ui = local.ui || {};
    this.responses = { ...local.responses }; this.annotations = structuredClone(local.annotations || {});
    this.candidates = Array.isArray(ui.candidates) ? ui.candidates.filter(c => Number.isInteger(c?.sequence) && c.sequence >= 0 && c.sequence < 50 && typeof c.requestId === 'string' && typeof c.action === 'string' && (c.speech === undefined || validAuthoredSpeech(c.speech))) : [];
    this.selected = typeof ui.selected === 'string' ? ui.selected : '';
    this.editing = ui.editing === true;
    this.draft = typeof ui.draft === 'string' && ui.draft.length <= 2000 ? ui.draft : '';
    this.draftEdited = ui.draftEdited === true;
    this.page = ['opening', 'play', 'ending', 'finish'].includes(ui.page) ? ui.page : 'play';
    if (ui.page === 'original' && ['compare', 'wrap'].includes(this.room.snapshot?.stage)) this.page = 'original';
    const index = value => Number.isInteger(value) && value >= 0 && value < this.work.readings.length ? value : 0;
    this.topic = index(ui.topic); this.originalIndex = index(ui.originalIndex);
    const source = this.passage(this.page === 'original' ? this.originalIndex : this.topic);
    this.sourcePage = Number.isInteger(ui.sourcePage) && ui.sourcePage >= 0 && ui.sourcePage < (source.pages?.length || 1) ? ui.sourcePage : 0;
    this.readReturn = this.page === 'original' && ui.readReturn === 'finish' ? 'finish' : null;
    this.previousStage = typeof ui.stage === 'string' ? ui.stage : null;
    // Reflections the student edited on this device. Older records did not keep this; there, written text counts.
    this.touched = new Set(Array.isArray(ui.touched) ? ui.touched.filter(id => typeof id === 'string') : Object.keys(this.responses).filter(id => this.responses[id]?.trim()));
  }
  sync() {
    const s = this.room.snapshot;
    if (!isDialogueActivity(s)) return;
    const definition = dialogueDefinitionFor(s);
    if (!definition || s.contentChanged || s.contentDigest !== definition.digest) {
      this.stale = true;
      if (s.phase === 'closed' && this.context?.instance === s.instanceId) { this.context.closed = true; this.stale = false; this.persist(); this.stale = true; }
      return;
    }
    if (this.work !== definition.work) { this.configure(definition.work); this.context = null; this.serverKey = null; }
    this.definition = definition;
    const id = classroomRecordId(s.round, s.me), c = s.current;
    const context = { instance: s.instanceId, round: s.round, participant: s.me, classroom: s.classroom, group: s.group, first: c?.first || null, final: c?.final || null, closed: s.phase === 'closed', moved: false };
    if (!sameContext(context, this.context)) {
      this.reset(); this.touched = new Set(); this.writingOwn = null; this.writingStatus = ''; this.writingFailed = false; this.writingLoaded = null; this.candidates = []; this.serverKey = null; this.previousStage = null; this.savedSignature = null; this.recordId = id;
      const local = this.forgotten(id) ? null : this.store.get(id);
      if (local && sameContext(local.classroom, context) && local.script === definition.digest) this.restoreLocal(local);
    } else context.moved = this.context.moved;
    if (this.room.unavailable && /다른 기기/.test(this.room.error || '')) context.moved = true;
    this.context = context; this.recordId = id;
    const progress = c?.dialogue || { actions: [], ended: false };
    const key = JSON.stringify(progress.actions);
    this.stale = false;
    try {
      if (key !== this.serverKey) {
        const grew = this.serverKey !== null, accepted = progress.actions.at(-1);
        const own = Boolean(accepted && this.candidates.some(item => item.requestId === accepted.requestId));
        this.attempt = this.replay(progress.actions);
        if (grew) {
          this.selected = ''; this.editing = false; this.readReturn = null;
          if (own) { this.draft = ''; this.draftEdited = false; }
          if (s.stage === 'branch') this.page = progress.ended ? 'ending' : 'play';
        }
        this.serverKey = key;
      }
      // An open tab with an older script must not produce a reply of its own.
      // An excluded student is offered nothing on purpose; that is not an older script.
      if (s.phase === 'playing' && c && s.participation?.me !== 'excluded') {
        const local = ['first', 'final'].includes(s.stage) ? (c[s.stage] ? [] : dialogueStartIds(this.definition)) : s.stage === 'branch' && !progress.ended && progress.actions.length ? characterChoices(this.work, this.attempt).map(item => item.id) : [];
        if (!sameIds(local, c.actionIds || [])) this.stale = true;
      }
    } catch { this.stale = true; return; }
    if (s.stage !== this.previousStage) {
      if (s.stage === 'first') { this.page = this.page === 'opening' ? 'opening' : 'play'; this.selected = ''; this.editing = false; }
      if (s.stage === 'final') { this.page = 'play'; this.selected = ''; this.editing = false; this.draft = ''; this.draftEdited = false; }
      if (s.stage === 'branch') this.page = progress.ended ? 'ending' : 'play';
      if (s.stage === 'compare') { this.page = 'finish'; this.topic = 0; this.sourcePage = this.work.readings[0].comparePage || 0; this.readReturn = null; }
      if (s.stage === 'wrap' && this.page !== 'finish') this.page = 'finish';
      this.previousStage = s.stage;
    }
    this.persist();
  }
  speechLines(item) {
    if (item.source === 'unknown') return [{ kind: 'meaning', label: `이야기에 전한 뜻 · ${unknownNote}`, text: item.gist }];
    return super.speechLines(item);
  }
  spoken(item) {
    if (item.source === 'unknown') return `<p class="palace-meaning">이야기에 전한 뜻: ${esc(item.gist)}</p><p class="small-note" data-speech-source="unknown">${unknownNote}</p>`;
    return super.spoken(item);
  }
  snapshot(attempt = this.attempt, responses = this.responses) {
    const base = super.snapshot(attempt, responses), c = this.context || {};
    const choices = [...(c.first ? [{ kind: 'meaning', label: '처음 고른 행동', text: startLabel(this.work, c.first) }] : []), ...(c.final ? [{ kind: 'meaning', label: '다시 고른 행동', text: startLabel(this.work, c.final) }] : [])];
    return { ...base, lines: [...choices, ...base.lines], readings: base.readings.map((r, i) => { const reason = this.annotations[this.passage(i).id]?.discussionReason; return reason ? { ...r, discussionReason: reason } : r; }) };
  }
  // Peer names and paths stay out of the device record.
  record(status = 'active') {
    const base = super.record(status);
    const speech = Object.fromEntries(this.attempt.state.history.map(step => [step.requestId, { source: step.source, ...(step.source === 'authored' ? { text: step.speech } : {}) }]));
    return { ...base, id: this.recordId, kind: 'classroom-dialogue', parentId: null, classroom: { ...this.context }, speech, ui: { ...base.ui, candidates: structuredClone(this.candidates), stage: this.previousStage, touched: [...(this.touched || [])] } };
  }
  persist() {
    if (!this.context || !this.recordId || !this.work || !this.attempt || this.stale || this.forgotten(this.recordId)) return;
    if (!this.attempt.state.history.length && !this.context.first && !this.selected && !this.draft && !this.candidates.length && !Object.values(this.responses).some(Boolean) && !this.store.get(this.recordId)) return;
    const done = Boolean(this.room.snapshot?.current?.done);
    const record = this.record(done ? 'finished' : this.context.closed ? 'incomplete' : 'active');
    const signature = JSON.stringify({ ...record, createdAt: 0, updatedAt: 0 });
    if (signature === this.savedSignature && this.store.saved) return;
    try { if (this.store.put(record, { active: false })) this.savedSignature = signature; } catch { this.store.mode = 'failed'; }
  }
  heardItems() {
    const paths = this.room.snapshot?.current?.paths || [];
    return [...this.attempt.state.history, ...paths.filter(p => p.id !== this.room.snapshot.me).flatMap(p => p.steps)];
  }
  canCommit() {
    const s = this.room.snapshot;
    return Boolean(!this.room.busy && this.room.connected && !this.room.pending && !this.stale && s?.phase === 'playing' && !s.paused && s.current?.actionIds?.length);
  }
  get locked() { const s = this.room.snapshot; return this.room.busy || !this.room.connected || Boolean(this.room.pending) || this.stale || s?.paused || s?.phase !== 'playing'; }
  commitLabel(selected) {
    const s = this.room.snapshot;
    return s?.stage === 'first' ? '첫 생각 정하기' : s?.stage === 'final' ? (this.editing ? `‘${selected?.gist || selected?.label || ''}’ 뜻으로 정하기` : '이 뜻으로 정하기') : super.commitLabel(selected);
  }
  // Store the candidate first, then send only its id, action and revision.
  commitAction(revision) {
    const s = this.room.snapshot;
    if (!this.canCommit() || !this.selected || revision !== this.attempt.state.revision || !s.current.actionIds.includes(this.selected)) return false;
    const stage = s.stage, requestId = crypto.randomUUID(), actions = s.current.dialogue?.actions || [];
    if (stage !== 'first') {
      const sequence = stage === 'branch' ? revision : 0, speech = this.authoredSpeech();
      this.candidates = [...this.candidates.filter(c => c.sequence !== sequence || actions[sequence]?.requestId === c.requestId), { requestId, sequence, action: this.selected, ...(speech === undefined ? {} : { speech }) }].slice(-50);
    }
    this.persist();
    this.room.command(stage === 'branch' ? 'dialogue-action' : stage, { action: this.selected, requestId, ...(stage === 'branch' ? { dialogueRevision: revision } : {}) });
    return false;
  }
  controls(node) {
    if (this.room.snapshot?.stage !== 'first') return super.controls(node);
    return `<form class="palace-choices"><fieldset><legend>나는 어떻게 말할까?</legend>${node.choices.map(c => `<label><input type="radio" name="character-action" value="${c.id}" ${this.selected === c.id ? 'checked' : ''}><span>${esc(c.label)}</span></label>`).join('')}</fieldset><p class="palace-write-note">${esc(this.definition.labels.firstSpeaker)}의 대답은 토의 뒤에 나와요.</p><button type="button" class="story-button" data-character="commit" ${this.selected && this.canCommit() ? '' : 'disabled'}>첫 생각 정하기</button></form>`;
  }
  // After my own path ends: reread it and keep a feeling on this device. The original opens with everyone.
  endingControls() {
    const s = this.room.snapshot, c = s?.current;
    if (s?.stage !== 'branch') return '';
    const first = this.passage(0);
    return `<section class="dialogue-ending"><p>친구들도 자기 이야기를 읽고 있어요. 내가 들은 말을 다시 읽어 보세요. 원작은 모두 다 읽은 뒤 함께 열어요.</p><details class="palace-memory" open><summary>내가 한 말 되짚기</summary>${this.history()}</details><label for="character-reflection">내 느낌과 그 까닭 · 말로 이야기해도 좋아요.</label><textarea id="character-reflection" rows="2" maxlength="1000">${esc(this.responses[first.id] || '')}</textarea>${c?.acknowledged.read ? '<p data-dialogue-wait>모두 다 읽으면 함께 원작을 읽어요.</p>' : button('read', '내 이야기를 다 읽었어요', this.locked)}</section>`;
  }
  retryTools() { return ''; }
  readingSupportEnabled() { return Boolean(this.definition?.learningSupport); }
  classSourceMarkup() {
    const p = this.passage(), mark = this.annotations[p.id]?.mark, blocks = p.pages?.[this.sourcePage] || [];
    return `<h3>원작에서 짚기</h3><p>${esc(p.readingLabel)} · ${this.sourcePage + 1} / ${p.pages?.length || 1}쪽</p><div class="class-source-lines">${blocks.map((block, index) => {
      const source = readingMark(this.work, this.attempt, p, {page:this.sourcePage,block:index});
      return source ? `<button type="button" class="story-button" data-class-source-mark="${index}" aria-pressed="${mark?.page === this.sourcePage && mark?.block === index}">${esc(source.text)}</button>` : `<p>${esc(block.text)}</p>`;
    }).join('')}</div><nav aria-label="표시할 원작 대목 넘기기"><button type="button" class="story-button" data-class-source-page="-1" ${this.sourcePage === 0 ? 'disabled' : ''}>앞쪽</button><button type="button" class="story-button" data-class-source-page="1" ${this.sourcePage >= (p.pages?.length || 1)-1 ? 'disabled' : ''}>다음 쪽</button></nav><h3>내 체험에서 짚기</h3>`;
  }
  readingSupportTools() {
    const markup = super.readingSupportTools();
    return this.definition?.roleLearning ? markup.replace('<ol>', `<section data-class-source>${this.classSourceMarkup()}</section><ol>`) : markup;
  }
  annotationChanged(id) { (this.touched ||= new Set()).add(id); }
  finishControl() {
    const s = this.room.snapshot, c = s.current;
    if (s.phase === 'closed') return '<a class="story-button" href="#records">내 기록 보기</a>';
    if (s.stage === 'compare') return c.acknowledged.compared ? '<p data-dialogue-wait>친구들이 비교를 마치고 있어요.</p>' : button('compare-done', '친구와 비교했어요', this.locked);
    if (c.done) return `<p role="status">활동을 마쳤어요.</p>${this.recordTools()}`;
    // Collecting classes send the words when finishing. If that fails the student may still finish;
    // the words stay on this device and can be sent later.
    return `${button('done', s.writingVersion ? (this.writingFailed ? '다시 제출하고 마치기' : '제출하고 활동 마치기') : '활동 마치기', this.locked || this.writingBusy)}${s.writingVersion ? button('done-unsent', '제출하지 않고 마치기', this.locked || this.writingBusy) : ''}`;
  }
  // After this student finished or the class closed: read, take or delete the words on this device.
  // Closing the tab keeps them; only the confirmed delete removes them.
  recordTools() {
    if (this.deleted) return '<p role="status" data-record-deleted>이 기기에서 지웠어요. 수업 기록을 다시 만들지 않아요.</p>';
    if (!this.recordId || !this.store.get(this.recordId) || this.forgotten(this.recordId)) return '';
    const act = (action, label, extra = '') => `<button type="button" class="story-button" data-record-action="${action}" ${extra}>${label}</button>`;
    const server = this.room.snapshot?.writingVersion ? ' 이 기기에서 지워도 선생님께 이미 제출한 글은 서버에 남아요.' : '';
    return `<p class="palace-write-note" data-shared-device-note>${sharedDeviceNote} ${closeKeepsNote}${server}</p><div class="experience-record-actions"><a class="story-button" href="#records">내 기록 보기</a>${act('download-text', '글 내려받기')}${act('delete-ask', '이 기기에서 지우기', `aria-expanded="${Boolean(this.confirm || this.deleteFailed)}"`)}</div>${this.deleteFailed ? deleteFailedMarkup({ download: false }) : this.confirm ? confirmMarkup(this.room.snapshot?.writingVersion ? '이 기기에 남은 이번 수업 기록과 보내지 못한 제출을' : '이번 수업 기록을') : ''}`;
  }
  recordAction(action, render, container) {
    const s = this.room.snapshot;
    if (!(s?.phase === 'closed' || s?.current?.done) || !['download-text', 'delete-ask', 'delete-cancel', 'delete-confirm'].includes(action)) return super.recordAction(action, render, container);
    const record = this.recordId ? this.store.get(this.recordId) : null;
    if (action === 'download-text') { if (record) downloadRecordText(record); return true; }
    if (action === 'delete-ask') { this.confirm = true; this.deleteFailed = false; }
    else if (action === 'delete-cancel') { this.confirm = false; this.deleteFailed = false; }
    else if (record && (this.confirm || this.deleteFailed)) {
      if (this.forget(record.id)) {
        this.confirm = false; this.deleteFailed = false; this.deleted = true;
        // Words held only in this page go too; the next sync replays the shared path without them.
        this.responses = {}; this.annotations = {}; this.candidates = []; this.draft = ''; this.draftEdited = false; this.serverKey = null;
      } else { this.confirm = false; this.deleteFailed = true; }
    } else return true;
    render();
    container.querySelector(this.deleteFailed ? '[data-record-delete-failed] [data-record-action="delete-confirm"]' : action === 'delete-ask' ? '[data-record-action="delete-confirm"]' : this.deleted ? '[data-record-deleted]' : '[data-record-action="delete-ask"]')?.focus?.();
    return true;
  }
  // compare: the shared original, my moment, friends' folded moments and one button. Writing and tools wait for wrap.
  finishView() {
    if (this.room.snapshot?.stage !== 'compare') return super.finishView();
    return `<section class="palace-original palace-reflection">${this.readingTopics()}${this.heading(this.readingQuestion())}${this.comparison()}<div class="experience-finish">${this.finishControl()}</div></section>`;
  }
  // Friends: the meaning they chose and the reply they heard at the shared passage, grouped. Never their words.
  // The published peer paths remain available while the student writes in wrap.
  comparison() {
    const s = this.room.snapshot;
    if (!['compare', 'wrap'].includes(s?.stage)) return super.comparison();
    const p = this.passage(), groups = new Map();
    for (const path of (s.current?.paths || []).filter(item => item.id !== s.me)) {
      const moment = characterMoment(this.work, { state: { history: path.steps } }, p.id);
      const key = moment ? JSON.stringify([moment.action, moment.response]) : '';
      if (!groups.has(key)) groups.set(key, { moment, names: [] });
      groups.get(key).names.push(path.nickname);
    }
    if (!groups.size) return super.comparison();
    const peers = `<section class="dialogue-peer-moments" aria-labelledby="dialogue-peer-title"><h2 id="dialogue-peer-title">친구의 체험에서 · 가상</h2><p class="small-note">친구가 고른 뜻이에요. 누르면 들은 대답을 읽어요. 친구가 쓴 말과 까닭은 직접 들어 보세요.</p>${[...groups.values()].map(g => g.moment ? `<details class="dialogue-peer-moment"><summary>${g.names.map(esc).join('、')} · 고른 뜻: ${esc(g.moment.gist)}</summary>${this.reaction(g.moment)}</details>` : `<p class="dialogue-peer-moment">${g.names.map(esc).join('、')} · 이 대목의 사건을 겪지 않았어요.</p>`).join('')}</section>`;
    return super.comparison(s.stage === 'wrap' ? `<details class="dialogue-peer-return"><summary>친구의 체험 다시 보기</summary>${peers}</details>` : peers);
  }
  situation() {
    const node = this.work.nodes[this.work.start];
    return `<details class="discussion-scene-reread"><summary>상황 다시 읽기</summary><span class="story-badge">가상 장면</span>${this.definition.roleLearning ? roleBriefingMarkup({frame:this.definition.roleFrame,lines:this.work.opening}) : this.work.opening.map(t => `<p>${esc(t)}</p>`).join('')}<p>${esc(node.observation)}</p>${node.line ? `<p><span class="palace-speaker">${esc(this.work.speakers[node.line.speaker])}</span>${esc(node.line.text)}</p>` : ''}</details>`;
  }
  view(feedback = '') {
    const content = this.activityView(feedback), s = this.room.snapshot, out = s?.participation?.me === 'excluded';
    // A student excluded before reading their own story has no submission beyond the lines already sent.
    const tools = s?.writingVersion && (!out || ['branch', 'compare', 'wrap'].includes(s.participation.excludedAt)) ? this.writingTools() : '';
    const comparison = tools && ['compare', 'wrap'].includes(s.stage) && this.page === 'finish';
    return content + (comparison ? `<details class="class-writing-disclosure" ${this.writingFailed || this.writingBusy || this.writingOwn || (this.recordId && this.pendingFor(this.recordId)) ? 'open' : ''}><summary>글 제출·보관</summary>${tools}</details>` : tools);
  }
  activityView(feedback = '') {
    this.sync(); const s = this.room.snapshot, c = s.current, me = s.players.find(p => p.id === s.me);
    const shell = body => `<article class="palace-sheet character-work dialogue-class" data-dialogue-stage="${esc(s.stage)}" data-character-revision="${this.attempt.state.revision}">${feedback}${saveStatusMarkup(this.store)}${body}</article>`;
    const moved = this.context?.moved ? `<p role="status" data-dialogue-moved>다른 기기로 옮겨 간 수업이에요. 이 기기의 글은 <a href="#records">내 기록</a>에서 읽을 수 있어요.</p>` : '';
    if (this.stale) return shell(`${this.heading('작품 자료가 바뀌었어요')}<p>화면을 새로고침해 주세요. 쓰던 글은 이 기기에 남아요.</p><button type="button" class="story-button" data-action="reload">새로고침</button>`);
    if (s.phase === 'lobby') return shell(`${this.heading(`${s.rosterVersion ? '모둠 친구들이' : '네 명이'} 같은 ${this.work.roleName} 역할을 맡아요`)}<p>${esc(s.group)}모둠 · ${lobbyCount(s)}</p>${this.work.role === 'rabbit' ? `<p>${esc(this.definition.labels.lesson)}</p>` : ''}<ul class="dialogue-roster">${s.players.map(p => `<li>${esc(p.nickname)} · ${p.ready ? '준비됨' : '준비 전'}</li>`).join('')}</ul><p>${s.writingVersion ? '제출한 대사·감상과 선택한 표시는 선생님만 확인해요. 수업을 연 날부터 30일 동안 보관해요.' : '직접 쓴 글은 이 기기에만 남아요. 다른 기기에서는 고른 행동부터 이어져요.'}</p>${button('ready', me?.ready ? '준비 취소' : '준비됐어요', this.room.busy || !this.room.connected || Boolean(this.room.pending))}`);
    if (s.phase === 'closed') {
      // What storage holds decides it: a later failed save does not make a kept record vanish from the screen.
      const held = this.recordId ? this.store.storedIds([this.recordId]) : [];
      const kept = !this.forgotten(this.recordId) && Boolean(this.recordId && this.store.get(this.recordId)) && (held ? held.length > 0 : this.store.saved);
      const note = !kept ? '이 기기에 남은 기록이 없어요.' : c?.done ? '내 기록은 이 기기에 남아요.' : '여기까지 한 활동을 미완료 기록으로 남겼어요.';
      return shell(`${this.heading(c?.done ? '수업을 마쳤어요' : '선생님이 수업을 마쳤어요')}<p data-dialogue-closed="${kept ? (c?.done ? 'finished' : 'incomplete') : 'none'}">${note}</p>${kept || this.deleted ? this.recordTools() : ''}`);
    }
    if (s.participation?.me === 'excluded') return shell(`${moved}${this.heading(excludedTitle)}${excludedNotice(s, esc)}<p>이 기기에 남은 글은 <a href="#records">내 기록</a>에서 읽어요.</p>`);
    const absent = absentNotice(s, esc);
    if (s.stage === 'discuss') return shell(`${moved}${absent}${this.heading(this.definition.learningSupport ? this.definition.labels.prompt : '왜 그 말을 골랐는지 친구에게 말해 보세요.')}<ul class="dialogue-first-choices">${c.firstChoices.map(p => `<li><strong>${esc(p.nickname)}</strong><span>${esc(startLabel(this.work, p.action))}</span></li>`).join('')}</ul><p>같은 행동이라도 까닭은 다를 수 있어요. ${esc(this.definition.labels.firstSpeaker)}의 대답은 토의 뒤에 나와요.</p>${this.situation()}${c.acknowledged.discussed ? '<p data-dialogue-wait>친구의 까닭을 듣고 있어요.</p>' : button('discussion-done', '서로의 까닭을 들었어요', this.locked)}`);
    if (['first', 'final'].includes(s.stage) && c[s.stage]) return shell(`${moved}${absent}${this.heading(s.stage === 'first' ? '첫 생각을 정했어요' : '다시 생각해 정했어요')}<p>${esc(startLabel(this.work, c[s.stage]))}</p><p data-dialogue-wait>친구들이 고르고 있어요. 내 선택의 까닭을 생각해 보세요.</p>`);
    const preparation = this.definition.roleLearning && ['first', 'final'].includes(s.stage) ? `<button type="button" class="story-button" data-conversation-extra data-role-preparation aria-haspopup="dialog">지금 내 처지</button><dialog class="conversation-tools-dialog" data-role-preparation-dialog aria-labelledby="role-preparation-title"><header class="solo-memory-header"><h2 id="role-preparation-title">${esc(this.work.roleName)}인 나의 처지</h2><form method="dialog"><button class="story-button" autofocus>돌아가기</button></form></header>${roleBriefingMarkup({frame:this.definition.roleFrame,lines:this.work.opening})}</dialog>` : '';
    const content = super.view().replace('</article>', `${preparation}${this.discussionTools()}</article>`);
    const kicker = s.stage === 'final' ? `<p class="palace-kicker">다시 고르기 · 처음과 같아도 좋아요. 처음 고른 행동: ${esc(startLabel(this.work, c.first))}</p>` : '';
    return `${feedback}${moved}${absent}${kicker}${s.paused ? '<p role="status">선생님이 잠시 멈췄어요. 쓰던 글은 남아 있어요.</p>' : ''}${content}`;
  }
  discussionTools() {
    if (!['branch', 'compare', 'wrap'].includes(this.room.snapshot.stage)) return '';
    const annotation = this.annotations[this.passage(0).id] || {};
    const selected = annotation.discussionChange;
    const current=this.room.snapshot.current;
    const marking=this.readingSupportEnabled()
      ? `<p>선택하지 않고 돌아가도 좋아요. 제출할 때만 선생님께 전해져요.</p><fieldset><legend>토의 뒤 내 생각 · 선택</legend>${Object.entries(discussionChanges).map(([value, label]) => `<label><input type="radio" name="discussion-thought-change" value="${value}" ${selected === value ? 'checked' : ''}>${label}</label>`).join('')}</fieldset><button type="button" class="story-button" data-discussion-clear>선택 지우기</button>`
      : '<p>생각을 유지하거나 바꾼 까닭은 내 생각 쓰기 칸에 남겨 주세요.</p>';
    return `<button type="button" class="story-button" data-conversation-extra data-discussion-launch aria-haspopup="dialog">토의 전후 내 판단 보기</button><dialog class="conversation-tools-dialog" data-discussion-dialog aria-labelledby="discussion-change-title"><header class="solo-memory-header"><h2 id="discussion-change-title">친구의 말을 듣고 나니</h2><form method="dialog"><button class="story-button" autofocus>돌아가기</button></form></header><section data-class-judgments><p>토의 전 내가 고른 뜻</p><blockquote>${esc(startLabel(this.work,current.first))}</blockquote><p>토의 뒤 내가 고른 뜻</p><blockquote>${esc(startLabel(this.work,current.final))}</blockquote></section><p>선택이 같아도 까닭은 달라질 수 있어요. 친구에게 들은 까닭과 작품에서 짚은 말을 떠올려 보세요.</p>${marking}${this.definition?.roleLearning ? `<div class="discussion-reason-field"><label for="discussion-reason">친구의 어떤 까닭을 듣고, 나는 왜 그대로 또는 다르게 골랐나요? · 선택</label><p id="discussion-reason-help" class="small-note">친구 이름은 쓰지 않아도 돼요. 쓰는 중에는 이 기기에만 남고, 제출할 때 선생님께 전해져요.</p><textarea id="discussion-reason" name="discussion-reason" rows="3" maxlength="1000" aria-describedby="discussion-reason-help">${esc(annotation.discussionReason || '')}</textarea></div>` : ''}</dialog>`;
  }
  // Peer polling only updates what can be pressed; it never replaces a field being typed in.
  refreshLocks(container) {
    container.querySelectorAll('[data-character="commit"]').forEach(b => { b.disabled = !this.canCommit() || !this.selected || (this.editing && !validAuthoredSpeech(this.draft)); });
    container.querySelectorAll('[data-dialogue]').forEach(b => { b.disabled = b.dataset.dialogue === 'ready' ? this.room.busy || !this.room.connected || Boolean(this.room.pending) : this.locked; });
  }
  mount(container, render) {
    super.mount(container, render);
    const signal = this.mountSignal(container);
    const snapshot=this.room.snapshot;
    if(!this.stale && snapshot?.phase==='playing' && snapshot.participation?.me!=='excluded' && ['first','discuss','final'].includes(snapshot.stage)){
      mountSoloMemory(container,{episode:snapshot.episode,role:this.work.role,storage:this.storage,signal});
    }
    if(['compare','wrap'].includes(snapshot?.stage)){
      const launch=container.querySelector('[data-discussion-launch]');
      const label=container.querySelector('label[for="character-reflection"]');
      if(launch && snapshot.stage==='compare')container.querySelector('.experience-finish')?.prepend(launch);
      else if(launch && label)label.before(launch);
    }
    if(this.room.snapshot?.writingVersion){
      const recordId=this.recordId;
      mountSoloThoughtPicker(container,{selector:'#character-reflection',episode:this.room.snapshot.episode,role:this.work.role,
        allowed:()=>this.recordId===recordId && this.room.snapshot?.phase==='playing' && !this.writingBusy,storage:this.store.storage});
    }
    this.rerender = () => render({ focus: false });
    container.addEventListener('change', event => {
      if (event.target.name !== 'discussion-thought-change' || !Object.hasOwn(discussionChanges, event.target.value)) return;
      const id = this.passage(0).id; this.annotations[id] = { ...this.annotations[id], discussionChange: event.target.value }; this.annotationChanged(id); this.persist();
    }, { signal });
    container.addEventListener('click', event => {
      const sourceMark = event.target.closest('[data-class-source-mark]'), sourcePage = event.target.closest('[data-class-source-page]');
      if (this.definition?.roleLearning && (sourceMark || sourcePage)) {
        if (sourceMark && this.markSourceLine({page:this.sourcePage,block:Number(sourceMark.dataset.classSourceMark)})) this.annotationChanged(this.passage().id);
        if (sourcePage && !sourcePage.disabled) this.sourcePage = Math.max(0, Math.min((this.passage().pages?.length || 1)-1, this.sourcePage + Number(sourcePage.dataset.classSourcePage)));
        this.persist();
        const region = container.querySelector('[data-class-source]'); if (region) region.innerHTML = this.classSourceMarkup();
        this.syncReadingMarkControls(container);
        const next = sourceMark ? region?.querySelector(`[data-class-source-mark="${sourceMark.dataset.classSourceMark}"]`) : region?.querySelector(`[data-class-source-page="${sourcePage.dataset.classSourcePage}"]:not(:disabled)`);
        (next || region?.querySelector('button:not(:disabled)'))?.focus();
      }
      if (event.target.closest('[data-role-preparation]')) container.querySelector('[data-role-preparation-dialog]')?.showModal();
      if (event.target.closest('[data-discussion-launch]')) container.querySelector('[data-discussion-dialog]')?.showModal();
      if (event.target.closest('[data-discussion-clear]')) {
        const id = this.passage(0).id; if (this.annotations[id]) delete this.annotations[id].discussionChange;
        this.annotationChanged(id); this.persist(); container.querySelectorAll('[name=discussion-thought-change]').forEach(input => { input.checked = false; });
      }
    }, { signal });
    // Typing in a reflection marks it as the student's own decision for this device, including clearing it.
    container.addEventListener('input', event => {
      if (event.target.id === 'discussion-reason' && this.definition?.roleLearning) {
        const id = this.passage(0).id; this.annotations[id] = { ...this.annotations[id], discussionReason: event.target.value };
        this.annotationChanged(id); this.persist(); return;
      }
      if (event.target.id !== 'character-reflection') return;
      (this.touched ||= new Set()).add(this.passage().id); this.persist();
      // The notice follows the box as it is typed in, without redrawing the field.
      const note = container.querySelector('[data-writing-cleared]'); if (note) { note.textContent = this.clearedNotice(); note.hidden = !note.textContent; }
    }, { signal });
    container.addEventListener('click', event => {
      const b = event.target.closest('[data-writing-submit],[data-writing-own]'); if (!b || b.disabled) return;
      (b.matches('[data-writing-submit]') ? this.submitWriting() : this.loadWriting()).then(() => render({ focus: false }));
      render({ focus: false });
    }, { signal });
    container.addEventListener('click', event => {
      const b = event.target.closest('[data-dialogue]'); if (!b || b.disabled || (this.locked && b.dataset.dialogue !== 'ready')) return;
      const action = b.dataset.dialogue;
      this.persist();
      if (action === 'done-unsent') { this.room.command('done'); return; }
      if (this.room.snapshot.writingVersion && action === 'done') { this.submitWriting().then(ok => { if (ok) this.room.command(action); render({ focus: false }); }); render({ focus: false }); return; }
      this.room.command(action, action === 'ready' ? { ready: !this.room.snapshot.players.find(p => p.id === this.room.snapshot.me).ready } : {});
    }, { signal });
  }
  // What the server holds for me decides the message, not what this page assumes.
  writingTools() {
    const s = this.room.snapshot; if (!['branch', 'compare', 'wrap'].includes(s.stage) && s.phase !== 'closed') return '';
    const pending = this.recordId && this.pendingFor(this.recordId);
    // After a reload or a lost reply, the unsent copy goes again once by itself. Nothing typed since is added.
    if (this.recordId && this.writingLoaded !== this.recordId && !this.writingBusy && this.room.session && this.room.connected) {
      this.writingLoaded = this.recordId;
      (pending ? this.submitWriting({ resendOnly: true }) : this.loadWriting()).then(() => this.rerender?.());
    }
    const status = this.writingBusy ? '선생님께 보내고 있어요.' : this.writingStatus || (pending ? '보내지 못한 제출이 이 기기에 있어요. 다시 보내면 같은 글을 보내요.' : '마칠 때 쓴 대사와 감상을 선생님께 제출해요.');
    const own = this.writingOwn;
    return `<section class="class-writing-tools" data-writing-pending="${pending ? 'yes' : 'no'}"><p role="status" data-writing-status>${esc(status)}</p><p class="small-note">쓰는 중인 글과 표시는 보내지 않아요. 제출하기 또는 제출하고 활동 마치기를 눌러야 보내요. 제출한 글은 선생님만 읽어요.</p><p class="small-note" data-writing-cleared ${this.clearedOnServer().length ? '' : 'hidden'}>${esc(this.clearedNotice())}</p><button type="button" class="story-button" data-writing-submit ${this.writingBusy ? 'disabled' : ''}>${this.writingBusy ? '제출 중' : pending ? '보내지 못한 글 다시 보내기' : '지금 쓴 글 제출하기'}</button><button type="button" class="story-button" data-writing-own ${this.writingBusy ? 'disabled' : ''}>제출한 글·선생님 의견 보기</button>${own ? `<details open data-writing-own-record><summary>선생님께 제출한 내 글 · ${own.revision}회 제출</summary>${studentFeedback(own, { closed: s.phase === 'closed' })}${own.speeches.length ? own.speeches.map(v => `<p class="user-text">${esc(v.text)}</p>`).join('') : '<p>직접 쓴 대사 없음</p>'}${own.reflections.map(v => `<p>${esc(v.title)} · ${v.text ? esc(v.text) : '글로 남기지 않음'}</p>${v.mark ? `<blockquote>표시한 말 · ${esc(v.mark.text)}</blockquote>` : ''}${v.change ? `<p>원작을 읽고 · ${esc(thoughtChanges[v.change])}</p>` : ''}${v.discussionChange ? `<p>토의 뒤 · ${esc(discussionChanges[v.discussionChange])}</p>` : ''}${v.discussionReason ? `<p class="user-text">토의 뒤 판단한 까닭 · ${esc(v.discussionReason)}</p>` : ''}`).join('')}</details>` : ''}</section>`;
  }
  slotFor(s = this.room.snapshot) { return this.recordId ? { id: this.recordId, code: s.code, round: s.round } : null; }
  async loadWriting() {
    const s = this.room.snapshot, session = this.room.session; if (!session || !s?.writingVersion) return;
    try {
      const result = await this.room.request(`/api/rooms/${s.code}/writing`, { token: session.token });
      if (this.room.session !== session || this.room.snapshot?.round !== s.round) return;
      this.writingOwn = result.record; this.fillFromServer(result.record);
      if (!this.writingBusy) this.writingStatus = result.record ? `선생님께 제출했어요 · ${result.record.revision}회 제출. 그 뒤에 고친 글은 다시 제출해야 전해져요.` : this.pendingFor(this.recordId) ? '' : '아직 선생님께 제출한 글이 없어요.';
    } catch (e) { if (!this.writingBusy) this.writingStatus = e.status ? e.message : '제출한 글을 확인하지 못했어요. 연결을 확인해 주세요.'; }
  }
  // Only committed lines this device wrote and the reflections typed here; never a draft line.
  // A field this device never touched shows what the server already holds, so an empty box on a new
  // device is never mistaken for 'delete my reflection'. Typed or cleared fields are left alone.
  fillFromServer(record) {
    if (!record) return false;
    let filled = false;
    for (const r of record.reflections) if (!(this.touched ||= new Set()).has(r.passage)) {
      if (r.text && !this.responses[r.passage]?.trim()) { this.responses[r.passage] = r.text; filled = true; }
      if (this.readingSupportEnabled()) { this.annotations[r.passage] = { ...(r.mark ? { mark: markPosition(r.mark) } : {}), ...(r.change ? { change: r.change } : {}), ...(r.discussionChange ? { discussionChange: r.discussionChange } : {}), ...(this.definition?.roleLearning && r.discussionReason ? { discussionReason: r.discussionReason } : {}) }; filled = true; }
    }
    if (filled) this.persist();
    return filled;
  }
  // Reflections the student cleared here while the server still has words for them.
  clearedOnServer() {
    const server = new Map((this.writingOwn?.reflections || []).filter(r => r.text).map(r => [r.passage, r]));
    return [...(this.touched || [])].filter(id => server.has(id) && !this.responses[id]?.trim()).map(id => server.get(id).title);
  }
  clearedNotice() { const titles = this.clearedOnServer(); return titles.length ? `비운 감상(${titles.join(', ')})은 다시 제출하면 선생님 제출본에서도 비워져요. 앞서 낸 글은 제출 이력에 남아요.` : ''; }
  writingBody(s) {
    const readings = new Set(this.work.readings.map((_, i) => this.passage(i).id));
    return { round: s.round, contentDigest: s.contentDigest,
      speeches: this.attempt.state.history.filter(h => h.source === 'authored').map(h => ({ requestId: h.requestId, text: h.speech })),
      // Written text is sent; an empty field only when the student emptied it on this device.
      reflections: Object.fromEntries([...readings].filter(id => this.responses[id]?.trim() || this.touched?.has(id) || Object.keys(this.annotations[id] || {}).length).map(id => [id, reflectionValue({ text: this.responses[id] || '', ...this.annotations[id] }, this.readingSupportEnabled(), this.definition?.roleLearning)])) };
  }
  async submitWriting({ resendOnly = false } = {}) {
    const s = this.room.snapshot, session = this.room.session, slot = this.slotFor(s);
    if (!session || !s?.writingVersion || this.writingBusy || !slot) return false;
    this.writingBusy = true; this.writingStatus = '';
    const post = body => this.room.request(`/api/rooms/${slot.code}/writing`, { method: 'POST', token: session.token, body });
    const settled = result => { this.dropPending(slot.id); this.writingOwn = result.record; this.fillFromServer(result.record); this.writingFailed = false; this.writingStatus = `선생님께 제출했어요 · ${result.record.revision}회 제출.`; };
    try {
      // 1. A submission that may already have arrived goes again unchanged; the server answers from its receipt.
      const waiting = this.pendingFor(slot.id);
      if (waiting && waiting.code === slot.code && waiting.round === slot.round) {
        try { settled(await post(waiting.body)); } catch (e) { if (!e.status) throw e; this.dropPending(slot.id); if (e.status === 410) throw e; }
      } else if (waiting) this.dropPending(slot.id);
      if (resendOnly) { if (!this.writingOwn) { this.writingBusy = false; await this.loadWriting(); } return true; }
      // 2. The words now on this device, on top of what the server keeps (a recovered device knows fewer lines).
      const current = await this.room.request(`/api/rooms/${slot.code}/writing`, { token: session.token });
      const body = this.writingBody(s);
      const byRequest = new Map((current.record?.speeches || []).map(v => [v.requestId, { requestId: v.requestId, text: v.text }])); for (const v of body.speeches) byRequest.set(v.requestId, v);
      body.speeches = [...byRequest.values()];
      body.reflections = { ...Object.fromEntries((current.record?.reflections || []).map(v => [v.passage, reflectionValue(v, this.readingSupportEnabled(), this.definition?.roleLearning)])), ...body.reflections };
      if (current.record && wordsKey(current.record.speeches, Object.fromEntries(current.record.reflections.map(v => [v.passage, reflectionValue(v, this.readingSupportEnabled(), this.definition?.roleLearning)]))) === wordsKey(body.speeches, body.reflections)) { settled(current); return this.room.session === session; }
      const entry = { code: slot.code, round: slot.round, body: { ...body, requestId: crypto.randomUUID(), expectedRevision: current.revision } };
      const kept = this.keepPending(slot.id, entry);
      const result = await post(entry.body);
      if (this.room.session !== session) return false;
      settled(result); if (!kept) this.writingStatus += ' (이 기기에는 제출 대기본을 남기지 못했어요.)';
      return true;
    } catch (e) {
      this.writingFailed = true;
      this.writingStatus = !e.status ? '선생님께 보내지 못했어요. 글은 이 기기에 남았고, 다시 보내면 같은 글을 보내요.' : `제출하지 못했어요. ${e.message} 기기의 글은 그대로 남아요.`;
      return false;
    } finally { this.writingBusy = false; }
  }
  mountSignal(container) {
    this.mountAbort?.abort(); this.mountAbort = new AbortController();
    container.addEventListener('compositionstart', () => { this.composing = true; }, { signal: this.mountAbort.signal });
    container.addEventListener('compositionend', () => { this.composing = false; if (this.deferredRender) { const run = this.deferredRender; this.deferredRender = null; run(); } }, { signal: this.mountAbort.signal });
    return this.mountAbort.signal;
  }
}
