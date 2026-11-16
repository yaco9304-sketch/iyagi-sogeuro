import { CharacterExperience } from '../../dist/character-experience.js';
import { TokkiExperience } from '../../dist/tokki-experience.js';
import { characterChoices, characterResult, retryExchangeRead, validAuthoredSpeech, speechLimit } from '../../dist/character-experience-engine.js';
import { applyAction, availableActions, enterCourt, outcome, turnPrompt, observe } from '../../dist/tokki-experience-engine.js';
import { actions, opening, sceneArt } from '../../dist/tokki-experience-data-v5.js';
import { stageFor, splitLine } from '../../dist/tokki-stage.js';
import { roleSceneArt } from '../../dist/role-scene-art.js';
import { editorialData, editorialText } from '../../dist/editorial-copy.js';
import { displayReadingText } from '../../dist/reading-support.js';
import { getEpisode } from '../../dist/episode-registry.js';
import { soloRoleBriefing } from '../../dist/solo-role-briefing.js';
import { statusText } from '../../dist/experience-records.js';
import { playEffect } from '../../dist/sound-effects.js';
import { array, object, text, numeric } from '../contracts/common.ts';
import { briefing, firstConfig, firstReadingState } from '../contracts/ensemble.ts';
import { art, choice, heard, presentation } from '../contracts/legacy.ts';
import type { Frame, SceneArt } from '../contracts/legacy.ts';

