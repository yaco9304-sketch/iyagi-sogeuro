import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { RoomError } from './room-store.js';
import { activeRoster, sharedRoster, markShared, everyActive, isActive, isExcluded, sees } from './class-roster.js';
import { createReaderState, readerSequence, decideReader, readingParts } from '../dist/literary-reader-state.js';
import { readingActivity, legacyReadingActivity, manuscriptForReading, decisionRereads, readingVersions, editionForReading, readingContent, comparisonCapacity, readingComparisons } from '../dist/reading-activity.js';

const sourceManuscript = JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json', import.meta.url), 'utf8'));
const digests = Object.fromEntries(readingVersions.map(version => [version, createHash('sha256').update(readingContent(sourceManuscript, version)).digest('hex')]));
export const readingDigestFor = version => digests[version];
export const readingDigest = readingDigestFor(readingActivity);
const need = (value, message = '현재 읽는 쪽에서 다시 해 주세요.', status = 409) => { if (!value) throw new RoomError(status, message); };
// Rooms before the roster edition need all four; roster edition rooms need every active participant (three or more).
const all = (room, kind) => everyActive(room, p => room.acks[kind][p.id], room.rosterVersion ? undefined : 4);
const allChose = room => everyActive(room, p => room.readers[p.id].choices.initial, room.rosterVersion ? undefined : 1);
const move = (state, position, anchor = 0) => Object.assign(state, { position, anchor, candidate: null });
const stage = (room, value) => { room.stage = value; room.beat++; };
export const canAdvanceReading = room => !room.paused && room.phase === 'playing' && ((room.stage === 'discuss' && all(room, 'discussed')) || (room.stage === 'compare' && all(room, 'compared')));
export function startReading(room) {
  room.readers = Object.fromEntries(room.roster.map(p => [p.id, { ...createReaderState(), reviewReturn: null, revision: 0 }]));
  stage(room, 'reading');
}
export function readingPublic(room, player) {
  const reader = room.readers?.[player.id] || null;
  const result = { edition: editionForReading(room.activityVersion), reader, counts: {
    initial: room.readers ? activeRoster(room).filter(p => room.readers[p.id]?.choices.initial).length : 0,
    ...Object.fromEntries(Object.entries(room.acks).map(([kind, values]) => [kind, activeRoster(room).filter(p => values[p.id]).length])),
  }, acknowledged: Object.fromEntries(Object.entries(room.acks).map(([kind, values]) => [kind, Boolean(values[player.id])])) };
  if (room.firstPublished && sees(room, 'first', player.id)) result.firstChoices = sharedRoster(room, 'first').map(p => ({ ...p, action: room.readers[p.id].choices.initial }));
  if (room.finalPublished && sees(room, 'final', player.id)) result.paths = sharedRoster(room, 'final').map(p => ({ ...p, first: room.readers[p.id].choices.first, initial: room.readers[p.id].choices.initial, final: room.readers[p.id].choices.final }));
  return result;
}
// After the teacher excludes a student, the step the others already finished moves on.
// Steps the teacher opens (discuss, compare) stay with the teacher.
export function settleReading(room) {
  if (room.phase !== 'playing') return;
  if (room.stage === 'reading' && allChose(room)) { room.firstPublished = true; markShared(room, 'first'); stage(room, 'discuss'); }
  else if (room.stage === 'final' && all(room, 'read')) { room.finalPublished = true; markShared(room, 'final'); stage(room, 'compare'); }
  else if (room.stage === 'original' && all(room, 'done')) stage(room, 'wrap');
}
export function advanceReading(room) {
  need(canAdvanceReading(room), '모두 활동을 마치면 다음 장을 열 수 있어요.');
  const next = room.stage === 'discuss' ? 'final' : 'original';
  stage(room, next);
  // Only active participants turn the page; an excluded reader's page and choices stay where they stopped.
  for (const reader of activeRoster(room).map(p => room.readers[p.id])) { reader.revision++; reader.reviewReturn = null; move(reader, next === 'final' ? 'd2-final' : 'original'); }
}
export function readingAction(room, player, input) {
  const manuscript = manuscriptForReading(sourceManuscript, room.activityVersion);
  need(room.phase === 'playing' && !room.paused, room.paused ? '잠시 멈췄어요.' : '아직 읽기를 시작하지 않았어요.');
  need(isActive(room, player.id), isExcluded(room, player.id) ? '이번 활동에서 빠졌어요. 선생님에게 알려 주세요.' : undefined);
  const state = room.readers[player.id]; need(state);
  const action = input.action;
  need(['next','previous','commit','question','reread','return','compare-next','compare-previous','compare-done'].includes(action), '읽기 동작을 확인해 주세요.', 400);
  need([180,210,270,320].includes(input.capacity), '읽기 화면을 새로고침해 주세요.', 400);
  need(input.page === undefined || action === 'reread', '요청 형식을 확인해 주세요.', 400);
  need(input.value === undefined || ['commit','question'].includes(action), '요청 형식을 확인해 주세요.', 400);
  if (action.startsWith('compare-')) {
    need(room.stage === 'compare');
    const comparison = state.comparison || { index: 0, anchor: 0 };
    const groups = readingComparisons(sharedRoster(room, 'final').map(p => ({ ...p, ...room.readers[p.id].choices })), manuscript, room.activityVersion);
    const result = groups[comparison.index].page;
    const parts = readingParts(result, comparisonCapacity(input.capacity));
    const part = Math.max(0, parts.findIndex(p => comparison.anchor < p.end));
    if (action === 'compare-done') { need(comparison.index === groups.length - 1 && part === parts.length - 1, '친구들의 결과까지 함께 읽어 주세요.'); room.acks.compared[player.id] = true; return; }
    if (action === 'compare-next') {
      if (part < parts.length - 1) comparison.anchor = parts[part + 1].start;
      else { need(comparison.index < groups.length - 1); comparison.index++; comparison.anchor = 0; }
    } else if (part > 0) comparison.anchor = parts[part - 1].start;
    else {
      need(comparison.index > 0); comparison.index--;
      const previous = groups[comparison.index].page;
      comparison.anchor = readingParts(previous, comparisonCapacity(input.capacity)).at(-1).start;
    }
    state.comparison = comparison; return;
  }
  if (action === 'commit') {
    need(!state.reviewReturn);
    need((room.stage === 'reading' && ['d1','d2-first'].includes(state.position)) || (room.stage === 'final' && state.position === 'd2-final'));
    const next = decideReader(state, input.value); need(next !== state, '이미 확정했거나 지금 고를 수 없는 행동이에요.');
    room.readers[player.id] = next;
    if (allChose(room) && room.stage === 'reading') { room.firstPublished = true; markShared(room, 'first'); stage(room, 'discuss'); }
    return;
  }
  if (action === 'question') {
    need(state.position === 'reflection' && (input.value === '' || manuscript.reflection.prompts.some(p => p.id === input.value))); state.question = input.value || null; return;
  }
  if (action === 'reread') {
    const origin = room.activityVersion !== legacyReadingActivity ? state.reviewReturn?.position || state.position : state.position;
    const allowed = origin === 'reconsider' ? decisionRereads(state.choices.first, room.activityVersion) : origin === 'reflection' ? manuscript.reflection.prompts.find(p => p.id === state.question)?.reread || [] : state.position === 'finish' ? ['r01','o07'] : [];
    need((!state.reviewReturn || (room.activityVersion !== legacyReadingActivity && origin === 'reflection')) && allowed.includes(input.page));
    state.reviewReturn ||= { position: state.position, anchor: state.anchor }; move(state, input.page); return;
  }
  if (action === 'return') {
    need(state.reviewReturn); const back = state.reviewReturn; state.reviewReturn = null; move(state, back.position, back.anchor); return;
  }
  const page = manuscript.pages.find(p => p.id === state.position);
  const parts = page && (!['r01','r04'].includes(page.id) || (room.activityVersion === readingActivity && state.reviewReturn)) ? readingParts(page, input.capacity) : [];
  const index = Math.max(0, parts.findIndex(p => state.anchor < p.end));
  if (action === 'next' && index < parts.length - 1) { state.anchor = parts[index + 1].start; return; }
  if (action === 'previous' && index > 0) { state.anchor = parts[index - 1].start; return; }
  need(!state.reviewReturn, '생각하던 곳으로 돌아가 주세요.');
  if (action === 'next' && state.position === 'reconsider' && ['reading','discuss'].includes(room.stage)) {
    need(room.stage === 'discuss'); room.acks.discussed[player.id] = true; return;
  }
  if (action === 'next' && state.position.endsWith('-result')) {
    need(['final','compare','original','wrap'].includes(room.stage));
    if (room.stage === 'final') {
      room.acks.read[player.id] = true;
      if (all(room, 'read')) { room.finalPublished = true; markShared(room, 'final'); stage(room, 'compare'); }
      return;
    }
    need(['original','wrap'].includes(room.stage), '함께 결과를 비교해 주세요.');
  }
  const sequence = readerSequence(state), at = sequence.indexOf(state.position);
  const target = sequence[at + (action === 'next' ? 1 : -1)]; need(at >= 0 && target);
  if (action === 'next') {
    if (state.position === 'd1') need(state.choices.first);
    if (state.position === 'd2-first') need(state.choices.initial);
    if (state.position === 'd2-final') need(state.choices.final);
    if (target === 'original') need(['original','wrap'].includes(room.stage));
  }
  const previousPage = manuscript.pages.find(p => p.id === target);
  move(state, target, action === 'previous' && previousPage && !['r01','r04'].includes(target) ? readingParts(previousPage, input.capacity).at(-1).start : 0);
  if (target === 'finish') { room.acks.done[player.id] = true; if (all(room, 'done')) stage(room, 'wrap'); }
}
