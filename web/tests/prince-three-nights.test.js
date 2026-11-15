import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  createPrincePrototype as createCurrentPrincePrototype, princePrototypeActions, advancePrincePrototype, restorePrincePrototype,
  retryPrinceSecondNight, princePrototypeView, createPrincePrototypeSession, princePrototypeStoragePrefix,
} from '../experiments/prince-three-nights.js';

const createPrincePrototype = (id, parent = null) => createCurrentPrincePrototype(id, parent, 'prince-three-nights-prototype-v3');
const modelURL = new URL('../../output/development/numeric-game-review-2026-11-12/transition-r3/', import.meta.url);
const expected = JSON.parse(fs.readFileSync(new URL('paths.json', modelURL))).paths;
const model = JSON.parse(fs.readFileSync(new URL('model.json', modelURL)));
const step = (a, type, value) => advancePrincePrototype(a, { type, revision: a.state.revision, ...(value !== undefined ? { value } : {}) });
const moves = (a, ...actions) => actions.reduce((state, action) => step(state, action), a);
const firstDelivery = () => moves(createPrincePrototype('original'), 'request', 'continue', 'continue', 'continue');
function completedPaths() {
  const results = [], phases = new Set();
  function visit(a) {
    phases.add(a.state.phase);
    assert.deepEqual(restorePrincePrototype(JSON.parse(JSON.stringify(a))), a);
    if (a.state.phase === 'reading') { results.push(a); return; }
    for (const action of princePrototypeActions(a).filter(x => !['write', 'change_choice', 'change_target'].includes(x))) {
      const event = { type: action, revision: a.state.revision };
      const next = advancePrincePrototype(a, event);
      assert.notEqual(next, a);
      assert.equal(advancePrincePrototype(next, event), next, 'repeated input cannot apply twice');
      assert.ok(model.stages[a.state.phase].next.includes(next.state.phase), `${a.state.phase} → ${next.state.phase}`);
      visit(next);
    }
  }
  visit(createPrincePrototype('all-paths'));
  return { results, phases };
}

test('all 10 reviewed histories and 20 closure combinations finish, with every intermediate phase restorable', () => {
  const { results, phases } = completedPaths();
  assert.equal(results.length, 20);
  assert.deepEqual([...phases].sort(), Object.keys(model.stages).sort());
  for (const row of expected) {
    const matches = results.filter(a => JSON.stringify(a.state.history.map(({ action, night, target }) => ({ action, night, target }))) === JSON.stringify(row.history));
    assert.equal(matches.length, 2, JSON.stringify(row.history));
    assert.deepEqual(matches.map(a => a.state.closureAction).sort(), [...row.closure_actions].sort());
    for (const a of matches) {
      assert.equal(a.state.closureReason, row.closureReason, row.id);
      assert.ok(model.stages[row.phase].source_assignments.includes(a.state.closureReason), 'ending resolves to an assigned manuscript');
      assert.ok(model.dialogue_assignments.some(item => item.id === a.state.closureReason), 'ending manuscript exists');
      assert.deepEqual([a.state.ruby, a.state.eyes, a.state.agreedNights], [row.ruby, row.eyes, row.agreedNights]);
      assert.deepEqual(a.state.deliveries.map(({ gem, recipient, night }) => ({ gem, recipient, night })), row.deliveries);
      assert.ok(princePrototypeView(a).originalReadingAvailable);
    }
  }
});

test('second night offers the eyes only after acceptance, with one night increment and a real withdrawal', () => {
  let a = firstDelivery();
  assert.equal(a.state.phase, 'n2_context');
  a = step(a, 'request');
  assert.equal(a.state.phase, 'acceptance');
  assert.equal(a.state.agreedNights, 2);
  a = step(a, 'continue');
  assert.equal(a.state.phase, 'n2_eye_offer');
  a = step(a, 'continue');
  assert.equal(a.state.phase, 'eye_refusal');
  a = step(a, 'withdraw');
  assert.equal(a.state.eyes, 2);
  assert.equal(a.state.agreedNights, 2);
  assert.equal(a.state.history.at(-1).action, 'K');
});

