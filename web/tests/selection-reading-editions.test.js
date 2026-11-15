import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ExperienceRecords } from '../dist/experience-records.js';
import { TokkiExperience, tokkiScript, tokkiScriptR1 } from '../dist/tokki-experience.js';
import * as r2 from '../dist/tokki-experience-data-v5r2.js';
import * as v5 from '../dist/tokki-experience-data-v5.js';
import * as v4 from '../dist/tokki-experience-data.js';
import { contentDigest } from '../dist/content-digest.js';
import { tokkiCourtWork, tokkiCourtWorkV2, tokkiCourtWorkV3 } from '../dist/tokki-court-class.js';
import { applyAction, enterCourt } from '../dist/tokki-experience-engine.js';
import { characterScript, characterRecordRestorable, characterWorkForRecord } from '../dist/character-script.js';
import { characterWorks, characterWorkFor, princeConversationV3, resumableCharacterEditions } from '../dist/character-experience-data.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { speakAsCharacter, characterChoices } from '../dist/character-experience-engine.js';
import { dialogueDefinitions, dialogueForRole, rosterVersion } from '../dist/dialogue-activity.js';
import { getEpisode } from '../dist/episode-registry.js';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom } from '../server/classroom-store.js';

const before = name => JSON.parse(readFileSync(new URL(`../../output/development/passage-selection-rationale-2026-11-09/final-application/claude/implementation/before/${name}`, import.meta.url)));
const sha = name => createHash('sha256').update(readFileSync(new URL(`../dist/${name}`, import.meta.url))).digest('hex');
const memory = () => { const values = new Map(); return { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, String(v)), removeItem: k => values.delete(k) }; };
const prince = () => characterWorkFor('happy-prince-v1', 'prince-statue');
const princeV2 = () => characterWorks.find(work => work.role === 'prince-statue');

test('the agreed digest table, the frozen modules and every earlier class definition are unchanged; only two definitions are new', () => {
  assert.equal(`${v4.version}#${contentDigest({ ...v4 })}`, 'tokki-palace-experience-v4#17536bab');
  assert.equal(tokkiScriptR1, 'tokki-palace-experience-v5#05cb3927');
  assert.equal(`${v5.version}#${contentDigest({ ...v5 })}`, tokkiScriptR1);
  assert.equal(characterScript(tokkiCourtWork), 'tokki-court-class-v1#48d5f94f');
  assert.equal(characterScript(tokkiCourtWorkV2), 'tokki-court-class-v2#4dc2031f');
  assert.equal(characterScript(princeV2()), 'prince-conversation-v2#aec51b80');
  assert.deepEqual(Object.fromEntries(characterWorks.map(w => [`${w.episode}/${w.role}`, characterScript(w)])), before('script-digests.json').allCharacterWorks);
  const old = before('dialogue-definitions.json');
  for (const [id, digest] of Object.entries(old)) assert.equal(dialogueDefinitions[id].digest, digest, id);
  assert.deepEqual(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).filter(id => !old[id]), ['tokki-court-dialogue-v3', 'prince-dialogue-v2', 'minister-dialogue-v2', 'changnam-dialogue-v2', 'teacher-perspective-dialogue-v2']);
  const hashes = JSON.parse(readFileSync(new URL('../../output/development/passage-selection-rationale-2026-11-09/final-application/before-hashes.json', import.meta.url)));
  for (const name of ['tokki-experience-data.js', 'tokki-experience-data-v5.js', 'tokki-source.js', 'happy-prince-data.js']) assert.equal(sha(name), hashes[`web/dist/${name}`], name);
  const recorded = Object.fromEntries(readFileSync(new URL('../../output/development/passage-selection-rationale-2026-11-09/final-application/claude/implementation/before/dist-sha256.txt', import.meta.url), 'utf8').trim().split('\n').map(line => line.trim().split(/\s+/).reverse()));
  for (const name of ['tokki-source.js', 'tokki-experience-data.js', 'tokki-experience-data-v5.js', 'tokki-reading-origins.js', 'tokki-experience-engine.js', 'happy-prince-data.js']) assert.equal(sha(name), recorded[name], name);
});

