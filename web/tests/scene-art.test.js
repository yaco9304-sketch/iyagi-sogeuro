import assert from 'node:assert/strict';
import test from 'node:test';
import { episodes, getEpisode } from '../dist/episode-registry.js';
import { advance, createAttempt, submitAction } from '../dist/story-engine.js';
import { bookSpread } from '../dist/book-presentation.js';
import { sceneArtFor } from '../dist/scene-art.js';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const expected = {
  'palace-draft-v4': [['explain', 'S01'], ['relay', 'S02'], ['decide', 'S03'], ['follow-through', 'S04']],
  'honggildong-v3': [['speak', 'S05'], ['answer', 'S06'], ['mother', 'S07'], ['brother', 'S08']],
  'everlasting-shirt-v1': ['shirt-speak', 'shirt-friend', 'shirt-class', 'shirt-home'].map(id => [id, `${id}-v1`]),
  'emperor-clothes-v1': ['emperor-report', 'emperor-check', 'emperor-child', 'emperor-listen'].map(id => [id, `${id}-v1`]),
  // The city pair passed actual Claude blind review on 2026-11-07.
  'happy-prince-v1': [['prince-request', 'prince-request-v1'], ['prince-listen', 'prince-listen-v1'], ['prince-depart', 'prince-depart-v1'], ['prince-city', 'prince-city-pov-v1']],
};

for (const episode of episodes.filter(item => expected[item.id])) {
  test(`${episode.id}: each scene and every response retain the same illustration`, () => {
    let attempt = createAttempt('solo', episode.roles[0].id, null, episode.id);
    assert.deepEqual(episode.scenes.map(scene => scene.id), expected[episode.id].map(([scene]) => scene));
    for (const [index, scene] of episode.scenes.entries()) {
      const before = structuredClone(attempt);
      const id = expected[episode.id][index][1];
      const art = sceneArtFor(episode.id, attempt);
      if (!id) assert.equal(art, null, 'unpaired city candidate remains undeployed');
      else {
        assert.equal(art.id, id);
        assert.equal(art.src, `assets/scenes/${id}.webp`);
        assert.equal(art.width, id === 'prince-city-pov-v1' ? 1376 : 1168);
        if (id.startsWith('S')) assert.equal(art.height, 880);
        else if (id === 'prince-city-pov-v1') assert.equal(art.height, 768);
        else assert(art.height >= 650 && art.height <= 660, 'new landscape art preserves its native aspect ratio');
      }
      assert.deepEqual(attempt, before, 'looking up illustration must not change progress');
      for (const choice of scene.choices) {
        const response = submitAction(attempt, choice.id);
        assert.equal(response.stage, 'response');
        assert.deepEqual(sceneArtFor(episode.id, response), sceneArtFor(episode.id, attempt), 'all responses retain the illustration for the scene just chosen');
      }
      attempt = advance(submitAction(attempt, scene.choices[0].id));
      assert.equal(attempt.actions.length, index + 1);
    }
    assert.equal(attempt.stage, 'compare');
    assert.equal(sceneArtFor(episode.id, attempt), null);
    assert.equal(sceneArtFor(episode.id, { ...attempt, stage: 'finish' }), null);
  });
}

test('archived editions, unknown works and absent scenes never use a current illustration', () => {
  for (const episodeId of ['palace-draft-v1', 'palace-draft-v2', 'honggildong-v1']) {
    assert.ok(getEpisode(episodeId), `test must cover actual archived edition ${episodeId}`);
    assert.equal(sceneArtFor(episodeId, { stage: 'scene', actions: [] }), null);
    assert.equal(sceneArtFor(episodeId, { stage: 'response', actions: ['any'] }), null);
  }
  for (const episodeId of ['missing', undefined, 'toString', '__proto__']) assert.equal(sceneArtFor(episodeId, { stage: 'scene', actions: [] }), null);
  for (const attempt of [undefined, null, {}, { stage: 'scene' }, { stage: 'response', actions: [] }, { stage: 'scene', actions: Array(4) }]) {
    assert.equal(sceneArtFor('palace-draft-v4', attempt), null);
  }
});

test('bookSpread replaces the decorative plate with a hidden, caption-free scene image', () => {
  const art = sceneArtFor('palace-draft-v4', { stage: 'scene', actions: [] });
  const html = bookSpread('<p>선택할 장면</p>', 'korean-tale', { art, illustrated: false });
  assert.match(html, /class="book-spread book-illustrated"/);
  assert.match(html, /<div class="book-copy"><p>선택할 장면<\/p><\/div>/);
  assert.match(html, /<figure class="scene-illustration" aria-hidden="true"><img src="assets\/scenes\/S01.webp" width="1168" height="880" alt="" decoding="async"><\/figure>/);
  assert.doesNotMatch(html, /book-plate|figcaption|<svg/);
});

test('bookSpread preserves plain, preparation and theme plate fallbacks without art', () => {
  assert.equal(bookSpread('본문', 'korean-tale', { illustrated: false, art: null }), '<div class="book-spread book-plain"><div class="book-copy">본문</div></div>');
  for (const key of ['korean-tale', 'world-tale', 'modern-literature']) {
    const html = bookSpread('본문', key, { preparation: true });
    assert.match(html, /book-spread book-preparation/);
    assert.match(html, /class="book-plate" aria-hidden="true"/);
    assert.match(html, /<svg/);
    assert.doesNotMatch(html, /scene-illustration|book-illustrated/);
  }
});

test('all twenty reviewed scene WebP URLs serve actual WebP bytes with image/webp MIME', async t => {
  const server = createServer({ store: new RoomStore() });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const ids = Object.values(expected).flat().map(([, id]) => id).filter(Boolean);
  assert.equal(new Set(ids).size, 20);
  for (const id of ids) {
    const src = `/assets/scenes/${id}.webp`;
    const response = await fetch(origin + src);
    assert.equal(response.status, 200, src);
    assert.equal(response.headers.get('content-type'), 'image/webp', src);
    const data = Buffer.from(await response.arrayBuffer());
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', src);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', src);
  }
});

test('the reviewed city scene keeps its own illustration through the response', () => {
  const art = sceneArtFor('happy-prince-v1', { stage: 'scene', actions: Array(3) });
  assert.equal(art.id, 'prince-city-pov-v1');
  assert.equal(art.src, 'assets/scenes/prince-city-pov-v1.webp');
  assert.deepEqual(sceneArtFor('happy-prince-v1', { stage: 'response', actions: Array(4) }), art);
});

test('every new work uses its own scene namespace and never borrows a previous work', () => {
  for (const id of ['happy-prince-v1', 'everlasting-shirt-v1', 'emperor-clothes-v1']) {
    const art = sceneArtFor(id, { stage: 'scene', actions: [] });
    assert.equal(art.id, expected[id][0][1]);
    assert.doesNotMatch(art.src, /\/S\d+/);
    for (const stage of ['compare', 'finish']) assert.equal(sceneArtFor(id, { stage, actions: Array(4) }), null);
  }
});