test('last-eye delivery changes vision and available closure actions in the same commit', () => {
  let a = firstDelivery();
  a = moves(a, 'request', 'continue', 'continue', 'maintain', 'confirm', 'continue', 'continue');
  a = moves(a, 'request', 'continue', 'maintain', 'confirm');
  assert.equal(a.state.phase, 'delivery_pending');
  assert.equal(princePrototypeView(a).canSeeCity, true);
  a = step(a, 'continue');
  assert.equal(a.state.phase, 'return_response');
  assert.equal(a.state.eyes, 0);
  assert.equal(a.state.deliveries.length, 3);
  assert.equal(princePrototypeView(a).canSeeCity, false);
  a = step(a, 'continue');
  assert.deepEqual(princePrototypeActions(a), ['ask_city_report', 'ask_leave_for_egypt']);
  a = step(a, 'ask_city_report');
  assert.equal(a.state.closureAction, 'ask_city_report');
  assert.equal(a.events.some(e => e.type === 'ask_leave_for_egypt'), false);
});

test('changing a target or withdrawing written speech preserves words without consuming another night', () => {
  let a = moves(firstDelivery(), 'request', 'continue', 'continue', 'withdraw', 'continue', 'continue');
  a = moves(a, 'target_writer', 'change_target');
  assert.equal(a.state.currentTarget, null);
  assert.equal(a.state.agreedNights, 2);
  a = moves(a, 'target_matchgirl', 'request', 'continue', 'maintain');
  a = step(a, 'write', '내 눈의 보석을 아이에게 전해 주겠니?');
  assert.equal(restorePrincePrototype(JSON.parse(JSON.stringify(a))).state.draft, a.state.draft);
  a = step(a, 'change_choice');
  assert.equal(a.state.phase, 'withdraw_response');
  assert.equal(a.state.draft, '');
  assert.equal(a.state.agreedNights, 3);
  assert.equal(a.state.history.at(-1).target, 'matchgirl');
  assert.equal(a.state.history.at(-1).authored, '내 눈의 보석을 아이에게 전해 주겠니?');
});

test('retrying from the second night preserves the first delivery and leaves the completed original unchanged', () => {
  const original = completedPaths().results.find(a => a.state.eyes === 0);
  const before = JSON.stringify(original);
  let retry = retryPrinceSecondNight(original, 'second-attempt');
  assert.equal(retry.parentId, original.id);
  assert.equal(retry.state.phase, 'n2_context');
  assert.equal(retry.state.eyes, 2);
  assert.deepEqual(retry.state.deliveries.map(d => d.recipient), ['seamstress']);
  retry = moves(retry, 'finish_request', 'say_goodbye', 'read_original');
  assert.equal(retry.state.agreedNights, 1);
  assert.equal(retry.state.eyes, 2);
  assert.equal(JSON.stringify(original), before);
  assert.deepEqual(restorePrincePrototype(retry), retry);
  assert.equal(retryPrinceSecondNight(createPrincePrototype(), 'other'), null);
});

function memoryStorage() {
  const data = new Map();
  return { data, fail: false, silent: false,
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { if (this.fail) throw Error('quota'); if (!this.silent) data.set(key, value); },
  };
}

