import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createExperience, enterCourt, applyAction, retryExperience } from '../dist/tokki-experience-engine.js';
import { actions } from '../dist/tokki-experience-data.js';
import { retryComparisonFor } from '../dist/tokki-retry-comparison.js';
import { TokkiExperience } from '../dist/tokki-experience.js';

function finish(attempt, sequence) {
  for (const entry of sequence) {
    const [action, words] = Array.isArray(entry) ? entry : [entry];
    const next = applyAction(attempt, action, attempt.state.revision, words);
    assert.notEqual(next, attempt, `available action ${action}`);
    attempt = next;
  }
  assert.equal(attempt.state.place, 'ended');
  return attempt;
}
const first = sequence => finish(enterCourt(createExperience()), sequence);
const again = (parent, sequence) => finish(retryExperience(parent), sequence);

test('same-context comparison selects the first different meaning and actual response, not the ending', () => {
  const parent = first(['claim', 'ask-turtle', 'escort']);
  const current = again(parent, ['help', 'search']);
  const snapshot = structuredClone({ parent, current });
  const pair = retryComparisonFor(current, parent);
  assert.equal(pair.kind, 'meaning');
  assert.equal(pair.before.speech, actions.claim.speech);
  assert.equal(pair.after.speech, actions.help.speech);
  assert.equal(pair.before.response, parent.state.history[0].response);
  assert.equal(pair.after.response, current.state.history[0].response);
  assert.deepEqual({ parent, current }, snapshot);
});

test('shared earlier turns are skipped, and the first changed turn is the only pair', () => {
  const parent = first(['claim', 'ask-turtle', 'escort']);
  const current = again(parent, ['claim', 'help', 'search']);
  const pair = retryComparisonFor(current, parent);
  assert.equal(pair.before.action, 'ask-turtle');
  assert.equal(pair.after.action, 'help');
  assert(!['escort', 'search'].includes(pair.before.action));
});

test('same meaning with different authored words retains equal reactions without pretending to parse the words', () => {
  const parent = first([['claim', '간은 산에 두었습니다.'], 'ask-turtle', 'escort']);
  const current = again(parent, [['claim', '함께 다른 약을 찾아보고 싶습니다.'], 'ask-turtle', 'escort']);
  const pair = retryComparisonFor(current, parent);
  assert.equal(pair.kind, 'wording');
  assert.equal(pair.before.gist, pair.after.gist);
  assert.equal(pair.before.response, pair.after.response);
  const ui = new TokkiExperience();
  ui.attempt = current; ui.completed = [{ attempt: parent, responses: {} }];
  assert.match(renderLegacy(ui, 'compare'), /대답은 같았어요/);
  assert.match(renderLegacy(ui, 'compare'), /data-retry-difference="(?:mode|wording)"/);
});

test('switching to writing the same words is classified separately from changing their meaning', () => {
  const parent = first(['claim', 'ask-turtle', 'escort']);
  const current = again(parent, [['claim', actions.claim.speech], 'ask-turtle', 'escort']);
  const pair = retryComparisonFor(current, parent);
  assert.equal(pair.kind, 'mode');
  assert.equal(pair.before.speech, pair.after.speech);
  assert.notEqual(pair.before.response, pair.after.response);
  const ui = new TokkiExperience(); ui.attempt = current; ui.completed = [{ attempt: parent, responses: {} }];
  assert.match(renderLegacy(ui, 'compare'), /고른 뜻에 따른 장면/);
  assert.match(renderLegacy(ui, 'compare'), /data-retry-difference="(?:mode|wording)"/);
});

test('unrelated, differently prepared, unfinished and identical attempts never produce a made-up contrast', () => {
  const parent = first(['claim', 'ask-turtle', 'escort']);
  const current = again(parent, ['help', 'search']);
  assert.equal(retryComparisonFor(current, null), null);
  assert.equal(retryComparisonFor(current, first(['help', 'search'])), null);
  assert.equal(retryComparisonFor(retryExperience(parent), parent), null);
  assert.equal(retryComparisonFor(again(parent, ['claim', 'ask-turtle', 'escort']), parent), null);
  const changed = structuredClone(current); changed.checkpoint.heard.turtle.push('inside');
  assert.equal(retryComparisonFor(changed, parent), null);
  const edition = structuredClone(current); edition.version = 'another-version';
  assert.equal(retryComparisonFor(edition, parent), null);
  const shorter = again(parent, ['claim', 'ask-turtle', 'escort']); shorter.state.history.pop();
  assert.equal(retryComparisonFor(shorter, parent), null);
});

test('the direct parent is compared after several attempts and only at the original claim passage', () => {
  const oldest = first(['claim', 'ask-turtle', 'escort']);
  const parent = again(oldest, ['help', 'search']);
  const current = again(parent, ['claim', 'ask-turtle', 'escort']);
  const ui = new TokkiExperience(); ui.attempt = current;
  ui.completed = [{ attempt: oldest, responses: {} }, { attempt: parent, responses: {} }];
  assert(renderLegacy(ui, 'compare').includes(actions.help.speech));
  ui.attempt = retryExperience(parent); ui.page = 'play'; assert(!renderLegacy(ui).includes('palace-retry-comparison'));
  ui.attempt = current;
  ui.page = 'finish'; assert(renderLegacy(ui, 'resources').includes('palace-retry-comparison'));
  for (const topic of ['doubt', 'shore']) { ui.topic = topic; assert(!renderLegacy(ui).includes('palace-retry-comparison')); }
  ui.reset(); assert(!renderLegacy(ui).includes('palace-retry-comparison'));
});

test('comparison escapes authored HTML and remains a closed optional disclosure', () => {
  const words = '<img src=x onerror=alert(1)>내 말';
  const parent = first([['claim', words], 'ask-turtle', 'escort']);
  const current = again(parent, [['claim', '다른 표현'], 'ask-turtle', 'escort']);
  const ui = new TokkiExperience(); ui.attempt = current; ui.completed = [{ attempt: parent, responses: {} }];
  const html = renderLegacy(ui, 'compare');
  assert(html.includes('&lt;img src=x'));
  assert(!html.includes('<img src=x'));
  assert(!html.includes('<details open'));
  assert.match(html, /앞서 한 말·행동과 비교하기/);
  assert.match(html, /내가 바꾼 장면 · 가상 체험/);
  ui.page='finish';assert.match(renderLegacy(ui), /data-palace="reread"/);
  assert.match(renderLegacy(ui), /장면 앞뒤 다시 읽기/);
  assert(!html.includes('재시도'));
});

test('an explicit one-turn retry only compares outcomes after an unchanged earlier conversation', () => {
  const parent = first(['claim', 'ask-turtle', 'escort']);
  const current = again(parent, ['claim', 'help', 'search']);
  current.retryFrom = 1;
  assert.equal(retryComparisonFor(current, parent)?.before.action, 'ask-turtle');
  const changedEarlier = structuredClone(current);
  changedEarlier.state.history[0].speech = '앞서 한 말도 달라진 경우';
  assert.equal(retryComparisonFor(changedEarlier, parent), null);
});