test('the r2 shore keeps the plea, the misreading, the reversal and “나도 네게 속아”; narration is not a speaker; nothing unread is claimed', () => {
  const [plea, reversal] = r2.originalPages.slice(2);
  const text = [plea.before, plea.text, reversal.text].join('\n');
  for (const phrase of ['긴 목이 두 동강 날 것이오', '남은 것이라도', '비지땀', '수궁 구경을 잘하고 나왔다고', '요술인 줄 몰랐더냐', '오장육부', '나도 네게 속아 용궁 귀신이 될 뻔했다']) assert(text.includes(phrase), phrase);
  assert(!text.includes('이야기:'), 'narration must not be printed as a speaker');
  assert(![...plea.blocks, ...reversal.blocks].some(block => block.speaker === '이야기'));
  assert(plea.before.includes('돌아가 알리라고 한다'), 'the rabbit tells the turtle to go back');
  assert(!/수궁으로 돌아간다|돌아갔다/.test(text), 'the turtle’s return was not confirmed in the pages read');
  for (const unread of ['벽겨', '조ᄎᆡ', '명남', '듬플', '쉬타']) assert(!JSON.stringify(r2.originalPages).includes(unread), unread);
  assert(reversal.blocks.some(block => block.kind === 'omission'), 'a mid-speech omission is marked apart from summary');
  assert.deepEqual(r2.originalPages.slice(0, 2), v5.originalPages.slice(0, 2));
  assert.equal(r2.version, v5.version, 'the v5 rules do not change');
});

