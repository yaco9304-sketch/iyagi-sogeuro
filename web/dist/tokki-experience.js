import { enableLegacyLocalIds } from './local-id.js';
import { editorialData } from './editorial-copy.js';
import { firstReadingFor, newFirstReading, restoreFirstReading, firstReadingSnapshot } from './first-reading.js';
import { markedConversationLine, rabbitReadingQuestion, thoughtChanges } from './reading-support.js';
import * as tokkiData from './tokki-experience-data-v5r2.js';
import * as tokkiDataR1 from './tokki-experience-data-v5.js';
import * as tokkiDataInterim from './tokki-experience-data-v5r2-interim.js';
import { actions, introduction, version } from './tokki-experience-data-v5.js';
import { contentDigest } from './content-digest.js';
import { downloadRecordText } from './experience-records.js';
import { createExperience, enterCourt, availableActions, applyAction, outcome, comparisonFor, speechLimit } from './tokki-experience-engine.js';

enableLegacyLocalIds();

const names = { king: '용왕', turtle: '자라' };
const topicNames = { doubt: '용왕의 말', claim: '토끼의 장담', shore: '육지에서 한 행동' };

export const tokkiWork = 'tokki-palace';
const scriptOf = data => `${data.version}#${contentDigest({ ...data })}`;
export const tokkiScript = scriptOf(tokkiData);
// New activities read the corrected r2. An activity saved with an earlier reading keeps it, and resumes as written.
export const tokkiScriptR1 = scriptOf(tokkiDataR1);
export const tokkiScriptInterim = scriptOf(tokkiDataInterim);
const readingEditions = new Map([[tokkiScript, tokkiData], [tokkiScriptInterim, tokkiDataInterim], [tokkiScriptR1, tokkiDataR1]]);
const topicOf = page => page.topicId || page.id;
// Rebuild an attempt from its actions with the current engine. Any difference means read-only.
export function replayTokkiAttempt(attempt) {
  try {
    if (attempt?.version !== version || !Array.isArray(attempt.state?.history)) return null;
    let replay = createExperience(version);
    for (const item of attempt.state.history) {
      if (item.place === 'court' && replay.state.place === 'foyer') replay = enterCourt(replay);
      const next = applyAction(replay, item.action, replay.state.revision, item.authored ? item.speech : undefined);
      if (next === replay) return null;
      replay = next;
    }
    if (attempt.state.place !== 'foyer' && replay.state.place === 'foyer') replay = enterCourt(replay);
    if (JSON.stringify(replay.state) !== JSON.stringify(attempt.state) || JSON.stringify(replay.checkpoint) !== JSON.stringify(attempt.checkpoint)) return null;
    return { ...replay, id: attempt.id, parentId: attempt.parentId };
  } catch { return null; }
}

