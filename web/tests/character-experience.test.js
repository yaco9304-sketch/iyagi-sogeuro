import { renderLegacy, legacyStore } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { characterWorks, characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, retryCharacter, characterMoment } from '../dist/character-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { getEpisode } from '../dist/episode-registry.js';
import { retryComparisonFor } from '../dist/tokki-retry-comparison.js';

const complete = (work, sequence, attempt = createCharacterAttempt(work)) => {
  for (const [action, words] of sequence.map(item => Array.isArray(item) ? item : [item])) {
    const next = speakAsCharacter(work, attempt, action, words);
    assert.notEqual(next, attempt, action);
    attempt = next;
  }
  assert(characterResult(work, attempt));
  return attempt;
};
const paths = work => {
  const ends = [];
  function visit(attempt) {
    assert(attempt.state.history.length <= 4, `${work.episode}: finite short encounter`);
    if (characterResult(work, attempt)) { ends.push(attempt); return; }
    const choices = characterChoices(work, attempt);
    assert(choices.length >= 2 && choices.length <= 3);
    for (const choice of choices) visit(speakAsCharacter(work, attempt, choice.id));
  }
  visit(createCharacterAttempt(work));
  return ends;
};

for (const work of characterWorks) {
  test(`${work.episode}: every available route ends after 2–4 exchanges and retains real words/reactions`, () => {
    const ends = paths(work), episode = getEpisode(work.episode);
    assert(ends.length > 5);
    assert.deepEqual(new Set(ends.map(a => a.state.end)), new Set(Object.keys(work.endings)));
    for (const attempt of ends) {
      assert(attempt.state.history.length >= 2);
      assert.equal(characterChoices(work, attempt).length, 0);
      for (const entry of attempt.state.history) {
        assert(entry.speech && entry.response && work.speakers[entry.speaker]);
        assert(entry.listeners.length);
      }
      const retry = retryCharacter(work, attempt);
      assert.equal(retry.parentId, attempt.id);
      assert.deepEqual(retry.state, attempt.checkpoint);
      assert.equal(retryComparisonFor(retry, attempt), null);
    }
    for (const reading of work.readings) {
      const p = episode.passages.find(p => p.id === reading.passage);
      assert(p?.reading && p.context && p.question && reading.time);
      assert(ends.some(a => characterMoment(work, a, reading.passage)) || reading.actions.length === 0);
    }
    for (const art of [work.art, ...Object.values(work.nodes).map(n => n.image).filter(Boolean)]) {
      assert(existsSync(new URL(`../dist/${art.src}`, import.meta.url)));
    }
  });

  test(`${work.episode}: writing is escaped, bounded, and follows selected meaning without changing the original`, () => {
    const initial = createCharacterAttempt(work), choice = characterChoices(work, initial)[0];
    const snapshot = structuredClone(initial), original = structuredClone(getEpisode(work.episode).passages);
    assert.equal(speakAsCharacter(work, initial, choice.id, ''), initial);
    assert.equal(speakAsCharacter(work, initial, choice.id, '가'.repeat(101)), initial);
    assert.equal(speakAsCharacter(work, initial, 'unknown'), initial);
    assert.equal(speakAsCharacter(work, initial, choice.id, undefined, 99), initial);
    const typed = speakAsCharacter(work, initial, choice.id, '<b>내 말</b>');
    assert.deepEqual(initial, snapshot);
    assert.equal(typed.state.last.text, speakAsCharacter(work, initial, choice.id).state.last.text);
    const ui = new CharacterExperience(); ui.configure(work); ui.attempt = typed; ui.page = 'play';
    assert.match(renderLegacy(ui), /&lt;b&gt;내 말&lt;\/b&gt;/);
    assert(!renderLegacy(ui).includes('<b>내 말</b>'));
    assert.equal(ui.snapshot().lines.find(l => l.kind === 'meaning').text, ui.attempt.state.history.at(-1).gist);
    assert.deepEqual(getEpisode(work.episode).passages, original);
  });
}

test('the fixed statue sends the ruby only on actual delivery routes and remembers its promise', () => {
  const work = characterWorkFor('happy-prince-v1');
  for (const a of paths(work)) {
    assert.equal(Boolean(a.state.facts.rubySent), a.state.end === 'one-night');
    assert(!characterResult(work, a).text.includes('골무'));
  }
  const a = complete(work, ['p-time', 'p-night', 'p-stay']);
  assert.match(a.state.last.text, /하룻밤이라고 약속/);
  assert(a.state.history[1].response.includes('루비를 전하고'));
  assert(a.state.history[1].facts.oneNight);
  const looked = complete(work, ['p-ruby', 'p-look', 'p-send', 'p-stay']);
  assert(!looked.state.last.text.includes('약속했지'));
});

test('Changnam may keep his family story private; classmates hear only actual public speech', () => {
  const work = characterWorkFor('everlasting-shirt-v1');
  const privateStory = complete(work, ['s-private', 's-private-fire', 's-keep']);
  assert(privateStory.state.history.every(item => !item.listeners.includes('classmates')));
  assert.equal(privateStory.state.facts.scope, 'teacher');
  const noStory = complete(work, ['s-private', 's-private-short']);
  assert(!noStory.state.facts.fireTold);
  const shared = complete(work, ['s-private', 's-private-fire', 's-share']);
  assert(shared.state.history.at(-1).speech.includes('마을에 불이'));
  assert(shared.state.history.at(-1).listeners.includes('classmates'));
  assert.equal(shared.state.facts.scope, 'class');
});

