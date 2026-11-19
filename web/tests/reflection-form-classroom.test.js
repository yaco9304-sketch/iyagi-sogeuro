import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, getTeacherWriting, teacherWritingText } from '../server/class-writing-store.js';
import { dialogueDefinitions, dialogueNextIds } from '../dist/dialogue-activity.js';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';
import { readingMark, reflectionForm } from '../dist/reading-support.js';
import { validClassroomDialogueRecord } from '../dist/experience-records.js';

const definitions = Object.values(dialogueDefinitions).filter(d => d.roleLearning);
function fixture(d, form) {
  const store = new RoomStore();
  const teacher = createClassroom(store, { episode:d.episode, role:d.role, activityVersion:d.activityVersion, groups:1, writingVersion:'class-writing-v1', ...(form ? { reflectionForm:form } : {}), requestId:randomUUID() });
  const students = Array.from({length:4}, (_,i) => joinClassroom(store, teacher.snapshot.code, {group:1,nickname:`학생${i}`,protocol:8,requestId:randomUUID()}));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i,type,extra={}) => { const s=state(i); return store.command(s.code, students[i].token, {protocol:8,type,requestId:randomUUID(),version:s.version,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,round:s.round,beat:s.beat,configEpoch:s.configEpoch,...extra}); };
  const starts = d.work.nodes[d.work.start].choices;
  for(let i=0;i<4;i++) send(i,'ready',{ready:true});
  classroomCommand(store, teacher.snapshot.code, teacher.token, {type:'start',requestId:randomUUID()});
  for(let i=0;i<4;i++) send(i,'first',{action:starts[0].id});
  for(let i=0;i<4;i++) send(i,'discussion-done');
  for(let i=0;i<4;i++) send(i,'final',{action:starts[0].id});
  for(let i=0;i<4;i++) {
    for(let n=0;!state(i).current.dialogue.ended;n++) { assert(n<20); const s=state(i); send(i,'dialogue-action',{action:dialogueNextIds(s.current.dialogue.actions,d)[0],dialogueRevision:s.current.dialogue.actions.length}); }
    send(i,'read');
  }
  for(let i=0;i<4;i++) send(i,'compare-done');
  return { store, teacher, students, state, send };
}
function disk() { const values=new Map();return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}; }
function sourceMark(ui) {
  const passage=ui.passage(0);
  for(let page=0;page<(passage.pages?.length||0);page++) for(let block=0;block<passage.pages[page].length;block++) {
    const mark={page,block};if(readingMark(ui.work,ui.attempt,passage,mark))return mark;
  }
  assert.fail('a real original passage is available');
}

