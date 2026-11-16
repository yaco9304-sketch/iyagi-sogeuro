import { editorialData, editorialText } from './editorial-copy.js';
import { playEffect } from './sound-effects.js';
import {firstReadingFor,newFirstReading,restoreFirstReading,firstReadingView,firstReadingMemory,firstReadingSnapshot,mountFirstReading} from './first-reading.js';
import { markedConversationLine, displayReadingText, rabbitReadingQuestion, thoughtChanges } from './reading-support.js';
import { comparisonView, bindComparison, reflectionSelection, returnToReflection } from './comparison-view.js';
import { recapMarkup, mountRecap } from './tokki-recap.js';
import { stageFor } from './tokki-stage.js';
import { retryComparisonFor } from './tokki-retry-comparison.js';
import { rabbitRetrySituation, retryContextMarkup, retryNextMarkup, retryScopeMarkup } from './retry-situation.js';
import * as tokkiData from './tokki-experience-data-v5r2.js';
import * as tokkiDataR1 from './tokki-experience-data-v5.js';
import * as tokkiDataInterim from './tokki-experience-data-v5r2-interim.js';
import { actions, introduction, opening, provenance, sceneArt, sharedClaimHelp, version } from './tokki-experience-data-v5.js';
import { contentDigest } from './content-digest.js';
import { chooseMarkup, doneMarkup, saveStatusMarkup, syncSaveStatus, downloadRecordText } from './experience-records.js';
import { createExperience, enterCourt, availableActions, applyAction, outcome, retryExperience, comparisonFor, observe, speechLimit, validAuthoredSpeech, turnPrompt } from './tokki-experience-engine.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const names = { king: '용왕', turtle: '자라' };
const button = (id, text, extra = '') => `<button type="button" class="story-button" data-palace="${id}" ${extra}>${text}</button>`;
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
      readings: [...this.originalPages.map(p => ({ title: topicNames[p.id] || p.title, label: p.passage ? '원작 대목 · 현대어' : '원작 줄거리', text: [p.before, p.text, p.after, p.location].filter(Boolean).join('\n\n'), response: responses[p.id] || '', ...(this.readingMarkFor(p.id, annotations[p.id]?.mark, attempt) ? { marked: `${this.readingMarkFor(p.id, annotations[p.id].mark, attempt).label} · ${this.readingMarkFor(p.id, annotations[p.id].mark, attempt).text}` } : {}), ...(thoughtChanges[annotations[p.id]?.change] ? { thoughtChange: thoughtChanges[annotations[p.id].change], thoughtBasis: comparisonFor(attempt, p.id)?.gist || '' } : {}) })), ...firstReadingSnapshot(this.firstReadingConfig(), this.firstReading)],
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
  recordAction(action, render, container) {
    if (action === 'resume' && this.entry) {
      const saved = this.store.get(this.entry);
      if (!this.restorable(saved)) return true;
      this.restore(saved);
    }
    else if (action === 'start-new' && this.entry) { const page = this.freshPage; this.store.setActive(tokkiWork, null); this.reset(); this.entered = true; this.page = page; this.freshPage = page; }
    else if (action === 'open-record') { location.hash = `#experience-record:${this.entry || this.attempt.id}`; return true; }
    else if (action === 'finish-activity' && this.page === 'finish') {
      this.page = 'done'; this.confirm = false;
      this.store?.put(this.record('finished'), { active: false });
    }
    else if (action === 'download-text') { this.downloadCurrent(); return true; }
    else if (action === 'delete-ask' && this.page === 'done') { this.confirm = true; this.deleteFailed = false; }
    else if (action === 'delete-cancel') { this.confirm = false; this.deleteFailed = false; }
    else if (action === 'delete-confirm' && this.page === 'done' && (this.confirm || this.deleteFailed)) {
      // Say it is gone only once storage no longer holds it; otherwise keep the record and offer a retry.
      if (this.store.remove(this.chainIds())) { this.reset(); this.entered = true; this.page = 'done'; this.deleted = true; }
      else { this.confirm = false; this.deleteFailed = true; }
    }
    else return false;
    render();
    if (action === 'delete-ask' || (action === 'delete-confirm' && this.deleteFailed)) container.querySelector('[data-record-action="delete-confirm"]')?.focus();
    else if (action === 'delete-cancel') container.querySelector('[data-record-action="delete-ask"]')?.focus();
    return true;
  }
  heading(title) { return `<h1 id="chapter-title" tabindex="-1">${escape(title)}</h1>`; }
  history(attempt = this.attempt) {
    return attempt.state.history.length ? `<details class="palace-memory"><summary>내가 한 말 되짚기</summary><ol>${attempt.state.history.map(item => `<li>${this.spoken(item)}<small>${item.listeners.map(id => names[id]).join('·')}가 들음</small>${item.meaningDriven ? '<small>고른 뜻에 따른 장면</small>' : ''}<p><span class="palace-speaker">${names[item.speaker]}의 대답</span>${escape(item.response)}</p>${this.originNote(item.origin)}</li>`).join('')}</ol></details>` : '';
  }
  spoken(item, label) {
    return `<p class="palace-spoken">${escape(label || (item.authored ? '내가 쓴 말' : '나'))}: ${escape(item.speech)}</p>${item.authored ? `<p class="palace-meaning">이야기에 전한 뜻: ${escape(item.gist)}</p>` : ''}`;
  }
  originLabel(origin) { return origin?.kind === 'adapted' ? '원작을 바꾼 대사' : '새로 만든 대사'; }
  originNote(origin) { return origin ? `<details class="character-origin"><summary>이 대답의 바탕</summary><p>${this.originLabel(origin)}</p><p>${escape(editorialText(origin.note))}</p><p>${escape(editorialText(origin.location || origin.scene))}</p></details>` : ''; }
  draftKey() { return `${this.attempt.state.place}:${this.attempt.state.revision}`; }
  hasOwnDraft() { return Boolean(this.draftEdits[this.draftKey()]); }
  chooseMeaning(id) {
    this.selected = id;
    if (this.editing && !this.hasOwnDraft()) this.drafts[this.draftKey()] = actions[id].speech;
  }
  meaningChoices() {
    return `<fieldset><legend>${escape(turnPrompt(this.attempt).question)}</legend>${availableActions(this.attempt).map(id => `<label><input type="radio" name="palace-action" value="${id}" ${this.selected === id ? 'checked' : ''}><span data-choice-speech="${escape(actions[id].speech)}">${escape(actions[id].label)}</span></label>`).join('')}</fieldset>`;
  }
  composer() {
    const draft = this.drafts[this.draftKey()] ?? '';
    return `<section class="palace-composer" aria-label="내 말로 쓰기"><div class="palace-choices">${this.meaningChoices()}</div><p class="palace-meaning" data-palace-meaning>내가 고른 뜻: ${escape(actions[this.selected].gist)}</p><label for="palace-authored">${escape(actions[this.selected].target)}에게 할 말</label><textarea id="palace-authored" rows="3" aria-describedby="palace-write-rule palace-write-error">${escape(draft)}</textarea><p id="palace-write-rule" class="palace-write-note">이야기는 고른 뜻에 따라 이어져요.</p><p id="palace-write-error" class="palace-write-note" aria-live="polite">${this.draftError(draft)}</p><div class="palace-compose-tools">${button('clear-draft', '지우고 새로 쓰기')}${button('cancel-draft', '선택으로 돌아가기')}</div>${button('commit', `‘${actions[this.selected].label}’ 뜻으로 말하기`, validAuthoredSpeech(draft) ? '' : 'disabled')}</section>`;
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
  syncReadingMarkControls(root) {
    const marked = this.selectedReadingMark();
    root.querySelectorAll('[data-palace="mark-line"]').forEach(control => control.setAttribute('aria-pressed', String(marked?.turn === Number(control.dataset.markTurn) && marked?.part === control.dataset.markPart)));
    root.querySelectorAll('[data-palace="clear-mark"]').forEach(control => { control.hidden = !marked; });
    root.querySelectorAll('[data-reading-mark-status]').forEach(node => { node.textContent = [this.markNotice, marked ? `${marked.label} · ${marked.text}` : '아직 짚은 말이 없어요.'].filter(Boolean).join(' '); });
  }
  sourceTurns() {
    const pages = this.originalPages.map((p, i) => topicOf(p) === this.topic ? i : -1).filter(i => i >= 0);
    if (pages.length < 2) return '';
    return `<nav class="palace-turns" aria-label="원작 대목 쪽 넘기기">${button('source-prev', '← 앞쪽', this.sourcePage === pages[0] ? 'disabled' : '')}${button('source-next', '뒤쪽 →', this.sourcePage === pages.at(-1) ? 'disabled' : '')}</nav>`;
  }
  sourceText(page, full = true) {
    const blocks = this.sourceBlocks(page);
    const excerpt = blocks.length ? blocks.map((block, index) => {
      const mark = page.passage && block.kind !== 'omission' ? ` data-source-block="${index}"` : '';
      return block.speaker ? `<div class="palace-utterance"${mark}><span class="palace-speaker">${escape(block.speaker)}</span><blockquote>${escape(block.text)}</blockquote></div>` : `<p data-original-kind="${block.kind}"${mark}${block.kind === 'omission' ? ' class="palace-write-note"' : ''}>${escape(block.text)}</p>`;
    }).join('') : `<p class="palace-source-summary">${escape(page.text)}</p>`;
    const lead = full ? page.before : page.compareBefore ?? page.before;
    return `<div class="palace-source-text">${lead ? `<p><small>앞뒤 줄거리 요약</small> ${escape(lead)}</p>` : ''}${excerpt}${full && page.after ? `<p>${escape(page.after)}</p>` : ''}</div>`;
  }
  sceneFigure(id) {
    const art = sceneArt[id];
    return `<figure class="palace-scene-art"><img src="${art.src}" alt="${escape(art.alt)}" width="${art.width}" height="${art.height}" decoding="async"></figure>`;
  }
  stage(scene) {
    const animated = !this.seenStages.has(scene.key);
    return `<figure class="palace-figure palace-situation palace-pov"><div class="palace-stage" role="img" aria-label="${escape(scene.label)}" data-stage-key="${escape(scene.key)}" data-stage-place="${scene.place}" data-stage-animate="${animated}" data-stage-enter="${animated && this.stagePlace !== scene.place}"><img class="palace-stage-backdrop" src="${scene.background}" alt="" width="1672" height="941"></div>${scene.condition ? `<figcaption>${escape(scene.condition)}</figcaption>` : ''}</figure>`;
  }
  dialogue(scene, newReaction = false) {
    const { before, quote, after } = scene.line;
    const beforeText = scene.speaker ? before : displayReadingText(before);
    return `<div class="palace-dialogue" role="status" data-new-reaction="${newReaction}">${beforeText.trim() ? `<p class="palace-observation"><span class="palace-line-label">${scene.beforeLabel}</span>${escape(beforeText)}</p>` : ''}${quote ? `<div class="palace-utterance" data-speaker="${scene.speaker}"><span class="palace-speaker">${names[scene.speaker]}</span><p>${escape(quote)}</p></div>` : ''}${after.trim() ? `<p class="palace-observation"><span class="palace-line-label">${scene.afterLabel}</span>${escape(after)}</p>` : ''}</div>`;
  }
  sources() {
    return `<details class="palace-source"><summary>글과 그림 출처</summary><h2>원작과 현대어</h2><p>『${escape(provenance.title)}』, ${escape(provenance.edition)}. 원작 대사는 현대어로 옮겼고, 앞뒤 줄거리는 요약했어요.</p><ul><li>작품 속 상황: ${escape(opening.location)}</li>${this.originalPages.map(p => `<li>${escape(p.title)}: ${escape(p.location)}${p.passage ? ` / 대사 PDF ${p.passage.scanPage}쪽, 현대어 풀이` : ' / 직접 인용이 아닌 요약'}</li>`).join('')}</ul><p>여기서 읽은 부분은 용궁을 벗어난 사건이에요. 작품에는 그 뒤의 이야기도 이어져요.</p><a href="${escape(provenance.url)}" target="_blank" rel="noopener noreferrer">원전 소장본 스캔 보기</a><h2>내가 바꾼 장면</h2><p>병풍 밖 대화, 다른 약을 찾는 길, 앞말의 충돌을 짚는 반응은 새로 만든 전개예요. 용왕이 증거를 묻고 육지로 보내는 대답은 원작에서 가져와 바꾸었어요. 각 대답의 바탕에서 구별할 수 있어요. 직접 쓴 말은 내가 만든 말이며, 이야기는 함께 고른 뜻에 따라 이어져요.</p><h2>삽화</h2><p>그림은 작품을 바탕으로 제작한 삽화이며 원전 그림이 아니에요. 원작 읽기의 용궁 그림은 Kling으로, 육지와 이동 장면은 GPT 내장 이미지 생성 도구로 제작했어요. 자라의 출발 그림은 AGY의 아르곤에게 제작을 맡겼고, 실제 이미지 생성 도구는 별도 이력에 기록했어요. 복습영상은 Kling으로 제작했어요. 체험의 병풍과 용궁 배경, 눈앞의 자라와 용왕은 GPT 내장 이미지 생성 도구로 새로 그렸어요. 인물이 된 내 눈높이에서 보는 가상 장면이에요. 도구 이름은 첫 화면의 ‘저작권 및 출처’에서 볼 수 있어요.</p></details>`;
  }
  comparison() {
    const own = comparisonFor(this.attempt, this.topic);
    return `<section class="palace-comparison" aria-labelledby="palace-own-title"><h2 id="palace-own-title">${escape(own.label)}</h2>${own.speech ? this.spoken(own) : ''}${own.meaningDriven ? '<small>고른 뜻에 따른 장면</small>' : ''}${own.response ? `<p><span class="palace-speaker">${names[own.speaker]}의 대답</span>${escape(own.response)}</p>${this.originNote(own.origin)}` : ''}${own.context ? `<p>${escape(own.context)}</p>` : ''}</section>`;
  }
  readingSupport(topic) {
    const history = this.attempt.state.history, mark = this.annotations[topic.id]?.mark;
    const selected = this.selectedReadingMark(), annotation = this.annotations[topic.id] || {};
    const turns = history.map((_, i) => i).slice(-2);
    return `<div class="palace-reading-support">${button('reading-support', selected ? '표시한 말 다시 보기' : '다시 들리는 말 짚기', 'aria-haspopup="dialog"')}<dialog class="conversation-tools-dialog" data-rabbit-reading-support aria-labelledby="rabbit-reading-support-title"><h2 id="rabbit-reading-support-title">원작을 읽고 다시 들리는 말</h2><p>용궁의 토끼는 용왕의 의심과 자라의 반박을 들어요. 자라가 나중에 육지에서 할 말은 이때 듣지 않았어요.</p><p>독자는 뒤의 육지에서 “요술인 줄 몰랐더냐?”라는 말과, 자라가 토끼의 웃음을 잘못 알아들은 서술까지 읽어요.</p><small>근거: 『토생전』 PDF 21–23·27·38–39쪽. 체험 속 대화는 원작과 구별해요.</small><p>지금 다르게 들리는 말이 있나요? 표시하지 않아도 좋아요.</p><p data-reading-mark-status role="status"></p><ol>${turns.flatMap(turn => ['said', 'heard'].map(part => `<li>${button('mark-line', escape(markedConversationLine({ speakers: names }, this.attempt, { turn, part }).text), `data-mark-turn="${turn}" data-mark-part="${part}" aria-pressed="${mark?.turn === turn && mark?.part === part}"`)}</li>`)).join('')}</ol>${button('clear-mark', '표시 지우기', selected ? '' : 'hidden')}<form method="dialog"><button class="story-button" autofocus>돌아가기</button></form></dialog>${selected ? `<blockquote data-marked-line>${escape(selected.text)}</blockquote>` : ''}<details><summary>읽고 난 내 생각 · 선택</summary><fieldset><legend>원작을 읽고 나니</legend>${Object.entries(thoughtChanges).map(([value, label]) => `<label><input type="radio" name="reading-thought-change" value="${value}" ${annotation.change === value ? 'checked' : ''}>${label}</label>`).join('')}${button('clear-thought-change', '선택 지우기')}</fieldset></details></div>`;
  }
  readingQuestion(topic) {
    return rabbitReadingQuestion(topic);
  }
  retryComparison() {
    if (this.topic !== 'claim') return '';
    const previous = this.completed.find(record => record.attempt.id === this.attempt.parentId)?.attempt;
    const pair = retryComparisonFor(this.attempt, previous);
    if (!pair) return '';
    const situation = rabbitRetrySituation(this.attempt, previous);
    const column = (label, item, next) => `<section aria-label="${label}"><h3>${label}</h3>${this.spoken(item)}<p class="palace-retry-response"><span class="palace-speaker">${names[item.speaker]}의 대답</span>${escape(item.response)}</p>${this.originNote(item.origin)}${item.meaningDriven ? '<small>고른 뜻에 따른 장면</small>' : ''}${retryNextMarkup(next)}</section>`;
    const sameReply = pair.before.response === pair.after.response;
    const authored = pair.before.authored || pair.after.authored || pair.kind === 'mode';
    return `<details class="palace-retry-comparison" data-retry-difference="${pair.kind}"><summary>앞서 한 말과 비교하기</summary><p class="palace-kicker">내가 바꾼 장면 · 가상 체험</p><p>병풍 밖에서 오간 말은 그대로예요. 같은 갈림길의 두 선택을 비교해요.</p>${retryContextMarkup(situation)}<div class="palace-retry-grid">${column('앞서 한 말', pair.before, situation?.left)}${column('다시 해 본 말', pair.after, situation?.right)}</div>${retryScopeMarkup(situation)}${sameReply ? '<p class="palace-write-note">대답은 같았어요.</p>' : ''}${authored ? '<p class="palace-write-note">이야기는 고른 뜻에 따라 이어져요.</p>' : ''}<div class="palace-reread">${button('reread', '토끼의 장담 다시 읽기')}</div></details>`;
  }
  view() {
    const a = this.attempt, s = a.state, ending = outcome(a), originalPages = this.originalPages;
    const newReaction = s.history.length > 0 && this.presentedRevision !== s.revision;
    this.presentedRevision = s.revision;
    let body;
    if (this.entry) body = chooseMarkup({ kicker: '토끼전 · 토끼', restorable: this.restorable(this.store.get(this.entry)) });
    else if (this.page === 'done') {
      const chain = this.chainIds().length;
      body = doneMarkup({ roleName: '토끼', said: s.history.length, thoughts: Object.values(this.responses).filter(value => value.trim()).length, store: this.store, stored: Boolean(this.store?.get(a.id)) && !this.deleted, deleted: this.deleted, deleteFailed: this.deleteFailed, confirm: this.confirm, scope: chain > 1 ? `이번 활동의 시도 ${chain}개를` : '이번 활동 기록을' });
    } else if (this.page === 'cover') {
      body = `<div class="palace-layout">${this.sceneFigure('journey')}<section class="palace-copy"><p class="palace-kicker">토끼전 · 작품과 나의 장면</p>${this.heading(displayReadingText(introduction.title))}<div class="palace-introduction">${introduction.paragraphs.map(p => `<p>${escape(displayReadingText(p))}</p>`).join('')}</div><p class="palace-rule">${escape(displayReadingText(introduction.rule))}</p>${button('begin', '작품 속으로')}${button('watch-recap', '줄거리 영상 보기', 'aria-haspopup="dialog" aria-controls="palace-recap"')}</section></div>${recapMarkup()}`;
    } else if (this.page === 'first-reading' && this.firstReading) {
      body = firstReadingView(this.firstReadingConfig(),this.firstReading);
    } else if (this.page === 'opening') {
      body = `<section class="palace-original palace-illustrated"><header><p class="palace-kicker">작품 속 상황 · 원작 줄거리</p>${this.heading(opening.title)}</header><div class="palace-scene-spread">${this.sceneFigure('arrival')}<div class="palace-scene-copy">${opening.paragraphs.map(p => `<p>${escape(p)}</p>`).join('')}<p class="palace-rule">${escape(opening.question)}</p>${button('opening-next', this.readReturn ? '내 장면으로 돌아가기' : this.firstReading && !this.firstReading.entered ? '원작 대목 먼저 읽기' : '토끼가 되어 말해 보기 →')}</div></div></section>`;
    } else if (this.page === 'original') {
      const page = originalPages[this.originalIndex];
      body = `<section class="palace-original palace-illustrated"><header><p class="palace-kicker">${page.passage ? '원작 대목 · 현대어' : '원작 줄거리'} · ${this.originalIndex + 1} / ${originalPages.length}</p>${this.heading(page.title)}</header><div class="palace-scene-spread">${this.sceneFigure(page.art || page.id)}<div class="palace-scene-copy">${this.sourceText(page)}${button('mark', this.marked === topicOf(page) ? '마음에 남은 대목으로 표시됨' : '이 대목으로 이야기하고 싶어요', `aria-pressed="${this.marked === topicOf(page)}"`)}<nav class="palace-turns" aria-label="작품 대목 넘기기">${this.originalIndex ? button('original-back', '← 앞 장면') : ''}${this.originalIndex < originalPages.length - 1 ? button('original-next', '다음 장면 →') : this.readReturn ? '' : button('original-next', '내게 남은 장면 →')}${this.readReturn ? button('reading-return', '쓰던 생각으로 돌아가기') : ''}</nav></div></div></section>`;
    } else if (this.page === 'finish') {
      const topic = originalPages.find(p => p.id === this.topic), source = originalPages[this.sourcePage];
      const help = topic.id === 'claim' && ['claim', 'persist'].includes(comparisonFor(a, 'claim').action) ? sharedClaimHelp : topic.help;
      body = `<section class="palace-original palace-reflection"><nav class="palace-topics" aria-label="이야기할 대목">${originalPages.filter(p => topicOf(p) === p.id).map(p => button('topic', topicNames[p.id], `data-topic="${p.id}" aria-pressed="${p.id === this.topic}"`)).join('')}</nav>${this.heading(this.readingQuestion(topic))}${comparisonView(`<section aria-labelledby="palace-source-title"><h2 id="palace-source-title">작품의 토끼 · ${topic.passage ? '현대어' : '줄거리'}</h2>${this.sourceText(source, false)}${this.sourceTurns()}<div class="palace-reread">${button('reread', '장면 앞뒤 다시 읽기')}</div></section>`, this.comparison(), this.comparisonPane)}${this.readingSupport(topic)}<label for="palace-reflection">내 느낌과 그 까닭 · 말로 이야기해도 좋아요.</label><div class="experience-finish"><textarea id="palace-reflection" rows="2" maxlength="1000">${escape(this.responses[this.topic] || '')}</textarea><button type="button" class="story-button" data-record-action="finish-activity">활동 마치기</button></div><div class="palace-reflection-tools">${firstReadingMemory(this.firstReadingConfig(),this.firstReading)}<details class="palace-retry"><summary>다른 말로 다시 해 보기</summary><p>용왕 앞에 섰던 순간부터 돌아가요. 병풍 밖에서 한 말은 자라가 기억해요. 앞선 생각은 내 기록에 남아요.</p>${button('retry', '다른 방법으로 해 보기')}${button('restart', '처음부터 읽기')}</details>${this.retryComparison()}<details class="palace-reference-tools"><summary>도움·기록·출처</summary><details class="palace-reading-help"><summary>생각을 이어 가려면</summary><p>${escape(displayReadingText(help))}</p><p>함께 읽는다면 같은 대목을 두고 서로 다르게 느낀 곳을 이야기해 보아요.</p>${this.attempt.state.history.some(item => item.authored) ? '<p>내가 쓴 말이 고른 뜻을 잘 전할까? 상대는 다르게 들을 수도 있을까?</p>' : ''}</details>${this.history()}${this.completed.length ? `<details class="palace-past"><summary>앞서 읽고 남긴 생각</summary>${this.completed.map((record, i) => `<p>${i + 1}번째 길 · ${escape(outcome(record.attempt).condition)}</p>${this.history(record.attempt)}${originalPages.filter(p => record.responses[p.id]).map(p => `<p>${escape(topicNames[p.id])}: ${escape(record.responses[p.id])}</p>`).join('')}`).join('')}</details>` : ''}${this.sources()}</details></div></section>`;
    } else {
      const foyer = s.place === 'foyer', prompt = turnPrompt(a);
      const scene = stageFor(a, this.page);
      const choices = availableActions(a);
      const controls = this.page === 'ending' ? `<p class="literary-connection">${escape(this.readingQuestion(originalPages.find(p => p.id === 'claim')))}</p>${button('original', '작품의 토끼는 어떻게 했을까?')}` : this.editing ? this.composer() : `${choices.length ? `<form class="palace-choices">${this.meaningChoices()}<p class="palace-speech" data-palace-speech aria-live="polite">${this.selected ? escape(actions[this.selected].speech) : '고르면 내가 할 말을 먼저 볼 수 있어요.'}</p><div class="palace-answer-actions"><div class="palace-compose-tools">${button('edit-speech', this.hasOwnDraft() ? '쓰던 말로 돌아가기' : '내 말로 고쳐 쓰기', this.selected ? '' : 'hidden')}</div>${button('commit', this.hasOwnDraft() ? '예시 문장으로 말하기' : '이렇게 말하기', this.selected ? '' : 'disabled')}</div></form>` : ''}${foyer ? button('enter', '용왕 앞으로 →') : ''}`;
      body = `<header class="palace-status"><span>${a.parentId ? '다시 바꾸어 보는 장면' : '내가 바꾸는 장면'} · 가상 체험</span><span>나 · 토끼</span></header><div class="palace-pov-heading">${this.heading(scene.title)}</div><div class="palace-encounter" data-encounter="rabbit"><section class="palace-performance" aria-label="눈앞의 장면"><p class="palace-kicker palace-place">${scene.location}</p>${this.stage(scene)}</section>${scene.mine ? `<div class="palace-my-line">${this.spoken(scene.mine, scene.mineLabel)}</div>` : ''}<section class="palace-reply" aria-label="대화와 내 차례">${scene.meaningDriven ? '<p class="palace-write-note">고른 뜻에 따른 장면</p>' : ''}${this.dialogue(scene, newReaction)}${controls}</section>${this.page === 'play' ? `<div class="palace-tools">${button('opening', '작품 속 상황 다시 읽기')}${firstReadingMemory(this.firstReadingConfig(),this.firstReading)}${button('observe', '주위를 살피기', 'aria-haspopup="dialog" aria-controls="palace-observe"')}<dialog id="palace-observe" class="palace-observe" aria-labelledby="palace-observe-title" aria-describedby="palace-observe-text"><header class="dialog-header"><h2 id="palace-observe-title">주위를 살피기</h2>${button('close-observe', '닫기', 'autofocus')}</header><div class="dialog-body"><p id="palace-observe-text">${escape(observe(a))}</p></div></dialog>${this.history()}</div>` : ''}</div>`;

    }
    return `<article class="palace-sheet" data-palace-page="${this.entry ? 'choose' : this.page}" data-palace-revision="${s.revision}">${this.page === 'done' && !this.entry ? '' : saveStatusMarkup(this.store)}${body}</article>`;
  }
  mount(container, render) {
    this.cleanupRecap?.(); this.cleanupRecap = null;
    const sheet = container.querySelector('.palace-sheet');
    mountFirstReading(sheet,this,render,()=>syncSaveStatus(sheet,this.store));
    this.cleanupRecap = mountRecap(sheet, () => { this.readReturn = null; this.page = 'opening'; render(); })?.cleanup;
    const stage = sheet.querySelector('.palace-stage');
    if (stage) {
      this.seenStages.add(stage.dataset.stageKey);
      this.stagePlace = stage.dataset.stagePlace;
      const fail = () => { stage.hidden = true; };
      stage.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', fail, { once: true });
        if (img.complete && !img.naturalWidth) fail();
      });
    }
    const observation = sheet.querySelector('#palace-observe');
    observation?.addEventListener('close', () => sheet.querySelector('[data-palace="observe"]')?.focus({ preventScroll: true }));
    observation?.addEventListener('click', event => {
      if (event.target !== observation) return;
      const box = observation.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) observation.close();
    });
    sheet.addEventListener('change', event => {
      if (event.target.name === 'reading-thought-change' && Object.hasOwn(thoughtChanges, event.target.value)) {
        this.annotations[this.topic] = { ...this.annotations[this.topic], change: event.target.value }; this.persist(); syncSaveStatus(sheet, this.store); return;
      }
      if (event.target.name !== 'palace-action') return;
      this.chooseMeaning(event.target.value);
      const preview = sheet.querySelector('[data-palace-speech]');
      if (preview) preview.textContent = actions[this.selected].speech;
      const edit = sheet.querySelector('[data-palace="edit-speech"]');
      if (edit) edit.hidden = false;
      if (this.editing) {
        if (!this.hasOwnDraft()) sheet.querySelector('#palace-authored').value = this.drafts[this.draftKey()];
        sheet.querySelector('[data-palace-meaning]').textContent = `내가 고른 뜻: ${actions[this.selected].gist}`;
        sheet.querySelector('[data-palace="commit"]').textContent = `‘${actions[this.selected].label}’ 뜻으로 말하기`;
      }
      const commit = sheet.querySelector('[data-palace="commit"]');
      commit.disabled = this.editing && !validAuthoredSpeech(this.drafts[this.draftKey()]);
      // On low laptop and tablet heights a long reply can push the speak button below the fold; bring it into view
      // once a meaning is chosen, without moving the page when it is already visible.
      commit.scrollIntoView?.({ block: 'nearest' });
      this.persist(); syncSaveStatus(sheet, this.store);
    });
    sheet.addEventListener('input', event => {
      if (event.target.id === 'palace-reflection') this.responses[this.topic] = event.target.value;
      if (event.target.id === 'palace-authored') {
        this.drafts[this.draftKey()] = event.target.value; this.draftEdits[this.draftKey()] = true;
        sheet.querySelector('[data-palace="commit"]').disabled = !validAuthoredSpeech(event.target.value);
        sheet.querySelector('#palace-write-error').textContent = this.draftError(event.target.value);
      }
      if (['palace-reflection', 'palace-authored'].includes(event.target.id)) { this.persist(); syncSaveStatus(sheet, this.store); }
    });
    bindComparison(sheet, this);
    sheet.addEventListener('submit', event => { if (event.target.method !== 'dialog') event.preventDefault(); });
    sheet.addEventListener('click', event => {
      const recordControl = event.target.closest('[data-record-action]');
      if (recordControl && !recordControl.disabled && this.recordAction(recordControl.dataset.recordAction, render, container)) return;
      const control = event.target.closest('[data-palace]');
      if (!control || control.disabled) return;
      const action = control.dataset.palace;
      if (action === 'observe') { observation.showModal(); return; }
      if (action === 'close-observe') { observation.close(); return; }
      if (action === 'begin') { this.readReturn = null; this.page = 'opening'; }
      else if (action === 'opening') { this.readReturn = this.page; this.page = 'opening'; }
      else if (action === 'opening-next') { this.page = this.readReturn || (this.firstReading && !this.firstReading.entered ? 'first-reading' : 'play'); this.readReturn = null; }
      else if (action === 'enter') { this.attempt = enterCourt(this.attempt); this.selected = ''; this.editing = false; this.page = 'play'; }
      else if (action === 'edit-speech') {
        if (!this.hasOwnDraft()) this.drafts[this.draftKey()] = actions[this.selected].speech; this.editing = true;
      } else if (action === 'clear-draft') { this.drafts[this.draftKey()] = ''; this.draftEdits[this.draftKey()] = true; }
      else if (action === 'cancel-draft') this.editing = false;
      else if (action === 'commit') {
        const next = applyAction(this.attempt, this.selected, Number(sheet.dataset.palaceRevision), this.editing && this.hasOwnDraft() ? this.drafts[this.draftKey()] : undefined);
        if (next === this.attempt) return;
        playEffect('confirm');
        delete this.drafts[this.draftKey()]; delete this.draftEdits[this.draftKey()]; this.editing = false;
        this.attempt = next; this.selected = ''; this.page = outcome(next) ? 'ending' : 'play';
      } else if (action === 'original') { this.readReturn = this.page === 'finish' ? 'finish' : null; this.page = 'original'; this.originalIndex = 0; }
      else if (action === 'reread') { this.reflectionSelection = reflectionSelection(container, 'palace-reflection'); this.readReturn = 'finish'; this.originalIndex = this.originalPages.findIndex(p => topicOf(p) === this.topic); this.page = 'original'; }
      else if (action === 'original-next') {
        if (this.originalIndex < this.originalPages.length - 1) { this.originalIndex++; playEffect('page'); }
        else { this.page = 'finish'; this.readReturn = null; }
      } else if (action === 'original-back' && this.originalIndex > 0) { this.originalIndex--; playEffect('page'); }
      else if (action === 'reading-return') { this.page = this.readReturn || 'finish'; this.readReturn = null; }
      else if (action === 'mark') { this.topic = topicOf(this.originalPages[this.originalIndex]); this.marked = this.topic; }
      else if (action === 'topic') { this.topic = control.dataset.topic; this.reflectionPage = null; this.markNotice = ''; this.comparisonPane = 'source'; }
      else if (action === 'source-prev' || action === 'source-next') {
        const pages = this.originalPages.map((p, i) => topicOf(p) === this.topic ? i : -1).filter(i => i >= 0);
        const position = pages.indexOf(this.sourcePage) + (action === 'source-prev' ? -1 : 1);
        if (pages[position] === undefined) return;
        this.reflectionPage = pages[position]; playEffect('page');
      }
      else if (action === 'reading-support') { this.syncReadingMarkControls(sheet); sheet.querySelector('[data-rabbit-reading-support]').showModal(); return; }
      else if (action === 'mark-line' || action === 'clear-mark') {
        const mark = action === 'clear-mark' ? null : { turn: Number(control.dataset.markTurn), part: control.dataset.markPart };
        if (mark && !markedConversationLine({ speakers: names }, this.attempt, mark)) return;
        const annotation = { ...this.annotations[this.topic] };
        if (mark) annotation.mark = mark; else delete annotation.mark;
        this.markNotice = ''; this.annotations[this.topic] = annotation;
      }
      else if (action === 'clear-thought-change') { delete this.annotations[this.topic]?.change; }
      else if (action === 'retry') {
        const next = retryExperience(this.attempt);
        if (next === this.attempt) return;
        this.store?.put(this.record('retried'), { active: false });
        this.completed.push({ attempt: this.attempt, responses: structuredClone(this.responses), annotations: structuredClone(this.annotations), marked: this.marked });
        this.attempt = next; this.page = 'play'; this.selected = ''; this.drafts = {}; this.draftEdits = {}; this.editing = false; this.responses = {}; this.annotations = {}; this.marked = null; this.topic = 'claim';
      } else if (action === 'restart') { this.store?.setActive(tokkiWork, null); this.reset(); this.entered = true; this.freshPage = 'cover'; }
      else return;
      this.persist();
      render();
      if (action === 'mark-line' || action === 'clear-mark') container.querySelector('[data-palace=reading-support]')?.focus();
      if (action === 'reading-return') returnToReflection(container, 'palace-reflection', this.reflectionSelection);
      if (['edit-speech', 'clear-draft'].includes(action)) container.querySelector('#palace-authored')?.focus();
      else if (action === 'opening-next' && this.editing) container.querySelector('#palace-authored')?.focus();
      else if (action === 'cancel-draft') container.querySelector('[data-palace="edit-speech"]')?.focus();
    });
  }
}
