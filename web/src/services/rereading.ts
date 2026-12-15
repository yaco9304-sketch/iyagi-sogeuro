import { firstPlayedFork } from './played-fork.ts';
import type { World } from '../contracts/ensemble.ts';
import { ensembleWork, ensembleWorks } from '../../dist/ensemble-content.js';
import { ensembleWorldView, ownDecisions, restoreEnsembleWorld } from '../../dist/ensemble-engine.js';
import { ensembleSourceExcerpt } from '../../dist/ensemble-learning.js';
import { turnIllustration } from '../../dist/ensemble-turn-art.js';
import { characterWorkFor } from '../../dist/character-experience-data.js';
import { characterScript, characterRecordRestorable, characterWorkForRecord } from '../../dist/character-script.js';
import { characterResult } from '../../dist/character-experience-engine.js';
import { outcome } from '../../dist/tokki-experience-engine.js';
import { experienceStorageKey, validExperienceRecord } from '../../dist/experience-records.js';
import { ReadingNotes, readingNotePrefix } from '../../dist/reading-notes.js';
import { books } from '../contracts/books.ts';
import type { Book } from '../contracts/books.ts';
import { array, object, text } from '../contracts/common.ts';
import type { WorkId } from '../contracts/common.ts';
import { experience } from '../contracts/records.ts';
import type { SavedExperience } from '../contracts/records.ts';
import { event as storyEvent } from '../contracts/ensemble.ts';

import { compareChoice, playedLine, kingComparison, type ChoiceComparison } from '../books/choice-comparison.ts';
import { simpleChoice } from '../experience/choice-language.ts';
import { characterTurnIllustration } from '../../dist/role-scene-art.js';

type Stop = {turn?:number; scene:string; action:string; href?:string; comparison?:ChoiceComparison | null};
type OngoingFork = {work:WorkId; role:string; scene:string; href:string; savedAt:number};
export type Trail = { record: SavedExperience; key: string; title: string; art: string; stops: Stop[] };
export type BookNote = { work: WorkId; source: string; quote: string; memo: string };
export type ShelfHistory = { trails: Trail[]; forks:OngoingFork[]; notes: BookNote[]; visited: Map<WorkId, Set<string>> };
const emptyHistory = (): ShelfHistory => ({trails:[], forks:[], notes:[], visited:new Map()});

export function catalog(book: Book) {
  const script = object(ensembleWorks[book.id]);
  const extra = book.roles.filter(r => r.activity && !r.connected)
    .flatMap(role => Object.keys(characterWorkFor(book.id, role.id)?.endings ?? {}).map(key => role.id + '/' + key));
  return { scenes: array(script.scenes,s => text(object(s).title)),
    keys: [...array(script.endings,e => text(object(e).id)), ...extra] };
}

// Retain verified local replays only for the lifetime of a cached trail.
// No event log, draft or pupil observation goes into the book's public record.
const runs = new WeakMap<Trail,{world:World; source:string}>();
export function comparedTrail(trail: Trail, trails: Trail[]) {
  const run = runs.get(trail);
  if (!run) return;
  const prior = trails.find(t => t.record.id !== trail.record.id && t.record.work === trail.record.work &&
    t.record.role === trail.record.role && (run.source ? t.record.id===run.source :
      t.record.updatedAt < trail.record.updatedAt && runs.get(t)?.world.edition===run.world.edition));
  const previous = prior && runs.get(prior);
  if (!previous) return;
  const fork = firstPlayedFork(previous.world, run.world);
  const href = fork && trail.stops.find(stop=>stop.turn===fork.id)?.href;
  return fork && href ? {...fork,href} : undefined;
}

