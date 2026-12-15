import test from 'node:test';
import assert from 'node:assert/strict';
import { createSoundEffects } from '../dist/sound-effects.js';

function fixture(preferences) {
  let time = 0, permitted = true, created = 0;
  const audio = { src: null, paused: true, plays: 0, preload: '', volume: 0,
    play() { this.paused = false; this.plays++; return Promise.resolve(); },
    pause() { this.paused = true; }, removeAttribute() { this.src = null; }, load() {}, addEventListener() {},
  };
  const controller = createSoundEffects({ preferences, createAudio: () => { created++; return audio; }, now: () => time, allowed: () => permitted });
  return { audio, controller, created: () => created, advance: () => { time += 200; }, block: () => { permitted = false; } };
}
test('effects fetch nothing until an action, use one player, and suppress a click burst', () => {
  const f = fixture(); assert.equal(f.created(), 0);
  f.controller.play('page'); assert.equal(f.audio.plays, 1); assert.equal(f.audio.volume, .25);
  f.controller.play('page'); assert.equal(f.audio.plays, 1);
  f.advance(); f.controller.play('confirm'); assert.equal(f.audio.plays, 2); assert.equal(f.created(), 1);
  assert.match(f.audio.src, /confirm.mp3$/);
});
test('off and zero volume stop immediately, and forbidden contexts cannot play', () => {
  const f = fixture(); f.controller.play('open');
  f.controller.configure({ enabled: false }); assert.equal(f.audio.paused, true); assert.equal(f.audio.src, null);
  f.advance(); f.controller.play('page'); assert.equal(f.audio.plays, 1);
  f.controller.configure({ enabled: true, volume: 0 }); f.controller.play('page'); assert.equal(f.audio.plays, 1);
  f.controller.configure({ volume: 35 }); f.block(); f.controller.play('page'); assert.equal(f.audio.plays, 1);
});
test('rejected media playback is dropped without an automatic retry', async () => {
  const f = fixture(); f.audio.play = () => { f.audio.plays++; return Promise.reject(new DOMException('blocked', 'NotAllowedError')); };
  f.controller.play('page'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.audio.plays, 1); f.controller.stop(); assert.equal(f.audio.src, null);
});
test('unknown cues and malformed volume do not cause unwanted media requests', () => {
  const f = fixture({ enabled: true, volume: 900 });
  f.controller.play('unknown'); assert.equal(f.created(), 0);
  assert.equal(f.controller.state().volume, 25);
});

test('a slow scene never plays late and an old play rejection cannot cancel a later page turn', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const f = fixture(), attempts = [];
  f.audio.play = () => new Promise((resolve, reject) => { attempts.push({resolve,reject}); });
  f.controller.play('story-flight');
  assert.match(f.audio.src, /story-flight\.mp3$/);
  t.mock.timers.tick(551);
  assert.equal(f.audio.src, null);
  f.controller.play('page');
  attempts[0].reject(new Error('aborted'));
  await Promise.resolve();
  f.controller.stopScene();
  assert.match(f.audio.src, /page-turn\.mp3$/);
  f.controller.play('story-surf');
  attempts.at(-1).resolve();
  await Promise.resolve();
  t.mock.timers.tick(1000);
  assert.match(f.audio.src, /story-surf\.mp3$/);
  f.controller.stopScene();
  assert.equal(f.audio.src,null);
  f.controller.play('story-sleeve');
  attempts.at(-1).reject(new Error('blocked'));
  await Promise.resolve();
  assert.equal(f.audio.src, null);
});
