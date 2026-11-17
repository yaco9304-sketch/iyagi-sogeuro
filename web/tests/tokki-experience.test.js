import {stageFor} from '../dist/tokki-stage.js';
import { renderLegacy, legacyStore } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createExperience, enterCourt, availableActions, applyAction, outcome, retryExperience, comparisonFor, observe, turnPrompt, legacyVersion, currentVersion } from '../dist/tokki-experience-engine.js';
import { TokkiExperience, tokkiScriptR1 } from '../dist/tokki-experience.js';

// v4 (saved records, v1 court class) lets the other-medicine proposal send the rabbit away; v5 does not (Phase K).
const editions = [[legacyVersion, 'search'], [currentVersion, 'refused']];
function run(preparation, sequence, version) {
  let a = createExperience(version);
  if (preparation) a = applyAction(a, preparation);
  a = enterCourt(a);
  for (const action of sequence) a = applyAction(a, action);
  return a;
}

test('a heard condition opens its response immediately; only an agreement or stopping ends the dialogue', () => {
  let a = run(null, ['claim']);
  assert(!availableActions(a).includes('escort'));
  a = applyAction(a, 'ask-turtle');
  assert(availableActions(a).includes('escort'));
  assert.equal(outcome(applyAction(a, 'escort')).id, 'escort');
  for (const [version, end] of editions) {
    const help = run(null, ['help'], version);
    assert.equal(help.state.knowsConcern, true);
    assert(availableActions(help).includes('search'));
    assert.equal(outcome(applyAction(help, 'search')).id, end);
  }
  assert.equal(outcome(run(null, ['claim', 'stop'])).id, 'hold');
});

test('a listener remembers the contradiction, but retracting it really allows a new proposal', () => {
  for (const [version, end] of editions) {
  const privateTalk = applyAction(createExperience(version), 'protest');
  assert.deepEqual(privateTalk.state.heard.king, []);
  assert.deepEqual(privateTalk.state.heard.turtle, ['inside']);
  const contradiction = applyAction(enterCourt(privateTalk), 'claim');
  assert.equal(contradiction.state.last.speaker, 'turtle');
  assert.equal(run(null, ['claim']).state.last.speaker, 'king');
  const explained = applyAction(contradiction, 'clarify');
  assert.equal(outcome(explained), null);
  assert(availableActions(explained).includes('search'));
  assert(explained.state.heard.turtle.includes('inside'));
  assert(explained.state.heard.turtle.includes('clarified'));
  assert.equal(outcome(applyAction(explained, 'search')).id, end);
  }
});

test('every available path is finite, has no dead ends, and can restore its court checkpoint', () => {
  const terminal = [], outcomes = new Set();
  function visit(a) {
    assert(a.state.history.length <= 9);
    assert.equal(new Set(a.state.history.map(h => h.action)).size, a.state.history.length);
    if (outcome(a)) { terminal.push(a); outcomes.add(outcome(a).id); return; }
    const choices = availableActions(a);
    assert(choices.length || a.state.place === 'foyer');
    if (a.state.place === 'foyer') visit(enterCourt(a));
    for (const choice of choices) {
      const before = structuredClone(a), next = applyAction(a, choice);
      assert.deepEqual(a, before);
      assert.equal(next.state.history.length, a.state.history.length + 1);
      visit(next);
    }
  }
  for (const [version, end] of editions) {
  terminal.length = 0; outcomes.clear();
  visit(createExperience(version));
  assert.deepEqual([...outcomes].sort(), ['escort', 'hold', end].sort());
  assert(terminal.length > 10);
  assert(new Set(terminal.map(a => a.state.history.length)).size > 1);
  for (const a of terminal) {
    assert.deepEqual(availableActions(a), []);
    assert.strictEqual(applyAction(a, 'claim'), a);
    const again = retryExperience(a);
    assert.equal(again.parentId, a.id);
    assert.notEqual(again.id, a.id);
    assert.deepEqual(again.state, a.checkpoint);
    assert.equal(again.state.agreement, null);
    assert.equal(again.state.ending, undefined);
    assert.equal(again.version, version);
  }
  }
});