for (const d of definitions) test(`${d.role}: evidence-v1 class keeps lens, marked line, meaning and extra thought`, () => {
  const f = fixture(d, reflectionForm), room = { snapshot: f.state(0) }, ui = new ClassroomDialogue(room, disk()); ui.sync();
  assert.equal(room.snapshot.reflectionForm, 'evidence-v1'); assert(ui.evidenceForm());
  const id = ui.passage(0).id, post = b => putStudentWriting(f.store, room.snapshot.code, f.students[0].token, b);
  assert.throws(() => f.send(0,'done'), /두 글을 제출/);
  ui.annotations[id] = { lens:'character', mark:sourceMark(ui), meaning:'짚은 말에서 인물이 겁을 먹었다는 것을 알 수 있다.', extraKind:'author', extraText:'작가는 인물의 처지를 먼저 보여 주려 한 것 같다.' };
  ui.responses[id] = '그래서 이 인물은 살아남으려고 애쓴다고 생각한다.'; ui.annotationChanged(id); ui.persist();
  assert(validClassroomDialogueRecord(ui.store.get(ui.recordId)));
  const body = { ...ui.writingBody(room.snapshot), requestId:randomUUID(), expectedRevision:0 };
  assert.deepEqual([body.reflections[id].meaning, body.reflections[id].lens, body.reflections[id].extra?.kind], ['짚은 말에서 인물이 겁을 먹었다는 것을 알 수 있다.','character','author']);
  const saved = post(body).record.reflections.find(r => r.passage === id);
  assert.equal(saved.meaning, '짚은 말에서 인물이 겁을 먹었다는 것을 알 수 있다.'); assert.equal(saved.lens, 'character'); assert.deepEqual(saved.extra, { kind:'author', text:'작가는 인물의 처지를 먼저 보여 주려 한 것 같다.' });
  const teacherView = getTeacherWriting(f.store, f.teacher.snapshot.code, f.teacher.token).records[0].reflections.find(r => r.passage === id);
  assert.equal(teacherView.meaning, saved.meaning);
  const txt = teacherWritingText(f.store, f.teacher.snapshot.code, f.teacher.token).text;
  assert(txt.includes('처음 행동을 고른 까닭: 이 인물이라면 이렇게 할 것 같아서')); assert(txt.includes(`짚은 말에서 알 수 있는 것: ${saved.meaning}`)); assert(txt.includes('더 생각해 보기 · 작가의 뜻: '));
  const restored = new ClassroomDialogue(room, disk()); restored.sync(); restored.fillFromServer(post(body).record);
  assert.deepEqual([restored.annotations[id].meaning, restored.annotations[id].lens, restored.annotations[id].extraKind], [saved.meaning, 'character', 'author']);
  // Unchanged words submitted again keep the same revision.
  assert.equal(post({ ...ui.writingBody(room.snapshot), requestId:randomUUID(), expectedRevision:1 }).revision, 1);
  const incomplete = (r) => assert.throws(() => post({ ...body, requestId:randomUUID(), expectedRevision:1, reflections:{ [id]:{ ...body.reflections[id], ...r } } }), e => e.status === 400 && /모두 적어/.test(e.message));
  incomplete({ meaning:'' }); incomplete({ mark:null }); incomplete({ text:'' });
  const said = ui.attempt.state.history.findIndex(() => true);
  if (said >= 0 && readingMark(ui.work, ui.attempt, ui.passage(0), { turn:said, part:'said' })) incomplete({ mark:{ turn:said, part:'said' } });
  assert.throws(() => post({ ...body, requestId:randomUUID(), expectedRevision:1, reflections:{ [id]:{ ...body.reflections[id], lens:'brave' } } }), e => e.status === 400);
  assert.throws(() => post({ ...body, requestId:randomUUID(), expectedRevision:1, reflections:{ [id]:'원작을 짚지 않은 글' } }), e => e.status === 400);
  let reflection = body.reflections[id], revision = 1;
  for (const changes of [
    { meaning:'인물의 말에서 상대의 사정을 살폈다는 점을 알 수 있다.' },
    { lens:'self' },
    { extra:{kind:'self', text:'나도 발표 전에 친구의 말을 먼저 들은 적이 있다.'} },
  ]) {
    reflection = { ...reflection, ...changes };
    const edited = post({ ...body, requestId:randomUUID(), expectedRevision:revision, reflections:{ [id]:reflection } });
    assert.equal(edited.revision, ++revision, 'editing any evidence-form field creates a revision');
    const saved = getTeacherWriting(f.store, f.teacher.snapshot.code, f.teacher.token).records[0].reflections.find(r => r.passage === id);
    assert.deepEqual([saved.meaning, saved.lens, saved.extra], [reflection.meaning, reflection.lens, reflection.extra]);
  }
  f.send(0,'done');
  assert(f.state(0).current.done);
  const choicesOnly = post({ ...body, requestId:randomUUID(), expectedRevision:revision, reflections:{ [id]:{ text:'', mark:null, change:'same', discussionChange:null, discussionReason:'', meaning:'', lens:'self', extra:null } } });
  assert.equal(choicesOnly.revision, revision + 1, 'a lens-only reflection with no writing is accepted');
});

test('classes opened before evidence-v1 reject the new fields; the form needs a learning-support dialogue', () => {
  const d = definitions[0], f = fixture(d), room = { snapshot: f.state(0) }, ui = new ClassroomDialogue(room, disk()); ui.sync();
  assert.equal(ui.evidenceForm(), false);
  const id = ui.passage(0).id; ui.responses[id] = '예전 방식의 감상'; ui.annotations[id] = { meaning:'로컬에만 남은 뜻' };
  const body = { ...ui.writingBody(room.snapshot), requestId:randomUUID(), expectedRevision:0 };
  assert.equal(body.reflections[id].meaning, undefined, 'old classes never send the new fields');
  assert.equal(putStudentWriting(f.store, room.snapshot.code, f.students[0].token, body).record.reflections[0].text, '예전 방식의 감상');
  assert.throws(() => putStudentWriting(f.store, room.snapshot.code, f.students[0].token, { ...body, requestId:randomUUID(), expectedRevision:1, reflections:{ [id]:{ ...body.reflections[id], meaning:'뜻' } } }), e => e.status === 400);
  const plain = Object.values(dialogueDefinitions).find(x => !x.learningSupport);
  assert.throws(() => createClassroom(new RoomStore(), { episode:plain.episode, role:plain.role, activityVersion:plain.activityVersion, groups:1, writingVersion:'class-writing-v1', reflectionForm, requestId:randomUUID() }), /마무리 글 판본/);
});
