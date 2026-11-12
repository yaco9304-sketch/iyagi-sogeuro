import test from 'node:test';
import assert from 'node:assert/strict';
import { ExperienceRecords, experienceStorageKey, experienceRecoveryPrefix, recordText, statusText, validExperienceRecord } from '../dist/experience-records.js';
import { characterRecordRestorable, characterScript } from '../dist/character-script.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { speakAsCharacter, retryCharacter } from '../dist/character-experience-engine.js';
import { TokkiExperience, replayTokkiAttempt, tokkiScript } from '../dist/tokki-experience.js';
import { createExperience, enterCourt, applyAction, retryExperience } from '../dist/tokki-experience-engine.js';

class MemoryStorage {
  constructor(entries = {}) { this.map = new Map(Object.entries(entries)); this.failWrites = false; this.dropWrites = false; }
  getItem(key) { return this.map.has(key) ? this.map.get(key) : null; }
  setItem(key, value) {
    if (this.failWrites) throw Error('QuotaExceededError');
    if (!this.dropWrites) this.map.set(key, String(value));
  }
  removeItem(key) { this.map.delete(key); }
  keys() { return [...this.map.keys()]; }
}
const legacy = { 'iyagi-attempts-v1': '{"version":1,"activeId":null,"attempts":[]}', 'iyagi-discussion-records-v2': '{"version":2}', 'iyagi-literary-class-records-v1': 'not json' };
const stored = storage => JSON.parse(storage.getItem(experienceStorageKey));
const gildong = characterWorkFor('honggildong-v3');
const noop = () => {};
const fakeContainer = { querySelector: () => null };

function say(work, attempt, ids) {
  for (const id of ids) { const next = speakAsCharacter(work, attempt, id); assert.notEqual(next, attempt, id); attempt = next; }
  return attempt;
}
function gildongExperience(storage) {
  const store = new ExperienceRecords(storage), experience = new CharacterExperience(store);
  experience.configure('honggildong-v3'); experience.enter();
  return { store, experience };
}

test('first visit has no choice step and creates no record before a meaningful change', () => {
  const storage = new MemoryStorage();
  const { experience } = gildongExperience(storage);
  assert.equal(experience.entry, null);
  assert.match(experience.view(), /data-character-page="opening"/);
  experience.persist();
  assert.equal(storage.getItem(experienceStorageKey), null);
});

test('mid-activity draft, chosen meaning and screen survive a reload, but only after choosing to continue', () => {
  const storage = new MemoryStorage(legacy);
  let { experience } = gildongExperience(storage);
  experience.attempt = say(gildong, experience.attempt, ['g-name']);
  experience.page = 'play';
  const next = experience.view().match(/name="character-action" value="([^"]+)"/)[1];
  experience.selected = next; experience.editing = true; experience.draft = '아직 다 못 쓴 비밀 문장';
  experience.persist();
  ({ experience } = gildongExperience(storage));
  const before = experience.view();
  assert.match(before, /data-experience-entry="choose"/);
  assert.match(before, /data-record-action="resume"/);
  assert.match(before, /data-record-action="start-new"/);
  assert.match(before, /data-shared-device-note/);
  assert(!before.includes('아직 다 못 쓴 비밀 문장'), 'previous draft is not shown before choosing');
  assert(!before.includes(experience.attempt.state.history?.[0]?.speech || '아버지를 아버지라'), 'previous lines are hidden');
  experience.recordAction('resume', noop, fakeContainer);
  assert.equal(experience.page, 'play'); assert.equal(experience.selected, next); assert.equal(experience.editing, true);
  assert.equal(experience.draft, '아직 다 못 쓴 비밀 문장');
  assert.match(experience.view(), /아직 다 못 쓴 비밀 문장/);
  for (const [key, value] of Object.entries(legacy)) assert.equal(storage.getItem(key), value, `${key} untouched`);
});

