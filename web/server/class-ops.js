// Teacher class operations: grouping before a group starts, whole-class progress, and the stage timer.
// Every command here changes the class in one transaction and keeps a receipt by request id, like the
// other teacher commands in classroom-store.js. A student in a started group is never moved.
import { RoomError, requestId } from './room-store.js';
import { groupSize } from '../dist/discussion-engine.js';
import { isEnsemble } from '../dist/ensemble-content.js';
import { isDialogueActivity, roomProtocol } from '../dist/dialogue-activity.js';
import { isReadingActivity } from '../dist/reading-activity.js';
import { canAdvanceReading } from './reading-flow.js';
import { everyActive, activeRoster, minParticipants } from './class-roster.js';
import { discussionCommand, discussionContentMatches, guardDiscussion } from './discussion-store.js';

const need = (condition, message, status = 409) => { if (!condition) throw new RoomError(status, message); };
const live = room => room.players.filter(p => !p.left);
const groupRooms = (store, value) => value.groups.map(code => store.room(code));
export const opsCommands = ['move', 'arrange', 'assign', 'advance', 'timer'];
export const timerMinutes = { min: 1, max: 60 };
const opsFields = { move: ['player', 'group'], arrange: [], assign: ['assignments'], advance: ['group'], timer: ['minutes'] };

// Pre-assignment lists. An entry made only of digits is an attendance number and matches a nickname
// that starts with that number ("3" matches "3", "3번", "03 민수", not "13"); any other entry matches
// the whole nickname, ignoring case and repeated spaces.
const normal = text => text.trim().replace(/\s+/g, ' ').toLowerCase();
const leadingNumber = text => { const match = /^(\d+)/.exec(text); return match ? Number(match[1]) : null; };
export function entryMatches(entry, name) {
  const e = normal(entry), n = normal(name);
  return /^\d+$/.test(e) ? leadingNumber(n) === Number(e) : e === n;
}
export function assignedGroup(value, name) {
  const index = (value.assignments ?? []).findIndex(list => list.some(entry => entryMatches(entry, name)));
  return index < 0 ? null : index + 1;
}
// Seats a group keeps for listed students who have not joined the class yet.
export function reservedSeats(store, value, room) {
  const names = groupRooms(store, value).flatMap(r => live(r).map(p => p.nickname));
  return (value.assignments?.[room.group - 1] ?? []).filter(entry => !names.some(name => entryMatches(entry, name))).length;
}
// Where a joining student sits: their listed group when it is open, otherwise the group they chose.
export function joinGroup(store, value, input) {
  const rooms = groupRooms(store, value), listed = assignedGroup(value, input.nickname);
  const open = room => room.phase === 'lobby' && live(room).length < groupSize;
  if (listed && open(rooms[listed - 1])) return { group: listed, placed: true };
  const chosen = Number.isInteger(input.group) && input.group >= 1 && input.group <= rooms.length;
  need(chosen, listed ? `${listed}모둠이 이미 찼어요. 다른 모둠 번호를 골라 주세요.` : value.assignments ? '명단에서 별명을 찾지 못했어요. 모둠 번호를 골라 주세요.' : '우리 모둠 번호를 골라 주세요.', 400);
  const room = rooms[input.group - 1];
  if (value.assignments && !listed && room.phase === 'lobby') need(live(room).length + reservedSeats(store, value, room) < groupSize, '이 모둠은 선생님이 정한 친구 자리예요. 다른 모둠을 골라 주세요.');
  return { group: input.group, placed: false };
}
export const groupOpen = (store, value, room) => room.phase === 'lobby' && live(room).length + (value.assignments ? reservedSeats(store, value, room) : 0) < groupSize;

// Group sizes for `n` waiting students: as many fours and threes as possible, evenly spread.
// Five cannot be split into threes and fours, so it becomes four and one. A class without the roster
// edition cannot start with three, so it fills groups of four.
export function groupSizes(n, three = true) {
  if (n <= groupSize) return [n];
  const fours = () => [...Array(Math.floor(n / groupSize)).fill(groupSize), n % groupSize].filter(Boolean);
  if (!three) return fours();
  const count = Math.ceil(n / groupSize), base = Math.floor(n / count), rest = n % count;
  const sizes = Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
  return sizes.at(-1) >= minParticipants ? sizes : fours();
}

function relocate(from, to, id) {
  const player = from.players.find(p => p.id === id && !p.left);
  from.players = from.players.filter(p => p !== player);
  if (from.hostId === id) from.hostId = live(from)[0]?.id ?? null;
  player.placed = 'teacher';
  to.players.push(player);
  if (!to.hostId) to.hostId = id;
  from.version++; to.version++;
  return { nickname: player.nickname, from: from.group, to: to.group, moved: true };
}

