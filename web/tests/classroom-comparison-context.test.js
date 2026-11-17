import { renderLegacy } from './render-legacy-scene.mjs';
import {renderClassDialogue} from './render-class-dialogue.mjs';
// D1/D2 (2026-11-07): a class comparison that opens on a later page of a passage the student has not read
// through shows that passage's context once and offers "처음부터 읽기"; after reading it through, the old
// "다시 읽기" returns and the page-1 rule (context leads only the first page) holds again.
// First-judgment prompts are open (no either-or) and use only what was seen at the start.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';
import { CharacterExperience } from '../dist/character-experience.js';

const defs = Object.values(dialogueDefinitions);
const midPage = defs.filter(d => (d.work.readings[0].comparePage || 0) > 0);

test('classes without learning support retain each edition’s original reading questions', () => {
  for (const definition of defs) {
    const ui = new ClassroomDialogue({ snapshot: null });
    ui.configure(definition.work);
    ui.definition = { ...definition, learningSupport: false };
    for (let topic = 0; topic < definition.work.readings.length; topic++) {
      ui.topic = topic;
      assert.equal(ui.readingQuestion(), ui.passage().question, `${definition.role}: ${ui.passage().id}`);
    }
  }
});

test('class comparisons that open mid-passage show the context once and name a first reading', () => {
  assert.deepEqual([...new Set(midPage.map(d => d.role))].sort(), ['brother', 'emperor-child', 'emperor-minister', 'father', 'gildong', 'prince-mayor', 'prince-mother', 'prince-statue', 'prince-swallow', 'shirt-changnam', 'shirt-friend']);
  for (const d of midPage) {
    const ui = new ClassroomDialogue({ snapshot: null }); ui.configure(d.work);
    ui.page = 'finish'; ui.topic = 0; ui.sourcePage = d.work.readings[0].comparePage;
    const p = ui.passage(0), unread = renderClassDialogue(ui, 'comparison');
    assert(unread.includes('palace-source-lead') && unread.includes(p.context), `${d.role}: context with a mid-page comparison`);
    assert.equal(unread.split(p.context).length - 1, 1, `${d.role}: context once`);
    assert(unread.includes(`${d.work.flexibleMeaning ? '이 대목' : '장면 앞뒤'} 처음부터 읽기`), d.role);
    assert(unread.includes(`${ui.sourcePage + 1} / ${p.pages.length}쪽`), 'the compared page itself is unchanged');
    ui.readThrough.add(p.id);
    const read = renderClassDialogue(ui, 'comparison');
    assert(!read.includes('palace-source-lead'), `${d.role}: read through, no repeat`);
    assert(read.includes('다시 읽기') && !read.includes('처음부터 읽기'));
  }
});

test('the original reading itself keeps the context on its first page only', () => {
  for (const d of midPage) {
    const ui = new CharacterExperience(null); ui.configure(d.work);
    const p = ui.passage(0); ui.page='original';
    ui.sourcePage = 0; assert(renderLegacy(ui, 'source').includes(p.context));
    ui.sourcePage = 1; assert(!renderLegacy(ui, 'source').includes(p.context), `${d.role}: no context on page 2 of the reading`);
  }
});

test('first-judgment prompts are one open question about what was seen, not a choice between two things', () => {
  for (const d of defs) {
    const prompt = d.labels.prompt;
    assert(!/가운데 무엇 때문/.test(prompt) && !/과 .+ 가운데 무엇/.test(prompt), `${d.role}: either-or prompt: ${prompt}`);
    assert(/어느 말이나 (모습|마음|상황|사정) 때문에/.test(prompt), `${d.role}: open reason: ${prompt}`);
    assert.equal((prompt.match(/\?/g) || []).length, 1, `${d.role}: one question`);
    assert(!/원작/.test(prompt), `${d.role}: no original reading before it is opened`);
    assert(prompt.length <= 45, `${d.role}: short (${prompt.length})`);
  }
});