test('start new keeps the earlier attempt untouched and opens a fresh attempt', () => {
  const storage = new MemoryStorage();
  let { experience, store } = gildongExperience(storage);
  experience.attempt = say(gildong, experience.attempt, ['g-name']); experience.page = 'play'; experience.persist();
  const earlier = structuredClone(store.get(experience.attempt.id));
  ({ experience, store } = gildongExperience(storage));
  experience.recordAction('start-new', noop, fakeContainer);
  assert.equal(experience.entry, null); assert.equal(experience.attempt.state.history.length, 0);
  assert.notEqual(experience.attempt.id, earlier.id);
  experience.attempt = say(gildong, experience.attempt, ['g-hard']); experience.page = 'play'; experience.persist();
  const after = new ExperienceRecords(storage);
  assert.deepEqual(after.get(earlier.id), earlier, 'earlier attempt is not overwritten');
  assert.equal(after.activeFor('honggildong-v3').id, experience.attempt.id);
  assert.equal(after.records.length, 2);
});

test('retry parent, reflections and finish with an empty thought are kept; finish is idempotent', () => {
  const storage = new MemoryStorage();
  const { experience, store } = gildongExperience(storage);
  experience.attempt = say(gildong, experience.attempt, ['g-name', 'g-why', 'g-quiet']);
  experience.page = 'finish'; experience.responses = { 'honggildong-name': '첫 생각' }; experience.persist();
  const parentId = experience.attempt.id;
  // same steps as the retry button
  store.put(experience.record('retried'), { active: false });
  experience.completed.push({ attempt: experience.attempt, responses: structuredClone(experience.responses) });
  experience.attempt = retryCharacter(gildong, experience.attempt); experience.responses = {}; experience.page = 'play'; experience.persist();
  experience.attempt = say(gildong, experience.attempt, ['g-hard', 'g-mother', 'g-outside']); experience.page = 'finish'; experience.persist();
  // reload, resume, then finish without writing anything
  const again = gildongExperience(storage).experience;
  again.recordAction('resume', noop, fakeContainer);
  assert.equal(again.completed.length, 1); assert.equal(again.completed[0].attempt.id, parentId);
  assert.equal(again.completed[0].responses['honggildong-name'], '첫 생각');
  assert.match(again.view(), /data-record-action="finish-activity"/);
  again.recordAction('finish-activity', noop, fakeContainer);
  again.recordAction('finish-activity', noop, fakeContainer);
  const saved = new ExperienceRecords(storage);
  assert.equal(saved.get(again.attempt.id).status, 'finished');
  assert.equal(saved.get(parentId).status, 'retried');
  assert.equal(saved.get(again.attempt.id).parentId, parentId);
  assert.equal(saved.activeFor('honggildong-v3'), null);
  assert.equal(gildongExperience(storage).experience.entry, null, 'finished activity opens fresh without a choice');
  assert.match(again.view(), /data-character-page="done"/);
});

test('deleting a retry parent keeps the child and clears its parent link; other records stay', () => {
  const storage = new MemoryStorage();
  const store = new ExperienceRecords(storage), experience = new CharacterExperience(store);
  experience.configure('honggildong-v3');
  const parent = say(gildong, experience.attempt, ['g-name', 'g-why', 'g-quiet']);
  experience.attempt = parent; experience.page = 'finish'; store.put(experience.record('retried'));
  const child = say(gildong, retryCharacter(gildong, parent), ['g-hard', 'g-mother', 'g-outside']);
  experience.attempt = child; store.put(experience.record('finished'));
  store.put(validRecord('other-id'), { active: true });
  assert.equal(store.chain(child.id).length, 2);
  store.remove([parent.id]);
  const after = new ExperienceRecords(storage);
  assert.equal(after.get(parent.id), null);
  assert.equal(after.get(child.id).parentId, null);
  assert(after.get('other-id'));
  assert.equal(after.records.length, 2);
});

