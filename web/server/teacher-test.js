// Teacher test mode: a teacher fills a group with test students and plays every seat alone.
// One switch, read on the server: IYAGI_TEACHER_TEST=0 (or off/false/no) turns it off. Unset means on.
// When it is off the endpoint answers 404 and the teacher snapshot carries no `test` field, so the
// teacher screen hides the control. Test seats are flagged `test: true` in the room record and in every
// teacher download, so they are never mistaken for a real student's work.
import { randomUUID, randomBytes } from 'node:crypto';
import { roomProtocol } from '../dist/dialogue-activity.js';
import { groupSize } from '../dist/discussion-engine.js';

export const testNickname = '테스트 학생';
export const teacherTestEnabled = () => !['0', 'off', 'false', 'no'].includes(String(process.env.IYAGI_TEACHER_TEST ?? '').trim().toLowerCase());
export const isTestPlayer = player => player?.test === true;

// Seats the room still has; each new one is ready and needs no device to count as connected.
export function addTestSeats(room) {
  const live = room.players.filter(p => !p.left), added = [];
  let number = room.players.filter(isTestPlayer).length;
  while (live.length + added.length < groupSize) {
    const seat = { id: randomUUID(), nickname: `${testNickname} ${++number}`, token: randomBytes(32).toString('hex'), joinKey: randomUUID(), ready: true, left: false, test: true };
    room.players.push(seat); added.push(seat);
    if (!room.hostId) room.hostId = seat.id;
  }
  return added;
}

// The teacher's handle on each test seat: enough for the teacher screen to open that seat's student view.
export function testSeats(rooms) {
  return rooms.flatMap(room => room.players.filter(p => isTestPlayer(p) && !p.left)
    .map(p => ({ group: room.group, player: p.id, nickname: p.nickname, room: room.code, token: p.token, protocol: roomProtocol(room) })));
}

export function testParticipants(rooms) {
  return new Set(rooms.flatMap(room => room.players.filter(isTestPlayer).map(p => p.id)));
}

// Downloads: each test record says so, and the readable copy opens with a notice.
export function flagTestRecords(records, rooms) {
  const ids = testParticipants(rooms);
  return ids.size ? records.map(r => ids.has(r.participant) ? { ...r, test: true } : r) : records;
}
export function flagTestText(result, rooms) {
  const ids = testParticipants(rooms);
  if (!ids.size) return result;
  const names = rooms.flatMap(room => room.players.filter(isTestPlayer).map(p => `${room.group}모둠 ${p.nickname}`));
  return { ...result, text: `[테스트 기록 포함] 아래 중 ${names.join(', ')}의 글은 교사가 테스트 모드로 만든 기록이에요. 실제 학생 글이 아니에요.\n\n${result.text}` };
}
