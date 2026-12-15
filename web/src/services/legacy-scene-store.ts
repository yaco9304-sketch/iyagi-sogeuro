import { kingComparison } from '../books/choice-comparison.ts';
import { CharacterExperience } from '../../dist/character-experience.js';
import { TokkiExperience } from '../../dist/tokki-experience.js';
import { characterChoices, characterResult, retryExchangeRead, validAuthoredSpeech, speechLimit } from '../../dist/character-experience-engine.js';
import { applyAction, availableActions, enterCourt, outcome, turnPrompt, observe, retryExperience } from '../../dist/tokki-experience-engine.js';
import { actions, opening, sceneArt } from '../../dist/tokki-experience-data-v5.js';
import { stageFor, splitLine } from '../../dist/tokki-stage.js';
import { characterTurnIllustration, rabbitTurnIllustration, roleSceneArt } from '../../dist/role-scene-art.js';
import { editorialData, editorialText } from '../../dist/editorial-copy.js';
import { displayReadingText } from '../../dist/reading-support.js';
import { getEpisode } from '../../dist/episode-registry.js';
import { soloRoleBriefing } from '../../dist/solo-role-briefing.js';
import { statusText } from '../../dist/experience-records.js';
import { playEffect } from '../../dist/sound-effects.js';
import { array, object, text, numeric } from '../contracts/common.ts';
import { briefing, firstConfig, firstReadingState } from '../contracts/ensemble.ts';
import { art, choice, heard, presentation } from '../contracts/legacy.ts';
import type { Frame } from '../contracts/legacy.ts';
import * as readingData from './legacy-reading.ts';

