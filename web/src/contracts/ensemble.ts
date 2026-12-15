import { parseReadingNotice } from './reading-coach.ts';
import { parseNotice } from './writing-feedback.ts';
import { array, logical, numeric, object, text, workId } from './common.ts';
import type { WorkId } from './common.js';
import { hasClassroomDialogue, ensembleEditions, supportsEnsembleEvidence } from '../../dist/ensemble-content.js';
import { restoreEnsembleWorld } from '../../dist/ensemble-engine.js';
import { validFirstReading } from '../../dist/first-reading.js';
import { validConnectedReading, connectedEntry } from '../../dist/connected-entry.js';

export type Seat = 0 | 1;
export function seat(value: unknown): Seat { if (value !== 0 && value !== 1) throw new Error('내 인물의 자리를 확인해 주세요.'); return value; }
export type Edition = keyof typeof ensembleEditions;
function isEdition(value: unknown): value is Edition {
  return typeof value === 'string' && Object.hasOwn(ensembleEditions, value);
}
export function edition(value: unknown): Edition {
  if (!isEdition(value)) throw new Error('이야기 판본을 확인해 주세요.');
  return value;
}
export function mark(value: unknown) { const m = object(value); return { page: numeric(m.page), block: numeric(m.block) }; }
export type SourceMark = ReturnType<typeof mark>;
export type LensKind = 'character' | 'self' | 'both';
export const lensKind = (value: unknown): LensKind | '' => (value === 'character' || value === 'self' || value === 'both' ? value : '');
export function event(value: unknown) {
  const e = object(value);
  return { id: numeric(e.id), node: text(e.node), scene: numeric(e.scene), actor: seat(e.actor), action: text(e.action), role: text(e.role), label: text(e.label), ...(e.speech === undefined ? {} : { speech: text(e.speech) }), private: logical(e.private), requestId: e.requestId == null ? null : text(e.requestId), ...(lensKind(e.lens) ? { lens: lensKind(e.lens) } : {}) };
}
export type StoryEvent = ReturnType<typeof event>;
export type ExtraKind = 'author' | 'self';
export const extraKind = (value: unknown): ExtraKind | '' => (value === 'author' || value === 'self' ? value : '');
function reflection(value: unknown) {
  const r = object(value), extra = r.extra == null ? null : object(r.extra), kind = extraKind(extra?.kind), lens = lensKind(r.lens);
  const addition = r.addition == null ? null : object(r.addition);
  return { ...r, ...(typeof r.choiceEvent === 'number' ? {choiceEvent: r.choiceEvent} : {}),
    ...(typeof r.quote === 'string' ? {quote: r.quote} : {}),
    ...(r.reasonMode === 'picked' || r.reasonMode === 'written' || r.reasonMode === 'quoted' ? {reasonMode: r.reasonMode} : {}),
    ...(addition ? {addition: {scene: numeric(addition.scene), sourceMark: mark(addition.sourceMark), ...(typeof addition.text === 'string' ? {text: addition.text} : {})}} : {}),
    ...(r.kind === 'choice' ? {kind: 'choice' as const} : {}), text: text(r.text), scene: numeric(r.scene), ...(r.sourceMark === undefined ? {} : { sourceMark: mark(r.sourceMark) }), ...(r.meaning == null ? {} : { meaning: text(r.meaning) }), ...(extra && kind ? { extra: { kind, text: text(extra.text) } } : {}), ...(lens ? { lens, lensEvent: numeric(r.lensEvent) } : {}) };
}
export type Reflection = ReturnType<typeof reflection>;
// Meters and key facts (ensemble-v5). A meter is a character's cost, not a score.
function meter(value: unknown) {
  const m = object(value);
  return { label: text(m.label), value: numeric(m.value), min: numeric(m.min), max: numeric(m.max), ...(m.units == null ? {} : { units: array(m.units, text) }) };
}
export function board(value: unknown) {
  if (value == null) return null;
  const b = object(value);
  return {
    meters: array(b.meters, item => { const m = object(item); return { ...meter(m), key: text(m.key), meaning: text(m.meaning), change: numeric(m.change) }; }),
    facts: array(b.facts, item => { const f = object(item); return { label: text(f.label), text: text(f.text), changed: logical(f.changed) }; }),
  };
}
export type Board = NonNullable<ReturnType<typeof board>>;
function ending(value: unknown) { if (value == null) return null; const e = object(value); return { id: text(e.id), title: text(e.title), text: text(e.text) }; }
export type Ending = NonNullable<ReturnType<typeof ending>>;
const cost = (value: unknown) => { const c = object(value); return { label: text(c.label), change: numeric(c.change) }; };
export function world(value: unknown) {
  const w = object(value), members = array(w.members, text);
  if (members.length !== 2 || members[0] === undefined || members[1] === undefined) throw new Error('인물 두 명을 확인해 주세요.');
  const pair: [string, string] = [members[0], members[1]];
  return { ...w, edition: edition(w.edition), episode: workId(w.episode), members: pair, node: text(w.node), revision: numeric(w.revision), facts: object(w.facts), events: array(w.events, event), readers: array(w.readers, text), reflections: Object.fromEntries(Object.entries(object(w.reflections)).map(([id, r]) => [id, reflection(r)])) };
}
export type World = ReturnType<typeof world>;
export function firstReadingState(value: unknown) {
  if (!validFirstReading(value)) throw new Error('체험 전 읽기 기록을 확인해 주세요.');
  const s = object(value);
  return { ...s, version: 'first-reading-v1', key: text(s.key), position: numeric(s.position), note: text(s.note), entered: logical(s.entered) } satisfies { version: 'first-reading-v1'; key: string; position: number; note: string; entered: boolean };
}
export type FirstReadingState = ReturnType<typeof firstReadingState>;
export function connectedReadingState(value: unknown) {
  if (!validConnectedReading(value)) throw new Error('처음 읽은 대목의 판본을 확인해 주세요.');
  const s = object(value);
  return { ...s, version: 'connected-reading-v1', key: text(s.key), position: numeric(s.position), note: text(s.note), entered: logical(s.entered) } satisfies { version: 'connected-reading-v1'; key: string; position: number; note: string; entered: boolean };
}
export type ConnectedReadingState = ReturnType<typeof connectedReadingState>;
export function solo(value: unknown) {
  const s = object(value);
  const restored = restoreEnsembleWorld(s.world);
  if (!restored) throw new Error('이전 체험 기록의 판본을 확인해 주세요.');
  const w = world(restored), entry = s.entryReading == null ? null : connectedReadingState(s.entryReading);
  if (entry) { const [id, role] = entry.key.split('/'), context = connectedEntry(id, role); if (id !== w.episode || context?.seat !== w.members.indexOf('me')) throw new Error('처음 읽은 대목과 내 인물을 확인해 주세요.'); }
  if (s.proseEdition !== undefined && (s.proseEdition !== 'prince-prose-v1' || w.episode !== 'happy-prince-v1' || !supportsEnsembleEvidence(w.edition))) throw new Error('이야기 원고 판본을 확인해 주세요.');
  return { ...s, ...(typeof s.savedAt === 'number' ? {savedAt:s.savedAt} : {}), ...(s.playFirst === true ? { playFirst: true } : {}), ...(s.proseEdition === 'prince-prose-v1' ? { proseEdition: s.proseEdition } : {}), id: text(s.id), ...(typeof s.previousId === 'string' ? { previousId: s.previousId } : {}), world: w, ...(s.firstReading == null ? {} : { firstReading: firstReadingState(s.firstReading) }), ...(entry ? { entryReading: entry } : {}) };
}
export type Solo = ReturnType<typeof solo>;
function shorePositions(value: unknown) {
  if (value == null) return null;
  const positions = object(value);
  const {rabbit, turtle, distance} = positions;
  if ((rabbit !== 'water' && rabbit !== 'grass') || (turtle !== 'water' && turtle !== 'sand') ||
      (distance !== 'near' && distance !== 'far')) throw new Error('물가에서 정한 자리를 확인해 주세요.');
  return {rabbit, turtle, distance} as const;
}
export function current(value: unknown) {
  const v = object(value);
  return { ...(v.pictureMemory ? {pictureMemory: text(v.pictureMemory)} : {}), ...(v.shorePositions ? {shorePositions: shorePositions(v.shorePositions)} : {}), form: v.form === 'evidence-v1' ? 'evidence-v1' as const : null, edition: edition(v.edition), episode: workId(v.episode), node: text(v.node), revision: numeric(v.revision), seat: seat(v.seat), scene: numeric(v.scene), title: text(v.title), role: text(v.role), partnerRole: text(v.partnerRole), actor: v.actor == null ? null : seat(v.actor), myTurn: logical(v.myTurn), text: text(v.text), choices: array(v.choices, item => { const c = object(item); return { id: text(c.id), label: text(c.label), private: logical(c.private), ...(c.costs == null ? {} : { costs: array(c.costs, cost) }) }; }), board: board(v.board), ending: ending(v.ending), events: array(v.events, event), read: logical(v.read), reflection: v.reflection == null ? null : reflection(v.reflection), world: v.world == null ? 1 : numeric(v.world), partner: v.partner == null ? null : text(v.partner), question: v.question == null ? '' : text(v.question), comparisons: v.comparisons == null ? null : array(v.comparisons, item => { const p = object(item); return { pair: numeric(p.pair), outcome: text(p.outcome), events: array(p.events, event), ...(p.meters == null ? {} : { meters: array(p.meters, meter) }), ...(p.ending == null ? {} : { ending: ending(p.ending) }) }; }) };
}
export type Current = ReturnType<typeof current>;
export function canAddChoiceSource(view: Current) {
  return hasClassroomDialogue(view.edition) && view.reflection?.kind === 'choice' && !view.reflection.addition;
}
export function roomSnapshot(value: unknown) {
  const s = object(value);
  if (!isEdition(s.activityVersion)) return { kind: 'other' } satisfies { kind: 'other' };
  return { kind: 'ensemble', readingNotice:parseReadingNotice(s.readingNotice), teacherFeedback: parseNotice(s.teacherFeedback), episode: workId(s.episode), edition: edition(s.activityVersion), code: text(s.code), group: numeric(s.group), round: text(s.round), me: text(s.me), phase: text(s.phase), paused: logical(s.paused), contentChanged: s.contentChanged === true, players: array(s.players, item => { const p = object(item); return { id: text(p.id), nickname: text(p.nickname), ready: logical(p.ready), connected: p.connected !== false }; }), current: s.current == null ? null : current(s.current) } satisfies { kind: 'ensemble'; readingNotice:ReturnType<typeof parseReadingNotice>; teacherFeedback: ReturnType<typeof parseNotice>; episode: WorkId; edition: Edition; code: string; group: number; round: string; me: string; phase: string; paused: boolean; contentChanged: boolean; players: { id: string; nickname: string; ready: boolean; connected: boolean }[]; current: Current | null };
}
export type RoomSnapshot = Extract<ReturnType<typeof roomSnapshot>, { kind: 'ensemble' }>;
export function work(value: unknown) {
  const w = object(value);
  return { title: text(w.title), roles: array(w.roles, text), question: text(w.question), scenes: array(w.scenes, item => { const s = object(item); return { title: text(s.title) }; }) };
}
export type Work = ReturnType<typeof work>;
export function reading(value: unknown) { const p = object(value); return { title: text(p.title), label: text(p.label), text: text(p.text), source: text(p.source) }; }
export type Reading = ReturnType<typeof reading>;
export function linkedPage(value: unknown) { const p = object(value); return { ...reading(p), index: numeric(p.index) }; }
export type LinkedPage = ReturnType<typeof linkedPage>;
export function evidence(value: unknown) { if (value == null) return null; const e = object(value); return { title: text(e.title), label: text(e.label), text: text(e.text), location: text(e.location), page: numeric(e.page), block: numeric(e.block) }; }
export function learning(value: unknown) {
  if (value == null) return null;
  const l = object(value);
  const aftermath = l.aftermath === undefined ? '' : text(l.aftermath);
  return { scene: numeric(l.scene), own: l.own == null ? null : event(l.own), reply: l.reply == null ? null : event(l.reply), received: l.received == null ? null : event(l.received), question: text(l.question), ...(aftermath ? { aftermath } : {}) };
}
export type Learning = ReturnType<typeof learning>;
export function art(value: unknown) {
  if (value == null) return null;
  const a = object(value);
  return {
    src: text(a.src), small: a.small == null ? null : text(a.small),
    width: numeric(a.width), height: numeric(a.height), alt: text(a.alt),
    ...(a.frameGesture === true ? { frameGesture: true } : {}),
    ...(a.keepTogether === true ? { keepTogether: true } : {}),
    ...(typeof a.focus === 'string' ? { focus: a.focus } : {}),
    ...(a.motion == null ? {} : { motion: text(a.motion) }),
  };
}
export type Art = NonNullable<ReturnType<typeof art>>;
export function firstConfig(value: unknown) {
  if (value == null) return null;
  const c = object(value);
  return { key: text(c.key), question: text(c.question), pages: array(c.pages, item => { const p = object(item); return { title: text(p.title), label: text(p.label), location: p.location == null ? '' : text(p.location), blocks: array(p.blocks, item => { const b = object(item); return { kind: b.kind == null ? 'narration' : text(b.kind), speaker: b.speaker == null ? null : text(b.speaker), text: text(b.text) }; }) }; }) };
}
export type FirstConfig = NonNullable<ReturnType<typeof firstConfig>>;
export function briefing(value: unknown) {
  if (value == null) return null;
  const b = object(value), f = b.frame == null ? null : object(b.frame);
  return { lines: array(b.lines, text), frame: f ? { known: text(f.known), purpose: text(f.purpose), constraint: text(f.constraint), unknown: text(f.unknown) } : null };
}
export type Briefing = ReturnType<typeof briefing>;
type ChoiceNote = { quote?: string; picked?: string; text: string };
export type Draft = { choiceEvent: number | null; choiceNotes: Record<string, ChoiceNote>; additionText: string; speechDrafts: Record<string, string>; selected: string; text: string; page: number; originalFinished: boolean; sourceScene: number; sourceMark: SourceMark | null; meaning: string; extraKind: ExtraKind | ''; extraText: string; lens: LensKind | '' };
export function draft(value: unknown, defaults: Draft): Draft {
  if (value == null) return defaults;
  const d = object(value);
  let sourceMark: SourceMark | null = null;
  if (d.sourceMark != null) try { sourceMark = mark(d.sourceMark); } catch {}
  const speechDrafts: Record<string, string> = {};
  if (d.speechDrafts && typeof d.speechDrafts === 'object') {
    for (const [key, value] of Object.entries(d.speechDrafts)) {
      if (/^[a-z][a-z-]*$/.test(key) && typeof value === 'string') speechDrafts[key] = value;
    }
  }
  const choiceNotes: Draft['choiceNotes'] = {};
  if (d.choiceNotes && typeof d.choiceNotes === 'object') {
    for (const [id, note] of Object.entries(d.choiceNotes)) {
      if (!/^\d+$/.test(id) || !note || typeof note !== 'object') continue;
      const n = object(note);
      if (typeof n.text !== 'string') continue;
      // Older drafts stored the chosen sentence in the writing field.
      const picked = typeof n.picked === 'string' ? n.picked : n.mode === 'picked' ? n.text : '';
      choiceNotes[id] = {text: n.mode === 'picked' ? '' : n.text, ...(picked ? {picked} : {}), ...(typeof n.quote === 'string' ? {quote: n.quote} : {})};
    }
  }
  return { choiceNotes, choiceEvent: typeof d.choiceEvent === 'number' ? d.choiceEvent : null, additionText: typeof d.additionText === 'string' ? d.additionText : '', speechDrafts, lens: lensKind(d.lens), meaning: typeof d.meaning === 'string' ? d.meaning : '', extraKind: extraKind(d.extraKind), extraText: typeof d.extraText === 'string' ? d.extraText : '', selected: typeof d.selected === 'string' ? d.selected : '', text: typeof d.text === 'string' ? d.text : '', page: typeof d.page === 'number' ? d.page : defaults.page, originalFinished: d.originalFinished === true, sourceScene: typeof d.sourceScene === 'number' ? d.sourceScene : defaults.sourceScene, sourceMark };
}