test('the minister’s earlier praise or promise changes the report response without exposing the fraud', () => {
  const work = characterWorkFor('emperor-clothes-v1');
  const praised = complete(work, ['e-praise', 'e-check', 'e-report-seen']);
  const promised = complete(work, ['e-detail', 'e-leave', 'e-report-seen']);
  const other = complete(work, ['e-detail', 'e-check', 'e-report-seen']);
  assert.match(praised.state.last.text, /그대도 훌륭/);
  assert.match(promised.state.last.text, /전하겠다고/);
  assert.notEqual(other.state.last.text, praised.state.last.text);
  assert.notEqual(other.state.last.text, promised.state.last.text);
  const delayedPraise = complete(work, ['e-praise', 'e-leave', 'e-report-heard', 'e-admit']);
  const delayedPromise = complete(work, ['e-detail', 'e-leave', 'e-report-heard', 'e-admit']);
  assert.match(delayedPraise.state.last.text, /그대도 훌륭/);
  assert.match(delayedPromise.state.last.text, /전하겠다고/);
  const contradicted = complete(work, ['e-unseen', 'e-leave', 'e-report-praise']);
  assert.equal(contradicted.state.last.speaker, 'weaver');
  assert.match(contradicted.state.last.text, /아까는 보이지 않는다고/);
  assert.equal(characterMoment(work, delayedPraise, 'emperor-fear').action, 'e-praise');
  assert(!characterResult(work, praised).text.includes('사기'));
});

test('later canonical events remain opt-in and never become fabricated results of this encounter', () => {
  for (const id of ['everlasting-shirt-v1', 'emperor-clothes-v1', 'happy-prince-v1']) {
    const work = characterWorkFor(id), ui = new CharacterExperience(); ui.configure(work);
    ui.attempt = paths(work)[0]; ui.page = 'finish'; ui.topic = 2;
    assert.match(renderLegacy(ui, 'resources'), /원작의 다른 대목도 읽기/);
    assert.match(renderLegacy(ui), /다음 날|체험보다 뒤/);
    if (id !== 'everlasting-shirt-v1') assert.match(renderLegacy(ui), /이 대목의 사건을 겪지 않았어요/);
    const p = ui.passage(2); assert(renderLegacy(ui).includes(p.pages ? p.pages[ui.sourcePage][0].text : p.reading));
  }
});

test('only the immediate retry at the same checkpoint yields its first changed exchange', () => {
  const work = characterWorkFor('honggildong-v3');
  const first = complete(work, ['g-name', 'g-why', 'g-quiet']);
  const second = complete(work, ['g-name', 'g-hear', 'g-quiet'], retryCharacter(work, first));
  const pair = retryComparisonFor(second, first);
  assert.equal(pair.before.action, 'g-why'); assert.equal(pair.after.action, 'g-hear');
  assert.equal(retryComparisonFor(complete(work, ['g-hard', 'g-hear', 'g-quiet']), first), null);
  const identical = complete(work, ['g-name', 'g-why', 'g-quiet'], retryCharacter(work, first));
  assert.equal(retryComparisonFor(identical, first), null);
  const ui = new CharacterExperience(); ui.configure(work); ui.attempt = second; ui.completed = [{ attempt: first, responses: {} }]; ui.page = 'finish';
  assert.match(renderLegacy(ui, 'compare'), /같은 갈림길의 두 선택/);
  assert.equal(ui.configure('unknown'), false); assert.equal(ui.work, null);
});


test('rereading controls and first-person staging stay clear across branches', () => {
  const work = characterWorkFor('honggildong-v3'), ui = new CharacterExperience(); ui.configure(work);
  ui.attempt = complete(work, ['g-name', 'g-mother', 'g-share']); ui.page = 'ending';
  assert.match(ui.work.nodes[ui.attempt.state.node].location, /같은 밤 · 어머니 방/);
  assert(!renderLegacy(ui).includes('아버지 앞에서 삼켰던'));
  assert.equal(characterMoment(work, ui.attempt, 'honggildong-name').action, 'g-name');
  const history = renderLegacy(ui, 'resources');
  assert(history.indexOf('지금은 어머니께') < history.indexOf('마당을 떠나 어머니 방'));
  assert(history.indexOf('마당을 떠나 어머니 방') < history.indexOf('이 밤에 어찌 왔느냐'));
  ui.page = 'original';
  // N2: three short pages belong to the same continuous passage, not three mandatory topics.
  assert.match(renderLegacy(ui), /data-source-page="1" data-source-pages="3"/);
  assert(!renderLegacy(ui).includes('data-character="mark"'));
  ui.page = 'finish'; ui.topic = 2;
  assert.doesNotMatch(renderLegacy(ui), /character-extra-readings" open/); // the list folds so the passage keeps the screen
  assert.match(renderLegacy(ui, 'resources'), /지금 읽는 대목: /);
  assert.match(renderLegacy(ui), /원작에서는 다른 날/);
  assert(!renderLegacy(ui).includes('data-character="restart"'));
  ui.configure('happy-prince-v1'); ui.page = 'original'; ui.originalIndex = 2;
  assert(!renderLegacy(ui).includes('체험 속 시장'));
  ui.configure('emperor-clothes-v1'); ui.page = 'original'; ui.originalIndex = 1;
  assert(!renderLegacy(ui).includes('체험에서는 행진 전에 옷을 확인'));
});