export type LegacyOwner = CharacterExperience | TokkiExperience;
export function supportsLegacyScene(owner: unknown): owner is LegacyOwner {
  return (owner instanceof TokkiExperience || owner instanceof CharacterExperience && Boolean(owner.work)) && !owner.entry && ['first-reading', 'opening', 'play', 'ending'].includes(owner.page);
}
const narration = (value: string, label = ''): Extract<Frame, { kind: 'narration' }> => ({ kind: 'narration', text: value, label, transition: false });
function characterScene(owner: CharacterExperience) {
  const work = object(editorialData(owner.work)), state = object(owner.attempt.state), node = object(object(work.nodes)[text(state.node)]);
  const ending = characterResult(owner.work, owner.attempt) ?? (retryExchangeRead(owner.attempt) ? { title: work.hasActions ? '바꾼 행동 뒤의 상황' : '바꾼 말에 돌아온 답', text: work.hasActions ? '같은 갈림길에서 앞서 한 말·행동과 비교해 보아요.' : '이 한 번의 대화를 앞선 말과 비교해 보아요.' } : null);
  const history = array(state.history, heard), previous = history.at(-1), opening = owner.page === 'opening', frames: Frame[] = [];
  const currentArt = art(roleSceneArt(owner.work, node.image || work.art, typeof state.end === 'string' ? state.end : 'play'));
  let previousArt: SceneArt | null = null;
  if (node.sceneChangeAfterReply && history.length) { const old = object(array(state.history, object).at(-1)), oldNode = object(object(work.nodes)[text(old.node)]); if (old.node !== state.node) previousArt = art(roleSceneArt(owner.work, oldNode.image || work.art, 'play')); }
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
  return {
    title: text(opening ? work.title : ending?.title || node.title), role: text(work.roleName), workTitle: text(object(getEpisode(text(work.episode))).title),
    art: opening ? art(roleSceneArt(owner.work, work.art, 'opening')) : currentArt, previousArt, frames, history: history.map(h => ({ ...h, speaker: text(object(work.speakers)[h.speaker]) })),
    mine: !opening && previous ? { text: previous.speech, action: previous.action } : null,
    question: text(node.question ?? ''), choices: array(characterChoices(owner.work, owner.attempt), choice), flexible: work.flexibleMeaning === true,
    ending: Boolean(ending), enter: false, beginLabel: owner.readReturn ? '내 장면으로 돌아가기' : owner.firstReading && !owner.firstReading.entered ? '원작 대목 먼저 읽기' : '이 인물이 되어 말해 보기',
    readingPrompt: text(work.readingPrompt || '작품에서는 어떻게 했을까?'), readingQuestion: text(editorialText(owner.readingQuestion())), observation: '',
  };
}
function rabbitScene(owner: TokkiExperience) {
  const state = object(owner.attempt.state), scene = object(stageFor(owner.attempt, owner.page)), open = owner.page === 'opening', parts = object(scene.line), frames: Frame[] = [];
  if (open) frames.push({ kind: 'introduction', paragraphs: [...array(opening.paragraphs, text), text(opening.question)] });
  else {
    const before = text(parts.before), after = text(parts.after), quote = text(parts.quote);
    if (before.trim()) frames.push(narration(scene.speaker ? before : text(displayReadingText(before)), text(scene.beforeLabel)));
    if (quote) frames.push({ kind: 'speech', text: quote, speaker: scene.speaker === 'king' ? '용왕' : '자라', portrait: null });
    if (after.trim()) frames.push(narration(after, text(scene.afterLabel)));
    if (typeof scene.condition === 'string' && scene.condition.trim()) frames.push(narration(scene.condition));
  }
  const history = array(state.history, heard), mine = scene.mine ? object(scene.mine) : null;
  return {
    title: text(open ? opening.title : scene.title), role: '토끼', workTitle: '토끼전', frames, previousArt: null,
    art: open ? art(sceneArt.arrival) : art({ src: scene.background, alt: scene.label, width: 1672, height: 941 }),
    history: history.map(h => ({ ...h, speaker: h.speaker === 'king' ? '용왕' : '자라' })), mine: !open && mine ? { text: text(mine.speech), action: false } : null,
    question: text(object(turnPrompt(owner.attempt) ?? {}).question ?? ''), choices: array(availableActions(owner.attempt), id => choice({ ...object(object(actions)[text(id)]), id })), flexible: true,
    ending: owner.page === 'ending', enter: state.place === 'foyer', beginLabel: owner.readReturn ? '내 장면으로 돌아가기' : owner.firstReading && !owner.firstReading.entered ? '원작 대목 먼저 읽기' : '토끼가 되어 말해 보기 →',
    readingPrompt: '작품의 토끼는 어떻게 했을까?', readingQuestion: text(editorialText(owner.readingQuestion(array(owner.originalPages, object).find(p => p.id === 'claim')))), observation: text(observe(owner.attempt)),
  };
}
function screen(owner: LegacyOwner) {
  const config = firstConfig(editorialData(owner.firstReadingConfig())), reading = owner.firstReading ? firstReadingState(owner.firstReading) : null;
  const b = owner instanceof CharacterExperience ? soloRoleBriefing(owner.work.episode, owner.work.role) : soloRoleBriefing('palace-draft-v4', 'rabbit');
  if (owner.page === 'first-reading' && config && reading) return { kind: 'first-reading', config, reading, briefing: briefing(editorialData(b)) } satisfies { kind: 'first-reading'; config: NonNullable<typeof config>; reading: typeof reading; briefing: ReturnType<typeof briefing> };
  const scene = owner instanceof CharacterExperience ? characterScene(owner) : rabbitScene(owner), selected = scene.choices.find(c => c.id === owner.selected);
  const draft = owner instanceof CharacterExperience ? text(owner.draft) : text(object(owner.drafts ?? {})[owner.draftKey()] ?? '');
  return { kind: 'conversation', ...scene, config, reading, opening: owner.page === 'opening', page: text(owner.page), revision: numeric(owner.attempt.state.revision), selected: text(owner.selected), editing: Boolean(owner.editing), draft, hasOwn: owner.hasOwnDraft(), commitLabel: owner instanceof CharacterExperience ? text(owner.commitLabel(owner.selectedChoice())) : owner.editing && selected ? `‘${selected.label}’ 뜻으로 말하기` : owner.hasOwnDraft() ? '예시 문장으로 말하기' : '이렇게 말하기' } satisfies { kind: 'conversation' } & typeof scene & { config: typeof config; reading: typeof reading; opening: boolean; page: string; revision: number; selected: string; editing: boolean; draft: string; hasOwn: boolean; commitLabel: string };
}
export function createLegacySceneStore(owner: LegacyOwner, onBoundary: () => void) {
  let index = 0, key = '', dialog: 'tools' | 'own' | null = null, error = '', focus = { revision: 0, selector: '' };
  const listeners = new Set<() => void>();
  function snapshot() {
    const s = screen(owner), nextKey = `${owner.attempt.id}:${owner.attempt.state.revision}:${owner.page}`;
    if (nextKey !== key) { key = nextKey; index = 0; dialog = null; error = ''; }
    if (s.kind === 'conversation') { if (s.selected || s.editing) index = Math.max(0, s.frames.length - 1); index = Math.min(index, Math.max(0, s.frames.length - 1)); }
    return { screen: s, index, key, dialog, error, focus, rabbit: owner instanceof TokkiExperience, work: owner instanceof CharacterExperience ? text(owner.work.episode) : 'palace-draft-v4', version: owner instanceof CharacterExperience ? text(owner.work.version) : text(owner.attempt.version), saved: Boolean(owner.store?.saved), warning: statusText(owner.store) };
  }
  let state = snapshot();
  function refresh() { if (!supportsLegacyScene(owner)) { onBoundary(); return; } state = snapshot(); listeners.forEach(l => l()); }
  function focusOn(selector: string) { focus = { revision: focus.revision + 1, selector }; }
  function save() { owner.persist(); refresh(); }
  const editSelector = () => owner instanceof CharacterExperience ? '#character-authored' : '#palace-authored';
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
    original() { owner.page = 'original'; owner.originalIndex = 0; owner.readReturn = null; if (owner instanceof CharacterExperience) owner.sourcePage = 0; save(); },
    open(value: 'tools' | 'own') { dialog = value; refresh(); },
    close() { const previous = dialog; dialog = null; focusOn(previous === 'own' ? '[data-conversation="own-line"]' : '[data-conversation="tools"]'); refresh(); },
    download() { owner.downloadCurrent(); },
  };
}
export type LegacySceneStore = ReturnType<typeof createLegacySceneStore>;
export type LegacySceneState = ReturnType<LegacySceneStore['getSnapshot']>;