test('stale submissions and hidden actions leave the conversation intact', () => {
  const a = enterCourt(createExperience()), b = applyAction(a, 'claim', a.state.revision);
  assert.strictEqual(applyAction(b, 'help', a.state.revision), b);
  assert.strictEqual(applyAction(a, 'escort'), a);
  assert.strictEqual(applyAction(a, 'protest'), a);
  assert.strictEqual(enterCourt(a), a);
  assert.strictEqual(retryExperience(a), a);
});

test('a different retry preserves the old attempt and restores character knowledge', () => {
  for (const [version, end] of editions) {
    const first = run(null, ['claim', 'ask-turtle', 'escort'], version), before = structuredClone(first);
    let second = retryExperience(first);
    assert.equal(second.state.knowsEscort, false);
    for (const action of ['help', 'search']) second = applyAction(second, action);
    assert.equal(outcome(second).id, end);
    assert.deepEqual(first, before);
  }
});

test('reflection is tied to each source passage, escaped, and never retained for the next student', () => {
  const ui = new TokkiExperience();
  ui.attempt = run(null, ['help', 'search']); ui.page = 'finish';
  ui.responses = { claim: '<script>PRIVATE</script>', doubt: '다른 대목의 생각' };
  ui.completed.push({ attempt: ui.attempt, responses: { shore: '<b>PAST_PRIVATE</b>' } });
  assert(renderLegacy(ui, 'writing').includes('&lt;script&gt;PRIVATE'));
  assert(!renderLegacy(ui).includes('<script>PRIVATE'));
  assert(renderLegacy(ui, 'resources').includes('&lt;b&gt;PAST_PRIVATE'));
  ui.topic = 'doubt';
  assert(renderLegacy(ui, 'writing').includes('다른 대목의 생각'));
  assert(!renderLegacy(ui).includes('&lt;script&gt;PRIVATE'));
  ui.reset();
  assert.deepEqual(ui.responses, {}); assert.deepEqual(ui.completed, []);
  assert(!renderLegacy(ui).includes('PRIVATE'));
});

test('a rabbit can sustain its claim after being challenged without a moral verdict', () => {
  for (const preparation of [null, 'protest']) {
    let a = run(preparation, ['claim']);
    assert(availableActions(a).includes('persist'));
    a = applyAction(a, 'persist');
    assert.equal(outcome(a), null);
    assert(availableActions(a).includes('escort'));
    assert(!availableActions(a).includes('persist'));
    assert.equal(outcome(applyAction(a, 'escort')).id, 'escort');
  }
});

test('each source moment matches the actual corresponding conversation, never a different event', () => {
  for (const [version] of editions) {
  const insist = run('protest', ['claim', 'persist', 'escort'], version);
  const retract = run('protest', ['claim', 'clarify', 'search'], version);
  const medicine = run(null, ['help', 'search'], version);
  const stop = run(null, ['claim', 'stop'], version);
  // In v5 the King refuses the other-medicine proposal, so only escort leaves for the shore.
  const stayed = version === currentVersion ? [stop, retract, medicine] : [stop];
  for (const a of [insist, retract, medicine, stop]) {
    const doubt = comparisonFor(a, 'doubt');
    if (a === medicine) { assert(!doubt.speech); assert(doubt.context.includes('말하지 않았다')); }
    else assert.equal(doubt.speech, a.state.history.find(h => h.action === 'claim').speech);
    const claim = comparisonFor(a, 'claim');
    const action = a === insist ? 'persist' : a === retract ? 'clarify' : a === medicine ? 'help' : 'claim';
    assert.equal(claim.speech, a.state.history.find(h => h.action === action).speech);
    const shore = comparisonFor(a, 'shore');
    if (stayed.includes(a)) { assert(!shore.speech); assert(shore.context.includes('용궁에 남았다')); }
    else { assert(shore.context.includes('아직 하지 않았다')); assert.equal(shore.speech, a.state.history.at(-1).speech); }
  }
  assert(comparisonFor(retract, 'doubt').response.includes('아까 내게는'));
  }
});

