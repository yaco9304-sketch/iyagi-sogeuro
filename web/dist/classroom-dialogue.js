import { CharacterExperience } from './character-experience.js';
import { characterChoices, validAuthoredSpeech } from './character-experience-engine.js';
import { ExperienceRecords, safeLocalStorage, validClassroomDialogueRecord } from './experience-records.js';
import { isDialogueActivity, dialogueWork, dialogueDefinitionFor, replayDialogue, dialogueStartIds } from './dialogue-activity.js';
export const classroomRecordKey = 'iyagi-class-dialogue-records-v1';
// Records the student removed on this device. Polling must not bring them back.
export const classroomForgottenKey = 'iyagi-class-dialogue-forgotten-v1';
// A submission that may or may not have reached the server. It is sent again under the same request id,
// so a lost reply or a reload never makes a second revision or loses the words. Keyed by record id.
export const classWritingPendingKey = 'iyagi-class-writing-pending-v1';
const markPosition = mark => mark.turn === undefined ? { page: mark.page, block: mark.block } : { turn: mark.turn, part: mark.part };
// evidence-v1 adds what the marked line shows, why the first action was chosen, and one optional further thought.
// Local annotations keep extraKind/extraText; server records keep extra. Both map to the same request.
const evidenceValue = r => {
 const extra = r.extra ?? (r.extraKind && r.extraText?.trim() ? { kind: r.extraKind, text: r.extraText } : null);
 return { meaning: r.meaning || '', lens: r.lens || null, extra: extra ? { kind: extra.kind, text: extra.text } : null };
};
const reflectionValue = (r, supported, roleLearning = false, evidence = false) => supported ? { text: r.text, mark: r.mark ? markPosition(r.mark) : null, change: r.change || null, discussionChange: r.discussionChange || null, ...(roleLearning ? { discussionReason: r.discussionReason || '' } : {}), ...(evidence ? evidenceValue(r) : {}) } : r.text;
const wordsKey = (speeches, reflections) => JSON.stringify([speeches.map(v => [v.requestId, v.text]).sort(), Object.entries(reflections).sort()]);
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
    this.context = null; this.candidates = []; this.composing = false; this.stale = false; this.serverKey = null;
    this.forgottenIds = new Set();
    try { const saved = JSON.parse(storage?.getItem(classroomForgottenKey) || '[]'); if (Array.isArray(saved)) saved.filter(id => typeof id === 'string').forEach(id => this.forgottenIds.add(id)); } catch {}
  }
  forgotten(id) { return this.forgottenIds.has(id); }
  evidenceForm() { return this.room.snapshot?.reflectionForm === 'evidence-v1' && this.readingSupportEnabled() && Boolean(this.definition?.roleLearning); }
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
  readingSupportEnabled() { return Boolean(this.definition?.learningSupport); }
  annotationChanged(id) { (this.touched ||= new Set()).add(id); }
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
      if (this.readingSupportEnabled()) { this.annotations[r.passage] = { ...(r.mark ? { mark: markPosition(r.mark) } : {}), ...(r.change ? { change: r.change } : {}), ...(r.discussionChange ? { discussionChange: r.discussionChange } : {}), ...(this.definition?.roleLearning && r.discussionReason ? { discussionReason: r.discussionReason } : {}), ...(r.meaning ? { meaning: r.meaning } : {}), ...(r.lens ? { lens: r.lens } : {}), ...(r.extra ? { extraKind: r.extra.kind, extraText: r.extra.text } : {}) }; filled = true; }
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
      reflections: Object.fromEntries([...readings].filter(id => this.responses[id]?.trim() || this.touched?.has(id) || Object.keys(this.annotations[id] || {}).length).map(id => [id, reflectionValue({ text: this.responses[id] || '', ...this.annotations[id] }, this.readingSupportEnabled(), this.definition?.roleLearning, this.evidenceForm())])) };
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
      body.reflections = { ...Object.fromEntries((current.record?.reflections || []).map(v => [v.passage, reflectionValue(v, this.readingSupportEnabled(), this.definition?.roleLearning, this.evidenceForm())])), ...body.reflections };
      if (current.record && wordsKey(current.record.speeches, Object.fromEntries(current.record.reflections.map(v => [v.passage, reflectionValue(v, this.readingSupportEnabled(), this.definition?.roleLearning, this.evidenceForm())]))) === wordsKey(body.speeches, body.reflections)) { settled(current); return this.room.session === session; }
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

}