test('new tokki activities read r2 in order; the shore plea is a reading page, not an extra discussion topic', () => {
  const ui = new TokkiExperience(); ui.page = 'original'; ui.originalIndex = 2;
  assert.equal(ui.script, tokkiScript);
  let view = ui.view();
  assert(view.includes('3 / 4')); assert(view.includes('두 동강')); assert(!view.includes('요술인 줄'));
  assert(view.includes('<small>앞뒤 줄거리 요약</small>'));
  ui.originalIndex = 3; view = ui.view();
  assert(view.includes('4 / 4')); assert(view.includes('요술인 줄')); assert(view.includes('data-original-kind="omission"'));
  assert(!view.includes('<small>앞뒤 줄거리 요약</small>'), 'nothing on this page is summary');
  ui.page = 'finish'; ui.topic = 'shore'; view = ui.view();
  assert.equal((view.match(/data-topic="/g) || []).length, 3);
  assert(view.includes('남은 것이라도 달라고 매달렸다'), 'the comparison keeps the plea in view');
  assert(!view.includes('약속을 지키지 않고'), 'the question does not prejudge the rabbit');
  assert(!view.includes('undefined'));
});

test('a saved r1 solo activity resumes with its own summary, drafts and progress, saves as r1, and “start new” moves to r2', () => {
  const storage = memory(), store = new ExperienceRecords(storage);
  const old = new TokkiExperience(store); old.script = tokkiScriptR1;
  old.attempt = enterCourt(old.attempt); old.attempt = applyAction(old.attempt, 'help', old.attempt.state.revision);
  old.page = 'play'; old.selected = 'claim'; old.editing = true; old.drafts[old.draftKey()] = '내가 쓰던 말'; old.draftEdits[old.draftKey()] = true; old.persist();
  const stored = new ExperienceRecords(storage).get(old.attempt.id);
  assert.equal(stored.script, 'tokki-palace-experience-v5#05cb3927');
  const now = new TokkiExperience(new ExperienceRecords(storage)); now.enter();
  assert(now.entry); assert(now.restorable(now.store.get(now.entry)));
  now.restore(now.store.get(now.entry)); now.entry = null;
  assert.equal(now.script, tokkiScriptR1); assert.equal(now.drafts[now.draftKey()], '내가 쓰던 말'); assert.equal(now.selected, 'claim');
  assert.equal(now.originalPages.length, 3); assert.equal(now.originalPages.at(-1).passage, null);
  now.persist();
  assert.equal(now.store.get(old.attempt.id).script, tokkiScriptR1, 'saving again does not move it to r2');
  assert.equal(now.record('active').snapshot.readings.at(-1).text.includes('제작진 줄거리 요약'), true);
  const fresh = new TokkiExperience(new ExperienceRecords(storage)); fresh.enter();
  fresh.recordAction('start-new', () => {}, { querySelector: () => null });
  assert.equal(fresh.script, tokkiScript); assert.equal(fresh.originalPages.length, 4);
});

test('tokki court v1 and v2 keep the summary; v3 reads the same r2 shore across two pages and is the class new rooms open', () => {
  const shore = work => work.readings.find(r => r.id === 'class-tokki-shore');
  for (const work of [tokkiCourtWork, tokkiCourtWorkV2]) { assert.equal(shore(work).pages.length, 1); assert(shore(work).pages[0][0].text.includes('수궁으로 돌아간다')); assert.equal(shore(work).comparePage, 0); }
  const s3 = shore(tokkiCourtWorkV3);
  assert.equal(s3.pages.length, 2); assert.equal(s3.comparePage, 1); assert.equal(s3.readingLabel, '제작진 현대어 옮김');
  assert(s3.pages[0].some(p => p.kind === 'speech' && p.speaker === '자라')); assert(s3.pages[0].some(p => p.kind === 'narration'));
  assert(s3.pages[1].some(p => p.kind === 'speech' && p.text.includes('나도 네게 속아')));
  assert(!s3.pages.flat().some(p => p.speaker === '이야기'));
  assert(s3.context.includes('돌아가 알리라고 한다')); assert(!s3.reading.includes('수궁으로 돌아간다'));
  assert.equal(dialogueForRole('palace-draft-v4', 'rabbit').work, tokkiCourtWorkV3);
  assert.deepEqual(tokkiCourtWorkV3.nodes, tokkiCourtWorkV2.nodes, 'only the reading changes');
  assert.deepEqual(tokkiCourtWorkV3.endings, tokkiCourtWorkV2.endings);
});

test('prince v3 links the gold, the mayor and professor, and the heart and God; v2 and its class keep the single line', () => {
  assert.equal(prince(), princeConversationV3); assert.equal(characterWorkFor('happy-prince-v1').version, 'prince-conversation-v2');
  const ui = new CharacterExperience(); ui.configure('happy-prince-v1');
  assert.equal(ui.work, princeConversationV3, 'the role-less route starts the current edition');
  const p = ui.passage(2);
  assert.equal(p.pages.length, 3); assert.equal(p.comparePage, 1);
  assert(p.reading.includes('금이 자기들을 행복하게')); assert(p.reading.includes('아주 칙칙한 잿빛')); assert(p.reading.includes('이제 아름답지 않으니 더는 쓸모가 없군.'));
  assert(p.reading.includes('납 심장')); assert(p.reading.includes('네가 바르게 골랐다'));
  assert(p.pages[1].some(item => item.kind === 'speech' && item.speaker === '미술 교수'));
  assert(p.help.includes('내 선택을 평가하는 말이 아니고'));
  assert.deepEqual(p.actions, [], 'no new required step');
  assert.deepEqual(getEpisode('happy-prince-v1').passages.map(item => item.id), ['prince-feet', 'prince-night', 'prince-useful']);
  assert.equal(dialogueDefinitions['prince-dialogue-v1'].work, princeV2());
  assert.equal(dialogueDefinitions['prince-dialogue-v2'].work, princeConversationV3);
  assert.equal(dialogueForRole('happy-prince-v1', 'prince-statue').activityVersion, 'prince-statue-role-learning-dialogue-v1');
  assert.deepEqual(princeConversationV3.nodes, princeV2().nodes, 'the conversation does not change');
  const old = new CharacterExperience(); old.configure(princeV2());
  assert.equal(old.passage(2).pages, undefined); assert.equal(old.passage(2).reading, '이제 아름답지 않으니 더는 쓸모가 없군.');
});

function savedV2(storage) {
  const store = new ExperienceRecords(storage), work = princeV2(), old = new CharacterExperience(store); old.configure(work);
  const first = characterChoices(work, old.attempt)[0];
  old.attempt = speakAsCharacter(work, old.attempt, first.id, '내가 직접 쓴 왕자의 말');
  old.page = 'play'; old.selected = characterChoices(work, old.attempt)[0].id; old.editing = true; old.draft = '이어 쓰던 초안'; old.draftEdited = true; old.persist();
  return old.attempt.id;
}

test('a saved prince v2 solo resumes as v2 through render, reload and retry; leaving, another role and “start new” go to v3', () => {
  const storage = memory(), id = savedV2(storage);
  const record = new ExperienceRecords(storage).get(id);
  assert.equal(record.script, 'prince-conversation-v2#aec51b80'); assert(characterRecordRestorable(record)); assert.equal(characterWorkForRecord(record), princeV2());

  const ui = new CharacterExperience(new ExperienceRecords(storage));
  ui.configure('happy-prince-v1'); ui.enter();
  assert.equal(ui.work, princeConversationV3, 'the choice screen belongs to the current edition'); assert(ui.entry);
  assert(ui.view().includes('data-record-action="resume"') || ui.restorable(ui.store.get(ui.entry)));
  ui.recordAction('resume', () => {}, { querySelector: () => null });
  assert.equal(ui.work, princeV2()); assert.equal(ui.draft, '이어 쓰던 초안'); assert.equal(ui.editing, true);
  assert.equal(ui.attempt.state.history[0].speech, '내가 직접 쓴 왕자의 말');

  for (let i = 0; i < 3; i++) { assert.equal(ui.configure('happy-prince-v1'), true); ui.view(); assert.equal(ui.work, princeV2(), 'each render must keep the resumed edition'); assert.equal(ui.draft, '이어 쓰던 초안'); }
  ui.configure('happy-prince-v1', 'prince-statue'); assert.equal(ui.work, princeV2());
  assert.equal(ui.passage(2).pages, undefined, 'the older reading stays');
  ui.persist();
  assert.equal(ui.store.get(id).script, 'prince-conversation-v2#aec51b80'); assert.equal(ui.store.get(id).attempt.version, 'prince-conversation-v2');

  const reload = new CharacterExperience(new ExperienceRecords(storage)); reload.configure('happy-prince-v1'); reload.resumeId = id; reload.enter();
  assert.equal(reload.work, princeV2()); assert.equal(reload.draft, '이어 쓰던 초안');

  ui.configure('happy-prince-v1', 'prince-swallow'); assert.equal(ui.work.role, 'prince-swallow'); assert.equal(ui.draft, '');
  ui.configure('happy-prince-v1', 'prince-statue'); assert.equal(ui.work, princeConversationV3);
  ui.enter(); assert(ui.entry, 'coming back offers the saved v2 activity');
  ui.recordAction('start-new', () => {}, { querySelector: () => null });
  assert.equal(ui.work, princeConversationV3); assert.equal(ui.attempt.version, 'prince-conversation-v3'); assert.equal(ui.draft, '');
  assert.equal(ui.record('active').script, characterScript(princeConversationV3));

  const left = new CharacterExperience(new ExperienceRecords(storage)); left.configure('happy-prince-v1'); left.resumeId = id; left.enter();
  left.reset(); assert.equal(left.work, princeConversationV3, 'leaving the route returns to the current edition');
});

test('retained prince and minister v2 editions resume; unsupported older editions stay read-only', () => {
  assert.deepEqual(resumableCharacterEditions.map(work => work.version), ['gildong-conversation-v3', 'gildong-linked-scenes-v1', 'prince-conversation-v2', 'minister-conversation-v2', 'minister-conversation-v3', 'changnam-conversation-v2', 'teacher-perspective-v1', 'turtle-perspective-v1', 'king-perspective-v1', 'swallow-grounded-conversation-v1']);
  const stale = { kind: 'character-experience', work: 'happy-prince-v1', role: 'prince-mayor', script: 'mayor-grounded-conversation-v1#0c5ad524', attempt: { version: 'mayor-grounded-conversation-v1', state: { history: [] } } };
  assert.equal(characterRecordRestorable(stale), false);
});

test('rooms opened with the earlier definitions keep their manuscript; a new room takes the new one', () => {
  for (const [activityVersion, episode, role] of [['tokki-court-dialogue-v2', 'palace-draft-v4', 'rabbit'], ['tokki-court-dialogue-v1', 'palace-draft-v4', 'rabbit'], ['prince-dialogue-v1', 'happy-prince-v1', 'prince-statue']]) {
    const store = new RoomStore();
    const teacher = createClassroom(store, { episode, role, groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
    assert.equal(teacher.snapshot.activityVersion, activityVersion);
    const student = joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: '학생', protocol: 8, requestId: randomUUID() });
    assert.equal(store.get(student.snapshot.code, student.token, 8).contentDigest, dialogueDefinitions[activityVersion].digest, activityVersion);
    assert.equal(dialogueDefinitions[activityVersion].digest, before('dialogue-definitions.json')[activityVersion]);
  }
  assert.equal(dialogueForRole('palace-draft-v4', 'rabbit').activityVersion, 'rabbit-role-learning-dialogue-v1');
  assert.equal(dialogueForRole('happy-prince-v1', 'prince-statue').activityVersion, 'prince-statue-role-learning-dialogue-v1');
});

// A longer solo story must not silently change the classroom manuscript or protocol.
test('new Gildong solo entry and classroom create/rejoin select their own editions', () => {
  const solo = new CharacterExperience(); solo.configure('honggildong-v3');
  assert.equal(solo.work.version, 'gildong-linked-scenes-v2');
  const definition = dialogueForRole('honggildong-v3', 'gildong');
  assert.equal(definition.activityVersion, 'gildong-role-learning-dialogue-v1');
  assert.equal(definition.digest, 'gildong-conversation-v3#7e3980f8');
  {
    const store = new RoomStore();
    const teacher = createClassroom(store, { episode: 'honggildong-v3', role: 'gildong', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion: definition.activityVersion, writingVersion: 'class-writing-v1' });
    const student = joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: '학생', protocol: 8, requestId: randomUUID() });
    assert.equal(store.get(student.snapshot.code, student.token, 8).contentDigest, definition.digest);
    assert.equal(teacher.snapshot.activityVersion, definition.activityVersion);
  }
});