test('save failure preserves phase, draft and resources; retry commits once and uses a separate storage key', () => {
  const storage = memoryStorage();
  storage.data.set('iyagi-experience-records-v1', 'existing records untouched');
  storage.data.set('iyagi-internal-prince-three-nights-v1:original', 'earlier internal prototype untouched');
  const session = createPrincePrototypeSession(storage, firstDelivery());
  const dispatch = (type, value) => session.dispatch({ type, value, revision: session.snapshot().state.revision });
  for (const action of ['request', 'continue', 'continue', 'maintain']) assert.equal(dispatch(action).ok, true);
  assert.equal(dispatch('write', '전해 줄 수 있겠니?').ok, true);
  assert.equal(dispatch('confirm').ok, true);
  const before = session.snapshot();
  const rawBefore = storage.getItem(princePrototypeStoragePrefix + before.id);
  storage.fail = true;
  assert.deepEqual(dispatch('continue'), { ok: false, reason: 'save_failed' });
  assert.deepEqual(session.snapshot(), before);
  assert.equal(storage.getItem(princePrototypeStoragePrefix + before.id), rawBefore);
  storage.fail = false;
  assert.equal(dispatch('continue').ok, true);
  assert.equal(session.snapshot().state.eyes, 1);
  assert.equal(session.snapshot().state.history.at(-1).authored, '전해 줄 수 있겠니?');
  assert.equal(session.dispatch({ type: 'continue', revision: before.state.revision }).ok, false);
  assert.deepEqual(createPrincePrototypeSession(storage, before).snapshot(), session.snapshot());
  assert.equal(storage.getItem('iyagi-experience-records-v1'), 'existing records untouched');
  assert.equal(storage.getItem('iyagi-internal-prince-three-nights-v1:original'), 'earlier internal prototype untouched');
});

test('stale sessions and storage which does not save cannot report successful progress', () => {
  const storage = memoryStorage(), initial = createPrincePrototype('shared');
  const first = createPrincePrototypeSession(storage, initial), second = createPrincePrototypeSession(storage, initial);
  assert.equal(first.dispatch({ type: 'request', revision: 0 }).ok, true);
  assert.deepEqual(second.dispatch({ type: 'finish_request', revision: 0 }), { ok: false, reason: 'storage_changed' });
  assert.deepEqual(second.snapshot(), initial);
  storage.silent = true;
  assert.deepEqual(first.dispatch({ type: 'continue', revision: 1 }), { ok: false, reason: 'save_failed' });
  assert.equal(first.snapshot().state.phase, 'acceptance');
});

test('wrong editions and corrupted states do not resume; invalid or stale actions do not mutate state', () => {
  const a = firstDelivery();
  assert.equal(restorePrincePrototype({ ...a, edition: 'prince-conversation-v3' }), null);
  assert.equal(restorePrincePrototype({ ...a, edition: 'prince-three-nights-prototype-v1' }), null);
  assert.equal(restorePrincePrototype({ ...a, state: { ...a.state, eyes: 9 } }), null);
  assert.equal(restorePrincePrototype({ ...a, events: [...a.events, a.events[0]] }), null);
  assert.equal(step(a, 'ask_city_report'), a);
  assert.equal(advancePrincePrototype(a, { type: 'request', revision: 0 }), a);
  assert.equal(restorePrincePrototype(null), null);
});


test('blank writing is not authored speech for delivery or withdrawal',()=>{
 for(const action of ['confirm','change_choice']) {
  let a=moves(firstDelivery(),'request','continue','continue','maintain');
  a=step(a,'write','  \n  ');a=step(a,action);
  if(action==='confirm')a=step(a,'continue');
  assert.equal(a.state.history.at(-1).authored,undefined);
  assert.deepEqual(restorePrincePrototype(a),a);
 }
});

test('v2 records replay their original discarded-draft contract without migration',async()=>{
 const {readFile}=await import('node:fs/promises');
 const old=JSON.parse(await readFile(new URL('./fixtures/prince-v2-withdraw.json',import.meta.url)));
 const before=JSON.stringify(old);
 assert.deepEqual(restorePrincePrototype(old),old);
 assert.equal(JSON.stringify(old),before);
 assert.equal(old.state.history.at(-1).authored,undefined);
 const next=step(old,'continue');
 assert.equal(next.edition,'prince-three-nights-prototype-v2');
 assert.deepEqual(restorePrincePrototype(next),next);
});
