import { seedLegacyRoom } from './legacy-room.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAttempt, submitAction, advance, historyOf, validAttempt } from '../dist/story-engine.js';
import { literatureFor, validateReading, recordText } from '../dist/literature.js';
import { episodes } from '../dist/episode-registry.js';
import { RoomStore } from '../server/room-store.js';

test('reading evidence belongs to the attempt edition and preserves old records without it', () => {
  for (const episode of episodes) {
    const attempt = createAttempt('solo', episode.roles[0].id, null, episode.id);
    const literature = literatureFor(attempt);
    assert(literature.source.url.startsWith('https://'));
    assert(validAttempt(attempt));
    for (const passage of literature.passages) {
      for (const interpretation of ['', ...passage.interpretations]) {
        if (passage.readingOnly) continue;
        assert(validAttempt({ ...attempt, reading: { passageId: passage.id, interpretation } }));
      }
    }
    const other = literatureFor(episodes.find(item => item.id !== episode.id).id).passages[0];
    for (const reading of [null, [], {}, { passageId: 'missing', interpretation: '' },
      { passageId: other.id, interpretation: '' },
      { passageId: literature.passages[0].id, interpretation: '없는 선택' },
      { passageId: literature.passages[0].id, interpretation: null }]) {
      assert.equal(validAttempt({ ...attempt, reading }), false);
    }
  }
  const old = { ...createAttempt('solo', 'rabbit'), episode: 'palace-draft-v1' };
  assert(validAttempt(old));
  assert.equal(literatureFor(old), null);
  assert.equal(validateReading({ ...old, reading: { passageId: 'tokki-claim', interpretation: '' } }), false);
  assert.equal(literatureFor('unknown'), null);
});

test('plain text export attributes the modern rendering and separates choices from private writing', () => {
  for (const episode of episodes) {
    let attempt = createAttempt('solo', episode.roles[0].id, null, episode.id);
    for (const scene of episode.scenes) attempt = advance(submitAction(attempt, scene.choices[0].id));
    const { source, passages } = literatureFor(attempt);
    const passage = passages.find(item => !item.readingOnly) || passages[0];
    attempt = { ...attempt, reading: { passageId: passage.id, interpretation: passage.interpretations[0] || '' }, reflection: '<script>학생이 쓴 글</script>', memo: '개인 메모', stance: '확장' };
    const before = structuredClone(attempt);
    const exported = recordText(attempt);
    for (const expected of [source.edition, source.url, source.license, passage.reading, passage.location, ...(episode.readingSupport ? ['내가 쓴 생각'] : [passage.interpretations[0]]), attempt.reflection, attempt.memo, '개인 메모 · 나만 보던 내용', '현대어로 옮김', '프로그램의 가상 장면']) assert(exported.includes(expected));
    for (const item of historyOf(attempt)) assert(exported.includes(item.choice.response));
    assert.deepEqual(attempt, before);
  }
  const legacy = { ...createAttempt('solo', 'rabbit'), episode: 'palace-draft-v1' };
  assert(recordText(legacy).includes('연결한 원작 대목: 기록 없음'));
  assert.throws(() => recordText({ ...legacy, reading: { passageId: 'tokki-claim', interpretation: '' } }), /근거/);
});

test('private reading fields supplied to a room command are not added to shared state', () => {
  const store = new RoomStore();
  const created = seedLegacyRoom(store, { protocol: 3, nickname: '학생', requestId: crypto.randomUUID() });
  const snapshot = store.command(created.snapshot.code, created.token, {
    requestId: crypto.randomUUID(), version: created.snapshot.version, round: created.snapshot.round,
    type: 'role', role: 'rabbit', reading: { passageId: 'tokki-claim', interpretation: 'private' }, memo: 'private', reflection: 'private',
  });
  assert(!JSON.stringify(snapshot).includes('private'));
  assert(!JSON.stringify(store.rooms).includes('private'));
});