function ensembleTrail(raw: unknown, history: ShelfHistory, slot:string) {
  const saved = object(raw), candidate = object(saved.world);
  if (typeof saved.id !== 'string' || !saved.id || !candidate.episode) return;
  const world = restoreEnsembleWorld(candidate);
  if (!world || !world.members.includes('me')) return;
  const book = books.find(b => b.id === world.episode);
  if (!book) return;
  const view = ensembleWorldView(world, 'me'), script = ensembleWork(book.id, world.edition);
  const role = book.roles.find(r => r.name === script.roles[view.seat]);
  if (!role) return;
  const events = view.events.map(storyEvent) as ReturnType<typeof storyEvent>[];
  const seen = new Set<string>([...events.map(e => e.scene),view.scene].map(index => script.scenes[index].title));
  history.visited.set(book.id, seen);
  const savedAt = typeof saved.savedAt === 'number' ? saved.savedAt : 0;
  if (world.node !== 'end') {
    const branch = slot.split(':branch:')[1];
    if (branch) history.forks.push({work:book.id, role:role.name, scene:script.scenes[view.scene].title, savedAt,
      href:'ensemble.html?' + new URLSearchParams({solo:book.id,seat:String(view.seat),branch})});
    return;
  }
  const title = view.ending?.title ?? view.title, ending = view.ending?.text || view.text;
  const art = turnIllustration(view);
  const id = 'ensemble/' + text(saved.id);
  const record: SavedExperience = {id, kind:'character-experience', work:book.id, role:role.id, parentId:null,
    status:'finished', current:!slot.startsWith('iyagi-ensemble-archive:'), updatedAt:savedAt, moved:false, count:events.length,
    snapshot:{workTitle:book.title, roleName:role.name, title, ending, drafts:[], readings:[],
      lines:events.map(e => ({kind:e.actor === view.seat ? 'mine' : 'reply', label:e.role, text:e.speech || e.label}))}};
  const reflection = view.reflection, marked = reflection?.addition ?? reflection;
  if (marked?.sourceMark) {
    const source = ensembleSourceExcerpt(book.id, world.edition, marked.scene, marked.sourceMark);
    if (source) {
      const memo = marked.meaning || marked.text || '';
      history.notes.push({work:book.id, source:source.title, quote:source.text, memo});
      record.snapshot.readings.push({title:source.title, label:source.label, text:source.text, response:memo,
        marked:source.text, thoughtChange:'', thoughtBasis:'', discussionChange:'', discussionReason:''});
    }
  }
  const trail: Trail = {record, key:view.ending?.id ?? ('edition/' + world.edition + '/' + title), title,
    art:art?.small || art?.src || book.art, stops:(ownDecisions(book.id,world.edition,events,view.seat) as ReturnType<typeof storyEvent>[]).map(e => {
      const scene = script.scenes[e.scene].title;
      return {turn:e.id,scene, action:playedLine(book.id,world.edition,e), comparison:compareChoice(book.id,world.edition,e,scene),
        href:'ensemble.html?' + new URLSearchParams({solo:book.id,seat:String(view.seat),from:text(saved.id),turn:String(e.id)})};
    })};
  runs.set(trail,{world,source:typeof saved.previousId==='string' ? 'ensemble/'+saved.previousId : ''});
  history.trails.push(trail);
}

function legacyTrail(raw: unknown, history: ShelfHistory) {
  if (!validExperienceRecord(raw)) return;
  const value = object(raw), record = experience(raw, []), attempt = object(value.attempt), state = object(attempt.state);
  const book = books.find(b => b.id === (record.work === 'tokki-palace' ? 'palace-draft-v4' : record.work));
  if (!book) return;
  for (const page of record.snapshot.readings) {
    if (!page.marked || !page.label.includes('원작') || page.label.includes('줄거리')) continue;
    const quote = page.marked.replace(/^[^·\n]+ · /u, '');
    if (page.text.includes(quote)) history.notes.push({work:book.id, source:page.title, quote, memo:page.response});
  }
  const route = '#character-experience:' + encodeURIComponent(book.id) + '/' + encodeURIComponent(record.role);
  if (record.status === 'active' && typeof object(value.ui).rereadRoot === 'string' && characterRecordRestorable(raw)) {
    const node = characterWorkForRecord(raw)?.nodes[text(state.node)];
    history.forks.push({work:book.id, role:record.snapshot.roleName, scene:state.place === 'ended' ? '결말과 감상' : node?.title || record.snapshot.title,
      savedAt:record.updatedAt, href:'index.html?' + new URLSearchParams({attempt:record.id}) + route});
  }
  if (!['finished','retried'].includes(record.status) || state.place !== 'ended' || !record.snapshot.ending) return;
  const script = characterWorkForRecord(raw);
  const matchesEdition = !script || characterScript(script) === value.script;
  const end = matchesEdition
    ? script ? characterResult(script, attempt) : record.kind === 'tokki-experience' ? outcome(attempt) : null
    : null;
  const matchesSnapshot = end?.title && record.snapshot.ending.startsWith(end.title);
  const roleKey = record.role + '/' + (state.end ?? end?.id ?? record.id);
  const key = matchesSnapshot && catalog(book).keys.includes(roleKey) ? roleKey : 'edition/' + text(value.script) + '/' + roleKey;
  const restorable = script && matchesEdition && characterRecordRestorable(raw);
  const steps = matchesEdition && script && Array.isArray(state.history) ? state.history.flatMap((turn,index) => {
    if (!turn || typeof turn.node !== 'string' || typeof turn.gist !== 'string') return [];
    const scene = script.nodes[turn.node]?.title;
    if (!scene) return [];
    const action = turn.speech && turn.kind !== 'action' ? '“' + turn.speech + '”' : simpleChoice(turn.gist);
    const comparison = record.role === 'king' && book.id === 'palace-draft-v4' ? kingComparison(turn.action,scene,action) : null;
    return [{scene, action, comparison, ...(restorable ? {href:'index.html?' + new URLSearchParams({from:record.id,turn:String(index)}) + route} : {})}];
  }) : [];
  history.trails.push({record, key, title:matchesSnapshot ? end.title : '지난 판본에서 읽은 결말', art:script && matchesEdition && Array.isArray(state.history) ? characterTurnIllustration(script,state.node,state.end,state.history).current.src : book.art,
    stops:steps.length ? steps : record.snapshot.lines.filter(line => line.kind === 'mine').map(line => ({scene:record.snapshot.title, action:line.text}))});
}

