import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { episodes, getEpisode } from '../dist/episode-registry.js';
import { literatureFor, recordText, validateReading } from '../dist/literature.js';
import { createAttempt, advance, submitAction, validAttempt } from '../dist/story-engine.js';
import { digestFor } from '../server/discussion-store.js';
import { recordText as oldRecordText } from './fixtures/phase29-baseline/dist/literature.js';
const oldIds = ['palace-draft-v1', 'palace-draft-v2', 'palace-draft-v3', 'honggildong-v1', 'honggildong-v2'];
const finish = episode => {
  let attempt = { ...createAttempt('solo', episode.roles[0].id, null, episodes.find(item => item.title === episode.title).id), episode: episode.id, role: episode.roles[0].id };
  for (const scene of episode.scenes) attempt = advance(submitAction(attempt, scene.choices[0].id));
  return attempt;
};
test('all five old edition objects/digests and six source/data file bytes remain frozen', () => {
  const baseline = JSON.parse(readFileSync(new URL('./fixtures/phase29-baseline/baseline.json', import.meta.url)));
  for (const {path, sha256} of baseline.files.filter(row => /(?:tokki-source|story-data[^/]*|honggildong-data[^/]*)\.js$/.test(row.path))) {
    const bytes = readFileSync(new URL('../../'+path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, path);
  }
  for (const {id, sha256} of JSON.parse(readFileSync(new URL('./fixtures/phase29-baseline/old-edition-digests.json', import.meta.url)))) assert.equal(digestFor(id), sha256, id);
  for (const id of oldIds) assert(Object.isFrozen(getEpisode(id)));
});
test('only new starts change edition; old solo actions, reading and export stay byte identical', () => {
  assert.deepEqual(episodes.map(item => item.id), ['palace-draft-v4','honggildong-v3','happy-prince-v1','everlasting-shirt-v1','emperor-clothes-v1']);
  for (const id of oldIds) {
    const episode = getEpisode(id);
    let attempt = finish(episode);
    assert(validAttempt(attempt));
    assert.throws(() => createAttempt('solo',episode.roles[0].id,null,id));
    const passage = literatureFor(id)?.passages[0];
    if (passage) attempt = {...attempt, reading:{passageId:passage.id,interpretation:passage.interpretations[0]},reflection:'내 옛 생각',memo:'옛 메모'};
    const before = structuredClone(attempt);
    assert.equal(recordText(attempt), oldRecordText(attempt));
    assert.deepEqual(attempt,before);
  }
});
test('new editions embed unchanged approved passages/source and digest covers questions and supports', () => {
  for (const [current, old] of [['palace-draft-v4','palace-draft-v3'],['honggildong-v3','honggildong-v2']]) {
    const next = getEpisode(current), prior = literatureFor(old);
    assert.deepEqual(next.source, prior.source);
    assert.equal(next.readingSupport.flow,'own-first');
    for (const [index, passage] of next.passages.entries()) {
      for (const key of ['title','location','quote','reading']) assert.equal(passage[key],prior.passages[index][key]);
      assert.deepEqual(passage.interpretations,[]);
    }
    assert.notEqual(digestFor(current),digestFor(old));
    const clone = structuredClone(next);clone.passages[0].context+='changed';
    assert.notEqual(createHash('sha256').update(JSON.stringify(clone)).digest('hex'),digestFor(current));
  }
});
test('read-only Tokki never becomes a writing anchor; only empty interpretation is valid in new editions', () => {
  for(const episode of episodes) {
    const attempt = finish(episode);
    for(const passage of episode.passages) {
      assert.equal(validateReading({...attempt,reading:{passageId:passage.id,interpretation:''}}),!passage.readingOnly);
      assert.equal(validateReading({...attempt,reading:{passageId:passage.id,interpretation:'provided example'}}),false);
      if (passage.readingOnly) { assert(!('question' in passage));assert.deepEqual(passage.examples,[]); }
    }
  }
  assert.equal(getEpisode('honggildong-v3').passages[2].question,"'크게 놀랐어요'라는 말에서 어머니의 어떤 마음이 느껴지나요?");
});
test('own text and empty completion export describe observation, never selected examples', () => {
  for(const episode of episodes) {
    let attempt = finish(episode);const passage = episode.passages.find(item=>!item.readingOnly);
    attempt={...attempt,reading:{passageId:passage.id,interpretation:''}};
    assert.match(recordText(attempt),/글로 남기지 않았어요/);assert.doesNotMatch(recordText(attempt),/내가 고른 해석/);
    const text=recordText({...attempt,reflection:'나의 설명'});assert.match(text,/내가 쓴 생각\n나의 설명/);
    for(const item of episode.passages)for(const example of item.examples)assert(!text.includes(example));
  }
});
