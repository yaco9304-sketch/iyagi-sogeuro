// The facilitator's "move on" buttons follow the server's active participant count (roster edition:
// three at a teacher's three-start or after an exclusion). Rooms without the edition still need four.
import test from 'node:test';
import assert from 'node:assert/strict';
import { discussionView } from './render-room-content.mjs';
import { episodes } from '../dist/episode-registry.js';
import { discussionPrelude } from '../dist/discussion-engine.js';
import { turnDiscussion } from '../dist/discussion-ui.js';

const helpers = { title: (a, b) => `<h1>${a}${b}</h1>`, button: (a, b) => `<button data-action="${a}">${b}</button>`, roomButton: (a, b) => `<button data-command="${a}">${b}</button>`, escape: String, feedback: '', wrap: () => '<div>wrap</div>' };
const episode = episodes[0], role = episode.roles[0], action = episode.scenes.find(s => s.actor === role.id).choices[0].id;

function view(stage, kind, done, participation) {
  const state = { instanceId: crypto.randomUUID(), round: 'r', phase: 'playing', stage, episode: episode.id, sharedRole: role.id, host: true, players: [], prelude: discussionPrelude(episode.id, role.id),
    ...(participation ? { rosterVersion: 'class-roster-v1', participation } : {}),
    current: { first: action, final: action, firstChoices: [{ nickname: '친구', action }], counts: { [kind]: done }, waiting: { [kind]: [] }, acknowledged: { [kind]: true }, page: 0, paths: [] } };
  if (stage === 'discuss') { discussionView(state, helpers); turnDiscussion(1); }
  return discussionView(state, helpers);
}
const active = count => ({ version: 'class-roster-v1', minimum: 3, started: true, count, total: 4, absent: [], me: 'active' });

for (const [stage, kind, next] of [['discuss', 'discussed', 'open-final'], ['compare', 'compared', 'open-wrap']]) {
  test(`${stage}: ${next} appears when every active participant is done`, () => {
    const has = html => html.includes(`data-command="${next}"`);
    assert(has(view(stage, kind, 3, active(3))), 'three active, three done');
    assert(view(stage, kind, 3, active(3)).includes('3명 중 3명이 마쳤어요'));
    assert(!has(view(stage, kind, 2, active(3))), 'three active, two done');
    assert(!has(view(stage, kind, 3, active(4))), 'four active, three done');
    assert(has(view(stage, kind, 4, active(4))), 'four active, four done');
    // Rooms without the roster edition keep the fixed four.
    assert(!has(view(stage, kind, 3)), 'no roster edition, three done');
    assert(has(view(stage, kind, 4)), 'no roster edition, four done');
    // Before the server reports a start, count is null and the fixed four applies.
    assert(!has(view(stage, kind, 3, { ...active(3), started: false, count: null })));
  });
}
