import { editorialData, editorialText } from './editorial-copy.js';
import { playEffect } from './sound-effects.js';
import {firstReadingFor,newFirstReading,restoreFirstReading,firstReadingView,firstReadingMemory,firstReadingSnapshot,mountFirstReading} from './first-reading.js';
import { comparisonView, bindComparison, reflectionSelection, returnToReflection } from './comparison-view.js';
import { readingMark, readingSupport, literaryReadingQuestion, thoughtChanges, discussionChanges, displayReadingText, passageVocabulary } from './reading-support.js';
import { roleSceneArt } from './role-scene-art.js';
import { splitLine } from './tokki-stage.js';
import { characterScript, replayCharacterAttempt, characterRecordRestorable, characterWorkForRecord } from './character-script.js';
import { getEpisode } from './episode-registry.js';
import { characterWorkFor } from './character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, retryCharacter, retryExchangeRead, characterMoment, speechLimit, validAuthoredSpeech } from './character-experience-engine.js';
import { retryComparisonFor } from './tokki-retry-comparison.js';
import { characterRetrySituation, retryContextMarkup, retryNextMarkup, retryScopeMarkup } from './retry-situation.js';
import { chooseMarkup, doneMarkup, saveStatusMarkup, syncSaveStatus, downloadRecordText } from './experience-records.js';
import { sourceRelationLabels } from './gildong-reading.js';
import { branchBasisMarkup } from './branch-basis.js';
const contextLabel = '이 대목의 상황 · 안내';
// Only this excerpt's location names a gap in the middle of what it prints; the range itself stays in the sources.
const excerptGap = passage => passage.passage === 'prince-useful' && passage.location?.includes('생략');

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const button = (action, text, extra = '') => `<button type="button" class="story-button" data-character="${action}" ${extra}>${text}</button>`;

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
    this.page = 'opening'; this.completed = []; this.selected = ''; this.editing = false;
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
    const saved = active?.role === this.work.role ? active : this.store.list().find(r => r.work === this.work.episode && r.role === this.work.role && r.kind === 'character-experience' && r.status === 'active');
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
      readings: [...w.readings.map((_, i) => { const p = this.passage(i), a = annotations[p.id] || {}; return { title: p.title, label: p.readingLabel, text: p.reading, response: responses[p.id] || '', ...(readingMark(w, attempt, p, a.mark) ? { marked: `${a.mark.turn === undefined ? '원작 대목' : '가상 체험'} · ${readingMark(w, attempt, p, a.mark).text}` } : {}), ...(thoughtChanges[a.change] ? { thoughtChange: thoughtChanges[a.change], ...(this.reflectionMeaning(p, attempt) ? { thoughtBasis: this.reflectionMeaning(p, attempt) } : {}) } : {}), ...(discussionChanges[a.discussionChange] ? { discussionChange: discussionChanges[a.discussionChange] } : {}) }; }), ...firstReadingSnapshot(this.firstReadingConfig(), this.firstReading)],
      drafts: attempt === this.attempt && this.draft.trim() && (!w.flexibleMeaning || this.hasOwnDraft()) ? [this.draft] : [] };
  }
  record(status, attempt = this.attempt, responses = this.responses, annotations = this.annotations) {
    const now = Date.now(), current = attempt === this.attempt;
    return { id: attempt.id, kind: 'character-experience', work: this.work.episode, role: this.work.role, script: characterScript(this.work), parentId: attempt.parentId,
      status, createdAt: now, updatedAt: now, attempt, responses: { ...responses }, annotations: structuredClone(annotations), snapshot: this.snapshot(attempt, responses, annotations),
      ui: current ? { page: this.page, selected: this.selected, editing: this.editing, draft: this.draft, draftEdited: this.draftEdited, sourcePage: this.sourcePage, topic: this.topic, originalIndex: this.originalIndex, readReturn: this.readReturn, ...(this.firstReading ? {firstReading:structuredClone(this.firstReading)} : {}) } : { page: 'finish' } };
  }
  persist() {
    if (!this.work || !this.store || this.entry || this.page === 'done') return;
    const meaningful = (this.firstReading && (this.page==='first-reading' || this.firstReading.entered)) || this.attempt.state.history.length || this.selected || this.draft || this.completed.length || Object.values(this.responses).some(Boolean);
    if (!meaningful && !this.store.get(this.attempt.id)) return;
    this.store.put(this.record('active'), { active: true });
  }
  chainIds() { return [...this.completed.map(item => item.attempt.id), this.attempt.id]; }
  // The whole activity from memory, so writing can be taken even when this device did not keep it.
  downloadCurrent() {
    const current = this.record(this.page === 'done' ? 'finished' : 'active');
    downloadRecordText(current, [...this.completed.map(item => this.record('retried', item.attempt, item.responses, item.annotations || {})), current]);
  }
  heading(text) { return `<h1 id="chapter-title" tabindex="-1">${escape(text)}</h1>`; }
  passage(index = this.topic) {
    const reading = this.work.readings[index];
    const p = getEpisode(this.work.episode).passages.find(p => p.id === reading.passage);
    return editorialData({ ...p, ...reading, title: reading.title || p?.title, context: reading.context || p?.context, time: reading.time });
  }
  // The situation line is the production team's explanation, not the translated text, so it is labelled as such
  // wherever it appears: leading the first page, or once on a later page the comparison opens on.
  // The context leads the first page. A comparison that opens on a later page of a passage the student has not
  // read through shows it once, marked, so the excerpt is not met without its situation.
  sourceText(passage, { context = false, fold = false } = {}) {
    const paragraphs = passage.pages?.[this.sourcePage];
    // The comparison window is short: the context stays whole in the page but may show two lines until pressed there.
    const note = kind => fold ? `<details class="${kind} palace-context-fold"><summary><small>${contextLabel}</small><span>${escape(passage.context)}</span></summary></details>` : `<p class="${kind}"><small>${contextLabel}</small> ${escape(passage.context)}</p>`;
    const text = paragraphs ? paragraphs.map((p, block) => p.kind === 'speech' ? `<blockquote data-original-kind="speech" data-source-block="${block}"><span class="palace-speaker">${escape(p.speaker)}</span>“${escape(p.text)}”</blockquote>` : p.kind === 'omission' ? `<p data-original-kind="omission" class="palace-write-note">${escape(p.text)}</p>` : `<p data-original-kind="narration" ${p.kind === 'narration' ? `data-source-block="${block}"` : ''}>${escape(p.text)}</p>`).join('') : `<blockquote>${escape(passage.reading)}</blockquote>`;
    const vocabText = paragraphs ? `${!this.sourcePage || context ? `${passage.context} ` : ''}${paragraphs.map(p => p.text).join(' ')}` : passage.reading;
    const vocab = passageVocabulary(vocabText).map(({ word, meaning }) => `<p class="palace-word-help palace-write-note" data-vocabulary-note="${escape(word)}">낱말 풀이 · <strong>${escape(word)}</strong>: ${escape(meaning)}</p>`).join('');
    return `<div class="palace-source-text" ${paragraphs ? `data-source-page="${this.sourcePage + 1}" data-source-pages="${passage.pages.length}"` : ''}><p class="palace-kicker">${escape(passage.time)}${paragraphs ? ` · ${this.sourcePage + 1} / ${passage.pages.length}쪽` : ''}</p>${!paragraphs || !this.sourcePage ? note('palace-source-lead') : context ? note('palace-source-context') : ''}${text}${excerptGap(passage) ? '<p class="palace-write-note" data-source-note="excerpt">안내 · 중간의 일부 내용은 생략했어요.</p>' : ''}${vocab}</div>`;
  }
  comparePage() {
    const passage = this.passage(), moment = characterMoment(this.work, this.attempt, passage.id);
    return passage.comparePages?.[moment?.action] ?? passage.comparePage ?? 0;
  }
  sourceTurns(p) {
    if (!p.pages) return '';
    return `<nav class="palace-turns" aria-label="원작 대목 쪽 넘기기">${button('source-prev', '← 앞쪽', this.sourcePage ? '' : 'disabled')}${button('source-next', '뒤쪽 →', this.sourcePage < p.pages.length - 1 ? '' : 'disabled')}</nav>`;
  }
  // Hooks a classroom adapter may replace; the solo experience keeps these defaults.
  speechLines(item) { return [{ kind: 'mine', label: item.kind === 'action' ? '내가 한 행동' : item.authored ? '내가 쓴 말' : '나', text: item.speech }, ...(item.authored ? [{ kind: 'meaning', label: '이야기에 전한 뜻', text: item.gist }] : [])]; }
  heardItems() { return this.attempt.state.history; }
  canCommit() { return true; }
  endingControls() { return button('original', escape(this.work.readingPrompt || '작품에서는 어떻게 했을까?')); }
  readingConnection() { return `<p class="literary-connection">${escape(this.readingQuestion())}</p>`; }
  spoken(item) {
    return `<p class="palace-spoken">${item.kind === 'action' ? '내가 한 행동' : item.authored ? '내가 쓴 말' : '나'}: ${escape(item.speech)}</p>${item.authored ? `<p class="palace-meaning">이야기에 전한 뜻: ${escape(item.gist)}</p>` : ''}`;
  }
  originNote(origin) { return origin ? `<details class="character-origin"><summary>이 대답의 바탕</summary><p>${escape(sourceRelationLabels[origin.kind])}</p>${origin.note ? `<p>${escape(editorialText(origin.note))}</p>` : ''}${origin.scene ? `<p>${escape(editorialText(origin.scene))}</p>` : ''}</details>` : ''; }
  reaction(item) { return `<p class="character-reaction"><span class="palace-speaker">${escape(this.work.speakers[item.speaker])}</span>${escape(item.response)}</p>${this.originNote(item.origin)}`; }
  image(art, moment) {
    art = roleSceneArt(this.work, art, moment);
    if (art.senses) return `<figure class="palace-figure palace-pov character-senses" data-role-senses aria-label="내 곁의 소리와 손끝의 느낌"><dl>${art.senses.map(([label, text]) => `<div><dt>${escape(label)}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl><p>${escape(art.note)}</p></figure>`;
    return `<figure class="palace-figure palace-pov${art.portrait ? ' character-portrait' : ''}"><div class="palace-stage character-stage" role="img" aria-label="${escape(art.alt)}"><img class="palace-stage-backdrop" src="${art.src}" width="${art.width}" height="${art.height}" alt="" decoding="async"></div></figure>`;
  }
  history(attempt = this.attempt) {
    return `<ol>${attempt.state.history.map(item => `<li>${this.spoken(item)}${item.transition ? `<p class="character-transition">${escape(item.transition)}</p>` : ''}${this.reaction(item)}${item.meaningDriven ? '<small>고른 뜻에 따른 장면</small>' : ''}</li>`).join('')}</ol>`;
  }
  pair() {
    const previous = this.completed.find(item => item.attempt.id === this.attempt.parentId)?.attempt;
    const pair = retryComparisonFor(this.attempt, previous);
    if (!pair) return '';
    const situation = characterRetrySituation(this.work, this.attempt, previous);
    const action = pair.before.kind === 'action' || pair.after.kind === 'action';
    const column = (title, item, next) => `<section><h3>${title}</h3>${this.spoken(item)}${this.reaction(item)}${retryNextMarkup(next)}</section>`;
    return `<details class="palace-retry-comparison"><summary>${action ? '앞서 한 행동과 비교하기' : '앞서 한 말과 비교하기'}</summary><p class="palace-kicker">내가 바꾼 장면 · 가상 체험</p><p>같은 갈림길의 두 선택을 비교해요.</p>${retryContextMarkup(situation)}<div class="palace-retry-grid">${column(action ? '앞서 한 행동' : '앞서 한 말', pair.before, situation?.left)}${column(action ? '다시 해 본 행동' : '다시 해 본 말', pair.after, situation?.right)}</div>${retryScopeMarkup(situation)}${pair.before.response === pair.after.response ? '<p class="palace-write-note">대답은 같았어요.</p>' : ''}${pair.before.meaningDriven || pair.after.meaningDriven ? '<p class="palace-write-note">이야기는 고른 뜻에 따라 이어져요.</p>' : ''}<div class="palace-reread">${button('reread', `${escape(this.passage().title)} 다시 읽기`)}</div></details>`;
  }
  sources() {
    const episode = getEpisode(this.work.episode), source = episode.source;
    const heard = this.heardItems(), adapted = heard.some(item => item.origin?.kind === 'adapted'), mother = heard.some(item => item.speaker === 'mother');
    const origins = this.work.textOrigins ? `<p>${this.work.sourceExplanation ? escape(editorialText(this.work.sourceExplanation)) : `처음 두 문장과 첫 질문은 원작의 상황을 바탕으로 바꾸었어요. ${adapted ? '내가 들은 대답 가운데 아래에 표시한 것도 원작을 바탕으로 바꾸었어요. 나머지 대답은' : '내가 들은 대답은 모두'} 체험을 위해 새로 만들었어요. 장면 안내와 마무리도 체험을 위해 쓴 글이에요.${mother ? ' 같은 밤 어머니와 나눈 대화는 원작에 없는 장면이에요.' : ''}`}</p><ul>${[this.work.nodes[this.work.start].line, ...heard].filter(item => item?.origin).map(item => `<li>${escape(item.text || item.response)} · ${escape(sourceRelationLabels[item.origin.kind])}${item.origin.scene ? ` · ${escape(editorialText(item.origin.scene))}` : ''}</li>`).join('')}</ul>` : '<p>선택한 말과 상대의 대답은 체험을 위해 새로 만든 전개예요.</p>';
    return `<details class="palace-source"><summary>글과 그림 출처</summary><h2>원작과 현대어</h2><p>${escape(source.title)} · ${escape(source.edition)}</p><p>${escape(editorialText(this.work.sourceNote || source.rightsNote))}</p><ul>${this.work.readings.map((_, i) => `<li>${escape(this.passage(i).title)} · ${escape(this.passage(i).location)} · ${escape(this.passage(i).readingLabel)}</li>`).join('')}</ul><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">기준 원작 보기</a><h2>내가 바꾼 장면</h2>${origins}${branchBasisMarkup(this.work, this.attempt)}<p>내가 직접 쓴 문장도 이야기에 고른 뜻에 따라 이어져요.</p><p>삽화는 원작을 바탕으로 제작한 그림이며 원전 그림이 아니에요. 제작 도구와 이력은 첫 화면의 저작권 및 출처에서 볼 수 있어요.</p></details>`;
  }
  comparison(friends = '') {
    const p = this.passage(), moment = characterMoment(this.work, this.attempt, p.id);
    return comparisonView(`<section><h2>작품에서 · ${escape(p.readingLabel)}</h2>${this.sourceText(p, { context: !this.readThrough.has(p.id), fold: true })}${this.sourceTurns(p)}<div class="palace-reread">${button('reread', this.rereadLabel(p))}</div></section>`, `<section class="palace-comparison"><h2>내 체험에서 · 가상</h2>${moment ? this.spoken(moment) + this.reaction(moment) : '<p>내 체험에서는 이 대목의 사건을 겪지 않았어요. 작품의 다른 장면으로 이어 읽어 보세요.</p>'}</section>`, this.comparisonPane, { friends, sourceNote: p.pages ? `${this.sourcePage + 1} / ${p.pages.length}쪽` : p.readingLabel, experienceNote: moment?.gist || '이 장면에서 내가 한 말' });
  }
  // A passage not yet read through here opens as a first reading, not a second one.
  rereadLabel(p) { return `${this.work.flexibleMeaning ? '이 대목' : '장면 앞뒤'} ${this.readThrough.has(p.id) ? '다시 읽기' : '처음부터 읽기'}`; }
  finishControl() { return '<button type="button" class="story-button" data-record-action="finish-activity">활동 마치기</button>'; }
  retryTools() {
    return `${button('retry-picker', '한 갈림길 다시 해 보기', 'aria-haspopup="dialog"')}<dialog class="conversation-tools-dialog" data-retry-picker aria-labelledby="retry-picker-title"><h2 id="retry-picker-title">${this.work.hasActions ? '어느 말·행동부터 바꿔 볼까?' : '어느 말부터 바꿔 볼까?'}</h2><p>그 갈림길 직전으로 돌아가요. 앞선 경험과 생각은 남아요.</p><ol>${this.attempt.state.history.map((item, index) => `<li>${button('retry', escape(item.speech), `data-retry-index="${index}"`)}</li>`).join('')}</ol><form method="dialog"><button type="submit" class="story-button" autofocus>돌아가기</button></form></dialog>`;
  }
  readingTopics() {
    return `<nav class="palace-topics" aria-label="이야기할 대목">${button('topic', escape(this.passage(0).title), `data-topic="0" aria-pressed="${this.topic === 0}"`)}${this.work.readings.length > 1 ? `<details class="character-extra-readings"><summary>${escape(this.work.extraReadingsLabel || '원작의 다른 대목도 읽기')}${this.topic > 0 ? `<small data-extra-reading-current> · 지금 읽는 대목: ${escape(this.passage().title)}</small>` : ''}</summary>${this.work.readings.slice(1).map((_, i) => button('topic', escape(this.passage(i + 1).title), `data-topic="${i + 1}" aria-pressed="${this.topic === i + 1}"`)).join('')}</details>` : ''}</nav>`;
  }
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
  syncReadingMarkControls(root) {
    const marked = this.selectedReadingMark();
    root.querySelectorAll('[data-character="mark-line"]').forEach(control => {
      control.setAttribute('aria-pressed', String(marked?.turn === Number(control.dataset.markTurn) && marked?.part === control.dataset.markPart));
    });
    root.querySelectorAll('[data-character="clear-mark"]').forEach(control => { control.hidden = !marked; });
    root.querySelectorAll('[data-reading-mark-status]').forEach(node => {
      node.textContent = [this.markNotice, marked ? `${marked.label} · ${marked.text}` : '아직 짚은 말이 없어요.'].filter(Boolean).join(' ');
    });
  }
  readingQuestion() { return this.readingSupportEnabled() ? literaryReadingQuestion(this.work, this.attempt, this.passage()) : this.passage().question; }
  readingSupportTools() {
    if (!this.readingSupportEnabled()) return '';
    const p = this.passage(), annotation = this.annotations[p.id] || {}, marked = readingMark(this.work, this.attempt, p, annotation.mark), help = readingSupport(this.work, this.attempt, p);
    const moment = characterMoment(this.work, this.attempt, p.id), history = this.attempt.state.history;
    const turns = [...new Set([history.findIndex(item => item === moment || (item.action === moment?.action && item.speech === moment?.speech)), history.length - 1])].filter(i => i >= 0);
    const lines = turns.flatMap(turn => ['said', 'heard'].map(part => ({ turn, part })));
    const travellingWords = this.work.episode === 'emperor-clothes-v1' && /parade|voice|parent|child/.test(p.passage) ? '<p>행렬의 말은 아이 → 아버지 → 사람들로 옮겨 가요. 임금은 사람들의 말을 듣고도 행진을 계속해요.</p><small>근거: 『벌거벗은 임금님』 마지막 행렬 대목.</small>' : '';
    return `<div class="palace-reading-support">${button('reading-support', marked ? '표시한 말 다시 보기' : '다시 들리는 말 짚기', 'aria-haspopup="dialog"')}<dialog class="conversation-tools-dialog" data-reading-support aria-labelledby="reading-support-title"><h2 id="reading-support-title">원작을 읽고 다시 들리는 말</h2><p>표시는 한 곳만 남겨요. 다른 말을 짚으면 바뀌어요. 표시하지 않아도 괜찮아요.</p><p data-reading-mark-status role="status">${escape(this.markNotice || '')}${marked ? escape(`${annotation.mark?.turn === undefined ? '원작 대목에서' : '가상 체험에서'} 짚은 말 · ${marked.text}`) : '아직 짚은 말이 없어요.'}</p>${help ? `<section><h3>인물과 내가 아는 것</h3><p>${escape(help.character)}</p><p>${escape(help.reader)}</p><details><summary>대목 위치</summary><small>${escape(p.location)}</small></details></section>` : ''}${travellingWords}<ol>${lines.map(mark => `<li>${button('mark-line', escape(readingMark(this.work, this.attempt, p, mark).text), `data-mark-turn="${mark.turn}" data-mark-part="${mark.part}" aria-pressed="${annotation.mark?.turn === mark.turn && annotation.mark?.part === mark.part}"`)}</li>`).join('')}</ol>${button('clear-mark', '표시 지우기', marked ? '' : 'hidden')}<form method="dialog"><button class="story-button" autofocus>돌아가기</button></form></dialog>${marked ? `<blockquote data-marked-line>${escape(marked.text)}</blockquote>` : ''}<details><summary>읽고 난 내 생각 · 선택</summary><fieldset><legend>원작을 읽고 나니</legend>${Object.entries(thoughtChanges).map(([value, label]) => `<label><input type="radio" name="reading-thought-change" value="${value}" ${annotation.change === value ? 'checked' : ''}>${label}</label>`).join('')}${button('clear-thought-change', '선택 지우기')}</fieldset></details></div>`;
  }
  finishView() {
    const p = this.passage();
    return `<section class="palace-original palace-reflection">${this.readingTopics()}${this.heading(this.readingQuestion())}${this.comparison()}${this.readingSupportTools()}<label for="character-reflection">내 느낌과 그 까닭 · 말로 이야기해도 좋아요.</label><div class="experience-finish"><textarea id="character-reflection" rows="2" maxlength="1000">${escape(this.responses[p.id] || '')}</textarea>${this.finishControl()}</div><div class="palace-reflection-tools">${firstReadingMemory(this.firstReadingConfig(),this.firstReading)}${this.retryTools()}${this.pair()}<details class="palace-reference-tools"><summary>도움·기록·출처</summary><details class="palace-reading-help"><summary>생각을 이어 가려면</summary><p>${escape(displayReadingText(this.work.readings[this.topic].help))}</p></details><details class="palace-memory"><summary>${this.work.hasActions ? '내 말·행동 되짚기' : '내가 한 말 되짚기'}</summary>${this.history()}</details>${this.completed.length ? `<details class="palace-past"><summary>앞서 읽고 남긴 생각</summary>${this.completed.map(item => `${this.history(item.attempt)}${this.work.readings.filter(r => item.responses[r.passage]).map(r => `<p>${escape(item.responses[r.passage])}</p>`).join('')}`).join('')}</details>` : ''}${this.sources()}</details></div></section>`;
  }
  controls(node) {
    const choices = characterChoices(this.work, this.attempt);
    const selected = choices.find(item => item.id === this.selected);
    const meanings = `<fieldset><legend>${escape(node.question)}</legend>${choices.map(item => `<label><input type="radio" name="character-action" value="${item.id}" ${item.id === this.selected ? 'checked' : ''}><span data-choice-speech="${escape(item.speech)}">${escape(item.label)}</span></label>`).join('')}</fieldset>`;
    if (this.editing) return `<section class="palace-composer${this.work.flexibleMeaning ? ' character-flexible-composer' : ''}">${this.work.flexibleMeaning ? `<div class="palace-choices">${meanings}</div>` : ''}<p class="palace-meaning" data-character-meaning>내가 고른 뜻: ${escape(selected?.gist || selected?.label || '전할 뜻을 골라 주세요.')}</p><label for="character-authored">내가 할 말</label><textarea id="character-authored" rows="3" aria-describedby="character-rule character-error">${escape(this.draft)}</textarea><p id="character-rule" class="palace-write-note">이야기는 고른 뜻에 따라 이어져요.</p><p id="character-error" class="palace-write-note" aria-live="polite">${this.draftError()}</p>${button('commit', this.commitLabel(selected), this.canCommit() && validAuthoredSpeech(this.draft) ? '' : 'disabled')}${button('cancel', '선택으로 돌아가기')}</section>`;
    return `<form class="palace-choices">${meanings}<p class="palace-speech" data-character-speech aria-live="polite">${selected ? escape(selected.speech) : (choices.some(item => item.kind === 'action') ? '어떤 행동을 할지 골라 주세요.' : '고르면 내가 할 말을 먼저 볼 수 있어요.')}</p><div class="palace-answer-actions"><div class="palace-compose-tools">${button('edit', this.hasOwnDraft() ? '쓰던 말로 돌아가기' : '내 말로 고쳐 쓰기', selected && selected.kind !== 'action' ? '' : 'hidden')}</div>${button('commit', this.commitLabel(selected), this.canCommit() && selected ? '' : 'disabled')}</div></form>`;
  }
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
  dialogueLine(line, observation) {
    if (line?.speaker === 'observation') return `<p class="palace-observation">${escape(line.text)}</p>`;
    if (!line) return observation ? `<p class="palace-observation">${escape(observation)}</p>` : '';
    if (!this.work.mixedDialogue) return `${observation ? `<p class="palace-observation">${escape(observation)}</p>` : ''}<div class="palace-utterance"><span class="palace-speaker">${escape(this.work.speakers[line.speaker])}</span><p>${escape(line.text)}</p></div>`;
    const parts = splitLine(line.text);
    return `${observation ? `<p class="palace-observation">${escape(observation)}</p>` : ''}${parts.before.trim() ? `<p class="palace-observation">${escape(parts.before)}</p>` : ''}${parts.quote ? `<div class="palace-utterance"><span class="palace-speaker">${escape(this.work.speakers[line.speaker])}</span><p>${escape(parts.quote)}</p></div>` : ''}${parts.after.trim() ? `<p class="palace-observation">${escape(parts.after)}</p>` : ''}`;
  }
  view() {
    if (!this.work) return `${this.heading('책장에서 다시 골라 주세요.')}<a href="#solo">책장으로</a>`;
    const w = this.work, state = this.attempt.state, node = w.nodes[state.node], art = node.image || w.art;
    const newReaction = state.history.length > 0 && this.presentedRevision !== state.revision;
    this.presentedRevision = state.revision;
    let content;
    if (this.entry) {
      const saved = this.store.get(this.entry);
      content = chooseMarkup({ kicker: `${getEpisode(w.episode).title} · ${w.roleName}`, restorable: this.restorable(saved) });
    } else if (this.page === 'done') {
      const stored = Boolean(this.store?.get(this.attempt.id));
      const chain = this.chainIds().length;
      content = doneMarkup({ roleName: w.roleName, said: state.history.length, thoughts: Object.values(this.responses).filter(value => value.trim()).length, store: this.store, stored: stored && !this.deleted, deleted: this.deleted, deleteFailed: this.deleteFailed, confirm: this.confirm, scope: chain > 1 ? `이번 활동의 시도 ${chain}개를` : '이번 활동 기록을' });
    } else if (this.page === 'first-reading' && this.firstReading) content = firstReadingView(this.firstReadingConfig(),this.firstReading);
    else if (this.page === 'opening') content = `<section class="palace-original palace-illustrated"><p class="palace-kicker">${escape(getEpisode(w.episode).title)} · 작품에서 출발한 가상 체험</p>${this.heading(w.title)}<div class="palace-scene-spread">${this.image(w.art, 'opening')}<div class="palace-scene-copy">${w.opening.map(text => `<p>${escape(text)}</p>`).join('')}${button('begin', this.readReturn ? '내 장면으로 돌아가기' : this.firstReading && !this.firstReading.entered ? '원작 대목 먼저 읽기' : '이 인물이 되어 말해 보기')}</div></div></section>`;
    else if (this.page === 'original') {
      const p = this.passage(this.originalIndex);
      // While rereading, the last page offers one way back: to the writing, with its caret.
      const last = this.sourcePage >= (p.pages?.length || 1) - 1;
      content = `<section class="palace-original"><p class="palace-kicker">원작 대목 · ${escape(p.readingLabel)}</p>${this.heading(p.title)}${this.sourceText(p)}<nav class="palace-turns" aria-label="작품 대목 넘기기">${this.sourcePage ? button('source-prev', '← 앞쪽') : ''}${last && this.readReturn ? '' : button('next', last ? '내게 남은 장면 →' : '뒤쪽 →')}${this.readReturn ? button('return', '쓰던 생각으로 돌아가기') : ''}</nav></section>`;
    } else if (this.page === 'finish') content = this.finishView();
    else {
      const ending = characterResult(w, this.attempt) || (retryExchangeRead(this.attempt) ? { title: w.hasActions ? '바꾼 행동 뒤의 상황' : '바꾼 말에 돌아온 답', text: w.hasActions ? '같은 갈림길에서 앞서 한 말·행동과 비교해 보아요.' : '이 한 번의 대화를 앞선 말과 비교해 보아요.' } : null), line = state.last || node.line;
      content = `<header class="palace-status"><span>내가 바꾸는 장면 · 가상 체험</span><span>나 · ${escape(w.roleName)}</span></header><div class="palace-pov-heading">${this.heading(ending?.title || node.title)}</div><p class="palace-place palace-kicker">${escape(node.location || w.location)}</p><div class="palace-encounter"><section class="palace-performance" aria-label="눈앞의 장면">${this.image(art, state.end || 'play')}<div class="character-scene-context" role="status">${state.history.length ? `<div class="palace-my-line">${this.spoken(state.history.at(-1))}${state.history.at(-1).meaningDriven ? '<small>고른 뜻에 따른 장면</small>' : ''}</div>` : ''}${line?.transition ? `<p class="character-transition palace-observation">${escape(line.transition)}</p>` : ''}<p id="character-scene-observation" class="palace-observation">${escape(ending?.text || node.observation)}${node?.recallFirstSpeech && state.history.length ? `<br>${escape('그날 내가 한 말: '+state.history[0].speech)}` : ''}</p></div>${ending ? '' : `<div class="palace-tools">${button('context', '처음 상황 다시 읽기')}${firstReadingMemory(this.firstReadingConfig(),this.firstReading)}<details class="palace-memory"><summary>${this.work.hasActions ? '내 말·행동 되짚기' : '내가 한 말 되짚기'}</summary>${this.history()}</details></div>`}</section><section class="palace-reply" aria-label="대화와 내 차례"><div class="palace-dialogue" role="status" aria-describedby="character-scene-observation" data-new-reaction="${newReaction}">${state.history.length ? `<p class="character-response-cue">${state.history.at(-1).kind === 'action' ? '내 행동 뒤의 상황' : '내 말에 돌아온 답'}</p>` : ''}${this.dialogueLine(line, '')}</div>${ending ? this.readingConnection() + this.endingControls() : this.controls(node)}</section></div>`;
    }
    const page = this.entry ? 'choose' : this.page;
    return `<article class="palace-sheet character-work" data-character-page="${page}" data-character-work="${w.episode}" data-character-version="${w.version}" data-character-revision="${state.revision}">${this.page === 'done' && !this.entry ? '' : saveStatusMarkup(this.store)}${content}</article>`;
  }
  mount(container, render) {
    const sheet = container.querySelector('.character-work');
    if (!sheet) return;
    mountFirstReading(sheet,this,render,()=>syncSaveStatus(sheet,this.store));
    sheet.addEventListener('change', event => {
      if (event.target.name === 'reading-thought-change') {
        const id = this.passage().id; this.annotations[id] = { ...this.annotations[id], change: event.target.value }; this.annotationChanged?.(id); this.persist(); syncSaveStatus(sheet, this.store); return;
      }
      if (event.target.name !== 'character-action') return;
      this.chooseMeaning(event.target.value);
      const selected = this.selectedChoice();
      const field = sheet.querySelector('#character-authored');
      if (field && field.value !== this.draft) field.value = this.draft;
      const preview = sheet.querySelector('[data-character-speech]');
      if (preview) preview.textContent = selected.speech;
      const meaning = sheet.querySelector('[data-character-meaning]');
      if (meaning) meaning.textContent = `내가 고른 뜻: ${selected.gist || selected.label}`;
      const commit = sheet.querySelector('[data-character="commit"]');
      commit.disabled = !this.canCommit() || (this.editing && !validAuthoredSpeech(this.draft));
      commit.textContent = this.commitLabel(selected);
      const edit = sheet.querySelector('[data-character="edit"]');
      if (edit) edit.hidden = selected.kind === 'action';
      this.persist(); syncSaveStatus(sheet, this.store);
    });
    sheet.addEventListener('input', event => {
      if (event.target.id === 'character-reflection') this.responses[this.passage().id] = event.target.value;
      if (event.target.id === 'character-authored') {
        this.writeDraft(event.target.value);
        sheet.querySelector('#character-error').textContent = this.draftError();
        sheet.querySelector('[data-character="commit"]').disabled = !this.canCommit() || !validAuthoredSpeech(this.draft);
      }
      if (['character-reflection', 'character-authored'].includes(event.target.id)) { this.persist(); syncSaveStatus(sheet, this.store); }
    });
    bindComparison(sheet, this);
    sheet.addEventListener('submit', event => { if (event.target.getAttribute('method') !== 'dialog') event.preventDefault(); });
    sheet.addEventListener('click', event => {
      const recordControl = event.target.closest('[data-record-action]');
      if (recordControl && !recordControl.disabled && this.recordAction(recordControl.dataset.recordAction, render, container)) return;
      const control = event.target.closest('[data-character]');
      if (!control || control.disabled) return;
      const action = control.dataset.character;
      if (action === 'begin') { this.page = this.readReturn || (this.firstReading && !this.firstReading.entered ? 'first-reading' : 'play'); this.readReturn = null; }
      else if (action === 'context') { this.readReturn = 'play'; this.page = 'opening'; }
      else if (action === 'edit') this.openComposer();
      else if (action === 'cancel') this.editing = false;
      else if (action === 'commit') {
        if (!this.commitAction(Number(sheet.dataset.characterRevision))) return;
        playEffect('confirm');
      } else if (action === 'original') { this.page = 'original'; this.originalIndex = 0; this.sourcePage = 0; this.readReturn = null; }
      
      else if (action === 'next') {
        if (this.sourcePage < (this.passage(this.originalIndex).pages?.length || 1) - 1) { this.sourcePage++; playEffect('page'); }
        else { this.topic = this.originalIndex; this.page = 'finish'; this.sourcePage = this.comparePage(); this.readReturn = null; }
      }
      else if (action === 'source-prev' || action === 'source-next') {
        const p = this.passage(this.page === 'original' ? this.originalIndex : this.topic);
        const previous = this.sourcePage;
        this.sourcePage = Math.max(0, Math.min((p.pages?.length || 1) - 1, this.sourcePage + (action === 'source-prev' ? -1 : 1)));
        if (previous !== this.sourcePage) playEffect('page');
      }
      else if (action === 'reread') { this.reflectionSelection = reflectionSelection(container, 'character-reflection'); this.comparedPage = this.sourcePage; this.originalIndex = this.topic; this.page = 'original'; this.sourcePage = 0; this.readReturn = 'finish'; }
      else if (action === 'return') { this.page = this.readReturn || 'finish'; this.readReturn = null; this.sourcePage = this.comparedPage ?? this.comparePage(); this.comparedPage = null; }
      else if (action === 'topic') { this.topic = Number(control.dataset.topic); this.markNotice = ''; this.sourcePage = this.comparePage(); this.comparisonPane = 'source'; control.closest('details')?.removeAttribute('open'); }
      else if (action === 'reading-support') { this.syncReadingMarkControls(sheet); sheet.querySelector('[data-reading-support]').showModal(); return; }
      else if (action === 'mark-line' || action === 'clear-mark' || action === 'clear-thought-change') {
        const id = this.passage().id, a = { ...this.annotations[id] };
        if (action === 'mark-line') { const mark = { turn: Number(control.dataset.markTurn), part: control.dataset.markPart }; if (!readingMark(this.work, this.attempt, this.passage(), mark)) return; this.markNotice = a.mark && JSON.stringify(a.mark) !== JSON.stringify(mark) ? '앞서 짚은 말을 새 말로 바꿨어요.' : ''; a.mark = mark; }
        else if (action === 'clear-mark') { delete a.mark; this.markNotice = ''; } else delete a.change;
        this.annotations[id] = a; this.annotationChanged?.(id);
      }
      else if (action === 'retry-picker') { sheet.querySelector('[data-retry-picker]').showModal(); return; }
      else if (action === 'retry') {
        const next = retryCharacter(this.work, this.attempt, Number(control.dataset.retryIndex || 0));
        if (next === this.attempt) return;
        this.store?.put(this.record('retried'), { active: false });
        this.completed.push({ attempt: this.attempt, responses: structuredClone(this.responses), annotations: structuredClone(this.annotations) });
        this.attempt = next; this.page = 'play'; this.responses = {}; this.annotations = {}; this.topic = 0; this.sourcePage = 0; this.selected = ''; this.editing = false; this.draft = ''; this.draftEdited = false;
      }
      else return;
      if (this.page === 'original') { const p = this.passage(this.originalIndex); if (this.sourcePage >= (p.pages?.length || 1) - 1) this.readThrough.add(p.id); }
      this.persist();
      render();
      if (action === 'mark-line' || action === 'clear-mark') container.querySelector('[data-character=reading-support]')?.focus();
      if (action === 'clear-thought-change') { const details = container.querySelector('.palace-reading-support > details'); if (details) details.open = true; container.querySelector('[name=reading-thought-change]')?.focus(); }
      if (action === 'return') returnToReflection(container, 'character-reflection', this.reflectionSelection);
      if (action === 'edit' || (action === 'begin' && this.editing)) container.querySelector('#character-authored')?.focus();
    });
  }
  // Returns true when the click was an N1 record control handled here.
  recordAction(action, render, container) {
    if (action === 'resume' && this.entry) {
      const saved = this.store.get(this.entry);
      if (!this.restorable(saved)) return true;
      this.restore(saved);
    }
    else if (action === 'start-new' && this.entry) { this.store.setActive(this.work.episode, null); this.reset(); this.entered = true; }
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
}
