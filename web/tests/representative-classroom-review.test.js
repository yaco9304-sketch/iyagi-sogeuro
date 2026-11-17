import {renderClassDialogue} from './render-class-dialogue.mjs';
// Regression checks for the N4b review findings P1-1 and P2-2. They test only what a teacher or student can observe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dialogueDefinitions, replayDialogue, dialogueNextIds, dialogueDigest } from '../dist/dialogue-activity.js';
import { characterMoment } from '../dist/character-experience-engine.js';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';

const defs = Object.values(dialogueDefinitions);
const routes = (d, actions = []) => replayDialogue(actions, undefined, d).state.place === 'ended'
  ? [actions]
  : dialogueNextIds(actions, d).flatMap(action => routes(d, [...actions, { action, requestId: randomUUID() }]));
// Everything a student can read before the first judgment is committed.
const startText = work => {
  const node = work.nodes[work.start];
  return [...work.opening, node.title, node.observation, node.line?.text, node.question, ...node.choices.map(c => c.label)].join(' ');
};
// Words that only reach the student later (a reply or the original reading). The first prompt must not lean on them.
const laterOnly = {
  'shirt-changnam': ['만년', '앞뒤'],
  rabbit: ['장담', '되물', '증거'],
  'prince-statue': ['하룻밤'],
  'emperor-minister': ['밖으로 한 말'],
};

test('first-judgment prompts use only what every student has seen at the start; compare prompts stay separate', () => {
  assert.equal(dialogueDigest, 'gildong-conversation-v3#7e3980f8');
  assert.equal(dialogueDefinitions['gildong-dialogue-v1'].labels.prompt, '어느 말이나 상황 때문에 골랐니?');
  for (const d of defs) {
    const { prompt, comparePrompt } = d.labels, seen = startText(d.work);
    assert.ok(prompt && comparePrompt && prompt !== comparePrompt, d.activityVersion);
    for (const term of laterOnly[d.role] || []) {
      assert.ok(!seen.includes(term), `${d.activityVersion}: “${term}” is visible at the start, so the fixture is wrong`);
      assert.ok(!prompt.includes(term), `${d.activityVersion}: first prompt mentions “${term}” before students meet it`);
    }
    // No start choice is singled out: the prompt does not restate one choice (two or more of its own words).
    const words = prompt.split(/\s+/), labels = d.work.nodes[d.work.start].choices.map(c => c.label.split(/\s+/));
    labels.forEach((own, i) => {
      const echoed = own.filter(w => w.length > 1 && !labels.some((other, j) => j !== i && other.includes(w)) && words.includes(w));
      assert.ok(echoed.length < 2, `${d.activityVersion}: first prompt restates a choice (${echoed.join(', ')})`);
    });
  }
});

test('tokki compare names the different path wherever the shown moment is the other-medicine line, and keeps source and land notes', () => {
  const d = dialogueDefinitions['tokki-court-dialogue-v1'], ui = new ClassroomDialogue({ snapshot: null });
  ui.configure(d.work);
  const shared = d.work.readings[0].passage;
  let helpRoutes = 0;
  for (const path of routes(d)) {
    ui.attempt = replayDialogue(path, undefined, d); ui.topic = 0; ui.sourcePage = 0;
    const moment = characterMoment(d.work, ui.attempt, shared), markup = renderClassDialogue(ui, 'comparison');
    assert.ok(moment, 'every route has a moment in the shared passage');
    assert.ok(markup.includes('(앞뒤 줄거리 요약)') && markup.includes('현대어 옮김'));
    assert.ok(markup.includes(moment.response.replace(/[“”"]/g, '').slice(0, 8)) || markup.includes(moment.gist), 'the moment beside the original is the one experienced');
    if (moment.action === 'help') {
      helpRoutes++;
      assert.ok(markup.includes('작품의 토끼와 다른 길'), path.map(p => p.action).join('>'));
    }
  }
  assert.ok(helpRoutes > 0);
  ui.topic = 2;
  assert.ok(ui.passage().context.includes('육지에 도착하기 전에 멈췄어요'));
  assert.ok(!ui.passage().context.includes('작품의 토끼와 다른 길'), 'the land note is not mixed with the claim-path note');
});
