import test from 'node:test';
import assert from 'node:assert/strict';
import { TeacherFeedback } from '../dist/teacher-feedback.js';

function fixture(t) {
  const listeners = {}, requests = [];
  const record = { round: 1, participant: 'student', nickname: '학생', revision: 1 };
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  globalThis.document = { activeElement: null, getElementById: () => null };
  t.after(() => previous ? Object.defineProperty(globalThis, 'document', previous) : delete globalThis.document);
  const ui = new TeacherFeedback({
    root: { addEventListener: (name, fn) => { listeners[name] = fn; }, querySelector: () => null },
    context: () => ({ key: 'class:teacher', code: '123456' }), records: () => [record], render: () => {},
    request: async (_url, body) => {
      requests.push(structuredClone(body));
      return { acceptedRevision: 1, feedback: { revision: 1, writingRevision: body.writingRevision, text: body.text } };
    },
  });
  const key = '1:student';
  ui.form(record);
  const write = text => ui.capture({ form: { dataset: { teacherFeedback: key } }, value: text });
  const review = () => listeners.click({ target: { closest: () => ({ dataset: { feedbackReview: key } }) } });
  return { ui, key, record, requests, write, review };
}

test('refresh cannot silently attach an authored opinion to a newer student submission', async t => {
  const f = fixture(t); f.write('처음 글을 읽고 쓴 질문'); f.record.revision = 2;
  f.ui.form(f.record); await f.ui.send(f.key);
  assert.equal(f.requests.length, 0);
  assert.match(f.ui.form(f.record), /처음 글을 읽고 쓴 질문/);
  f.review(); assert.equal(f.requests.length, 0, 'review is not submission');
  await f.ui.send(f.key);
  assert.equal(f.requests[0].writingRevision, 2);
  assert.equal(f.requests[0].text, '처음 글을 읽고 쓴 질문');
});

test('a changed teacher opinion is not overwritten by a stale draft or stale clear', async t => {
  const f = fixture(t); f.write('');
  f.record.feedback = { revision: 3, text: '다른 창에서 보낸 의견', writingRevision: 1 };
  f.ui.form(f.record); await f.ui.send(f.key);
  assert.equal(f.requests.length, 0);
  f.review(); await f.ui.send(f.key);
  assert.equal(f.requests[0].expectedRevision, 3);
  assert.equal(f.requests[0].text, '');
});

test('lost response retries retain the original target even after another submission arrives', async t => {
  const f = fixture(t); f.write('첫 제출본 질문');
  f.ui.request = async (_url, body) => { f.requests.push(structuredClone(body)); throw new Error('offline'); };
  await f.ui.send(f.key); f.record.revision = 2; f.write('수정 중인 의견'); f.ui.form(f.record);
  await f.ui.send(f.key);
  assert.deepEqual(f.requests[1], f.requests[0]);
  assert.match(f.ui.form(f.record), /수정 중인 의견/);
});
