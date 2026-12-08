// Teacher-only summary of what a classroom group chose, for stepping into a discussion.
// Pure: reads a room (and its class's submitted writings) and never changes them. Only the teacher's
// classroom view carries it; the student views (discussionView, ensemblePublic, …) never do.
// Counts are by choice label; there is no score and no ranking of students. Choice ids, request ids
// and written words stay out: the teacher reads labels, and the writing panel holds the words.
import { readFileSync } from 'node:fs';
import { isEnsemble, ensembleWork } from '../dist/ensemble-content.js';
import { ensembleNode, ensembleEnding, hasReadEndingExcerpt } from '../dist/ensemble-engine.js';
import { dialogueDefinitionFor, isDialogueActivity } from '../dist/dialogue-activity.js';
import { isReadingActivity } from '../dist/reading-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { activeRoster, isExcluded } from './class-roster.js';

// The reading activity's second request (d2) is the choice made, discussed and made again.
const readingOptions = JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json', import.meta.url), 'utf8'))
  .decisions.find(d => d.id === 'd2').options.map(({ id, label }) => ({ id, label }));

const isTest = (room, id) => room.players.some(p => p.id === id && p.test === true);
const marks = (room, id) => ({ ...(isExcluded(room, id) ? { excluded: true } : {}), ...(isTest(room, id) ? { test: true } : {}) });

// Writings this group's students submitted for the current round, by participant.
function submitted(room, writings) {
  const mine = new Map();
  for (const record of Object.values(writings || {})) if (record.group === room.group && record.round === room.round) mine.set(record.participant, record);
  return mine;
}

// Discussion, dialogue and reading rooms: the first choice and the choice made again after talking.
function choiceInsight(room, writings) {
  let options, pick, cites, opened;
  if (isReadingActivity(room)) {
    options = readingOptions;
    pick = (id, kind) => room.readers?.[id]?.choices[kind === 'first' ? 'initial' : 'final'] ?? null;
    cites = record => record.reflections.some(r => r.source);
    opened = { label: '원작 읽기 마침', of: id => Boolean(room.acks.done[id]) };
  } else {
    const dialogue = isDialogueActivity(room) ? dialogueDefinitionFor(room) : null;
    if (isDialogueActivity(room) && !dialogue) return null;
    const choices = dialogue ? dialogue.work.nodes[dialogue.work.start].choices : choiceScene(room.episode, room.sharedRole)?.choices;
    if (!choices) return null;
    options = choices.map(c => ({ id: c.id, label: c.gist || c.label }));
    pick = (id, kind) => room.submissions[id]?.[kind]?.action ?? null;
    cites = record => record.reflections.some(r => r.mark || r.source);
    // A dialogue group reads the original passages together in its compare step. The older
    // same-character discussion compares invented scenes there, so it records no original reading.
    opened = dialogue ? { label: '원작 함께 읽기 마침', of: id => Boolean(room.acks.compared[id]) } : null;
  }
  const label = id => options.find(o => o.id === id)?.label ?? null;
  const active = activeRoster(room), writing = submitted(room, writings);
  const firsts = active.map(p => pick(p.id, 'first')), finals = active.map(p => pick(p.id, 'final'));
  const changed = firsts.filter((first, i) => first && finals[i] && first !== finals[i]).length;
  return {
    kind: 'choice',
    total: active.length,
    first: firsts.filter(Boolean).length,
    final: finals.filter(Boolean).length,
    changed,
    options: options.map(o => ({ label: o.label, first: firsts.filter(v => v === o.id).length, final: finals.filter(v => v === o.id).length })),
    original: [
      ...(opened ? [{ label: opened.label, count: active.filter(p => opened.of(p.id)).length }] : []),
      { label: '원작 대목을 짚어 글 제출', count: active.filter(p => writing.has(p.id) && cites(writing.get(p.id))).length },
    ],
    students: room.roster.map(p => ({ nickname: p.nickname, first: label(pick(p.id, 'first')), final: label(pick(p.id, 'final')), ...marks(room, p.id) })),
  };
}

// Ensemble rooms: two pairs, each its own story. From ensemble-v5 a pair has meters and reaches an ending.
function ensembleInsight(room) {
  const work = ensembleWork(room.episode, room.activityVersion);
  if (!work || !Array.isArray(room.worlds)) return null;
  const meters = work.meters || [], name = id => room.roster.find(p => p.id === id)?.nickname ?? '';
  const pairs = room.worlds.map((world, index) => {
    const node = ensembleNode(world), scene = node?.scene ?? world.events.at(-1)?.scene ?? 0, ending = work.endings ? ensembleEnding(world) : null;
    return {
      number: index + 1,
      ended: world.node === 'end',
      title: work.scenes[scene].title,
      members: world.members.map((id, seat) => ({ nickname: name(id), role: work.roles[seat], ...marks(room, id) })),
      meters: meters.map(m => ({ label: m.label, value: world.facts[m.key], min: m.min, max: m.max, ...(m.units ? { units: [...m.units] } : {}) })),
      ending: ending ? ending.title : null,
      steps: world.events.map(e => ({ nickname: name(world.members[e.actor]), role: e.role, label: e.label })),
    };
  });
  const seats = room.worlds.flatMap(w => w.members.map(id => ({ id, world: w })));
  return {
    kind: 'ensemble',
    total: seats.length,
    endings: (work.endings || []).map(e => e.title),
    pairs,
    original: [
      { label: '결말 원작 대목 확인함', count: seats.filter(s => hasReadEndingExcerpt(s.world, s.id)).length },
      { label: '원작 대목을 짚어 감상 제출', count: seats.filter(s => s.world.reflections[s.id] && (s.world.reflections[s.id].kind !== 'choice' || s.world.reflections[s.id].addition)).length },
    ],
  };
}

// null before a group starts, and for a room whose saved manuscript no longer matches.
export function classInsight(room, classroom) {
  if (!room?.roster?.length) return null;
  try { return isEnsemble(room) ? ensembleInsight(room) : choiceInsight(room, classroom?.writings); }
  catch { return null; }
}