function move(draft, value, input) {
  const rooms = groupRooms(draft, value), from = rooms.find(room => live(room).some(p => p.id === input.player)), to = rooms[input.group - 1];
  need(from, '학생을 찾지 못했어요. 화면을 다시 확인해 주세요.');
  need(from.phase === 'lobby', '이미 시작한 모둠의 학생은 옮길 수 없어요.');
  need(to.group !== from.group, '이미 그 모둠에 있어요.');
  need(to.phase === 'lobby', '이미 시작한 모둠으로는 옮길 수 없어요.');
  need(live(to).length < groupSize, `${to.group}모둠은 네 명이 모두 찼어요.`);
  guardDiscussion(from); guardDiscussion(to);
  return { moves: [relocate(from, to, input.player)] };
}

function arrange(draft, value) {
  const lobby = groupRooms(draft, value).filter(room => room.phase === 'lobby');
  need(lobby.length, '시작 전인 모둠이 없어요.');
  lobby.forEach(guardDiscussion);
  const total = lobby.reduce((n, room) => n + live(room).length, 0);
  need(total, '아직 들어온 학생이 없어요.');
  // The largest sizes go to the groups that already hold the most students, so the fewest move.
  const sizes = groupSizes(total, Boolean(value.rosterVersion));
  const target = new Map([...lobby].sort((a, b) => live(b).length - live(a).length || a.group - b.group).map((room, i) => [room.code, sizes[i] ?? 0]));
  // Who leaves an over-full group: the latest to join first, keeping the facilitator and listed students.
  const keep = (room, p) => (p.id === room.hostId ? 2 : 0) + (p.placed === 'list' ? 1 : 0);
  const leaving = lobby.flatMap(room => [...live(room)].reverse().sort((a, b) => keep(room, a) - keep(room, b))
    .slice(0, Math.max(0, live(room).length - target.get(room.code))).map(p => ({ id: p.id, room })));
  const moves = [];
  for (const room of lobby) while (live(room).length < target.get(room.code)) { const next = leaving.shift(); moves.push(relocate(next.room, room, next.id)); }
  return { moves };
}

function assign(draft, value, input) {
  const lists = input.assignments.map(list => list.map(entry => entry.trim().replace(/\s+/g, ' ')).filter(Boolean));
  if (lists.some(list => list.length)) value.assignments = lists; else delete value.assignments;
  // Students already waiting whose name is on another group's list move there when it has room.
  const moves = [], rooms = groupRooms(draft, value);
  for (const room of rooms) {
    if (room.phase !== 'lobby') continue;
    for (const player of live(room)) {
      const listed = assignedGroup(value, player.nickname);
      if (!listed || listed === room.group) continue;
      const to = rooms[listed - 1];
      if (to.phase !== 'lobby') moves.push({ nickname: player.nickname, from: room.group, to: listed, moved: false, reason: '이미 시작한 모둠이에요.' });
      else if (live(to).length >= groupSize) moves.push({ nickname: player.nickname, from: room.group, to: listed, moved: false, reason: '네 명이 모두 찼어요.' });
      else { guardDiscussion(room); guardDiscussion(to); moves.push(relocate(room, to, player.id)); }
    }
  }
  return { moves };
}

// The step a teacher may open now for one group, or why not. Only steps that wait for someone today:
// the reading activity's discuss/compare pages (reading-advance), and the old same-character activity's
// discuss → final and compare → wrap (open-final/open-wrap, otherwise the facilitating student's job).
// Dialogue and role-split (ensemble) groups move on by themselves.
const waitingFor = { discuss: ['discussed', '토의'], compare: ['compared', '비교'] };
export function nextStep(room) {
  if (room.phase === 'closed') return { reason: '마친 모둠이에요.' };
  if (room.phase === 'lobby') return { reason: '아직 시작하지 않았어요.' };
  if (room.paused) return { reason: '잠시 멈춘 모둠이에요.' };
  if (!discussionContentMatches(room)) return { reason: '작품 자료가 바뀌었어요.' };
  if (isEnsemble(room)) return { reason: '역할 분담 활동은 학생 차례대로 넘어가요.' };
  if (isDialogueActivity(room)) return { reason: '모두 마치면 저절로 넘어가요.' };
  const gate = waitingFor[room.stage];
  if (!gate) return { reason: '학생이 각자 넘기는 단계예요.' };
  const [kind, label] = gate, left = activeRoster(room).filter(p => !room.acks[kind][p.id]).length;
  const ready = isReadingActivity(room) ? canAdvanceReading(room) : everyActive(room, p => room.acks[kind][p.id]);
  if (!ready) return { reason: left ? `${left}명이 아직 ${label} 중이에요.` : '아직 열 수 없어요.' };
  return { type: isReadingActivity(room) ? 'reading-advance' : room.stage === 'discuss' ? 'open-final' : 'open-wrap' };
}

