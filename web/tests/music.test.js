import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMusicController, parseMusicVolume } from '../dist/music-controller.js';
import { commonMusic, landingMusic, musicForContext } from '../dist/music-registry.js';

function setup(play = () => Promise.resolve()) {
  let creations = 0;
  const audio = new EventTarget();
  Object.assign(audio, { play, pause() { this.paused = true; this.pauses = (this.pauses || 0) + 1; }, load() { this.loads = (this.loads || 0) + 1; }, removeAttribute(name) { delete this[name]; } });
  const controller = createMusicController({ createAudio() { creations++; audio.paused = false; return audio; } });
  return { controller, audio, creations: () => creations };
}

test('first load does not create audio or request a source; volume rejects invalid stored data', () => {
  const { controller, creations } = setup();
  assert.equal(creations(), 0);
  assert.deepEqual(controller.state(), { armed: false, volume: 30, message: '음악이 꺼져 있어요.' });
  for (const value of [null, undefined, true, '30', -1, 101, 1.5, {}, NaN]) assert.equal(parseMusicVolume(value), 30);
  for (const value of [0, 30, 100]) assert.equal(parseMusicVolume(value), value);
});

test('explicit enable uses one looping player; volume does not change permission or file', async () => {
  const { controller, audio, creations } = setup();
  await controller.enable();
  assert.equal(audio.src, commonMusic.src);
  assert.equal(audio.preload, 'none');
  assert.equal(audio.loop, true);
  assert.equal(audio.volume, .3);
  controller.setVolume(0);
  assert.equal(audio.volume, 0);
  assert.equal(controller.state().armed, true);
  controller.setVolume(100);
  assert.equal(audio.volume, 1);
  controller.stop();
  assert.equal(audio.src, undefined);
  assert.equal(audio.paused, true);
  assert.equal(audio.pauses, 1);
  assert.equal(audio.loads, 1);
  assert.equal(controller.state().armed, false);
  await controller.enable();
  assert.equal(creations(), 1);
  controller.reset();
  assert.equal(controller.state().armed, false);
  assert.equal(controller.state().volume, 30);
});

test('play rejection and media errors disarm and leave an explicit retry', async () => {
  const rejected = setup(() => Promise.reject(new Error('NotAllowedError')));
  await rejected.controller.enable();
  assert.equal(rejected.controller.state().armed, false);
  assert.match(rejected.controller.state().message, /재생하지 못했어요/);
  const { controller, audio } = setup();
  await controller.enable();
  audio.dispatchEvent(new Event('error'));
  assert.equal(controller.state().armed, false);
  assert.match(controller.state().message, /파일을 열지 못했어요/);
});

test('a stopped pending play cannot re-arm or replace the off message', async () => {
  let finish;
  const { controller } = setup(() => new Promise(resolve => { finish = resolve; }));
  const pending = controller.enable();
  controller.stop();
  finish();
  await pending;
  assert.equal(controller.state().armed, false);
  assert.equal(controller.state().message, '음악이 꺼져 있어요.');
});

test('autoplay policy rejection is distinguished from a broken file and can retry', async () => {
  let blocked = true;
  const { controller, creations } = setup(() => blocked ? Promise.reject(new DOMException('gesture required', 'NotAllowedError')) : Promise.resolve());
  assert.equal(await controller.enable(), 'blocked');
  assert.equal(controller.state().armed, false);
  assert.match(controller.state().message, /브라우저/);
  blocked = false;
  await controller.enable();
  assert.equal(controller.state().armed, true);
  assert.equal(creations(), 1);
});

test('cancelled autoplay rejection cannot request a gesture retry', async () => {
  let reject;
  const { controller } = setup(() => new Promise((_, fail) => { reject = fail; }));
  const pending = controller.enable();
  controller.stop();
  reject(new DOMException('late policy rejection', 'NotAllowedError'));
  assert.equal(await pending, undefined);
  assert.equal(controller.state().message, '음악이 꺼져 있어요.');
});

test('a stale rejection cannot turn off a later explicit enable', async () => {
  let failFirst;
  let calls = 0;
  const { controller } = setup(() => ++calls === 1 ? new Promise((_, reject) => { failFirst = reject; }) : Promise.resolve());
  const first = controller.enable();
  controller.stop();
  await controller.enable();
  failFirst(new Error('old AbortError'));
  await first;
  assert.equal(controller.state().armed, true);
  assert.equal(controller.state().message, '음악이 켜져 있어요.');
});

for (const reject of [false, true]) test(`reset during pending play preserves off and volume 30 (${reject ? 'reject' : 'resolve'})`, async () => {
  let finish;
  const { controller, audio } = setup(() => new Promise((resolve, fail) => { finish = reject ? () => fail(new Error('late failure')) : resolve; }));
  controller.setVolume(67);
  const pending = controller.enable();
  controller.reset();
  finish();
  await pending;
  assert.deepEqual(controller.state(), { armed: false, volume: 30, message: '음악이 꺼져 있어요.' });
  assert.equal(audio.volume, .3);
  assert.equal(audio.paused, true);
  assert.equal(audio.src, undefined);
  assert.equal(audio.loads, 1);
});

test('Helios is exclusive to landing; other contexts keep Growing Up', () => {
  assert.equal(musicForContext('landing'), landingMusic);
  for (const context of ['solo', 'group', undefined, 'unknown']) assert.equal(musicForContext(context), commonMusic);
});

test('track selection while off makes no audio and explicit enable uses the selected track', async () => {
  const { controller, audio, creations } = setup();
  controller.setTrack(landingMusic);
  assert.equal(creations(), 0);
  assert.equal(controller.state().armed, false);
  await controller.enable();
  assert.equal(audio.src, landingMusic.src);
  controller.stop();
  controller.setTrack(commonMusic);
  assert.equal(audio.src, undefined);
  assert.equal(controller.state().armed, false);
});

test('enabled playback switches at landing boundary and preserves volume and one player', async () => {
  const { controller, audio, creations } = setup();
  controller.setTrack(landingMusic);
  controller.setVolume(47);
  await controller.enable();
  controller.setTrack(commonMusic);
  await Promise.resolve();
  assert.equal(audio.src, commonMusic.src);
  assert.equal(controller.state().armed, true);
  assert.equal(audio.volume, .47);
  assert.equal(creations(), 1);
  const loads = audio.loads;
  controller.setTrack(commonMusic);
  assert.equal(audio.loads, loads);
});

test('a superseded track play rejection cannot stop the current track', async () => {
  let rejectFirst;
  let calls = 0;
  const { controller, audio } = setup(() => ++calls === 1 ? new Promise((_, reject) => { rejectFirst = reject; }) : Promise.resolve());
  controller.setTrack(landingMusic);
  const pending = controller.enable();
  controller.setTrack(commonMusic);
  rejectFirst(new Error('superseded landing play'));
  await pending;
  assert.equal(audio.src, commonMusic.src);
  assert.equal(controller.state().armed, true);
  assert.equal(controller.state().message, '음악이 켜져 있어요.');
});