test('done screen delete removes the whole activity chain only after confirmation, and cancel keeps it', () => {
  const storage = new MemoryStorage();
  const { experience, store } = gildongExperience(storage);
  experience.attempt = say(gildong, experience.attempt, ['g-name', 'g-why', 'g-quiet']); experience.page = 'finish'; experience.persist();
  store.put(experience.record('retried'), { active: false });
  experience.completed.push({ attempt: experience.attempt, responses: {} });
  experience.attempt = say(gildong, retryCharacter(gildong, experience.attempt), ['g-hard', 'g-mother', 'g-outside']); experience.page = 'finish'; experience.persist();
  const keep = new ExperienceRecords(storage), unrelated = new CharacterExperience(keep);
  unrelated.configure('happy-prince-v1'); unrelated.attempt = say(unrelated.work, unrelated.attempt, ['p-time']); unrelated.page = 'play'; unrelated.persist();
  experience.recordAction('finish-activity', noop, fakeContainer);
  experience.recordAction('delete-confirm', noop, fakeContainer);
  assert.equal(new ExperienceRecords(storage).records.length, 3, 'nothing deleted without asking');
  experience.recordAction('delete-ask', noop, fakeContainer);
  assert.match(experience.view(), /이번 활동의 시도 2개를 이 기기에서 지울까요/);
  experience.recordAction('delete-cancel', noop, fakeContainer);
  assert.equal(new ExperienceRecords(storage).records.length, 3);
  experience.recordAction('delete-ask', noop, fakeContainer);
  experience.recordAction('delete-confirm', noop, fakeContainer);
  const after = new ExperienceRecords(storage);
  assert.equal(after.records.length, 1);
  assert.equal(after.records[0].work, 'happy-prince-v1');
  assert.match(experience.view(), /data-record-deleted/);
});

test('corrupt storage keeps a recovery copy and valid records; unsupported versions are never overwritten', () => {
  const good = (() => {
    const storage = new MemoryStorage(), { experience } = gildongExperience(storage);
    experience.attempt = say(gildong, experience.attempt, ['g-name']); experience.page = 'play'; experience.persist();
    return stored(storage);
  })();
  const broken = new MemoryStorage({ [experienceStorageKey]: JSON.stringify({ ...good, records: [...good.records, { id: 'bad' }] }) });
  const store = new ExperienceRecords(broken);
  assert.equal(store.mode, 'recovered');
  assert.equal(store.records.length, 1);
  const copies = broken.keys().filter(key => key.startsWith(experienceRecoveryPrefix));
  assert.equal(copies.length, 1);
  assert.match(broken.getItem(copies[0]), /"id":"bad"/);
  const unreadable = new MemoryStorage({ [experienceStorageKey]: '{oops' });
  assert.equal(new ExperienceRecords(unreadable).mode, 'recovered');
  assert.equal(unreadable.getItem(unreadable.keys().find(key => key.startsWith(experienceRecoveryPrefix))), '{oops');
  const future = JSON.stringify({ version: 2, records: [{ anything: true }] });
  const newer = new MemoryStorage({ [experienceStorageKey]: future });
  const blocked = new ExperienceRecords(newer), experience = new CharacterExperience(blocked);
  experience.configure('honggildong-v3'); experience.enter();
  experience.attempt = say(gildong, experience.attempt, ['g-name']); experience.page = 'play'; experience.persist();
  assert.equal(blocked.mode, 'unsupported');
  assert.equal(newer.getItem(experienceStorageKey), future);
  assert.match(experience.view(), /data-experience-save="unsupported"/);
  assert.match(experience.view(), /data-record-action="download-text"/);
});

test('backup failure preserves the original and write failures are reported, never shown as saved', () => {
  const raw = '{broken';
  const storage = new MemoryStorage({ [experienceStorageKey]: raw }); storage.failWrites = true;
  const store = new ExperienceRecords(storage);
  assert.equal(store.mode, 'preserve');
  assert.equal(store.put({ ...validRecord() }), false);
  assert.equal(storage.getItem(experienceStorageKey), raw);
  const full = new MemoryStorage(); const writing = new ExperienceRecords(full);
  full.failWrites = true;
  assert.equal(writing.put(validRecord()), false); assert.equal(writing.mode, 'failed');
  assert.equal(writing.saved, false);
  full.failWrites = false;
  assert.equal(writing.put(validRecord()), true); assert.equal(writing.mode, 'ok');
  const silent = new MemoryStorage(); const dropped = new ExperienceRecords(silent); silent.dropWrites = true;
  assert.equal(dropped.put(validRecord()), false, 'a write that cannot be read back is a failure');
  assert.equal(dropped.mode, 'failed');
  const none = new ExperienceRecords(null);
  assert.equal(none.mode, 'failed'); assert.equal(none.put(validRecord()), false);
});