function advance(draft, value, input) {
  const results = [];
  for (const room of groupRooms(draft, value)) {
    if (input.group !== undefined && room.group !== input.group) continue;
    const step = nextStep(room), host = room.players.find(p => p.id === room.hostId);
    if (!step.type || !host) { results.push({ group: room.group, outcome: 'skipped', reason: step.reason ?? '모둠 학생을 확인해 주세요.' }); continue; }
    try {
      discussionCommand(draft, room, host, { type: step.type, requestId: input.requestId, protocol: roomProtocol(room), activityVersion: room.activityVersion, instanceId: room.instanceId, contentDigest: room.contentDigest, version: room.version, round: room.round, beat: room.beat, configEpoch: room.configEpoch }, true);
      results.push({ group: room.group, outcome: 'advanced', stage: draft.room(room.code).stage });
    } catch (error) {
      if (!(error instanceof RoomError)) throw error;
      results.push({ group: room.group, outcome: 'skipped', reason: error.message });
    }
  }
  // The timer belongs to the step it was set for; a step that opened ends it.
  if (results.some(r => r.outcome === 'advanced')) delete value.deadline;
  return { results };
}

function timer(draft, value, input) {
  if (input.minutes === 0) delete value.deadline;
  else value.deadline = draft.clock() + input.minutes * 60 * 1000;
  return {};
}

function validate(value, input) {
  need(Object.keys(input).every(key => ['type', 'requestId', ...opsFields[input.type]].includes(key)), '요청 형식을 확인해 주세요.', 400);
  requestId(input.requestId);
  const group = Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length;
  if (input.type === 'move') need(typeof input.player === 'string' && group, '학생과 옮길 모둠을 확인해 주세요.', 400);
  if (input.type === 'advance') need(input.group === undefined || group, '모둠을 확인해 주세요.', 400);
  if (input.type === 'timer') need(Number.isInteger(input.minutes) && (input.minutes === 0 || (input.minutes >= timerMinutes.min && input.minutes <= timerMinutes.max)), `시간은 ${timerMinutes.min}~${timerMinutes.max}분으로 정해 주세요.`, 400);
  if (input.type === 'assign') {
    const lists = input.assignments;
    need(Array.isArray(lists) && lists.length === value.groups.length && lists.every(list => Array.isArray(list) && list.every(entry => typeof entry === 'string')), '모둠마다 명단을 확인해 주세요.', 400);
    need(lists.every(list => list.filter(entry => entry.trim()).length <= groupSize), `한 모둠에는 ${groupSize}명까지 적어 주세요.`, 400);
    const entries = lists.flat().filter(entry => entry.trim());
    const bad = entries.find(entry => !/^[\p{L}\p{N} _.-]{1,12}$/u.test(entry.trim()));
    need(!bad, `이름이나 번호는 1~12자로 적어 주세요: ${bad}`, 400);
    const seen = new Set(), twice = entries.find(entry => { const key = normal(entry); if (seen.has(key)) return true; seen.add(key); return false; });
    need(!twice, `같은 이름이나 번호가 두 번 있어요: ${twice}`, 400);
  }
}

const handlers = { move, arrange, assign, advance, timer };
export function opsCommand(store, value, input, { transaction, view, stamp }) {
  need(Object.hasOwn(opsFields, input.type), '수업 명령을 확인해 주세요.', 400);
  validate(value, input);
  const signature = stamp(input), receipt = value.receipts[input.requestId];
  if (receipt) {
    need(receipt.stamp === signature, '이미 쓴 요청이에요.', 400);
    return { snapshot: view(store, value), ...(receipt.results ? { results: receipt.results } : {}), ...(receipt.moves ? { moves: receipt.moves } : {}) };
  }
  need(!value.closed, '끝난 수업이에요.');
  return transaction(store, draft => {
    const next = draft.classrooms[value.code], outcome = handlers[input.type](draft, next, input);
    next.version++;
    next.receipts[input.requestId] = { stamp: signature, ...outcome };
    const keys = Object.keys(next.receipts); if (keys.length > 256) delete next.receipts[keys[0]];
    return { snapshot: view(draft, next), ...outcome };
  });
}

// Teacher snapshot additions. Old classes have none of these fields.
export const classOpsView = value => ({ ...(value.deadline ? { deadline: value.deadline } : {}), ...(value.assignments ? { assignments: value.assignments } : {}) });
export const groupOpsView = room => ({ canOpenNext: Boolean(nextStep(room).type) });
// Why a whole-class pause or resume left a group as it was.
export function pauseSkip(room, type) {
  if (room.phase === 'lobby') return '아직 시작하지 않았어요.';
  if (room.phase === 'closed') return '마친 모둠이에요.';
  return type === 'pause' ? '이미 멈춰 있어요.' : '멈추지 않았어요.';
}
