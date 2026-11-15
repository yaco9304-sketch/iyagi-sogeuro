import test from 'node:test';
import assert from 'node:assert/strict';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';

const activities = ['gildong-dialogue-v1','tokki-court-dialogue-v3','prince-dialogue-v2','minister-dialogue-v2','changnam-dialogue-v2'];
for (const id of activities) {
  test(`${id}: rereading restores the passage, page and return route without losing the draft`, () => {
    const d = dialogueDefinitions[id], room = { snapshot: { stage: 'compare' } };
    const ui = new ClassroomDialogue(room); ui.configure(d.work);
    const index = d.work.readings.length - 1, p = ui.passage(index);
    const page = (p.pages?.length || 1) - 1;
    ui.restoreLocal({ responses: { [p.id]: '다음 시간에 이어 쓸 생각' }, ui: {
      page: 'original', topic: index, originalIndex: index, sourcePage: page, readReturn: 'finish', stage: 'compare',
    } });
    assert.equal(ui.page, 'original');
    assert.equal(ui.passage(ui.originalIndex).id, p.id);
    assert.equal(ui.sourcePage, page);
    assert.equal(ui.readReturn, 'finish');
    assert.equal(ui.responses[p.id], '다음 시간에 이어 쓸 생각');
  });
}

test('invalid reading coordinates fall back within the actual passage and early stages do not open originals', () => {
  const room = { snapshot: { stage: 'compare' } }, ui = new ClassroomDialogue(room);
  ui.configure(dialogueDefinitions['gildong-dialogue-v1'].work);
  ui.restoreLocal({ responses: {}, ui: { page: 'original', topic: 999, originalIndex: 999, sourcePage: 9, readReturn: 'finish' } });
  assert.equal(ui.originalIndex, 0); assert.equal(ui.topic, 0); assert.equal(ui.sourcePage, 0);
  room.snapshot.stage = 'first';
  ui.restoreLocal({ responses: {}, ui: { page: 'original', readReturn: 'finish' } });
  assert.notEqual(ui.page, 'original'); assert.equal(ui.readReturn, null);
});
