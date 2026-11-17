import { renderTurn, renderLegacy } from './render-legacy-scene.mjs';
// Regressions for the adopted N3 Claude review fixes (P1-1, P1-3, P2-1, P2-2). The composer radio layout is checked in the N3 browser test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { princeReading, princeOrigins, shirtMotherReading } from '../dist/representative-readings.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { createExperience, enterCourt, applyAction } from '../dist/tokki-experience-engine.js';

const firstReply = (episode, action) => {
  const work = characterWorkFor(episode);
  const attempt = speakAsCharacter(work, createCharacterAttempt(work), action);
  const ui = new CharacterExperience(); ui.configure(episode); ui.attempt = attempt;
  return { item: attempt.state.history[0], ui };
};

test('replies that echo an original line are marked as adaptations, with the source line located', () => {
  const joke = firstReply('everlasting-shirt-v1', 's-joke');
  assert.equal(joke.item.origin.kind, 'adapted');
  assert.match(joke.item.origin.location, /만년 셔츠란 무어야/);
  assert.match(renderTurn(joke.ui,joke.item), /원작 사건을 바탕으로 한 각색/);
  const praise = firstReply('emperor-clothes-v1', 'e-praise');
  assert.equal(praise.item.origin.kind, 'adapted');
  assert.match(praise.item.origin.location, /Naa det fornøier os!/);
  assert.match(renderTurn(praise.ui,praise.item), /원작 사건을 바탕으로 한 각색/);
  const listen = firstReply('happy-prince-v1', 'p-listen');
  assert.deepEqual(listen.item.origin, princeOrigins.leaving);
  // The note separates the sourced leaving reason from the branch's own wording.
  assert.match(princeOrigins.leaving.note, /원작에서 가져왔어요/);
  assert.match(princeOrigins.leaving.note, /체험에 맞춰 썼어요/);
});

test('the prince excerpt keeps the repeated call in both requests and names the omitted stone-throwing boys', () => {
  const speech = page => princeReading.pages[page].filter(p => p.speaker === '왕자').map(p => p.text).join(' ');
  assert.match(speech(0), /제비야, 제비야, 작은 제비야/);
  assert.match(speech(1), /제비야, 제비야, 작은 제비야/);
  assert.match(princeReading.context, /돌을 던지던 아이들/);
  assert.doesNotMatch(princeReading.context, /아이들 이야기/);
});

test('the mother passage stays inside Changnam’s report, with his lie and her reaction quoted', () => {
  const lines = shirtMotherReading.pages.flat();
  assert.deepEqual([...new Set(lines.map(p => p.speaker))], ['창남']);
  const text = lines.map(p => p.text).join(' ');
  assert.match(text, /‘예, 두 벌 남았으니 하나는 어머니 입으시지요\.’/);
  assert.match(text, /‘네가 먼 길에 학교 가기 추울 텐데, 둘을 포개 입을 것을 그랬구나\.’/);
  assert.doesNotMatch(shirtMotherReading.reading, /어머니: “/);
});

test('rabbit play scene shows no source detail; the folded recap, comparison and sources keep it', () => {
  const ui = new TokkiExperience(); ui.attempt = applyAction(enterCourt(createExperience()), 'claim'); ui.page = 'play';
  const play = renderLegacy(ui);
  const scene = play;
  assert(scene.includes('용왕</span>'));assert(scene.includes(ui.attempt.state.last.text.split('“')[1]?.split('”')[0] || ui.attempt.state.last.text));
  assert(!scene.includes('이 대답의 바탕'));
  assert(renderLegacy(ui, 'resources').includes('이 대답의 바탕'));
  ui.topic = 'claim';
  assert(renderLegacy(ui, 'comparison').includes('이 대답의 바탕'));
  assert(renderLegacy(ui, 'sources').includes('이 대답의 바탕'));
});