// Recovery copies still fit; only the cleaned collection is refused, or cannot be read back.
class PrimaryFailureStorage extends MemoryStorage {
  constructor(entries, failure) { super(entries); this.failure = failure; this.unreadable = false; }
  getItem(key) {
    if (key === experienceStorageKey && this.unreadable) throw new DOMException('read denied', 'SecurityError');
    return super.getItem(key);
  }
  setItem(key, value) {
    if (key === experienceStorageKey && this.failure === 'write') throw new DOMException('quota', 'QuotaExceededError');
    super.setItem(key, value);
    if (key === experienceStorageKey && this.failure === 'read-back') this.unreadable = true;
  }
}
const recoveryCopies = storage => storage.keys().filter(key => key.startsWith(experienceRecoveryPrefix)).map(key => storage.getItem(key));
function corruptCollection() {
  const storage = new MemoryStorage(), { experience } = gildongExperience(storage);
  experience.attempt = say(gildong, experience.attempt, ['g-name']); experience.page = 'play'; experience.persist();
  const good = stored(storage);
  return { raw: JSON.stringify({ ...good, records: [...good.records, { id: 'bad' }] }), id: good.records[0].id };
}

test('a denied write during constructor recovery reports failed, keeps both copies and leaves writing open', () => {
  const { raw, id } = corruptCollection();
  const storage = new PrimaryFailureStorage({ [experienceStorageKey]: raw }, 'write');
  const store = new ExperienceRecords(storage);
  assert.equal(store.mode, 'failed'); assert.equal(store.saved, false); assert.equal(store.blocked, false);
  assert.equal(statusText(store), '이 기기에 보관하지 못했어요. 글을 내려받아 가져가세요.');
  assert.equal(storage.getItem(experienceStorageKey), raw, 'the unreadable original stays in place');
  assert.deepEqual(recoveryCopies(storage), [raw]);
  assert.deepEqual(store.records.map(item => item.id), [id], 'readable records stay usable in memory');
  const experience = new CharacterExperience(store);
  experience.configure('honggildong-v3'); experience.enter();
  assert.match(experience.view(), /data-experience-entry="choose"/);
  assert.match(experience.view(), /data-experience-save="failed"/);
  assert.match(experience.view(), /data-record-action="download-text"/);
  experience.recordAction('resume', noop, fakeContainer);
  experience.page = 'play'; experience.selected = 'g-why'; experience.editing = true; experience.draft = '보관되지 못한 내 문장';
  for (let typed = 0; typed < 30; typed++) { experience.draft = `보관되지 못한 내 문장${'.'.repeat(typed)}`; experience.persist(); }
  experience.draft = '보관되지 못한 내 문장'; experience.persist();
  assert.equal(store.mode, 'failed', 'repeated typing does not turn the failure into preserve');
  assert.deepEqual(recoveryCopies(storage), [raw], 'typing does not copy the same original again');
  assert.equal(storage.getItem(experienceStorageKey), raw);
  assert.match(experience.view(), /data-experience-save="failed"/);
  assert.match(experience.view(), /data-record-action="download-text"/);
  assert.match(experience.view(), /보관되지 못한 내 문장/);
  assert.match(recordText(experience.record('active')), /보관되지 못한 내 문장/, 'the download text carries the draft');
  storage.failure = null;
  experience.persist();
  assert.equal(store.mode, 'recovered', 'the next save succeeds once storage accepts it');
  assert.equal(new ExperienceRecords(storage).mode, 'ok');
  assert.equal(stored(storage).records[0].ui.draft, '보관되지 못한 내 문장');
  assert.deepEqual(recoveryCopies(storage), [raw]);
});

