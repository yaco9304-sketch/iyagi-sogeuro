import { firstPlayedFork, type PlayedFork } from './played-fork.ts';
import { roomReadingSupport, readFeedbackNote, sendFeedbackReply } from '../../dist/student-feedback.js';
import type { Reply, FeedbackNotice } from '../contracts/writing-feedback.js';
import { newLocalId } from '../../dist/local-id.js';
import { dialogueLine, dialogueScene, soloDialogueSpeech } from '../../dist/ensemble-content-v13.js';
import { princeProseText } from '../../dist/prince-pilot-prose.js';
import { hasClassroomDialogue, ensembleWorks, ensembleVersion, ensembleWritingVersion, ensembleWork, supportsEnsembleEvidence, asksLensAtEnding, hasDeepEnsemble, canReflectIndividually } from '../../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleWorldView, ensembleStep, ensembleNode, ensemblePartnerChoice, ensembleObservedEvent, ownDecisions, ensembleBoard, ensembleEnding, lensScene, reflectionChoices, reflectionChoice, validSourceAddition } from '../../dist/ensemble-engine.js';
import { ensembleReadings } from '../../dist/ensemble-readings.js';
import { turnIllustration } from '../../dist/ensemble-turn-art.js';
import { ensembleLearning, ensembleSourcePages, ensembleEvidence, ensembleSourceExcerpt, workReflectionQuestion } from '../../dist/ensemble-learning.js';
import { ensembleLiteraryLinksFor, ensembleAuthorQuestions, ensembleSelfQuestion, ensembleCritiqueQuestion } from '../../dist/ensemble-literary-data.js';
import { connectedReadingConfig } from '../../dist/ensemble-entry-reading.js';
import { soloRoleBriefing } from '../../dist/solo-role-briefing.js';
import { connectedEntry, newConnectedReading } from '../../dist/connected-entry.js';
import { editorialData, editorialText } from '../../dist/editorial-copy.js';
import { playEffect } from '../../dist/sound-effects.js';
import { roomClient } from '../../dist/room-client.js';
import { array, isWorkId, object, text } from '../contracts/common.ts';
import type { WorkId } from '../contracts/common.js';
import * as parse from '../contracts/ensemble.ts';
import type { Art, Briefing, Current, Draft, ExtraKind, FirstConfig, LensKind, FirstReadingState, Learning, LinkedPage, Reading, RoomSnapshot, Seat, Solo, SourceMark, Work } from '../contracts/ensemble.js';

export const works = Object.entries(ensembleWorks).map(([id, value]) => ({ id, ...parse.work(value) }));
export type Scene = { coaching: {round:string; notice:NonNullable<RoomSnapshot['readingNotice']>} | null; feedback: {notice: FeedbackNotice; round: string; participant: string} | null; readingKey: string; view: Current; work: Work; art: Art | null; solo: boolean; playFirst: boolean; closed: boolean; paused: boolean; group: number | null; upgrade: boolean; partner: RoomSnapshot['players'][number] | null };
export type Screen =
  | { kind: 'entry'; classCode: string }
  | { kind: 'resume'; id: WorkId; title: string }
  | { kind: 'roles'; id: WorkId; work: Work }
  | { kind: 'first-reading'; attempt: string; config: FirstConfig; reading: FirstReadingState | parse.ConnectedReadingState; briefing: Briefing; legacyReading: boolean }
  | { kind: 'connecting' }
  | { kind: 'other' }
  | { kind: 'changed' }
  | { kind: 'finished' }
  | { kind: 'lobby'; snapshot: RoomSnapshot; work: Work }
  | { kind: 'role-change'; scene: Scene; roleKey: string }
  | { kind: 'turn'; scene: Scene; askLens: boolean }
  | { kind: 'ending'; scene: Scene; learning: Learning; pages: LinkedPage[]; question: string; evidence: ReturnType<typeof parse.evidence>; sourceScene: number; firstThought: string; prompts: { author: string; self: string; critique: string }; previous: { fork: PlayedFork | undefined; edition: Current['edition']; own: Current['events']; outcome: string; events: Current['events']; ending: Current['ending']; meters: NonNullable<Current['board']>['meters'] | null } | null; bookmarks: { scene: number; title: string }[]; lensEvent: number | null };
export type OpenDialog =
  | { kind: 'reading'; view: Current; page: Reading; index: number; pageIndex: number; count: number; totalCount: number; scope: 'scene' | 'all'; sourceScene: number; sceneCount: number; canContinueToWriting: boolean }
  | { kind: 'history'; view: Current; solo: boolean }
  | { kind: 'scene'; art: Art };