function readNote(key: string, disk: Storage, history: ShelfHistory) {
  const parts: unknown = JSON.parse(decodeURIComponent(key.slice(readingNotePrefix.length)));
  if (!Array.isArray(parts) || parts.length !== 2 || parts.some(p => typeof p !== 'string')) return;
  const [scope, slot] = parts as [string,string];
  const book = books.find(b => scope === 'bookshelf:' + b.id || (b.id === 'happy-prince-v1' && /^solo:literary-class-v[123]:.+/u.test(scope)));
  if (!book) return;
  const {note, preserve} = new ReadingNotes(() => disk).entry(scope, slot);
  if (preserve || (!note.passage && !note.memo)) return;
  if (!note.passage) { history.notes.push({work:book.id, source:'읽으며 쓴 메모', quote:'', memo:note.memo}); return; }
  const blocks = note.passage.blocks;
  const quotes = blocks ? blocks.filter((b: {kind:string;label:string}) => b.kind === 'original' || b.kind === 'new-translation').map((b: {text:string}) => b.text) : [note.passage.text];
  for (const quote of quotes) history.notes.push({work:book.id, source:note.passage.title + (blocks ? '' : ' · 이전 기록의 선택 구절'), quote, memo:note.memo});
  if (!quotes.length && note.memo) history.notes.push({work:book.id, source:note.passage.title, quote:'', memo:note.memo});
}

const worldCache = new WeakMap<Storage, Map<string,{raw:string; part:ShelfHistory}>>();
export function shelfHistory(storage?: Storage): ShelfHistory {
  const history = emptyHistory();
  try {
    const disk = storage ?? window.localStorage;
    const keys = new Set(Array.from({length:disk.length}, (_, i) => disk.key(i)));
    const cached = worldCache.get(disk) ?? new Map<string,{raw:string;part:ShelfHistory}>();
    worldCache.set(disk,cached);
    for (const key of cached.keys()) if (!keys.has(key)) cached.delete(key);
    for (const key of keys) {
      if (!key) continue;
      try {
        if (key.startsWith('iyagi-ensemble-solo-v1:') || key.startsWith('iyagi-ensemble-archive:')) {
          const raw = disk.getItem(key);
          if (!raw) continue;
          let saved = cached.get(key);
          if (!saved || saved.raw !== raw) {
            const part = emptyHistory();
            ensembleTrail(JSON.parse(raw),part,key);
            saved = {raw,part};
            cached.set(key,saved);
          }
          for (const [work, scenes] of saved.part.visited) {
            const seen = history.visited.get(work) ?? new Set<string>();
            for (const scene of scenes) seen.add(scene);
            history.visited.set(work,seen);
          }
          history.trails.push(...saved.part.trails);
          history.forks.push(...saved.part.forks);
          history.notes.push(...saved.part.notes);
        } else if (key === experienceStorageKey) {
          const data = object(JSON.parse(disk.getItem(key) ?? 'null'));
          if (data.version === 1 && Array.isArray(data.records)) for (const record of data.records) {
            try { legacyTrail(record, history); } catch { /* Other records are independently readable. */ }
          }
        } else if (key.startsWith(readingNotePrefix)) readNote(key, disk, history);
      } catch { /* Leave unrecognized editions and damaged saves in place. */ }
    }
  } catch { /* Storage is optional for new readers. */ }
  const latest = new Map<string,Trail>();
  for (const trail of history.trails) {
    const prior = latest.get(trail.record.id)?.record;
    if (!prior || trail.record.updatedAt > prior.updatedAt || (trail.record.updatedAt === prior.updatedAt && trail.record.current)) {
      latest.set(trail.record.id,trail);
    }
  }
  history.trails = [...latest.values()];
  history.notes = [...new Map(history.notes.map(n => [JSON.stringify(n),n])).values()];
  return history;
}
export function bookTrails(book: Book, history: ShelfHistory) {
  return history.trails.filter(t => t.record.work === book.id || (book.id === 'palace-draft-v4' && t.record.work === 'tokki-palace')).sort((a,b) => b.record.updatedAt-a.record.updatedAt);
}
