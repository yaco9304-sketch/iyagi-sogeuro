import { RoomError } from './room-store.js';
import { dialogueWork, replayDialogue, dialogueEnded, dialogueStartIds, dialogueNextIds, dialogueSteps } from '../dist/dialogue-activity.js';
import { characterChoices } from '../dist/character-experience-engine.js';
const need = (condition, message = '상황이 바뀌었어요. 현재 화면에서 다시 해 주세요.') => { if (!condition) throw new RoomError(409, message); };
const actionsOf = (room, id) => room.dialogue?.[id]?.actions || [];
export function startDialogue(room) { room.dialogue = Object.fromEntries(room.roster.map(p => [p.id, { actions: [] }])); }
// A room whose script changed cannot be replayed; its teacher view still has to open.
function endedCount(room) {
  try { return room.roster.filter(p => dialogueEnded(actionsOf(room, p.id))).length; } catch { return 0; }
}
export function dialogueCounts(room) {
  return { ...Object.fromEntries(['first', 'final'].map(k => [k, Object.values(room.submissions).filter(s => s[k]).length])), ended: endedCount(room), ...Object.fromEntries(Object.entries(room.acks).map(([k, v]) => [k, Object.keys(v).length])) };
}
// Teacher only: names, never choices.
export function dialogueWaiting(room) {
  if (room.phase !== 'playing') return [];
  const kinds = { first: p => room.submissions[p.id]?.first, final: p => room.submissions[p.id]?.final, discuss: p => room.acks.discussed[p.id], branch: p => room.acks.read[p.id], compare: p => room.acks.compared[p.id], wrap: p => room.acks.done[p.id] };
  return kinds[room.stage] ? room.roster.filter(p => !kinds[room.stage](p)).map(p => p.nickname) : [];
}
function allowedActions(room, player, actions, ended) {
  if (['first', 'final'].includes(room.stage)) return room.submissions[player.id]?.[room.stage] ? [] : dialogueStartIds();
  return room.stage === 'branch' && !ended && actions.length ? dialogueNextIds(actions) : [];
}
export function publicDialogueRound(room, player) {
  const mine = room.submissions[player.id] || {}, actions = actionsOf(room, player.id), ended = dialogueEnded(actions);
  const result = { round: room.round, role: room.sharedRole, episode: room.episode, stage: room.stage, first: mine.first?.action || null, final: mine.final?.action || null,
    firstRequestId: mine.first?.requestId || null, finalRequestId: mine.final?.requestId || null, actionIds: room.phase === 'playing' ? allowedActions(room, player, actions, ended) : [],
    done: Boolean(room.acks.done[player.id]), aborted: Boolean(room.aborted), counts: dialogueCounts(room), page: room.comparePage,
    acknowledged: Object.fromEntries(Object.entries(room.acks).map(([k, v]) => [k, Boolean(v[player.id])])),
    dialogue: { actions: structuredClone(actions), revision: actions.length, ended } };
  if (room.firstPublished) result.firstChoices = room.roster.map(p => ({ id: p.id, nickname: p.nickname, action: room.submissions[p.id]?.first?.action }));
  if (room.finalPublished) result.paths = room.roster.map(p => ({ id: p.id, nickname: p.nickname, first: room.submissions[p.id].first.action, final: room.submissions[p.id].final.action, steps: dialogueSteps(actionsOf(room, p.id)) }));
  return result;
}
// Load-time invariants for a room whose content digest matches. Anything else keeps the original file.
export function validDialogueRoom(room) {
  if (!Array.isArray(room.roster) || !room.roster.length) return true;
  const start = dialogueStartIds();
  try {
    return room.roster.every(p => {
      const actions = room.dialogue?.[p.id]?.actions, submitted = room.submissions?.[p.id] || {};
      if (!Array.isArray(actions) || !actions.every(item => typeof item?.action === 'string' && typeof item.requestId === 'string')) return false;
      if ([submitted.first, submitted.final].some(value => value && !start.includes(value.action))) return false;
      if (room.branchReached ? actions[0]?.action !== submitted.final?.action || actions[0]?.requestId !== submitted.final?.requestId : actions.length !== 0) return false;
      return !room.acks?.read?.[p.id] || dialogueEnded(actions);
    });
  } catch { return false; }
}
// Common identity, permission, receipt and beat checks stay in discussion-store.
export function dialogueCommand(room, player, input, now) {
  if (!['first', 'final', 'discussion-done', 'dialogue-action', 'read', 'compare-done', 'done'].includes(input.type)) return false;
  const stage = value => need(room.phase === 'playing' && room.stage === value && !room.paused, room.paused ? '잠시 멈췄어요.' : undefined);
  const all = kind => room.roster.every(p => room.acks[kind][p.id]);
  const move = value => { room.stage = value; room.beat++; if (value === 'compare') room.comparePage = dialogueWork.readings[0].comparePage; };
  need(room.roster.some(p => p.id === player.id));
  if (input.type === 'first' || input.type === 'final') {
    stage(input.type); need(dialogueWork.nodes[dialogueWork.start].choices.some(c => c.id === input.action), '지금 고를 수 없는 행동이에요.');
    const mine = room.submissions[player.id] ||= {};
    need(!mine[input.type], '이미 확정한 선택이에요.');
    mine[input.type] = { action: input.action, requestId: input.requestId, acceptedAt: now };
    if (room.roster.every(p => room.submissions[p.id]?.[input.type])) {
      if (input.type === 'first') { room.firstPublished = true; move('discuss'); }
      else {
        for (const p of room.roster) { const final = room.submissions[p.id].final; room.dialogue[p.id] = { actions: [{ action: final.action, requestId: final.requestId }] }; }
        room.branchReached = true; move('branch');
      }
    }
  } else if (input.type === 'dialogue-action') {
    stage('branch'); const mine = room.dialogue[player.id];
    need(input.dialogueRevision === mine.actions.length && !room.acks.read[player.id]);
    const attempt = replayDialogue(mine.actions);
    need(characterChoices(dialogueWork, attempt).some(c => c.id === input.action), '지금 고를 수 없는 행동이에요.');
    mine.actions.push({ action: input.action, requestId: input.requestId });
  } else if (input.type === 'discussion-done') { stage('discuss'); room.acks.discussed[player.id] = true; if (all('discussed')) move('final'); }
  else if (input.type === 'read') { stage('branch'); need(replayDialogue(room.dialogue[player.id].actions).state.place === 'ended', '내 이야기를 끝까지 읽어 주세요.'); room.acks.read[player.id] = true; if (all('read')) { room.finalPublished = true; move('compare'); } }
  else if (input.type === 'compare-done') { stage('compare'); room.acks.compared[player.id] = true; if (all('compared')) move('wrap'); }
  else { stage('wrap'); room.acks.done[player.id] = true; }
  return true;
}