test('comparison is visible beside its source and summary never masquerades as a quotation', () => {
  const ui = new TokkiExperience(); ui.attempt = run(null, ['help', 'search']); ui.page = 'finish';
  assert(renderLegacy(ui).includes('<section class="palace-comparison"'));
  assert(!renderLegacy(ui).includes('<details class="palace-comparison"'));
  ui.topic = 'shore';
  assert(renderLegacy(ui).includes('요술인 줄 몰랐더냐'));
  assert(renderLegacy(ui).includes('data-original-kind="omission"'));
  assert(renderLegacy(ui).includes('palace-source-text'));
  ui.script = tokkiScriptR1; // the first reading of the shore is still a summary, labelled as one
  assert(!renderLegacy(ui).includes('<blockquote>'));
  assert(renderLegacy(ui).includes('palace-source-summary'));
  assert.equal(legacyStore(ui).getSnapshot().screen.source.summary.length>0,true);
  assert(!renderLegacy(ui).includes('달라진 말을 읽고'));
  const before = run(null, []), challenged = run('protest', ['claim']);
  assert.notEqual(observe(before), observe(challenged));
  assert(observe(challenged).includes('번갈아'));
});

test('authored words and declared meaning stay separate through reactions, comparison and retry', () => {
  const words = '간은 산에 있어. 내 말을 들어 봐.';
  const before = createExperience();
  const privateTalk = applyAction(before, 'protest', before.state.revision, words);
  assert.equal(before.state.history.length, 0);
  assert.equal(privateTalk.state.history[0].speech, words);
  assert(privateTalk.state.history[0].gist.includes('몸 안'));
  let a = enterCourt(privateTalk);
  const claim = '제 간은 몸 안에 있어요.';
  a = applyAction(a, 'claim', a.state.revision, claim);
  assert.equal(a.state.suspicion, 2);
  assert(a.state.last.text.includes('앞서 전한 뜻'));
  assert(!a.state.last.text.includes('몸 안에 있다고 했잖아'));
  assert.equal(comparisonFor(a, 'doubt').speech, claim);
  assert(comparisonFor(a, 'doubt').gist.includes('산'));
  a = applyAction(a, 'clarify');
  a = applyAction(a, 'search');
  assert.equal(outcome(a).id, 'refused');
  const retry = retryExperience(a);
  assert.equal(retry.state.history[0].speech, words);
  assert.equal(retry.state.history[0].place, 'foyer');
  const ui = new TokkiExperience(); ui.attempt = a; ui.page = 'finish';
  assert(renderLegacy(ui, 'resources').includes(words));
  ui.completed.push({ attempt: a, responses: {}, marked: null }); ui.attempt = retry;
  assert(renderLegacy(ui, 'resources').includes(claim));
});

test('authored input rejects empty, non-string, excessive and stale submissions without fallback', () => {
  const a = createExperience();
  for (const bad of ['', '  \n ', null, 42, {}, '가'.repeat(101)]) assert.strictEqual(applyAction(a, 'protest', 0, bad), a);
  const exact = ' 가\n'.repeat(30);
  assert.equal(applyAction(a, 'protest', 0, exact).state.history[0].speech, exact);
  assert.strictEqual(applyAction(a, 'protest', -1, '내 말'), a);
  assert.strictEqual(applyAction(a, 'claim', 0, '내 말'), a);
});

test('student HTML is text in editor, history, comparison and earlier attempts', () => {
  const payload = '</textarea><img src=x onerror=alert(1)>';
  const ui = new TokkiExperience();
  ui.attempt = enterCourt(createExperience());
  ui.selected = 'claim'; ui.editing = true; ui.page = 'play'; ui.drafts[ui.draftKey()] = payload;
  assert(renderLegacy(ui, 'actions').includes('&lt;/textarea&gt;&lt;img'));
  assert(!renderLegacy(ui, ui.editing ? 'actions' : 'view').includes('<img src=x'));
  ui.attempt = applyAction(ui.attempt, 'claim', ui.attempt.state.revision, payload); ui.editing = false;
  ui.page = 'finish'; ui.topic = 'doubt';
  assert(renderLegacy(ui).includes('&lt;img src=x'));
  assert(!renderLegacy(ui, ui.editing ? 'actions' : 'view').includes('<img src=x'));
});