export class TokkiExperience {
  constructor(store) { this.store = store; this.reset(); }
  get originalPages() { return editorialData(readingEditions.get(this.script).originalPages); }
  reset() {
    this.script = tokkiScript;
    this.firstReading = newFirstReading(this.firstReadingConfig());
    this.comparisonPane = 'source'; this.presentedRevision = null;
    this.cleanupRecap?.(); this.cleanupRecap = null;
    this.attempt = createExperience(); this.completed = []; this.page = 'cover';
    this.selected = ''; this.originalIndex = 0; this.topic = 'claim'; this.marked = null; this.reflectionPage = null; this.markNotice = '';
    this.responses = {}; this.annotations = {}; this.readReturn = null; this.drafts = {}; this.draftEdits = {}; this.editing = false; this.seenStages = new Set(); this.stagePlace = null;
    this.entered = false; this.entry = null; this.resumeId = null; this.confirm = false; this.deleted = false; this.deleteFailed = false;
  }
  firstReadingConfig() { return firstReadingFor('palace-draft-v4','rabbit'); }
  // N1: decide on entry whether a saved activity must be chosen first. Nothing saved is shown before a choice.
  enter() {
    this.entered = true; this.freshPage = this.page;
    if (!this.store) return;
    const requested = this.resumeId && this.store.get(this.resumeId);
    this.resumeId = null;
    if (requested && this.restorable(requested)) { this.restore(requested); return; }
    const saved = this.store.activeFor(tokkiWork);
    if (saved) this.entry = saved.id;
  }
  restorable(record) {
    return Boolean(record?.kind === 'tokki-experience' && record.work === tokkiWork && readingEditions.has(record.script) && replayTokkiAttempt(record.attempt));
  }
  restore(record) {
    this.script = record.script;
    const attempt = replayTokkiAttempt(record.attempt), ui = record.ui, ended = Boolean(outcome(attempt));
    const originalPages = this.originalPages;
    this.completed = this.store.chain(record.id).slice(0, -1).filter(item => this.restorable(item))
      .map(item => ({ attempt: replayTokkiAttempt(item.attempt), responses: { ...item.responses }, annotations: structuredClone(item.annotations || {}), marked: originalPages.some(p => p.id === item.ui.marked) ? item.ui.marked : null }));
    this.attempt = attempt; this.responses = { ...record.responses }; this.annotations = structuredClone(record.annotations || {}); this.entry = null;
    this.presentedRevision = attempt.state.revision; // a reloaded reply is not a new one
    this.firstReading = restoreFirstReading(record,this.store.chain(record.id));
    const pages = ended ? ['ending', 'original', 'finish'] : ['cover', 'opening', 'play', ...(this.firstReading && !this.firstReading.entered ? ['first-reading'] : [])];
    this.page = pages.includes(ui.page) ? ui.page : ended ? 'ending' : 'play';
    this.selected = availableActions(attempt).includes(ui.selected) ? ui.selected : '';
    this.editing = Boolean(this.selected && ui.editing === true);
    this.drafts = Object.fromEntries(Object.entries(ui.drafts && typeof ui.drafts === 'object' ? ui.drafts : {}).filter(([key, value]) => key.length <= 100 && typeof value === 'string' && value.length <= 2000).slice(0, 50));
    this.draftEdits = Object.fromEntries(Object.entries(ui.draftEdits || {}).filter(([key, value]) => Object.hasOwn(this.drafts, key) && value === true));
    this.topic = originalPages.some(p => p.id === ui.topic) ? ui.topic : 'claim';
    this.marked = originalPages.some(p => p.id === ui.marked) ? ui.marked : null;
    this.reflectionPage = Number.isInteger(ui.sourcePage) && topicOf(originalPages[ui.sourcePage] || {}) === this.topic ? ui.sourcePage : null;
    this.originalIndex = Number.isInteger(ui.originalIndex) && ui.originalIndex >= 0 && ui.originalIndex < originalPages.length ? ui.originalIndex : 0;
    this.readReturn = (ui.readReturn === 'play' && this.page === 'opening' && !ended) || (ui.readReturn === 'finish' && this.page === 'original' && ended) ? ui.readReturn : null;
  }
  snapshot(attempt = this.attempt, responses = this.responses, annotations = this.annotations) {
    const ending = outcome(attempt);
    const lines = attempt.state.history.flatMap(item => [
      { kind: 'mine', label: item.authored ? '내가 쓴 말' : '나', text: item.speech },
      ...(item.authored ? [{ kind: 'meaning', label: '이야기에 전한 뜻', text: item.gist }] : []),
      { kind: 'reply', label: `${names[item.speaker]} · ${this.originLabel(item.origin)}`, text: item.response }]);
    return { workTitle: '토끼전', title: introduction.title, roleName: '토끼', lines, ending: ending ? `${ending.title} ${ending.text}` : null,
      readings: [...this.originalPages.map(p => ({ title: topicNames[p.id] || p.title, label: p.passage ? '원작 대목 · 현대어' : '원작 줄거리', text: [p.before, p.text, p.after, p.location].filter(Boolean).join('\n\n'), response: responses[p.id] || '', ...(annotations[p.id]?.memory?.saved ? {memory: (attempt.state.history[annotations[p.id]?.memory.turn]?.gist || '') + ' · ' + annotations[p.id]?.memory.text} : {}), ...(this.readingMarkFor(p.id, annotations[p.id]?.mark, attempt) ? { marked: `${this.readingMarkFor(p.id, annotations[p.id].mark, attempt).label} · ${this.readingMarkFor(p.id, annotations[p.id].mark, attempt).text}` } : {}), ...(thoughtChanges[annotations[p.id]?.change] ? { thoughtChange: thoughtChanges[annotations[p.id].change], thoughtBasis: comparisonFor(attempt, p.id)?.gist || '' } : {}) })), ...firstReadingSnapshot(this.firstReadingConfig(), this.firstReading)],
      drafts: attempt === this.attempt ? [...new Set(Object.entries(this.drafts).filter(([key, value]) => value.trim() && this.draftEdits[key]).map(([, value]) => value))].slice(0, 20) : [] };
  }
  record(status, attempt = this.attempt, responses = this.responses, annotations = this.annotations) {
    const now = Date.now(), current = attempt === this.attempt;
    return { id: attempt.id, kind: 'tokki-experience', work: tokkiWork, role: 'rabbit', script: this.script, parentId: attempt.parentId,
      status, createdAt: now, updatedAt: now, attempt, responses: { ...responses }, annotations: structuredClone(annotations), snapshot: this.snapshot(attempt, responses, annotations),
      ui: current ? { page: this.page, selected: this.selected, editing: this.editing, drafts: { ...this.drafts }, draftEdits: { ...this.draftEdits }, topic: this.topic, sourcePage: this.sourcePage, marked: this.marked, originalIndex: this.originalIndex, readReturn: this.readReturn, ...(this.firstReading ? {firstReading:structuredClone(this.firstReading)} : {}) } : { page: 'finish' } };
  }
  persist() {
    if (!this.store || this.entry || this.page === 'done') return;
    const meaningful = (this.firstReading && (this.page==='first-reading' || this.firstReading.entered)) || this.attempt.state.history.length || this.attempt.state.place !== 'foyer' || this.selected || Object.values(this.drafts).some(Boolean) || this.completed.length || Object.values(this.responses).some(Boolean);
    if (!meaningful && !this.store.get(this.attempt.id)) return;
    this.store.put(this.record('active'), { active: true });
  }
  chainIds() { return [...this.completed.map(item => item.attempt.id), this.attempt.id]; }
  // The whole activity from memory, so writing can be taken even when this device did not keep it.
  downloadCurrent() {
    const current = this.record(this.page === 'done' ? 'finished' : 'active');
    downloadRecordText(current, [...this.completed.map(item => this.record('retried', item.attempt, item.responses, item.annotations || {})), current]);
  }
  // Returns true when the click was an N1 record control handled here.
  originLabel(origin) { return origin?.kind === 'adapted' ? '원작을 바꾼 대사' : '새로 만든 대사'; }
  draftKey() { return `${this.attempt.state.place}:${this.attempt.state.revision}`; }
  hasOwnDraft() { return Boolean(this.draftEdits[this.draftKey()]); }
  chooseMeaning(id) {
    this.selected = id;
    if (this.editing && !this.hasOwnDraft()) this.drafts[this.draftKey()] = actions[id].speech;
  }
  draftError(value) {
    return !value.trim() ? '할 말을 써 주세요.' : [...value].length > speechLimit ? `${speechLimit}자 안으로 써 주세요.` : '';
  }
  get sourcePage() {
    return Number.isInteger(this.reflectionPage) && topicOf(this.originalPages[this.reflectionPage] || {}) === this.topic
      ? this.reflectionPage : this.originalPages.findIndex(p => p.id === this.topic);
  }
  sourceBlocks(page) { return page.blocks || (page.passage ? [{ kind: 'speech', text: page.text }] : []); }
  readingMarkFor(topic, mark, attempt = this.attempt) {
    if (mark?.turn !== undefined) {
      const line = markedConversationLine({ speakers: names }, attempt, mark);
      return line ? { ...line, label: '가상 체험에서 짚은 말' } : null;
    }
    if (!Number.isInteger(mark?.page) || !Number.isInteger(mark?.block)) return null;
    const page = this.originalPages[mark.page];
    if (!page?.passage || topicOf(page) !== topic) return null;
    const block = this.sourceBlocks(page)[mark.block];
    if (!block || block.kind === 'omission') return null;
    return { page: mark.page, block: mark.block, text: block.speaker ? `${block.speaker}: ${block.text}` : block.text, label: '원작 대목에서 짚은 말' };
  }
  selectedReadingMark() { return this.readingMarkFor(this.topic, this.annotations[this.topic]?.mark); }
  markSourceLine(mark) {
    if (mark && (mark.turn !== undefined || !this.readingMarkFor(this.topic, mark))) return false;
    const annotation = { ...this.annotations[this.topic] };
    this.markNotice = mark && annotation.mark && JSON.stringify(annotation.mark) !== JSON.stringify(mark) ? '앞서 짚은 말을 새 말로 바꿨어요.' : '';
    if (mark) annotation.mark = { page: mark.page, block: mark.block };
    else delete annotation.mark;
    this.annotations[this.topic] = annotation;
    this.persist();
    return true;
  }
  reflectionLegend() {
    const meaning = comparisonFor(this.attempt, this.topic)?.gist;
    return meaning ? `체험에서 ‘${meaning}’를 고를 때 한 생각은, 원작을 읽고 나니` : '원작을 읽고 나니';
  }
  readingQuestion(topic) {
    return rabbitReadingQuestion(topic);
  }
}
