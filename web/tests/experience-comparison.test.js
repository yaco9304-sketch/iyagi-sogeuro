import {perspectiveContentMarkup,recordContentMarkup} from './render-record-content.mjs';
import {experienceFixture,classroomFixture} from './record-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { perspectivePartners, experienceComparisonIds, experienceComparisonHref } from '../dist/experience-comparison.js';
import { tokkiWork } from '../dist/tokki-experience.js';
import { characterWorkFor } from '../dist/character-experience-data.js';

const base=experienceFixture('honggildong-v3','gildong');
const record = (id, role, extra = {}) => ({ ...structuredClone(extra.kind==='classroom-dialogue'?classroomFixture(base):base),
  id, role, ui: {}, work: 'honggildong-v3', kind: 'character-experience', status: 'finished', updatedAt: 1000,
  snapshot: { workTitle: '홍길동전', roleName: role, title: '아버지와 마주한 밤', lines: [], ending: null,
    readings: [{ title: '달밤', label: '제작진 현대어 옮김', text: '옛 기록의 대목', response: '내 해석', marked: '원작 · 짚은 말' }] }, ...extra,
});

test('only completed solo records of another role in the same work are eligible', () => {
  const current = record('a', 'gildong');
  const list = [current, record('father-old', 'father'), record('father-new', 'father', { updatedAt: 2000 }),
    record('same', 'gildong'), record('other', 'father', { work: 'happy-prince-v1' }),
    record('private-class', 'father', { kind: 'classroom-dialogue' }), record('active', 'father', { status: 'active' })];
  const before = JSON.stringify(list);
  assert.deepEqual(perspectivePartners(current, list).map(r => r.id), ['father-new', 'father-old']);
  assert.equal(JSON.stringify(list), before);
  assert.deepEqual(perspectivePartners(record('a', 'gildong', { status: 'active' }), list), []);
});

test('malformed, deleted or unrelated requested partners do not silently select a replacement', () => {
  const current = record('a', 'gildong'), father = record('b', 'father');
  for (const id of ['deleted', 'other-work', 'same-role']) {
    const markup = perspectiveContentMarkup([current, father, record('other-work', 'king', { work: 'tokki' }), record('same-role', 'gildong')], ['a', id]);
    assert.match(markup, /고른 기록을 함께 읽을 수 없어요/);
    assert.doesNotMatch(markup, /record-perspective-pair/);
  }
  assert.deepEqual(experienceComparisonIds('#experience-compare:%broken'), []);
  assert.deepEqual(experienceComparisonIds(experienceComparisonHref('한글/a', 'b:%')), ['한글/a', 'b:%']);
});

test('rabbit and palace roles compare across their actual work IDs without rewriting saved records', () => {
  const rabbit = record('rabbit', 'rabbit', { work: tokkiWork, kind: 'tokki-experience' });
  rabbit.snapshot.workTitle = '토끼전'; rabbit.snapshot.roleName = '토끼';
  rabbit.snapshot.readings[0].marked = '나: 제 말을 들어 주세요';
  const others = ['turtle', 'king', 'minister'].map(role => record(role, role, { work: characterWorkFor('palace-draft-v4', role).episode }));
  const list = [rabbit, ...others, record('outside', 'father')], before = JSON.stringify(list);
  assert.deepEqual(perspectivePartners(rabbit, list).map(r => r.id), ['turtle', 'king', 'minister']);
  for (const other of others) assert(perspectivePartners(other, list).includes(rabbit));
  const markup = perspectiveContentMarkup(list, ['rabbit', 'turtle']);
  assert.match(markup, /표시한 말 · 나: 제 말을 들어 주세요/);
  assert.match(markup, /그때 읽은 원작 대목 펼치기/);
  assert.equal(JSON.stringify(list), before);
});

test('comparison preserves historical scene and source snapshots, is read-only and escapes student text', () => {
  const current = record('a', 'gildong'), father = record('b', 'father');
  father.snapshot.title = '떠나는 날';
  father.snapshot.readings[0].response = '<img src=x onerror=alert(1)>\n내 글';
  const list = [current, father], before = JSON.stringify(list);
  const markup = perspectiveContentMarkup(list, ['a', 'b'], r => r.id === 'a');
  assert.match(markup, /서로 다른 때의 이야기일 수 있어요/);
  assert.match(markup, /아버지와 마주한 밤/); assert.match(markup, /떠나는 날/);
  assert.match(markup, /이전 원고 · 당시 문장으로 읽어요/);
  assert.match(markup, /옛 기록의 대목/); assert.match(markup, /원작 · 짚은 말/);
  assert.match(markup, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(markup, /<textarea|delete-confirm|<img/);
  assert.equal(JSON.stringify(list), before);
});

test('missing completed counterpart and empty thoughts are honest, not a forced replay task', () => {
  const current = record('a', 'gildong');
  assert.match(perspectiveContentMarkup([current], ['a']), /다른 인물로 마친 기록이 아직 없어요/);
  const empty = record('b', 'father'); empty.snapshot.readings = [];
  assert.match(perspectiveContentMarkup([current, empty], ['a', 'b']), /글이나 표시로 남긴 생각이 없어요/);
  assert.doesNotMatch(recordContentMarkup(record('c', 'father', {kind:'classroom-dialogue'})), /record-perspective-entry/);
  assert.match(perspectiveContentMarkup([], ['deleted']), /함께 읽을 기록이 없어요/);
});