test('situations show private conversation, full court, and only actual departure agreements', () => {
  const ui = new TokkiExperience(); ui.page = 'play';
  assert(stageFor(ui.attempt, ui.page).place === 'foyer');
  ui.attempt = enterCourt(ui.attempt);
  assert(stageFor(ui.attempt, ui.page).place === 'court');
  ui.attempt = run(null, ['claim', 'stop']); ui.page = 'ending';
  assert(stageFor(ui.attempt, ui.page).place === 'court');
  assert(stageFor(ui.attempt, ui.page).place !== 'departure');
  // v5: the King refuses the other medicine, so the ending stays in the court.
  ui.attempt = run(null, ['help', 'search']);
  assert(stageFor(ui.attempt, ui.page).place === 'court');
  assert(stageFor(ui.attempt, ui.page).place !== 'departure');
  // A saved v4 attempt keeps its own departure ending.
  ui.attempt = run(null, ['help', 'search'], legacyVersion);
  assert(stageFor(ui.attempt, ui.page).place === 'departure');
});


test('the current reply drives the question, including a changed proposal and a fresh retry', () => {
  let a = run('protest', []);
  assert.equal(turnPrompt(a).key, 'court-start');
  a = applyAction(a, 'claim');
  assert.equal(turnPrompt(a).key, 'contradiction');
  assert.equal(turnPrompt(a).title, '자라가 내 앞말을 꺼낸다.');
  const authored = applyAction(enterCourt(applyAction(createExperience(), 'protest')), 'claim', undefined, '직접 고쳐 쓴 말');
  assert.equal(turnPrompt(authored).title, '자라가 앞서 전한 뜻을 묻는다.');
  a = applyAction(a, 'persist');
  assert.match(turnPrompt(a).question, /제안/);
  const legacyHelp = applyAction(applyAction(applyAction(run('protest', [], legacyVersion), 'claim'), 'persist'), 'help');
  assert.match(turnPrompt(legacyHelp).title, /약의 효과/);
  assert.match(turnPrompt(legacyHelp).question, /걱정/);
  a = applyAction(a, 'help');
  assert.match(turnPrompt(a).title, /다른 약은 듣지 않았다/);
  assert.match(turnPrompt(a).question, /용왕의 말/);
  a = applyAction(a, 'search');
  assert.equal(turnPrompt(a), null);
  assert.equal(turnPrompt(retryExperience(a)).key, 'court-start');
  let b = run(null, ['claim']);
  b = applyAction(b, 'ask-turtle');
  assert.match(turnPrompt(b).title, /자라/);
});

test('every reachable turn offers a current prompt, and exhausted foyer choices leave no unanswered question', () => {
  const keys = new Set();
  function visit(a) {
    if(outcome(a)) { assert.equal(turnPrompt(a), null); return; }
    const before = structuredClone(a), prompt = turnPrompt(a), choices = availableActions(a);
    assert(prompt.title?.length > 0);
    assert(choices.length ? prompt.question?.length > 0 : prompt.question === null);
    assert.deepEqual(a, before);
    if(!a.state.knowsEscort) assert(!/용왕의 명|명령|태워 줘야/.test(prompt.title + prompt.question + (prompt.text || '')));
    keys.add(prompt.key);
    if(a.state.place === 'foyer') visit(enterCourt(a));
    for(const id of choices) visit(applyAction(a,id));
  }
  visit(createExperience());
  assert(keys.has('contradiction') && keys.has('clarify') && keys.has('court-ask-turtle'));
});

test('shared-intent reflection belongs to the displayed reply and keeps the original expression open to interpretation', () => {
  const ui = new TokkiExperience(); ui.page = 'finish'; ui.topic = 'claim';
  ui.attempt = run(null, ['claim','persist','escort']);
  assert.match(renderLegacy(ui, 'resources'), /같은 뜻을 고른 내 마음/);
  assert.match(renderLegacy(ui, 'resources'), /토끼가 처한 상황/);
  assert.match(renderLegacy(ui, 'resources'), /다르게 느껴도 괜찮아/);
  ui.topic = 'doubt'; assert(!renderLegacy(ui, 'resources').includes('같은 뜻을 고른 내 마음'));
  ui.topic = 'claim';ui.attempt = run(null,['claim','help','search']);
  assert(!renderLegacy(ui, 'resources').includes('같은 뜻을 고른 내 마음'));
  ui.attempt = applyAction(enterCourt(createExperience()),'claim',1,'내가 쓴 다른 말');
  assert.match(renderLegacy(ui, 'resources'), /같은 뜻을 고른 내 마음/);
  assert(!renderLegacy(ui).includes('같은 말을 고른'));
});