test('constructor recovery reports failed when the write cannot be read back, and the recovery copy survives', () => {
  const { raw } = corruptCollection();
  const unreadable = new PrimaryFailureStorage({ [experienceStorageKey]: raw }, 'read-back');
  const store = new ExperienceRecords(unreadable);
  assert.equal(store.mode, 'failed'); assert.equal(store.saved, false);
  assert.deepEqual(recoveryCopies(unreadable), [raw], 'the primary may be replaced, so the copy holds the original');
  const experience = new CharacterExperience(store);
  experience.configure('honggildong-v3'); experience.enter();
  experience.recordAction('start-new', noop, fakeContainer);
  experience.page = 'play'; experience.selected = 'g-name'; experience.editing = true; experience.draft = '읽어 보지 못한 문장';
  experience.persist();
  assert.equal(store.mode, 'failed');
  assert.match(experience.view(), /data-experience-save="failed"/);
  assert.match(experience.view(), /data-record-action="download-text"/);
  assert.match(recordText(experience.record('active')), /읽어 보지 못한 문장/);
  const silent = new MemoryStorage({ [experienceStorageKey]: raw }); silent.dropWrites = true;
  const dropped = new ExperienceRecords(silent);
  assert.equal(dropped.mode, 'preserve', 'a copy that cannot be read back is not a copy');
  assert.equal(silent.getItem(experienceStorageKey), raw);
});

test('only a kept copy stops a repeat: a changed original is copied and a failed copy is retried', () => {
  const { raw } = corruptCollection();
  const storage = new PrimaryFailureStorage({ [experienceStorageKey]: raw }, 'write');
  const store = new ExperienceRecords(storage);
  const changed = `${raw}-another-tab`;
  storage.map.set(experienceStorageKey, changed);
  assert.equal(store.put(validRecord('later')), false);
  assert.equal(store.mode, 'failed');
  assert.deepEqual(recoveryCopies(storage).sort(), [raw, changed].sort(), 'a different original gets its own copy');
  assert.equal(store.put(validRecord('later')), false);
  assert.equal(recoveryCopies(storage).length, 2);

  const retry = new MemoryStorage(), writer = new ExperienceRecords(retry);
  retry.failWrites = true;
  assert.equal(writer.backup(raw), false);
  retry.failWrites = false; retry.dropWrites = true;
  assert.equal(writer.backup(raw), false, 'a dropped copy does not count');
  retry.dropWrites = false;
  assert.equal(writer.backup(raw), true);
  assert.deepEqual(recoveryCopies(retry), [raw], 'the retry after failure writes the copy');
  assert.equal(writer.backup(raw), true);
  assert.deepEqual(recoveryCopies(retry), [raw]);
});

function validRecord(id = 'r1', extra = {}) {
  const experience = new CharacterExperience(); experience.configure('honggildong-v3');
  return { ...experience.record('active'), id, attempt: { ...experience.attempt, id }, ...extra };
}

test('another tab’s attempts are kept when this tab saves', () => {
  const storage = new MemoryStorage();
  const tabA = new ExperienceRecords(storage), tabB = new ExperienceRecords(storage);
  assert(tabA.put(validRecord('a')));
  assert(tabB.put(validRecord('b')));
  assert(tabA.put(validRecord('a', { status: 'finished' })));
  const final = new ExperienceRecords(storage);
  assert.deepEqual(final.records.map(item => item.id).sort(), ['a', 'b']);
  assert.equal(final.get('a').status, 'finished');
});

