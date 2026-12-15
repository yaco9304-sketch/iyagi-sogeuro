import { retryCharacter } from './character-experience-engine.js';
import { editorialData } from './editorial-copy.js';
import { firstReadingFor, newFirstReading, restoreFirstReading, firstReadingSnapshot } from './first-reading.js';
import { readingMark, literaryReadingQuestion, thoughtChanges, discussionChanges } from './reading-support.js';
import { characterScript, replayCharacterAttempt, characterRecordRestorable, characterWorkForRecord } from './character-script.js';
import { getEpisode } from './episode-registry.js';
import { characterWorkFor } from './character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, retryExchangeRead, characterMoment, speechLimit } from './character-experience-engine.js';
import { downloadRecordText } from './experience-records.js';
import { sourceRelationLabels } from './gildong-reading.js';

export class CharacterExperience {
  constructor(store, { firstReading = true } = {}) { this.store = store; this.firstReadingEnabled = firstReading; this.work = null; this.reset(); }
  configure(id, role) {
    const work = typeof id === 'object' ? id : characterWorkFor(id, role ?? characterWorkFor(id)?.role);
    if (!work) { this.work = null; this.resumedEdition = null; this.reset(); return false; }
    // Every render configures from the route. A resumed older edition of this same role must not be replaced by it.
    const resumed = typeof id !== 'object' && this.resumedEdition === this.work && this.work?.episode === work.episode && this.work?.role === work.role;
    if (this.work !== work && !resumed) { this.work = work; this.resumedEdition = null; this.reset(); }
    return true;
  }
  reset() {
    if (this.resumedEdition) { this.work = characterWorkFor(this.work.episode, this.work.role); this.resumedEdition = null; }
    this.attempt = this.work ? createCharacterAttempt(this.work) : null;
    this.comparisonPane = 'source'; this.presentedRevision = null; this.annotations = {}; this.markNotice = '';
    this.firstReading = this.firstReadingEnabled ? newFirstReading(this.firstReadingConfig()) : null;
    this.page = 'opening'; this.completed = []; this.selected = ''; this.editing = false; this.rereadRoot = null;
    this.draft = ''; this.draftEdited = false; this.sourcePage = 0; this.responses = {}; this.originalIndex = 0; this.topic = 0; this.readReturn = null; this.comparedPage = null;
    this.readThrough = new Set(); // passages read from their first page to their last in this session
    this.entered = false; this.entry = null; this.resumeId = null; this.confirm = false; this.deleted = false; this.deleteFailed = false;
  }
  firstReadingConfig() { return this.work ? firstReadingFor(this.work.episode,this.work.role) : null; }
  // N1: decide on entry whether a saved activity must be chosen first. Nothing saved is shown before a choice.
  enter() {
    this.entered = true;
    if (!this.work || !this.store) return;
    const requested = this.resumeId && this.store.get(this.resumeId);
    this.resumeId = null;
    if (requested && requested.work === this.work.episode && this.restorable(requested)) { this.restore(requested); return; }
    const active = this.store.activeFor(this.work.episode);
    const sameRole = this.store.list().filter(r => r.work === this.work.episode && r.role === this.work.role && r.kind === 'character-experience' && r.status === 'active');
    const saved = active?.role === this.work.role ? active : sameRole.find(r => !r.ui.rereadRoot) ?? sameRole[0];
    if (saved) this.entry = saved.id;
  }
  restorable(record) { return Boolean(this.work && record?.work === this.work.episode && record.role === this.work.role && characterRecordRestorable(record)); }
  restore(record) {
    this.work = characterWorkForRecord(record);
    this.resumedEdition = this.work === characterWorkFor(this.work.episode, this.work.role) ? null : this.work;
    const w = this.work, attempt = replayCharacterAttempt(w, record.attempt), ui = record.ui, ended = Boolean(characterResult(w, attempt)) || retryExchangeRead(attempt);
    this.completed = this.store.chain(record.id).slice(0, -1).filter(item => this.restorable(item))
      .map(item => ({ attempt: replayCharacterAttempt(w, item.attempt), responses: { ...item.responses }, annotations: structuredClone(item.annotations || {}) }));
    this.attempt = attempt; this.responses = { ...record.responses }; this.annotations = structuredClone(record.annotations || {}); this.entry = null;
    this.rereadRoot = typeof ui.rereadRoot === 'string' ? ui.rereadRoot : null;
    this.presentedRevision = attempt.state.revision; // a reloaded reply is not a new one
    this.firstReading = restoreFirstReading(record,this.store.chain(record.id));
    const pages = ended ? ['ending', 'original', 'finish'] : ['opening', 'play', ...(this.firstReading && !this.firstReading.entered ? ['first-reading'] : [])];
    this.page = pages.includes(ui.page) ? ui.page : ended ? 'ending' : 'play';
    const choices = characterChoices(w, attempt);
    this.selected = choices.some(item => item.id === ui.selected) ? ui.selected : '';
    this.editing = Boolean(this.selected && ui.editing === true);
    this.draft = typeof ui.draft === 'string' && ui.draft.length <= 2000 ? ui.draft : '';
    this.draftEdited = ui.draftEdited === true;
    if (w.flexibleMeaning && this.editing && !this.hasOwnDraft()) this.draft = this.selectedChoice().speech;
    const index = value => Number.isInteger(value) && value >= 0 && value < w.readings.length ? value : 0;
    this.topic = index(ui.topic); this.originalIndex = index(ui.originalIndex);
    const source = this.passage(this.page === 'original' ? this.originalIndex : this.topic);
    this.sourcePage = Number.isInteger(ui.sourcePage) && ui.sourcePage >= 0 && ui.sourcePage < (source.pages?.length || 1) ? ui.sourcePage : 0;
    // A solo finish page is reached only after reading the first passage through.
    this.readThrough = new Set(ended && ui.page === 'finish' ? [this.passage(0).id] : []);
    this.readReturn = (ui.readReturn === 'play' && this.page === 'opening' && !ended) || (ui.readReturn === 'finish' && this.page === 'original' && ended) ? ui.readReturn : null;
  }
  snapshot(attempt = this.attempt, responses = this.responses, annotations = this.annotations) {
    const w = this.work, ending = characterResult(w, attempt);
    const lines = attempt.state.history.flatMap(item => [
      ...this.speechLines(item),
      ...(item.transition ? [{ kind: 'transition', label: '', text: item.transition }] : []),
      { kind: 'reply', label: `${w.speakers[item.speaker]}${item.origin ? ` · ${sourceRelationLabels[item.origin.kind]}` : ''}`, text: item.response }]);
    return { workTitle: getEpisode(w.episode).title, title: w.title, roleName: w.roleName, lines, ending: ending ? `${ending.title} ${ending.text}` : retryExchangeRead(attempt) ? '한 갈림길의 대화를 다시 읽었어요. 그 뒤 사건까지 겪은 것은 아니에요.' : null,
      readings: [...w.readings.map((_, i) => { const p = this.passage(i), a = annotations[p.id] || {}; return { title: p.title, label: p.readingLabel, text: p.reading, response: responses[p.id] || '', ...(a?.memory?.saved ? {memory: (attempt.state.history[a?.memory.turn]?.gist || '') + ' · ' + a?.memory.text} : {}), ...(readingMark(w, attempt, p, a.mark) ? { marked: `${a.mark.turn === undefined ? '원작 대목' : '가상 체험'} · ${readingMark(w, attempt, p, a.mark).text}` } : {}), ...(thoughtChanges[a.change] ? { thoughtChange: thoughtChanges[a.change], ...(this.reflectionMeaning(p, attempt) ? { thoughtBasis: this.reflectionMeaning(p, attempt) } : {}) } : {}), ...(discussionChanges[a.discussionChange] ? { discussionChange: discussionChanges[a.discussionChange] } : {}) }; }), ...firstReadingSnapshot(this.firstReadingConfig(), this.firstReading)],
      drafts: attempt === this.attempt && this.draft.trim() && (!w.flexibleMeaning || this.hasOwnDraft()) ? [this.draft] : [] };
  }
  forkChoice(index, singleExchange = false) {
    const parent = this.attempt, picked = parent?.state.history[index];
    if (!picked) return false;
    const next = retryCharacter(this.work, parent, index);
    if (next === parent) return false;
    if (!singleExchange) delete next.retryFrom;
    const saved = this.store?.get(parent.id);
    if (!saved || !['finished','retried'].includes(saved.status)) this.store?.put(this.record('retried'), {active:false});
    this.completed.push({attempt:parent, responses:{...this.responses}, annotations:structuredClone(this.annotations)});
    this.attempt = next; this.responses = {}; this.annotations = {};
    if (!singleExchange) this.rereadRoot = next.id;
    this.topic = 0; this.sourcePage = 0; this.page = 'play'; this.entry = null;
    this.selected = singleExchange ? '' : picked.action;
    this.editing = false; this.draft = picked.authored && !singleExchange ? picked.speech : ''; this.draftEdited = Boolean(this.draft);
    this.readThrough.clear(); this.readReturn = null; this.comparedPage = null;
    this.persist();
    return true;
  }
  record(status, attempt = this.attempt, responses = this.responses, annotations = this.annotations) {
    const now = Date.now(), current = attempt === this.attempt;
    return { id: attempt.id, kind: 'character-experience', work: this.work.episode, role: this.work.role, script: characterScript(this.work), parentId: attempt.parentId,
      status, createdAt: now, updatedAt: now, attempt, responses: { ...responses }, annotations: structuredClone(annotations), snapshot: this.snapshot(attempt, responses, annotations),
      ui: current ? { page: this.page, selected: this.selected, editing: this.editing, draft: this.draft, draftEdited: this.draftEdited, sourcePage: this.sourcePage, topic: this.topic, originalIndex: this.originalIndex, readReturn: this.readReturn, ...(this.rereadRoot ? {rereadRoot:this.rereadRoot} : {}), ...(this.firstReading ? {firstReading:structuredClone(this.firstReading)} : {}) } : { page: 'finish' } };
  }
  persist() {
    if (!this.work || !this.store || this.entry || this.page === 'done') return;
    const meaningful = (this.firstReading && (this.page==='first-reading' || this.firstReading.entered)) || this.attempt.state.history.length || this.selected || this.draft || this.completed.length || Object.values(this.responses).some(Boolean);
    if (!meaningful && !this.store.get(this.attempt.id)) return;
    this.store.put(this.record('active'), this.rereadRoot ? {} : { active: true });
  }
  chainIds() {
    const ids = [...this.completed.map(item => item.attempt.id), this.attempt.id];
    if (!this.rereadRoot) return ids;
    const start = ids.indexOf(this.rereadRoot);
    return start < 0 ? [this.attempt.id] : ids.slice(start);
  }
  // The whole activity from memory, so writing can be taken even when this device did not keep it.
  downloadCurrent() {
    const current = this.record(this.page === 'done' ? 'finished' : 'active');
    downloadRecordText(current, [...this.completed.map(item => this.record('retried', item.attempt, item.responses, item.annotations || {})), current]);
  }
  passage(index = this.topic) {
    const reading = this.work.readings[index];
    const p = getEpisode(this.work.episode).passages.find(p => p.id === reading.passage);
    return editorialData({ ...p, ...reading, title: reading.title || p?.title, context: reading.context || p?.context, time: reading.time });
  }
  comparePage() {
    const passage = this.passage(), moment = characterMoment(this.work, this.attempt, passage.id);
    return passage.comparePages?.[moment?.action] ?? passage.comparePage ?? 0;
  }
  speechLines(item) { return [{ kind: 'mine', label: item.kind === 'action' ? '내가 한 행동' : item.authored ? '내가 쓴 말' : '나', text: item.speech }, ...(item.authored ? [{ kind: 'meaning', label: '이야기에 전한 뜻', text: item.gist }] : [])]; }
  heardItems() { return this.attempt.state.history; }
  canCommit() { return true; }
  rereadLabel(p) { return `${this.work.flexibleMeaning ? '이 대목' : '장면 앞뒤'} ${this.readThrough.has(p.id) ? '다시 읽기' : '처음부터 읽기'}`; }
  readingSupportEnabled() { return true; }
  selectedReadingMark() {
    const passage = this.passage(), mark = this.annotations[passage.id]?.mark;
    const line = readingMark(this.work, this.attempt, passage, mark);
    return line ? { ...line, label: mark.turn === undefined ? '원작 대목에서 짚은 말' : '가상 체험에서 짚은 말' } : null;
  }
  markSourceLine(mark) {
    const passage = this.passage();
    if (mark && (mark.turn !== undefined || !readingMark(this.work, this.attempt, passage, mark))) return false;
    const annotation = { ...this.annotations[passage.id] };
    this.markNotice = mark && annotation.mark && JSON.stringify(annotation.mark) !== JSON.stringify(mark) ? '앞서 짚은 말을 새 말로 바꿨어요.' : '';
    if (mark) annotation.mark = { page: mark.page, block: mark.block };
    else delete annotation.mark;
    this.annotations[passage.id] = annotation;
    this.persist();
    return true;
  }
  reflectionMeaning(passage = this.passage(), attempt = this.attempt) {
    return characterMoment(this.work, attempt, passage.id)?.gist || '';
  }
  reflectionLegend() {
    const meaning = this.reflectionMeaning();
    return meaning ? `체험에서 ‘${meaning}’를 고를 때 한 생각은, 원작을 읽고 나니` : '원작을 읽고 나니';
  }
  readingQuestion() { return this.readingSupportEnabled() ? literaryReadingQuestion(this.work, this.attempt, this.passage()) : this.passage().question; }
  commitAction(revision) {
    const next = speakAsCharacter(this.work, this.attempt, this.selected, this.authoredSpeech(), revision);
    if (next === this.attempt) return false;
    this.attempt = next; this.selected = ''; this.editing = false; this.draft = ''; this.draftEdited = false;
    this.page = characterResult(this.work, next) || retryExchangeRead(next) ? 'ending' : 'play';
    return true;
  }
  commitLabel(selected) { if (selected?.kind === 'action') return '이렇게 하기'; return this.work.flexibleMeaning && this.editing ? `‘${selected.gist || selected.label}’ 뜻으로 말하기` : this.editing ? '이 뜻으로 이어가기' : this.hasOwnDraft() ? '예시 문장으로 말하기' : '이렇게 말하기'; }
  selectedChoice() { return characterChoices(this.work, this.attempt).find(item => item.id === this.selected); }
  // An input event marks a draft as the student's even when it equals an example. Text that matches no example
  // cannot be a program default, so it is kept as well; equal text without an input stays the example.
  hasOwnDraft() { return Boolean(this.work.flexibleMeaning && (this.draftEdited || (this.draft && !characterChoices(this.work, this.attempt).some(item => item.speech === this.draft)))); }
  chooseMeaning(id) {
    this.selected = id;
    if (this.work.flexibleMeaning && this.editing && !this.hasOwnDraft()) this.draft = this.selectedChoice().speech;
  }
  openComposer() {
    if (!this.selectedChoice() || this.selectedChoice().kind === 'action') return;
    if (!this.hasOwnDraft()) this.draft = this.selectedChoice().speech;
    this.editing = true;
  }
  writeDraft(value) { this.draft = value; this.draftEdited = true; }
  authoredSpeech() { return this.editing && (!this.work.flexibleMeaning || this.hasOwnDraft()) ? this.draft : undefined; }
  draftError() { return !this.draft.trim() ? '할 말을 써 주세요.' : [...this.draft].length > speechLimit ? `${speechLimit}자 안으로 써 주세요.` : ''; }
}