export type State = { screen: Screen; draft: Draft; dialog: OpenDialog | null; error: string; notice: string; busy: boolean; blocked: boolean; retry: boolean; focus: { revision: number; selector: string; preventScroll: boolean } };
const emptyDraft = (): Draft => ({ choiceEvent: null, choiceNotes: {}, additionText: '', speechDrafts: {}, selected: '', text: '', page: 0, originalFinished: false, sourceScene: 0, sourceMark: null, meaning: '', extraKind: '', extraText: '', lens: '' });
function read(key: string): unknown { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : null; } catch { return null; } }
function message(error: unknown) { return error instanceof Error ? error.message : '이야기 정보를 확인해 주세요.'; }
export function download(value: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([typeof value === 'string' ? value : JSON.stringify(value, null, 2)], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function createEnsembleStore(search: string) {
  const params = new URLSearchParams(search), requested = params.get('solo'), soloId = requested && isWorkId(requested) ? requested : null;
  const requestedSeat = /^[01]$/.test(params.get('seat') ?? '') ? parse.seat(Number(params.get('seat'))) : null;
  const oldSoloKey = `iyagi-ensemble-solo-v1:${soloId}`, seatKey = requestedSeat === null ? oldSoloKey : `${oldSoloKey}:seat${requestedSeat}`;
  let localWarning = '', actionError = '', solo: Solo | null = null, config: FirstConfig | null = null;
  const branch = params.get('branch');
  let soloKey = seatKey;
  if (requestedSeat !== null && branch && /^[a-z0-9-]{1,80}$/i.test(branch)) {
    const key = seatKey + ':branch:' + branch;
    if (read(key)) soloKey = key;
    else localWarning = '이 기기에서 그 갈림길 기록을 찾지 못했어요.';
  }
  let resumePending = false, editingOlderOpening = false;
  let currentKey = '', draft = emptyDraft(), opened: OpenDialog | null = null, returnId = 'open-reading';
  let browseSourceScene: number | null = null;
  let readingScope: 'scene' | 'all' = 'all';
  let focus = { revision: 0, selector: '', preventScroll: true }, active = false, unsubscribe: (() => void) | null = null;
  const listeners = new Set<() => void>();
  let lastSoloRecord: string | null = null;
  function storedSoloRecord() {
    try { return localStorage.getItem(soloKey); } catch { return lastSoloRecord; }
  }
  function freshSolo(members: [string, string]): Solo {
    if (!soloId) throw new Error('작품을 확인해 주세요.');
    const world = parse.world(createEnsembleWorld(soloId, members)), role = connectedReadingConfig(soloId, members.indexOf('me'))?.key.split('/')[1];
    const entry = newConnectedReading(soloId, role);
    return { id: newLocalId(), world, ...(entry ? { entryReading: parse.connectedReadingState(entry) } : {}) };
  }
  function openingForNewAttempt(attempt: Solo): Solo {
    if (params.get('opening') !== 'play' || requestedSeat === null || !attempt.entryReading || !hasClassroomDialogue(attempt.world.edition)) return attempt;
    return { ...attempt, playFirst: true, entryReading: { ...attempt.entryReading, entered: true } };
  }
  const firstReading = () => solo?.entryReading ?? solo?.firstReading;
  function keep(key: string, value: unknown) {
    try {
      const raw = JSON.stringify(value);
      localStorage.setItem(key, raw);
      if (key === soloKey) lastSoloRecord = raw;
      return true;
    } catch { localWarning = '이 기기에 저장하지 못했어요. 이 탭을 열어 두고 글을 내려받아 주세요.'; return false; }
  }
  function prepare() {
    if (!solo || !soloId) { config = null; return; }
    if (solo.entryReading) {
      const [, role] = solo.entryReading.key.split('/');
      config = parse.firstConfig(editorialData(connectedEntry(soloId, role)?.config)); return;
    }
    config = parse.firstConfig(editorialData(connectedReadingConfig(soloId, solo.world.members.indexOf('me'))));
    if (config && (!solo.world.revision || solo.firstReading)) {
      if (!solo.firstReading) solo = { ...solo, firstReading: { version: 'first-reading-v1', key: config.key, position: 0, note: '', entered: false } };
    } else config = null;
  }
  if (soloId) {
    lastSoloRecord = storedSoloRecord();
    const saved = read(soloKey);
    if (saved) try { solo = parse.solo(saved); if (solo.world.episode !== soloId || requestedSeat !== null && solo.world.members.indexOf('me') !== requestedSeat) throw Error(); }
    catch { keep(`iyagi-ensemble-incompatible:${soloId}:${Date.now()}`, saved); localWarning = '이 기기의 이전 체험을 읽지 못했어요. 기록은 남겨 두고 새 체험을 시작할 수 있어요.'; solo = null; }
    if (requestedSeat !== null && !solo && !params.has('from')) {
      const previous = read(oldSoloKey); let candidate: Solo | null = null;
      if (previous) try { candidate = parse.solo(previous); } catch {}
      solo = candidate?.world.episode === soloId && candidate.world.members.indexOf('me') === requestedSeat ? candidate : freshSolo(requestedSeat === 0 ? ['me', 'partner'] : ['partner', 'me']);
      keep(soloKey, solo);
    }
    if (solo) {
      const reading = firstReading();
      let savedDraft = emptyDraft();
      try { savedDraft = parse.draft(read(`ensemble-draft:${solo.id}:${solo.world.node}`), savedDraft); } catch { /* Use the saved story even if its draft is unreadable. */ }
      resumePending = Boolean(solo.world.revision || reading?.position || reading?.entered || reading?.note ||
        savedDraft.selected || savedDraft.text || savedDraft.meaning || savedDraft.extraText || savedDraft.page);
    }
    // Old releases quarantined legitimate rabbit paths and left a blank attempt in their place.
    if (!resumePending && !params.has('from') && soloId === 'palace-draft-v4' && requestedSeat !== null && !solo?.previousId) {
      try {
        const prefix = `iyagi-ensemble-incompatible:${soloId}:`;
        for (const key of Object.keys(localStorage).filter(k => k.startsWith(prefix)).sort().reverse()) {
          try {
            const raw = object(read(key)), oldFacts = object(object(raw.world).facts);
            const recovered = parse.solo(raw);
            if (recovered.world.episode !== soloId || recovered.world.members.indexOf('me') !== requestedSeat ||
                recovered.world.facts.doubt === oldFacts.doubt) continue;
            solo = recovered;
            keep(soloKey, solo);
            resumePending = true;
            break;
          } catch { /* Continue looking for this seat's recoverable attempt. */ }
        }
      } catch { /* Device storage can be unavailable. */ }
    }
    if (!resumePending) {
      prepare();
      if (solo) {
        const next = openingForNewAttempt(solo);
        if (next !== solo) { solo = next; persistSolo(); }
      }
    }
  }
  function room() { return roomClient.snapshot == null ? null : parse.roomSnapshot(roomClient.snapshot); }
  function view(): Current | null {
    if (solo && soloId) {
      const world = solo.world, raw = ensembleWorldView(world, 'me'), work = ensembleWork(soloId, world.edition);
      return parse.current({
        ...raw,
        text: princeProseText(raw, solo.proseEdition),
        form: supportsEnsembleEvidence(world.edition) ? 'evidence-v1' : null,
        question: parse.work(work).question,
        comparisons: raw.read || world.reflections.me?.kind === 'choice' ? [{
          pair: 1,
          outcome: world.facts.outcome ?? '',
          events: world.events.filter(event => !event.private).map(event => ensembleObservedEvent(work, event)),
          ...(work.meters ? { meters: ensembleBoard(world).meters } : {}),
          ...(work.endings ? { ending: ensembleEnding(world) } : {}),
        }] : null,
      });
    }
    const snapshot = room(); return snapshot?.kind === 'ensemble' ? snapshot.current : null;
  }
  function saveDraft() { if (currentKey) keep(`ensemble-draft:${currentKey}`, draft); }
  function loadDraft(v: Current, snapshot: RoomSnapshot | null) {
    const key = solo ? `${solo.id}:${v.node}` : `${snapshot?.round}:${snapshot?.me}:${v.node}`;
    if (key === currentKey) return;
    currentKey = key; browseSourceScene = null; const learning = v.node === 'end' ? parse.learning(ensembleLearning(v)) : null;
    const defaults = { ...emptyDraft(), page: array(ensembleSourcePages(v.episode, v.edition, learning?.scene ?? v.scene), parse.linkedPage)[0]?.index ?? 0, sourceScene: learning?.scene ?? 0 };
    try { draft = parse.draft(read(`ensemble-draft:${key}`), defaults); } catch { draft = defaults; }
    if (v.node === 'end' && hasClassroomDialogue(v.edition) && !v.reflection && !draft.sourceMark && draft.text && !Object.keys(draft.choiceNotes).length) {
      const last = reflectionChoice(v.episode, v.edition, v.events, v.seat, undefined);
      if (last) draft = { ...draft, choiceEvent: last.id, choiceNotes: { [last.id]: { text: draft.text } } };
    }
    const count = parse.work(ensembleWork(v.episode, v.edition)).scenes.length;
    if (!Number.isInteger(draft.sourceScene) || draft.sourceScene < 0 || draft.sourceScene >= count) draft = { ...draft, sourceScene: defaults.sourceScene };
    if (!ensembleEvidence(v.episode, v.edition, draft.sourceScene, draft.sourceMark)) draft = { ...draft, sourceMark: null };
  }
  // Ask once per key scene, on the student's first action there.
  const askLens = (v: Current) => v.form === 'evidence-v1' && !asksLensAtEnding(v.edition) && v.myTurn && lensScene(v.episode, v.scene) && !v.events.some(e => e.actor === v.seat && e.scene === v.scene && e.lens);
  // From v5 the same question waits for the ending and asks about the student's own key action.
  const endingLensEvent = (v: Current, learning: Learning) => v.form === 'evidence-v1' && asksLensAtEnding(v.edition) && learning?.own?.actor === v.seat ? learning.own.id : null;
  // The attempt this one restarted from, read from its archive. Missing or unreadable archives show nothing.
  function archivedEnding(id?: string) {
    if (!id || !solo) return null;
    try {
      const old = parse.solo(read(`iyagi-ensemble-archive:${id}`));
      if (old.id !== id || old.world.episode !== solo.world.episode || old.world.members.indexOf('me') !== solo.world.members.indexOf('me') || old.world.node !== 'end') return null;
      return old;
    } catch { return null; }
  }
  function previousAttempt(old: Solo | null) {
    if (!old) return null;
    const work = ensembleWork(old.world.episode, old.world.edition);
    return {
      fork: solo ? firstPlayedFork(old.world, solo.world) : undefined,
      edition: old.world.edition,
      own: old.world.events.filter(event => old.world.members[event.actor] === 'me'),
      outcome: text(old.world.facts.outcome ?? ''),
      events: old.world.events.filter(e => !e.private).map(e => parse.event(ensembleObservedEvent(work, e))),
      ending: work.endings ? parse.current(ensembleWorldView(old.world, 'me')).ending : null,
      meters: work.meters ? parse.board(ensembleBoard(old.world))?.meters ?? null : null,
    };
  }
  function soloBookmarks(work: Work, v: Current): { scene: number; title: string }[] {
    if (!solo || !hasDeepEnsemble(v.edition)) return [];
    const seen = new Set<number>();
    const items: { scene: number; title: string }[] = [];
    // An independent path may name its own scene (ensemble-v11).
    const nodeTitles = (ensembleWork(v.episode, v.edition) as unknown as { nodes?: Record<string, { title?: string }> } | undefined)?.nodes;
    solo.world.events.forEach((event, index) => {
      if (index > 0 && event.scene > 0 && !seen.has(event.scene)) {
        seen.add(event.scene);
        const title = nodeTitles?.[event.node]?.title ?? work.scenes[event.scene]?.title;
        if (title) items.push({ scene: event.scene, title });
      }
    });
    return items;
  }
  // Keep one plate per visible turn, including during typing, room polls and reloads.
  let displayed: { key: string; turn: string; art: Art | null } | null = null;
  function turnArt(v: Current, attempt: string) {
    const key = `ensemble-illustration:${attempt}:${v.episode}:${v.seat}`;
    const last = v.events.at(-1);
    const turn = JSON.stringify([v.myTurn || v.node === 'end' ? v.node : 'waiting', v.scene, v.role, last?.id, last?.node, last?.action, v.ending?.id, ...(v.shorePositions ? [v.shorePositions.rabbit, v.shorePositions.turtle] : [])]);
    if (displayed?.key === key && displayed.turn === turn) return displayed.art;
    let previous = displayed?.key === key ? displayed.art?.src : undefined;
    let restored: string | undefined;
    if (displayed?.key !== key) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
        if (typeof saved?.src === 'string') {
          if (saved.turn === turn) restored = saved.src;
          else previous = saved.src;
        }
      } catch { /* Artwork can be chosen without device storage. */ }
    }
    const art = parse.art(turnIllustration(v, previous, restored));
    displayed = { key, turn, art };
    try { sessionStorage.setItem(key, JSON.stringify({ turn, src: art?.src })); } catch { /* The in-memory plate still works. */ }
    return art;
  }
  function screen(): Screen {
    if (soloId && resumePending) return { kind: 'resume', id: soloId, title: parse.work(ensembleWorks[soloId]).title };
    const initialReading = firstReading();
    if (solo && initialReading && config && (editingOlderOpening || (!initialReading.entered && (!solo.entryReading || solo.world.revision === 0)))) {
      const [id, role] = config.key.split('/');
      return { kind: 'first-reading', attempt: solo.id, config, reading: initialReading, briefing: parse.briefing(connectedEntry(id, role)?.briefing ?? soloRoleBriefing(id, role)), legacyReading: !solo.entryReading };
    }
    if (soloId && !solo) return { kind: 'roles', id: soloId, work: parse.work(ensembleWorks[soloId]) };
    if (!solo && !roomClient.session) return { kind: 'entry', classCode: params.get('class') ?? '' };
    const snapshot = room();
    if (!solo && !snapshot) return { kind: 'connecting' };
    if (!solo && snapshot?.kind === 'other') return { kind: 'other' };
    const s = snapshot?.kind === 'ensemble' ? snapshot : null;
    if (!solo && s?.phase === 'lobby') return { kind: 'lobby', snapshot: s, work: parse.work(ensembleWork(s.episode, s.edition)) };
    if (!solo && s?.contentChanged) return { kind: 'changed' };
    const v = view(); if (!v) return { kind: 'finished' };
    loadDraft(v, s);
    const work = parse.work(ensembleWork(v.episode, v.edition));
    const scene: Scene = { coaching:!solo && s?.readingNotice ? {round:s.round,notice:s.readingNotice} : null, feedback: !solo && s?.teacherFeedback ? {notice: s.teacherFeedback, round: s.round, participant: s.me} : null, readingKey: JSON.stringify([solo?.id ?? s?.round, v.seat, v.revision, v.node]), view: v, work, art: turnArt(v, solo?.id ?? `${roomClient.session?.code}:${s?.round}:${s?.me}`), solo: Boolean(solo), playFirst: solo?.playFirst === true, closed: !solo && s?.phase === 'closed', paused: !solo && s?.paused === true, group: solo ? null : s?.group ?? null, upgrade: Boolean(solo && solo.world.edition !== ensembleVersion), partner: s?.players.find(p => p.id === v.partner) ?? null };
    const roleKey = `ensemble-role:${solo ? solo.id : s?.round}:${v.seat}`, previousRole = read(roleKey);
    if (!previousRole) keep(roleKey, v.role);
    if (previousRole && previousRole !== v.role && v.node !== 'end') return { kind: 'role-change', scene, roleKey };
    if (v.node !== 'end') return { kind: 'turn', scene, askLens: askLens(v) };
    const markedScene = v.reflection?.addition?.scene ?? v.reflection?.scene ?? draft.sourceScene, sourceScene = v.reflection ? markedScene : browseSourceScene ?? markedScene;
    const learning = parse.learning(ensembleLearning(v));
    const links = array(ensembleLiteraryLinksFor(v.episode, v.edition), object), question = links[markedScene]?.question;
    const mark = v.reflection?.kind === 'choice' ? v.reflection.addition?.sourceMark : v.reflection?.sourceMark ?? draft.sourceMark;
    const evidence = parse.evidence((v.reflection?.kind === 'choice' ? ensembleSourceExcerpt : ensembleEvidence)(v.episode, v.edition, markedScene, mark));
    const resolvedQuestion = canReflectIndividually(v.episode, v.edition)
      ? workReflectionQuestion(v, learning, evidence, markedScene) || (typeof question === 'string' ? question : work.question)
      : learning?.scene === markedScene ? learning.question : typeof question === 'string' ? question : work.question;
    const previous = previousAttempt(archivedEnding(solo?.previousId));
    return { kind: 'ending', scene, learning, sourceScene, pages: array(ensembleSourcePages(v.episode, v.edition, sourceScene), parse.linkedPage), question: resolvedQuestion, evidence, firstThought: solo?.entryReading?.entered ? solo.entryReading.note : solo?.firstReading?.note ?? solo?.entryReading?.note ?? '', prompts: { author: text(object(ensembleAuthorQuestions)[v.episode] ?? ''), self: ensembleSelfQuestion, critique: ensembleCritiqueQuestion }, previous, bookmarks: soloBookmarks(work, v), lensEvent: endingLensEvent(v, learning) };
  }
  let state: State = { screen: { kind: 'entry', classCode: '' }, draft, dialog: null, error: '', notice: '', busy: false, blocked: false, retry: false, focus };
  function refresh() {
    try {
      const next = screen(), v = next.kind === 'turn' || next.kind === 'ending' || next.kind === 'role-change' ? next.scene.view : null;
      if (opened?.kind === 'reading' && parse.canAddChoiceSource(opened.view) && v?.reflection?.addition) {
        opened = null;
        focusOn('#submitted-thought');
      }
      state = { screen: next, draft, dialog: opened, error: actionError || (!soloId ? roomClient.error || roomClient.storageWarning : '') || localWarning, notice: v ? `${v.title} · ${v.node === 'end' ? '체험 마침' : v.myTurn ? '내 차례' : v.partnerRole + ' 차례'}` : '', busy: !soloId && roomClient.busy, blocked: !soloId && Boolean(next.kind === 'turn' || next.kind === 'ending' ? next.scene.closed || next.scene.paused || roomClient.busy || !roomClient.connected || roomClient.pending : roomClient.busy), retry: !soloId && Boolean(roomClient.pending && !roomClient.busy), focus };
    } catch (error) { state = { ...state, error: message(error) }; }
    for (const listener of listeners) listener();
  }
  function focusOn(selector: string, preventScroll = false) { focus = { revision: focus.revision + 1, selector, preventScroll }; }
  async function run(action: () => unknown | Promise<unknown>) { actionError = ''; try { await action(); } catch (error) { actionError = message(error); } refresh(); }
  function persistSolo() {
    if (!solo) return;
    solo = {...solo, savedAt:Date.now()};
    keep(soloKey, solo);
  }
  function syncSolo(raw = storedSoloRecord()) {
    if (raw === lastSoloRecord) return;
    const latest = raw === null ? null : parse.solo(JSON.parse(raw));
    if (latest && (latest.world.episode !== soloId || (requestedSeat !== null && latest.world.members.indexOf('me') !== requestedSeat))) {
      throw new Error('저장된 체험의 작품과 인물을 확인해 주세요.');
    }
    solo = latest;
    lastSoloRecord = raw;
    prepare();
  }
  function changeSolo(change: () => void, allowProgress = false) {
    const attempt = solo?.id, revision = solo?.world.revision;
    const commit = () => {
      try {
        syncSolo();
        if (solo?.id !== attempt || (!allowProgress && solo?.world.revision !== revision)) {
          opened = null;
          editingOlderOpening = false;
          actionError = '다른 창에서 이야기가 바뀌었어요. 지금 보이는 장면에서 이어가세요.';
          return false;
        }
        actionError = '';
        change();
        return true;
      } catch (error) { actionError = message(error); return false; }
      finally { refresh(); }
    };
    const locks = globalThis.window?.navigator?.locks;
    return locks ? locks.request('ending:' + soloKey, commit).catch(error => {
      actionError = message(error);
      refresh();
      return false;
    }) : commit();
  }
  function syncOpenNote(event: StorageEvent) {
    if (!solo || state.screen.kind !== 'first-reading' || event.key !== soloKey || !event.newValue) return;
    try {
      const raw = storedSoloRecord();
      if (!raw || JSON.parse(raw).id !== solo.id) return;
      syncSolo(raw);
      if (firstReading()?.entered) editingOlderOpening = true;
      refresh();
    } catch { /* A later valid save can still be opened. */ }
  }
  function updateOpening(patch: Partial<Pick<FirstReadingState, 'note' | 'entered' | 'position'>>) {
    if (!solo) return;
    if (solo.entryReading) solo = { ...solo, entryReading: { ...solo.entryReading, ...patch } };
    else if (solo.firstReading) solo = { ...solo, firstReading: { ...solo.firstReading, ...patch } };
    else return;
    persistSolo();
  }
  const canContinueToWriting = (v: Current) => v.node === 'end' && !v.reflection && canReflectIndividually(v.episode, v.edition) && Boolean(ensembleEvidence(v.episode, v.edition, draft.sourceScene, draft.sourceMark));
  const isPrinceScopedEnding = (v: Current) => v.node === 'end' && canReflectIndividually(v.episode, v.edition);
  const scopedEndingPages = (v: Current) => array(ensembleSourcePages(v.episode, v.edition, browseSourceScene ?? draft.sourceScene), parse.linkedPage);
  function readingDialog() {
    const v = view(); if (!v) return;
    const allPages = array(ensembleReadings(v.episode, v.edition), parse.reading);
    const sceneCount = parse.work(ensembleWork(v.episode, v.edition)).scenes.length;
    const scoped = isPrinceScopedEnding(v) && readingScope === 'scene' ? scopedEndingPages(v) : [];
    if (scoped.length) {
      const scopeIndex = Math.max(0, scoped.findIndex(item => item.index === draft.page));
      const entry = scoped[scopeIndex];
      if (!entry) return;
      draft = { ...draft, page: entry.index, originalFinished: true }; saveDraft();
      opened = { kind: 'reading', view: v, page: entry, index: scopeIndex, pageIndex: entry.index, count: scoped.length, totalCount: allPages.length, scope: 'scene', sourceScene: draft.sourceScene, sceneCount, canContinueToWriting: canContinueToWriting(v) };
      return;
    }
    const index = Math.max(0, Math.min(draft.page, allPages.length - 1)), page = allPages[index]; if (!page) return;
    const connected = v.node === 'end' && supportsEnsembleEvidence(v.edition);
    const read = connected ? array(ensembleSourcePages(v.episode, v.edition, draft.sourceScene), parse.linkedPage).some(p => p.index === index) : index === allPages.length - 1;
    draft = { ...draft, page: index, originalFinished: draft.originalFinished || read }; saveDraft();
    opened = { kind: 'reading', view: v, page, index, pageIndex: index, count: allPages.length, totalCount: allPages.length, scope: 'all', sourceScene: draft.sourceScene, sceneCount, canContinueToWriting: canContinueToWriting(v) };
  }
  type Parts = { quote?: string; choiceEvent?: number; reasonMode?: 'picked' | 'written' | 'quoted'; meaning?: string; extra?: { kind: ExtraKind; text: string }; lens?: LensKind; lensEvent?: number };
  async function act(action: string, speech?: string, sourceScene?: number, sourceMark?: SourceMark, parts: Parts = {}) {
    const v = view(); if (!v) return;
    if (solo) {
      const committed = await changeSolo(() => {
        if (!solo) return;
        if (action === 'read-original' || action === 'reflect' || action === 'reflect-choice' || action === 'reflect-add-source') {
          const world = solo.world, first = world.reflections.me;
          if (world.node !== 'end') return;
          const readers = world.readers.includes('me') ? world.readers : [...world.readers, 'me'];
          if (action === 'read-original') solo = { ...solo, world: { ...world, readers } };
          else if (action === 'reflect-add-source') {
            if (first?.kind !== 'choice' || first.addition || sourceScene === undefined || !sourceMark) return;
            const addition = {scene: sourceScene, sourceMark, ...(speech ? {text: speech} : {})};
            if (!validSourceAddition(v.episode, v.edition, addition)) throw new Error('덧붙일 원작 대목을 확인해 주세요.');
            solo = { ...solo, world: { ...world, readers, reflections: { ...world.reflections, me: { ...first, addition } } } };
          } else {
            if (first || sourceScene === undefined || speech === undefined) return;
            const answer = { ...(action === 'reflect-choice' ? {kind: 'choice' as const} : {}), text: speech, scene: sourceScene, ...(sourceMark ? {sourceMark} : {}), ...parts };
            solo = { ...solo, world: { ...world, reflections: { ...world.reflections, me: answer } } };
          }
        } else {
          let next = ensembleStep(solo.world, v.myTurn ? v.seat : 1 - v.seat, action, v.myTurn ? speech : soloDialogueSpeech(solo.world, action), solo.world.revision, null, parts.lens);
          if (v.myTurn && hasDeepEnsemble(v.edition)) {
            const partnerSeat = 1 - v.seat;
            while (ensembleNode(next)?.actor === partnerSeat && !ensembleNode(next).paired) {
              const reply = ensemblePartnerChoice(next);
              if (!reply) break;
              next = ensembleStep(next, partnerSeat, reply, soloDialogueSpeech(next, reply));
              if (v.episode !== 'happy-prince-v1') break;
            }
          }
          solo = { ...solo, world: parse.world(next) };
        }
        persistSolo();
      });
      if (!committed) return;
    } else if (!await roomClient.command('ensemble-action', { action, ensembleRevision: v.revision, ...(speech === undefined ? {} : { speech }), ...(sourceScene === undefined ? {} : { sourceScene }), ...(sourceMark ? { sourceMark } : {}), ...parts })) return;
    const sourcePicker = canReflectIndividually(v.episode, v.edition) && v.form === 'evidence-v1' && !draft.sourceMark;
    focusOn(action === 'read-original' ? (sourcePicker ? '#source-picker-title' : '#reflection-title') : action.startsWith('reflect') ? '#submitted-thought' : '#stage-title');
  }
  function replayBefore(index: number, parent = solo) {
    if (!parent) throw new Error('혼자 하기 기록을 확인해 주세요.');
    let world = createEnsembleWorld(parent.world.episode, parent.world.members, parent.world.edition);
    for (const event of parent.world.events.slice(0, index)) {
      world = ensembleStep(world, event.actor, event.action, event.speech, world.revision, null, event.lens || undefined);
    }
    return world;
  }
  function forkChoice(parent:Solo, choice:Solo['world']['events'][number], id:string) {
    const roleSeat = parent.world.members.indexOf('me');
    const world = parse.world(replayBefore(choice.id - 1,parent));
    if (world.node !== choice.node) throw new Error('선택한 순간을 다시 열 수 없어요.');
    const first = parent.firstReading ?? (!parent.entryReading && !world.revision ? connectedReadingConfig(world.episode,roleSeat) : null);
    const next:Solo = {...parent, id, world, savedAt:Date.now(), ...(parent.world.node === 'end' ? {previousId:parent.id} : {}),
      ...(parent.entryReading ? {entryReading:{...parent.entryReading,entered:true}} : {}),
      ...(first ? {firstReading:{version:'first-reading-v1',key:first.key,position:parent.firstReading?.position ?? 0,note:parent.firstReading?.note ?? '',entered:true}} : {})};
    if (!keep(`iyagi-ensemble-archive:${parent.id}`,parent) || !keep(soloKey,next)) return false;
    const positionKey = 'ensemble-scene-position:' + JSON.stringify([id,roleSeat,world.revision,world.node]);
    try { sessionStorage.setItem(positionKey, JSON.stringify({page:0,choosing:true})); } catch { /* Page position is optional. */ }
    solo = next;
    resumePending = false;
    currentKey = '';
    opened = null;
    prepare();
    const restored = view();
    if (restored) {
      loadDraft(restored,null);
      draft = {...draft, selected:choice.action, text:choice.speech ?? '', lens:choice.lens ?? ''};
      saveDraft();
    }
    focusOn('#action-title');
    return true;
  }
  function replayChoice(eventId?:number) {
    return changeSolo(() => {
      if (!solo) return;
      const seat = solo.world.members.indexOf('me');
      const own = solo.world.events.filter(event => event.actor === seat);
      const choice = eventId === undefined ? own.at(-1) : own.find(e => e.id === eventId);
      if (choice) forkChoice(solo, choice, newLocalId());
    });
  }
  function openMappedChoice() {
    const source = params.get('from'), turn = Number(params.get('turn'));
    if (!source || !soloId || requestedSeat === null || !Number.isSafeInteger(turn) || turn < 1) return;
    // The normal seat can have a different unfinished game. A map replay gets its own resumable slot.
    try {
      const forkKeys = Object.keys(localStorage).filter(key => key.startsWith(seatKey + ':branch:'));
      for (const key of [seatKey, ...forkKeys, oldSoloKey, 'iyagi-ensemble-archive:' + source]) {
        const saved = read(key);
        if (!saved || object(saved).id !== source) continue;
        const parent = parse.solo(saved), w = parent.world;
        if (w.episode !== soloId || w.node !== 'end' || w.members.indexOf('me') !== requestedSeat) continue;
        const decisions:Solo['world']['events'] = ownDecisions(w.episode,w.edition,w.events,requestedSeat);
        const choice = decisions.find(e => e.id === turn);
        if (!choice) continue;
        const id = newLocalId();
        soloKey = seatKey + ':branch:' + id;
        if (forkChoice(parent,choice,id)) {
          const url = new URL(location.href);
          url.searchParams.delete('from'); url.searchParams.delete('turn'); url.searchParams.set('branch',id);
          history.replaceState(history.state,'',url);
        } else soloKey = seatKey;
        return;
      }
      actionError = '이 기기의 기록에서 그 선택을 찾지 못했어요. 갈림길 지도를 다시 열어 주세요.';
    } catch (error) { soloKey = seatKey; actionError = message(error); }
  }
  function restart() {
    return changeSolo(() => {
      if (!solo || !soloId) return;
      const next = { ...openingForNewAttempt(freshSolo(solo.world.members)), previousId: solo.id };
      if (!keep(`iyagi-ensemble-archive:${solo.id}`, solo) || !keep(soloKey, next)) return;
      solo = next;
      resumePending = false;
      currentKey = '';
      draft = emptyDraft();
      opened = null;
      browseSourceScene = null;
      actionError = '';
      localWarning = '';
      prepare();
      focusOn('#chapter-title');
    });
  }
  openMappedChoice();
  refresh();
  return {
    getSnapshot: () => state,
    resume() {
      if (!resumePending) return;
      try { syncSolo(); } catch (error) { actionError = message(error); refresh(); return; }
      resumePending = false;
      prepare();
      focusOn('#chapter-title');
      refresh();
    },
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    start() { if (active) return; active = true; if (!soloId) { unsubscribe = roomClient.subscribe(refresh); roomClient.start(); } else { clearInterval(roomClient.timer ?? undefined); roomClient.timer = null; globalThis.window?.addEventListener?.('storage', syncOpenNote);
      if (resumePending && solo?.world.node === 'end' && params.get('replay') === solo.id) { void restart(); }
    } refresh(); },
    stop() { active = false; globalThis.window?.removeEventListener?.('storage', syncOpenNote); unsubscribe?.(); unsubscribe = null; if (!soloId) { clearInterval(roomClient.timer ?? undefined); roomClient.timer = null; } },
    setText(value: string) { draft = { ...draft, text: value }; if (value.trim()) actionError = ''; saveDraft(); refresh(); },
    setMeaning(value: string) { draft = { ...draft, meaning: value }; if (value.trim()) actionError = ''; saveDraft(); refresh(); },
    setExtraKind(value: ExtraKind | '') { draft = { ...draft, extraKind: value }; saveDraft(); refresh(); },
    setExtraText(value: string) { draft = { ...draft, extraText: value }; saveDraft(); refresh(); },
    select(value: string) {
      const v = view();
      if (!v || value === draft.selected || state.screen.kind !== 'turn' || !state.screen.scene.view.choices.some(c => c.id === value)) return;
      const scene = dialogueScene(v.episode, v.edition);
      const line = dialogueLine(v.episode, v.edition, v.node, value);
      const leavingLine = dialogueLine(v.episode, v.edition, v.node, draft.selected);
      if (scene?.node === v.node) {
        const speechDrafts = { ...draft.speechDrafts, [leavingLine?.id ?? 'note']: draft.text };
        const fallback = line ? scene.opening + line.end : '';
        const text = speechDrafts[line?.id ?? 'note'] ?? fallback;
        draft = { ...draft, speechDrafts, text };
      }
      draft = { ...draft, selected: value }; saveDraft(); refresh();
    },
    sourceScene(value: number) {
      const v = view(); if (!v) return;
      if (canReflectIndividually(v.episode, v.edition) && draft.sourceMark) {
        browseSourceScene = value === draft.sourceScene ? null : value;
      } else {
        draft = { ...draft, sourceScene: value };
        if (supportsEnsembleEvidence(v.edition) && !ensembleEvidence(v.episode, v.edition, value, draft.sourceMark)) draft.sourceMark = null;
      }
      if (supportsEnsembleEvidence(v.edition)) draft.page = array(ensembleSourcePages(v.episode, v.edition, value), parse.linkedPage)[0]?.index ?? draft.page;
      saveDraft(); refresh();
    },
    cancelSourceBrowse() {
      if (browseSourceScene === null) return;
      browseSourceScene = null;
      draft = { ...draft, page: draft.sourceMark?.page ?? draft.page };
      saveDraft(); refresh();
    },
    pickSource(scene: number, mark: SourceMark, selector: string) { const v = view(); if (!v || v.node !== 'end' || (v.reflection && !parse.canAddChoiceSource(v)) || !(v.reflection ? ensembleSourceExcerpt : ensembleEvidence)(v.episode, v.edition, scene, mark)) return; browseSourceScene = null; draft = { ...draft, sourceScene: scene, sourceMark: mark }; saveDraft(); if (opened?.kind === 'reading') readingDialog(); focusOn(selector, true); refresh(); },
    clearMark() { draft = { ...draft, sourceScene: browseSourceScene ?? draft.sourceScene, sourceMark: null }; browseSourceScene = null; saveDraft(); focusOn('#reflection-text', true); refresh(); },
    chooseSeat(seat: Seat) {
      if (!soloId) return;
      return changeSolo(() => { solo = freshSolo(seat === 0 ? ['me', 'partner'] : ['partner', 'me']); prepare(); persistSolo(); });
    },
    firstNote(note: string, previous?: string) {
      const commit = changeSolo(() => {
        const reading = firstReading();
        if (!reading) return;
        if (state.screen.kind === 'first-reading' && reading.entered) editingOlderOpening = true;
        const saved = reading.note;
        let merged = note;
        if (previous !== undefined && previous !== saved && note !== saved) {
          if (note === previous) merged = saved;
          else if (saved.endsWith(previous)) merged = saved.slice(0, saved.length - previous.length) + note;
          else if (note.startsWith(previous)) merged = saved + note.slice(previous.length);
          else merged = [saved, note].filter(Boolean).join('\n');
          actionError = '다른 창에서 쓴 생각도 함께 남겼어요.';
        }
        updateOpening({note: merged});
      }, true);
      return Promise.resolve(commit).then(() => firstReading()?.note ?? '');
    },
    firstPage(delta: number) {
      return changeSolo(() => {
        const reading = firstReading();
        if (!reading || !config || reading.entered) return;
        const position = Math.max(0, Math.min(config.pages.length, reading.position + delta));
        if (position !== reading.position) playEffect('page');
        updateOpening({position});
        focusOn('#chapter-title');
      });
    },
    begin() {
      return changeSolo(() => { editingOlderOpening = false; updateOpening({entered: true}); focusOn('#stage-title'); }, true);
    },
    confirmRole(key: string, role: string) { keep(key, role); focusOn('#stage-title'); refresh(); },
    join(code: string, group: number, nickname: string) { return run(() => roomClient.enter('class', nickname, code, null, undefined, group, ensembleVersion, ensembleWritingVersion)); },
    recover(code: string, recoveryCode: string) { return run(() => roomClient.recover(code, recoveryCode)); },
    ready() { return run(() => { const s = room(); if (s?.kind === 'ensemble') return roomClient.command('ready', { ready: !s.players.find(p => p.id === s.me)?.ready }); }); },
    leave() { return run(async () => { if (await roomClient.command('leave')) roomClient.forget(); }); },
    forget() { roomClient.forget(); refresh(); },
    retry() { return run(() => roomClient.retry()); },
    setLens(value: LensKind | '') { draft = { ...draft, lens: value }; actionError = ''; saveDraft(); refresh(); },
    submit(revision?: number) { return run(() => {
      const v = view();
      if (!v?.myTurn || (revision !== undefined && v.revision !== revision)) return;
      if (state.screen.kind !== 'turn' || !state.screen.scene.view.choices.some(c => c.id === draft.selected)) throw new Error('전할 말이나 행동을 골라 주세요.');
      const ask = askLens(v);
      if (ask && !draft.lens) throw new Error('이 행동을 고른 까닭을 하나 골라 주세요.');
      const line = dialogueLine(v.episode, v.edition, v.node, draft.selected);
      const speech = solo && line ? soloDialogueSpeech(solo.world, draft.selected) : draft.text.trim();
      if (line && !speech) throw new Error('친구에게 전할 말을 적어 주세요.');
      return act(draft.selected, speech || undefined, undefined, undefined, ask && draft.lens ? { lens: draft.lens } : {});
    }); },
    chooseReflectionEvent(eventId: number) {
      const v = view();
      if (!v || v.node !== 'end' || !reflectionChoice(v.episode, v.edition, v.events, v.seat, eventId)) return;
      draft = { ...draft, choiceEvent: eventId };
      actionError = ''; saveDraft(); refresh();
    },
    chooseQuote(eventId: number, quote: string) {
      const note = draft.choiceNotes[eventId] ?? {text: ''};
      draft = {...draft, choiceEvent: eventId, choiceNotes: {...draft.choiceNotes, [eventId]: {...note, quote}}};
      actionError = ''; saveDraft(); refresh();
    },
    setChoiceNote(eventId: number, value: string, field: 'picked' | 'text') {
      const note = draft.choiceNotes[eventId] ?? {text: ''};
      draft = { ...draft, choiceEvent: eventId, choiceNotes: { ...draft.choiceNotes, [eventId]: {...note, [field]: value} } };
      actionError = ''; saveDraft(); refresh();
    },
    async readingSupport(round:string, body?:Record<string,unknown>):Promise<unknown> {
      if (solo) throw new Error('수업에 다시 들어와 주세요.');
      return roomReadingSupport(roomClient,round,body);
    },
    readFeedback(round: string): Promise<unknown> { return readFeedbackNote(roomClient, round); },
    sendFeedbackReply(reply: Reply) { return sendFeedbackReply(roomClient, reply); },
    reflectOnChoice() { return run(() => {
      const v = view();
      if (!v || v.node !== 'end' || v.reflection) return;
      const choices: Current['events'] = reflectionChoices(v.episode, v.edition, v.events, v.seat);
      const choice = choices.find(c => c.id === draft.choiceEvent) ?? (choices.length === 1 ? choices[0] : null);
      const note = choice ? draft.choiceNotes[choice.id] : null;
      if (!choice || !note || !(note.text.trim() || note.picked || note.quote)) throw new Error('돌아볼 장면을 고르고 떠오른 생각을 남겨 주세요.');
      const written = note.text.trim();
      const thought = [note.picked, written !== note.picked ? written : ''].filter(Boolean).join('\n');
      if ([...thought].length > 2000) throw new Error('고른 문장과 직접 쓴 말을 합쳐 2,000자 안으로 줄여 주세요.');
      return act('reflect-choice', thought || note.quote, choice.scene, undefined, {choiceEvent: choice.id, reasonMode: written ? 'written' : note.picked ? 'picked' : 'quoted', ...(thought && note.quote ? {quote: note.quote} : {})});
    }); },
    setAdditionText(value: string) { draft = { ...draft, additionText: value }; actionError = ''; saveDraft(); refresh(); },
    addChoiceSource() { return run(async () => {
      const v = view();
      if (!v || !parse.canAddChoiceSource(v) || !draft.sourceMark || !ensembleSourceExcerpt(v.episode, v.edition, draft.sourceScene, draft.sourceMark)) return;
      const key = currentKey;
      await act('reflect-add-source', draft.additionText.trim() || undefined, draft.sourceScene, draft.sourceMark);
      if (key === currentKey && view()?.reflection?.addition) {
        opened = null;
        focusOn('#submitted-thought');
      }
    }); },
    reflect() { return run(() => {
      const v = view(), form = v?.form === 'evidence-v1', lensEvent = v ? endingLensEvent(v, parse.learning(ensembleLearning(v))) : null;
      if (v && canReflectIndividually(v.episode, v.edition) && !v.read) throw new Error('원작을 읽은 뒤 내 생각을 쓸 수 있어요.');
      if (form && !draft.sourceMark) throw new Error('작품에서 내 생각의 근거가 되는 말을 하나 짚어 주세요.');
      if (form && !draft.meaning.trim()) throw new Error('짚은 말에서 알 수 있는 것을 적어 주세요.');
      if (!draft.text.trim()) throw new Error(form ? '그래서 이 인물에 대한 생각을 적어 주세요.' : '작품과 함께 읽은 생각을 적어 주세요.');
      if (!hasClassroomDialogue(v?.edition) && lensEvent !== null && !draft.lens) { focusOn('#ending-lens-question'); throw new Error('내가 한 행동을 고른 까닭을 하나 골라 주세요.'); }
      const parts: Parts = form ? { meaning: draft.meaning.trim(), ...(draft.extraKind && draft.extraText.trim() ? { extra: { kind: draft.extraKind, text: draft.extraText.trim() } } : {}), ...(lensEvent !== null && draft.lens ? { lens: draft.lens, lensEvent } : {}) } : {};
      return act('reflect', draft.text, draft.sourceScene, draft.sourceMark ?? undefined, parts);
    }); },
    readOriginal() { return run(() => act('read-original')); },
    continueToWriting() { return run(async () => {
      const v = view(), dialog = opened, key = currentKey;
      if (!v || dialog?.kind !== 'reading' || !canContinueToWriting(v)) return;
      if (!solo && roomClient.pending?.kind === 'command' && roomClient.pending.body.action === 'read-original') await roomClient.retry();
      else if (!v.read) await act('read-original');
      if (currentKey !== key || opened !== dialog || (!solo && roomClient.pending) || !view()?.read) return;
      opened = null;
      focusOn('#reflection-title');
    }); },
    npc() { return run(() => {
      const v = view();
      if (!solo || !v || v.myTurn) return;
      const action = ensemblePartnerChoice(solo.world);
      if (action) return act(action);
    }); },
    open(kind: OpenDialog['kind'], visibleArt?: Art, triggerId?: string) {
      const v = view(); if (!v) return;
      returnId = triggerId ?? (kind === 'history' ? 'open-history' : kind === 'scene' ? 'open-scene' : 'open-reading');
      if (kind === 'reading') {
        if (v.reflection?.kind === 'choice' && !draft.sourceMark) {
          draft = { ...draft, sourceScene: v.reflection.addition?.scene ?? v.reflection.scene };
        }
        if (isPrinceScopedEnding(v)) {
          readingScope = 'scene';
          const scoped = scopedEndingPages(v);
          if (scoped.length && !scoped.some(item => item.index === draft.page)) {
            draft = { ...draft, page: scoped[0]?.index ?? draft.page };
          }
        } else {
          readingScope = 'all';
        }
        readingDialog();
      } else if (kind === 'history') opened = { kind, view: v, solo: Boolean(solo) };
      else { const art = visibleArt ?? displayed?.art; if (art) opened = { kind, art }; }
      refresh();
    },
    setReadingScope(scope: 'scene' | 'all') {
      const v = view();
      if (!v || opened?.kind !== 'reading') return;
      readingScope = scope;
      if (scope === 'scene') {
        const scoped = scopedEndingPages(v);
        if (scoped.length && !scoped.some(item => item.index === draft.page)) {
          draft = { ...draft, page: scoped[0]?.index ?? draft.page };
        }
      }
      readingDialog();
      focusOn('#reading-title', true);
      refresh();
    },
    closeDialog(selector?: string) { if (!opened) return; opened = null; focusOn(selector ?? '#' + returnId, true); refresh(); },
    page(delta: number) {
      if (opened?.kind !== 'reading') return;
      if (opened.scope === 'scene') {
        const v = view(); if (!v) return;
        const scoped = scopedEndingPages(v);
        const nextIndex = Math.max(0, Math.min(scoped.length - 1, opened.index + delta));
        const nextPage = scoped[nextIndex];
        if (nextPage) draft = { ...draft, page: nextPage.index };
      } else {
        draft = { ...draft, page: draft.page + delta };
      }
      readingDialog();
      focusOn('#reading-title', true);
      refresh();
    },
    download() { const v = view(); if (v) download(solo ?? roomClient.snapshot?.current ?? v, `${parse.work(ensembleWork(v.episode, v.edition)).title}-내기록.json`); },
    restart,
    previousChoice: () => replayChoice(),
    replayChoice: (eventId: number) => replayChoice(eventId),
    restartFromScene(sceneIndex: number) {
      return changeSolo(() => {
        if (!solo || !soloId || solo.world.node !== 'end') return;
        const firstIndex = solo.world.events.findIndex(event => event.scene === sceneIndex);
        if (firstIndex <= 0 || !keep(`iyagi-ensemble-archive:${solo.id}`, solo)) return;
        const world = replayBefore(firstIndex);
        solo = {
          id: newLocalId(),
          previousId: solo.id,
          world: parse.world(world),
          ...(solo.proseEdition ? { proseEdition: solo.proseEdition } : {}),
          ...(solo.entryReading ? { entryReading: { ...solo.entryReading, entered: true } } : {}),
          ...(solo.firstReading ? { firstReading: { ...solo.firstReading, entered: true } } : {}),
        };
        currentKey = '';
        opened = null;
        persistSolo();
        focusOn('#stage-title');
      });
    },
  };
}
export type EnsembleStore = ReturnType<typeof createEnsembleStore>;
export { editorialText };