test('a changed script or tampered state opens read-only from the saved text copy', () => {
  const storage = new MemoryStorage();
  const { experience } = gildongExperience(storage);
  experience.attempt = say(gildong, experience.attempt, ['g-name']); experience.page = 'play'; experience.persist();
  const record = stored(storage).records[0];
  assert(characterRecordRestorable(record));
  assert.equal(record.script, characterScript(gildong));
  const changed = { ...record, script: 'gildong-conversation-v0#00000000' };
  const tampered = structuredClone(record); tampered.attempt.state.history[0].response = '바뀐 대답';
  for (const value of [changed, tampered]) {
    assert(validExperienceRecord(value));
    assert.equal(characterRecordRestorable(value), false);
    const copy = new MemoryStorage({ [experienceStorageKey]: JSON.stringify({ version: 1, active: { 'honggildong-v3': value.id }, records: [value] }) });
    const reopened = gildongExperience(copy).experience;
    const view = reopened.view();
    assert.match(view, /data-experience-entry="choose"/);
    assert(!view.includes('data-record-action="resume"'), 'no resume for another script');
    assert.match(view, /data-record-action="open-record"/);
    reopened.recordAction('resume', noop, fakeContainer);
    assert.equal(reopened.attempt.state.history.length, 0, 'not replayed with the current engine');
  }
  const text = recordText(record);
  assert.match(text, /홍길동전/); assert.match(text, new RegExp(record.snapshot.lines[0].text.slice(0, 8)));
  assert.match(text, /원작 대목과 내 생각/);
});

test('tokki records replay foyer, court and retry chains and restore reflections and drafts', () => {
  const storage = new MemoryStorage();
  const store = new ExperienceRecords(storage), tokki = new TokkiExperience(store);
  tokki.page = 'opening'; tokki.enter();
  let attempt = applyAction(createExperience(), 'protest');
  attempt = enterCourt(attempt);
  for (const id of ['claim', 'clarify', 'search']) attempt = applyAction(attempt, id, attempt.state.revision, id === 'claim' ? '내가 쓴 장담' : undefined);
  assert.equal(attempt.state.place, 'ended');
  tokki.attempt = attempt; tokki.page = 'finish'; tokki.topic = 'claim'; tokki.responses = { claim: '장담이 떨렸다' }; tokki.persist();
  assert(replayTokkiAttempt(stored(storage).records[0].attempt));
  store.put(tokki.record('retried'), { active: false });
  tokki.completed.push({ attempt, responses: { ...tokki.responses }, marked: null });
  tokki.attempt = retryExperience(attempt); tokki.responses = {}; tokki.page = 'play';
  tokki.selected = 'help'; tokki.editing = true; tokki.drafts = { 'court:help': '쓰는 중' }; tokki.persist();
  const reopened = new TokkiExperience(new ExperienceRecords(storage)); reopened.enter();
  assert.match(reopened.view(), /data-palace-page="choose"/);
  assert(!reopened.view().includes('쓰는 중'));
  reopened.recordAction('resume', noop, fakeContainer);
  assert.equal(reopened.page, 'play'); assert.equal(reopened.selected, 'help'); assert.equal(reopened.drafts['court:help'], '쓰는 중');
  assert.equal(reopened.completed.length, 1); assert.equal(reopened.completed[0].responses.claim, '장담이 떨렸다');
  assert.equal(reopened.attempt.parentId, attempt.id);
  assert.equal(stored(storage).records.find(item => item.id === attempt.id).script, tokkiScript);
});

test('unsaved in-progress drafts are part of the text copy, and leave it once spoken', () => {
  const store = new ExperienceRecords(null), experience = new CharacterExperience(store);
  experience.configure('honggildong-v3'); experience.enter();
  experience.page = 'play'; experience.selected = 'g-name'; experience.editing = true; experience.draft = '아직 말하지 않은 초안';
  experience.persist();
  assert.equal(store.mode, 'failed');
  assert.match(experience.view(), /data-experience-save="failed"/);
  assert.match(recordText(experience.record('active')), /아직 전하지 않고 쓰던 말\n아직 말하지 않은 초안/);
  experience.attempt = speakAsCharacter(gildong, experience.attempt, 'g-name', experience.draft); experience.draft = ''; experience.editing = false;
  const text = recordText(experience.record('active'));
  assert(!text.includes('아직 전하지 않고 쓰던 말'));
  assert.match(text, /내가 쓴 말: 아직 말하지 않은 초안/);
});
