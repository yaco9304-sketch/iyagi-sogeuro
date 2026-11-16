import test from 'node:test';
import assert from 'node:assert/strict';
import { episodes } from '../dist/episode-registry.js';
import { discussionView } from './render-room-content.mjs';

const helpers = { title: (a, b) => `<h1>${a}${b}</h1>`, button: (a, b) => `<button>${b}</button>`, roomButton: (a, b) => `<button>${b}</button>`, escape: String, feedback: '', wrap: () => '' };
for (const episode of episodes) {
  test(`${episode.title}: friends reveal only names/actions and reselect freely without changing saved data`, () => {
    const scene = episode.scenes[0], choice = scene.choices[0];
    const state = { instanceId: crypto.randomUUID(), round: 'copy', phase: 'playing', stage: 'discuss', episode: episode.id, sharedRole: scene.actor, players: [], current: { first: choice.id, firstChoices: [{ nickname: '친구하나', action: choice.id, reason: 'PRIVATE-REASON', reflection: 'PRIVATE-THOUGHT' }], counts: {}, acknowledged: {} } };
    const before = structuredClone(state);
    const html = discussionView(state, helpers);
    assert.match(html, /<strong>친구하나<\/strong> · /);
    assert(html.includes(choice.label));
    assert(!html.includes('PRIVATE-'));
    const final = discussionView({ ...state, stage: 'final' }, helpers);
    assert.equal(final.split('처음과 달라도 괜찮아요. 이야기를 나눈 뒤 지금 생각대로 골라요.').length, 2);
    assert.match(final, /처음 고른 행동/);
    assert(!final.includes(episode.readingSupport.discussion.final));
    assert.deepEqual(state, before);
  });
}
