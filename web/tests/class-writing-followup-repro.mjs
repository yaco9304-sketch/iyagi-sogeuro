// Reproduce the follow-up defect on the pre-follow-up client: an empty box on a new device clears the server text.
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, getStudentWriting, getTeacherWriting, writingVersion } from '../server/class-writing-store.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';
const d = dialogueDefinitions['gildong-dialogue-v1'], p0 = d.work.readings[0].id || d.work.readings[0].passage;
const store = new RoomStore(), t = createClassroom(store, { episode: d.episode, role: d.role, activityVersion: d.activityVersion, groups: 1, teacherKey: 'ABCD-EFGH-JKMN', writingVersion, requestId: randomUUID() });
const st = Array.from({ length: 4 }, (_, i) => joinClassroom(store, t.snapshot.code, { group: 1, nickname: 'S' + i, protocol: 6, requestId: randomUUID() }));
const get = i => store.get(st[i].snapshot.code, st[i].token, 6);
const send = (i, type, f = {}) => { const s = get(i); return store.command(s.code, st[i].token, { protocol: 6, type, requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...f }); };
for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); classroomCommand(store, t.snapshot.code, t.token, { type: 'start', requestId: randomUUID() });
for (const k of ['first', 'discussion-done', 'final']) for (let i = 0; i < 4; i++) send(i, k, k === 'discussion-done' ? {} : { action: 'g-name' });
const dev = () => { const m = new Map(), room = { connected: true, busy: false, session: { code: st[0].snapshot.code, token: st[0].token }, refresh() { this.snapshot = get(0); }, command() {}, async request(path, { method = 'GET', body, token } = {}) { return method === 'GET' ? getStudentWriting(store, path.split('/')[3], token) : putStudentWriting(store, path.split('/')[3], token, body); } }; room.refresh(); const x = new ClassroomDialogue(room, { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }); x.sync(); return x; };
const a = dev(); a.responses = { [p0]: 'FIRST_DEVICE' }; await a.submitWriting();
const b = dev(); b.responses = { [p0]: '' }; await b.submitWriting();
console.log(JSON.stringify({ afterNewDeviceEmptyBox: getTeacherWriting(store, t.snapshot.code, t.token).records[0].reflections.find(r => r.passage === p0).text }));