type CharacterOwner = CharacterExperience & { attempt: NonNullable<CharacterExperience["attempt"]> };
type RabbitOwner = TokkiExperience & { attempt: NonNullable<TokkiExperience["attempt"]> };
export type LegacyOwner = CharacterOwner | RabbitOwner;
export function supportsLegacyScene(owner: unknown): owner is LegacyOwner {
  return (owner instanceof TokkiExperience || owner instanceof CharacterExperience && Boolean(owner.work)) && owner.attempt != null && ['cover', 'first-reading', 'opening', 'play', 'ending', 'original', 'finish', 'done'].includes(owner.page);
}
const narration = (value: string, label = ''): Extract<Frame, { kind: 'narration' }> => ({ kind: 'narration', text: value, label, transition: false });
export function characterScene(owner: CharacterOwner) {
  const work = object(editorialData(owner.work)), state = object(owner.attempt.state), node = object(object(work.nodes)[text(state.node)]);
  const ending = characterResult(owner.work, owner.attempt) ?? (retryExchangeRead(owner.attempt) ? { title: work.hasActions ? '바꾼 행동 뒤의 상황' : '바꾼 말에 돌아온 답', text: work.hasActions ? '같은 갈림길에서 앞서 한 말·행동과 비교해 보아요.' : '이 한 번의 대화를 앞선 말과 비교해 보아요.' } : null);
  const history = array(state.history, heard), previous = history.at(-1), opening = owner.page === 'opening', frames: Frame[] = [];
  const images = characterTurnIllustration(owner.work, state.node, state.end, array(state.history, object));
  const currentArt = art(images.current), previousArt = images.previous ? art(images.previous) : null;
  if (opening) frames.push({ kind: 'introduction', paragraphs: array(work.opening, text) });
  else {
    const line = state.last || node.line, l = line ? object(line) : null;
    const observation = text(ending?.text || node.observation) + (node.recallFirstSpeech && history[0] ? '\n그날 내가 한 말: ' + history[0].speech : '');
    if (!history.length && observation.trim()) frames.push(narration(observation));
    if (typeof l?.transition === 'string' && l.transition.trim()) frames.push({ ...narration(l.transition), transition: true });
    if (l) {
      const speakerId = text(l.speaker), content = text(l.text);
      if (speakerId === 'observation') frames.push(narration(content));
      else {
        const parts = work.mixedDialogue ? splitLine(content) : { before: '', quote: content, after: '' };
        if (parts.before.trim()) frames.push(narration(parts.before));
        if (parts.quote) frames.push({ kind: 'speech', speaker: text(object(work.speakers)[speakerId]), text: parts.quote, portrait: presentation(object(work.speakerPresentation ?? {})[speakerId]) });
        if (parts.after.trim()) frames.push(narration(parts.after));
      }
    }
    if (history.length && observation.trim()) frames.push(narration(observation));
  }
  const turns = Array.isArray(state.history) ? state.history : [];
  const compareIndex = turns.findIndex(t => t.node === 'start');
  const matched = turns[compareIndex];
  const comparison = work.role === 'king' && matched && ending ? kingComparison(matched.action, text(object(object(work.nodes)[matched.node]).title), '“' + matched.speech + '”') : null;
  return {
    comparison, compareIndex,
    title: text(opening ? work.title : ending?.title || node.title), role: text(work.roleName), workTitle: text(object(getEpisode(text(work.episode))).title),
    art: opening ? art(roleSceneArt(owner.work, work.art, 'opening')) : currentArt, previousArt, frames, history: history.map(h => ({ ...h, speaker: text(object(work.speakers)[h.speaker]) })),
    mine: !opening && previous ? { text: previous.speech, action: previous.action } : null,
    question: text(node.question ?? ''), choices: array(characterChoices(owner.work, owner.attempt), choice), flexible: work.flexibleMeaning === true,
    outcome: state.place === 'ended' ? text(ending?.text ?? '') : '', ending: Boolean(ending), enter: false, beginLabel: owner.readReturn ? '내 장면으로 돌아가기' : owner.firstReading && !owner.firstReading.entered ? '원작 대목 먼저 읽기' : '이 인물이 되어 말해 보기',
    readingPrompt: text(work.readingPrompt || '작품에서는 어떻게 했을까?'), readingQuestion: text(editorialText(owner.readingQuestion())), observation: '',
  };
}
function rabbitScene(owner: RabbitOwner) {
  const state = object(owner.attempt.state), scene = object(stageFor(owner.attempt, owner.page)), open = owner.page === 'opening', parts = object(scene.line), frames: Frame[] = [];
  if (open) frames.push({ kind: 'introduction', paragraphs: [...array(opening.paragraphs, text), text(opening.question)] });
  else {
    const before = text(parts.before), after = text(parts.after), quote = text(parts.quote);
    if (before.trim()) frames.push(narration(scene.speaker ? before : text(displayReadingText(before)), text(scene.beforeLabel)));
    if (quote) frames.push({ kind: 'speech', text: quote, speaker: scene.speaker === 'king' ? '용왕' : '자라', portrait: null });
    if (after.trim()) frames.push(narration(after, text(scene.afterLabel)));
    if (typeof scene.condition === 'string' && scene.condition.trim()) frames.push(narration(scene.condition));
  }
  const actualEnding = outcome(owner.attempt);
  const history = array(state.history, heard), mine = scene.mine ? object(scene.mine) : null;
  return {
    comparison:null, compareIndex:-1,
    title: text(open ? opening.title : actualEnding?.title || scene.title), role: '토끼', workTitle: '토끼전', frames, previousArt: null,
    art: open ? art(sceneArt.arrival) : art(rabbitTurnIllustration(scene.place, array(state.history, object), { src: scene.background, alt: scene.label, width: 1672, height: 941 })),
    history: history.map(h => ({ ...h, speaker: h.speaker === 'king' ? '용왕' : '자라' })), mine: !open && mine ? { text: text(mine.speech), action: false } : null,
    question: text(object(turnPrompt(owner.attempt) ?? {}).question ?? ''), choices: array(availableActions(owner.attempt), id => choice({ ...object(object(actions)[text(id)]), id })), flexible: true,
    outcome: text(actualEnding?.text ?? ''), ending: owner.page === 'ending', enter: state.place === 'foyer', beginLabel: owner.readReturn ? '내 장면으로 돌아가기' : owner.firstReading && !owner.firstReading.entered ? '원작 대목 먼저 읽기' : '토끼가 되어 말해 보기 →',
    readingPrompt: '작품의 토끼는 어떻게 했을까?', readingQuestion: text(editorialText(owner.readingQuestion(array(owner.originalPages, object).find(p => p.id === 'claim')))), observation: text(observe(owner.attempt)),
  };
}
function screen(owner: LegacyOwner) {
  const config = firstConfig(editorialData(owner.firstReadingConfig())), reading = owner.firstReading ? firstReadingState(owner.firstReading) : null;
  const b = owner instanceof CharacterExperience ? soloRoleBriefing(owner.work.episode, owner.work.role) : soloRoleBriefing('palace-draft-v4', 'rabbit');
  if (owner.page === 'first-reading' && config && reading) return { kind: 'first-reading', config, reading, briefing: briefing(editorialData(b)) } satisfies { kind: 'first-reading'; config: NonNullable<typeof config>; reading: typeof reading; briefing: ReturnType<typeof briefing> };
  if (owner.entry) { const record = owner.store?.get(owner.entry); return { kind: 'choose', restorable: owner.restorable(record) } satisfies { kind: 'choose'; restorable: boolean }; }
  if (owner.page === 'cover') return readingData.cover();
  if (owner.page === 'original') return readingData.original(owner);
  if (owner.page === 'finish') return { ...readingData.reflection(owner), config, reading };
  if (owner.page === 'done') return { kind: 'done', deleted: Boolean(owner.deleted), confirm: Boolean(owner.confirm), deleteFailed: Boolean(owner.deleteFailed), stored: Boolean(owner.store?.get(owner.attempt.id)) && !owner.deleted, said: array(owner.attempt.state.history, object).length, thoughts: Object.values(object(owner.responses)).filter(v => typeof v === 'string' && v.trim()).length, attempts: owner.chainIds().length, after: readingData.afterRoles(owner) } satisfies { kind: 'done' } & Record<string, unknown>;
  const scene = owner instanceof CharacterExperience ? characterScene(owner) : rabbitScene(owner), selected = scene.choices.find(c => c.id === owner.selected);
  const draft = owner instanceof CharacterExperience ? text(owner.draft) : text(object(owner.drafts ?? {})[owner.draftKey()] ?? '');
  return { kind: 'conversation', ...scene, config, reading, opening: owner.page === 'opening', page: text(owner.page), revision: numeric(owner.attempt.state.revision), selected: text(owner.selected), editing: Boolean(owner.editing), draft, hasOwn: owner.hasOwnDraft(), commitLabel: owner instanceof CharacterExperience ? text(owner.commitLabel(owner.selectedChoice())) : owner.editing && selected ? `‘${selected.label}’ 뜻으로 말하기` : owner.hasOwnDraft() ? '예시 문장으로 말하기' : '이렇게 말하기' } satisfies { kind: 'conversation' } & typeof scene & { config: typeof config; reading: typeof reading; opening: boolean; page: string; revision: number; selected: string; editing: boolean; draft: string; hasOwn: boolean; commitLabel: string };
}
export type LegacyDialog = 'tools' | 'own' | 'write' | 'resources' | 'support' | 'retry' | 'compare' | 'recap';
export function createLegacySceneStore(owner: LegacyOwner, onBoundary: () => void) {
  let index = 0, key = '', dialogs: LegacyDialog[] = [], error = '', focus = { revision: 0, selector: '' };
  const listeners = new Set<() => void>();
  let pendingDialogs: LegacyDialog[] | null = null, writingReturn = false, selection = { start: 0, end: 0 };
  function snapshot() {
    const s = screen(owner), nextKey = `${owner.attempt.id}:${owner.attempt.state.revision}:${owner.page}:${owner.page === 'finish' ? owner.topic : ''}`;
    if (nextKey !== key) { key = nextKey; index = 0; dialogs = []; error = ''; }
    if (s.kind === 'conversation') { if (s.selected || s.editing) index = Math.max(0, s.frames.length - 1); index = Math.min(index, Math.max(0, s.frames.length - 1)); }
    if (pendingDialogs) { dialogs = pendingDialogs; pendingDialogs = null; }
    return { screen: s, index, key, dialogs, dialog: dialogs.at(-1) ?? null, pane: owner.comparisonPane === 'experience' ? 'experience' : 'source', selection, error, focus, role: owner instanceof CharacterExperience ? text(owner.work.roleName) : '토끼', workTitle: owner instanceof CharacterExperience ? text(object(getEpisode(owner.work.episode)).title) : '토끼전', rabbit: owner instanceof TokkiExperience, work: owner instanceof CharacterExperience ? text(owner.work.episode) : 'palace-draft-v4', version: owner instanceof CharacterExperience ? text(owner.work.version) : text(owner.attempt.version), saved: Boolean(owner.store?.saved), warning: statusText(owner.store) };
  }
  let state = snapshot();
  function refresh() { if (!supportsLegacyScene(owner)) { onBoundary(); return; } state = snapshot(); listeners.forEach(l => l()); }
  function focusOn(selector: string) { focus = { revision: focus.revision + 1, selector }; }
  function save() { owner.persist(); refresh(); }
  function forkCharacterTurn(index: number, singleExchange = false) {
    if (!(owner instanceof CharacterExperience) || !owner.forkChoice(index,singleExchange)) return false;
    if (owner.rereadRoot && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('attempt',owner.attempt.id);
      window.history.replaceState(window.history.state,'',url);
    }
    return true;
  }
  const editSelector = () => owner instanceof CharacterExperience ? '#character-authored' : '#palace-authored';
  function sourceTurn(delta: number, original = false) {
      const old = owner instanceof CharacterExperience ? owner.sourcePage : original ? owner.originalIndex : owner.sourcePage;
      if (owner instanceof CharacterExperience) { const p = object(owner.passage(original ? owner.originalIndex : owner.topic)), count = Array.isArray(p.pages) ? p.pages.length : 1; owner.sourcePage = Math.max(0, Math.min(count - 1, old + delta)); if (original && owner.sourcePage === count - 1) owner.readThrough?.add(text(p.id)); }
      else if (original) owner.originalIndex = Math.max(0, Math.min(owner.originalPages.length - 1, old + delta));
      else { const pages = array(owner.originalPages, object).flatMap((p,i) => readingData.topicOf(p) === owner.topic ? [i] : []), position = pages.indexOf(old) + delta; if (pages[position] !== undefined) owner.reflectionPage = pages[position]; }
      const current = owner instanceof CharacterExperience ? owner.sourcePage : original ? owner.originalIndex : owner.sourcePage;
      if (old !== current) playEffect('page');
      focusOn(dialogs.includes('write') ? `[data-reflection="${delta < 0 ? 'source-prev' : 'source-next'}"]` : '#chapter-title'); save();
    }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    refresh,
    dispose() { listeners.clear(); },
    frame(delta: number) { if (state.screen.kind !== 'conversation') return; index = Math.max(0, Math.min(state.screen.frames.length - 1, index + delta)); focusOn('#conversation-current'); refresh(); },
    select(id: string) { if (state.screen.kind !== 'conversation' || !state.screen.choices.some(c => c.id === id)) return; owner.chooseMeaning(id); error = ''; save(); },
    write(value: string) { if (owner instanceof CharacterExperience) owner.writeDraft(value); else { owner.drafts = { ...object(owner.drafts ?? {}), [owner.draftKey()]: value }; owner.draftEdits = { ...object(owner.draftEdits ?? {}), [owner.draftKey()]: true }; } error = ''; save(); },
    edit() { const s = state.screen; if (s.kind !== 'conversation' || !s.selected || s.choices.find(c => c.id === s.selected)?.action) return; if (owner instanceof CharacterExperience) owner.openComposer(); else { if (!owner.hasOwnDraft()) owner.drafts = { ...object(owner.drafts ?? {}), [owner.draftKey()]: text(object(object(actions)[owner.selected]).speech) }; owner.editing = true; } focusOn(editSelector()); save(); },
    cancel() { owner.editing = false; focusOn('[data-scene-edit]'); save(); },
    clear() { if (owner instanceof TokkiExperience) { owner.drafts = { ...object(owner.drafts ?? {}), [owner.draftKey()]: '' }; owner.draftEdits = { ...object(owner.draftEdits ?? {}), [owner.draftKey()]: true }; } focusOn(editSelector()); save(); },
    commit(revision: number) {
      if (state.screen.kind !== 'conversation' || revision !== state.screen.revision || revision !== owner.attempt.state.revision) return;
      if (!state.screen.selected) { error = '어떤 말이나 행동을 할지 골라 주세요.'; focusOn('[name="character-action"], [name="palace-action"]'); refresh(); return; }
      if (owner.editing && !validAuthoredSpeech(state.screen.draft)) { error = state.screen.draft.trim() ? `${speechLimit}자 안으로 써 주세요.` : '할 말을 써 주세요.'; focusOn(editSelector()); refresh(); return; }
      if (owner instanceof CharacterExperience) { if (!owner.commitAction(revision)) return; }
      else {
        const next = applyAction(owner.attempt, owner.selected, revision, owner.editing && owner.hasOwnDraft() ? text(object(owner.drafts ?? {})[owner.draftKey()]) : undefined); if (next === owner.attempt) return;
        const drafts = object(owner.drafts ?? {}), edits = object(owner.draftEdits ?? {}); delete drafts[owner.draftKey()]; delete edits[owner.draftKey()]; owner.drafts = drafts; owner.draftEdits = edits; owner.editing = false; owner.attempt = next; owner.selected = ''; owner.page = outcome(next) ? 'ending' : 'play';
      }
      playEffect('confirm'); focusOn('#conversation-current'); save();
    },
    begin() { owner.page = owner.readReturn || (owner.firstReading && !owner.firstReading.entered ? 'first-reading' : 'play'); owner.readReturn = null; focusOn('#chapter-title'); save(); },
    context() { owner.readReturn = 'play'; owner.page = 'opening'; focusOn('#chapter-title'); save(); },
    enter() { if (!(owner instanceof TokkiExperience)) return; owner.attempt = enterCourt(owner.attempt); owner.selected = ''; owner.editing = false; owner.page = 'play'; focusOn('#chapter-title'); save(); },
    firstNote(value: string) { if (owner.firstReading) { owner.firstReading.note = value; save(); } },
    firstPage(delta: number) { const c = firstConfig(owner.firstReadingConfig()); if (!owner.firstReading || !c) return; const previous = owner.firstReading.position; owner.firstReading.position = Math.max(0, Math.min(c.pages.length, previous + delta)); if (previous !== owner.firstReading.position) playEffect('page'); focusOn('#chapter-title'); save(); },
    firstBegin() { if (!owner.firstReading) return; owner.firstReading.entered = true; owner.page = 'play'; focusOn('#chapter-title'); save(); },
    original() { owner.page = 'original'; owner.originalIndex = 0; owner.readReturn = null; if (owner instanceof CharacterExperience) { owner.sourcePage = 0; const p = object(owner.passage(0)); if (!Array.isArray(p.pages) || p.pages.length === 1) owner.readThrough?.add(text(p.id)); } focusOn('#chapter-title'); save(); },
    coverBegin() { owner.page = 'opening'; owner.readReturn = null; focusOn('#chapter-title'); save(); },
    sourceTurn,
    originalNext() {
      const s = readingData.original(owner); if (!s.last) { sourceTurn(1, true); return; }
      owner.page = 'finish'; owner.readReturn = null;
      if (owner instanceof CharacterExperience) { owner.topic = owner.originalIndex; owner.readThrough?.add(text(object(owner.passage()).id)); owner.sourcePage = owner.comparePage(); }
      focusOn('#chapter-title'); save();
    },
    markTopic() { if (!(owner instanceof TokkiExperience)) return; owner.topic = readingData.topicOf(owner.originalPages[owner.originalIndex]); owner.marked = owner.topic; save(); },
    topic(id: string) {
      const s = state.screen; if (s.kind !== 'reflection' || !s.topics.some(t => t.id === id)) return;
      if (owner instanceof CharacterExperience) { owner.topic = Number(id); owner.sourcePage = owner.comparePage(); } else { owner.topic = id; owner.reflectionPage = null; }
      owner.markNotice = ''; owner.comparisonPane = 'source'; focusOn('#chapter-title'); save();
    },
    pane(value: 'source' | 'experience') { owner.comparisonPane = value; focusOn(`[data-comparison-panel="${value}"]`); refresh(); },
    response(value: string) { owner.responses = { ...object(owner.responses), [readingData.topicKey(owner)]: value }; save(); },
    rememberTurn(turn: number, value: string, saved = false) {
      const s = state.screen;
      if (s.kind !== 'reflection' || s.memory?.saved || !s.history[turn] || !Number.isInteger(turn) || value.length > 1000 || (saved && !value.trim())) return;
      const key = readingData.topicKey(owner);
      owner.annotations = { ...object(owner.annotations), [key]: { ...object(object(owner.annotations)[key] ?? {}), memory: { turn, text: value, saved } } };
      save();
    },
    markSource(page: number, block: number) { if (owner.page !== 'finish' || !owner.markSourceLine({ page, block })) return; refresh(); },
    clearMark() { if (owner.page !== 'finish') return; owner.markSourceLine(null); refresh(); },
    markConversation(turn: number, part: string) {
      const s = state.screen; if (s.kind !== 'reflection' || !s.supportLines.some(m => m.turn === turn && m.part === part)) return;
      const key = readingData.topicKey(owner); owner.annotations = { ...object(owner.annotations), [key]: { ...object(object(owner.annotations)[key] ?? {}), mark: { turn, part } } }; owner.markNotice = ''; save();
    },
    thought(value: string) { if (!['same', 'clearer', 'changed', ''].includes(value)) return; const key = readingData.topicKey(owner), annotation = object(object(owner.annotations)[key] ?? {}); if (value) annotation.change = value; else delete annotation.change; owner.annotations = { ...object(owner.annotations), [key]: annotation }; save(); },
    reread(caret?: { start: number; end: number }) {
      writingReturn = dialogs.includes('write'); if (caret) selection = caret;
      owner.readReturn = 'finish';
      if (owner instanceof CharacterExperience) { owner.comparedPage = owner.sourcePage; owner.originalIndex = owner.topic; owner.sourcePage = 0; const p = object(owner.passage()); if (!Array.isArray(p.pages) || p.pages.length === 1) owner.readThrough?.add(text(p.id)); }
      else owner.originalIndex = array(owner.originalPages, object).findIndex(p => readingData.topicOf(p) === owner.topic);
      owner.page = 'original'; focusOn('#chapter-title'); save();
    },
    returnReading() {
      owner.page = 'finish'; owner.readReturn = null;
      if (owner instanceof CharacterExperience) { owner.sourcePage = owner.comparedPage ?? owner.comparePage(); owner.comparedPage = null; }
      if (writingReturn) { pendingDialogs = ['write']; focusOn('[data-reflection-editor]'); } else focusOn('#chapter-title'); writingReturn = false; save();
    },
    replayEndingChoice(index:number) {
      if (owner.page === 'ending' && forkCharacterTurn(index)) {
        focusOn('#chapter-title'); refresh();
      }
    },
    retry(index = 0) {
      if (owner.page !== 'finish') return;
      if (owner instanceof CharacterExperience) {
        if (!forkCharacterTurn(index,true)) return;
      } else {
        const next = retryExperience(owner.attempt); if (next === owner.attempt) return;
        owner.store?.put(owner.record('retried'), { active: false }); owner.completed = [...owner.completed ?? [], { attempt: owner.attempt, responses: structuredClone(owner.responses), annotations: structuredClone(owner.annotations), marked: owner.marked }];
        owner.attempt = next; owner.responses = {}; owner.annotations = {}; owner.marked = null; owner.topic = 'claim'; owner.drafts = {}; owner.draftEdits = {};
      }
      owner.page = 'play'; owner.selected = ''; owner.editing = false; focusOn('#chapter-title'); save();
    },
    restart() { if (!(owner instanceof TokkiExperience)) return; owner.store?.setActive('tokki-palace', null); owner.reset(); owner.entered = true; owner.freshPage = 'cover'; focusOn('#chapter-title'); refresh(); },
    resume() { if (!owner.entry) return; const saved = owner.store?.get(owner.entry); if (!owner.restorable(saved)) return; owner.restore(saved); focusOn('#chapter-title'); refresh(); },
    startNew() { const freshPage = owner instanceof TokkiExperience ? owner.freshPage ?? 'cover' : 'opening'; owner.store?.setActive(owner instanceof CharacterExperience ? owner.work.episode : 'tokki-palace', null); owner.reset(); owner.entered = true; owner.page = freshPage; focusOn('#chapter-title'); refresh(); },
    record() { location.hash = `#experience-record:${owner.entry || owner.attempt.id}`; },
    finish() { if (owner.page !== 'finish') return; owner.page = 'done'; owner.confirm = false; owner.store?.put(owner.record('finished'), { active: false }); focusOn('#chapter-title'); refresh(); },
    askDelete() { if (owner.page !== 'done') return; owner.confirm = true; owner.deleteFailed = false; focusOn('[data-record-action="delete-cancel"]'); refresh(); },
    cancelDelete() { owner.confirm = false; owner.deleteFailed = false; focusOn('[data-record-action="delete-ask"]'); refresh(); },
    delete() { if (owner.page !== 'done' || !(owner.confirm || owner.deleteFailed)) return; if (owner.store?.remove(owner.chainIds())) { owner.reset(); owner.entered = true; owner.page = 'done'; owner.deleted = true; focusOn('#chapter-title'); } else { owner.confirm = false; owner.deleteFailed = true; focusOn('[data-record-action="delete-confirm"]'); } refresh(); },
    open(value: LegacyDialog) { if (!dialogs.includes(value)) dialogs = [...dialogs, value]; refresh(); },
    close(value?: LegacyDialog) { const previous = dialogs.at(-1); if (value && previous !== value) return; dialogs = dialogs.slice(0, -1); if (previous === 'tools' || previous === 'own') focusOn(previous === 'own' ? '[data-conversation="own-line"]' : '[data-conversation="tools"]'); else if (!dialogs.length && owner.page === 'finish' && ['write', 'resources', 'compare'].includes(previous ?? '')) focusOn(`[data-reflection="${previous === 'compare' ? 'retry-comparison' : previous}"]`); refresh(); },
    download() { owner.downloadCurrent(); },
  };
}
export type LegacySceneStore = ReturnType<typeof createLegacySceneStore>;
export type LegacySceneState = ReturnType<LegacySceneStore['getSnapshot']>;
