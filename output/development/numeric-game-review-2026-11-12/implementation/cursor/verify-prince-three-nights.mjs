import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createPrincePrototype, princePrototypeActions, advancePrincePrototype, restorePrincePrototype,
  retryPrinceSecondNight, princePrototypeView, createPrincePrototypeSession, princePrototypeStoragePrefix,
} from '../../../../../web/experiments/prince-three-nights.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../../');
const modelDir = path.join(root, 'output/development/numeric-game-review-2026-11-12/transition-r3');
const enginePath = path.join(root, 'web/experiments/prince-three-nights.js');
const model = JSON.parse(fs.readFileSync(path.join(modelDir, 'model.json'), 'utf8'));
const paths = JSON.parse(fs.readFileSync(path.join(modelDir, 'paths.json'), 'utf8')).paths;
const stages = Object.keys(model.stages);

const checks = [];
function record(id, status, detail) {
  checks.push({ id, status, detail });
  console.log(`${status}\t${id}\t${detail}`);
}
function check(id, ok, detail) {
  record(id, ok ? 'pass' : 'fail', detail);
  return ok;
}

function memoryStorage() {
  const data = new Map();
  const calls = [];
  return {
    data, calls,
    getItem(key) { calls.push(['get', key]); return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { calls.push(['set', key]); data.set(key, value); },
  };
}

const step = (a, type, value) => advancePrincePrototype(a, {
  type, revision: a.state.revision, ...(value !== undefined ? { value } : {}),
});

const exemplars = new Map();
const invariantProblems = [];
function observe(a, label) {
  if (!exemplars.has(a.state.phase)) exemplars.set(a.state.phase, a);
  const s = a.state;
  const view = princePrototypeView(a);
  const deliveries = s.deliveries.length;
  const problems = [];
  if (s.ruby + s.eyes + deliveries !== 3) problems.push('ruby+eyes+deliveries !== 3');
  if (s.ruby < 0 || s.eyes < 0 || s.ruby > 1 || s.eyes > 2) problems.push('resource out of range');
  if (s.deliveries.length !== s.history.filter((turn) => turn.action === 'D').length) problems.push('delivery count');
  if (s.history.filter((turn) => turn.action === 'F').length > 1) problems.push('multiple F');
  if (new Set(s.history.map((turn) => turn.turnId)).size !== s.history.length) problems.push('duplicate turnId');
  if (s.history.some((turn, index) => turn.night !== index + 1 || turn.turnId !== `night-${turn.night}`)) problems.push('night sequence');
  if (s.history.some((turn) => turn.action === 'F' && turn.target !== null)) problems.push('F has target');
  if (s.history.some((turn) => turn.action !== 'F' && !['seamstress', 'writer', 'matchgirl'].includes(turn.target))) problems.push('bad target');
  if (s.deliveries.some((item) => item.gem === 'ruby' && item.night !== 1)) problems.push('ruby not night 1');
  if (s.deliveries.filter((item) => item.gem === 'ruby').length > 1) problems.push('two rubies');
  if (s.agreedNights !== a.events.filter((event) => event.type === 'request').length) problems.push('agreedNights');
  if (view.canSeeCity !== s.eyes > 0) problems.push('canSeeCity');
  if (view.originalReadingAvailable !== (s.phase === 'reading')) problems.push('reading flag');
  if (s.phase === 'closure_sighted' && view.actions.some((action) => action === 'ask_city_report' || action === 'ask_leave_for_egypt')) problems.push('blind action while sighted');
  if (s.phase === 'closure_blind' && view.actions.some((action) => action === 'ask_about_egypt' || action === 'say_goodbye')) problems.push('sighted action while blind');
  if (problems.length) invariantProblems.push({ label, phase: s.phase, problems });
}

function play(id, actions) {
  let a = createPrincePrototype(id);
  observe(a, id);
  for (const action of actions) {
    const type = typeof action === 'string' ? action : action.type;
    const value = typeof action === 'string' ? undefined : action.value;
    const before = a;
    a = step(a, type, value);
    if (a === before) {
      throw new Error(`${id} stuck at ${before.state.phase} on ${type}; legal=${princePrototypeActions(before).join(',')}`);
    }
    observe(a, `${id}:${type}`);
  }
  return a;
}

const night1Delivery = ['request', 'continue', 'continue', 'continue'];
const night2Delivery = ['request', 'continue', 'continue', 'maintain', 'confirm', 'continue', 'continue'];
const night2Withdraw = ['request', 'continue', 'continue', 'withdraw', 'continue'];
const night3FixedDelivery = ['request', 'continue', 'maintain', 'confirm', 'continue', 'continue'];
const night3FixedWithdraw = ['request', 'continue', 'withdraw', 'continue'];
const choose = (target, ...rest) => ['continue', target, ...rest];

const sequences = {
  p1: ['finish_request'],
  p2: [...night1Delivery, 'finish_request'],
  p3: [...night1Delivery, ...night2Delivery, 'finish_request'],
  p4: [...night1Delivery, ...night2Delivery, ...night3FixedDelivery],
  p5: [...night1Delivery, ...night2Delivery, ...night3FixedWithdraw],
  p6: [...night1Delivery, ...night2Withdraw, ...choose('finish_request')],
  p7: [...night1Delivery, ...night2Withdraw, ...choose('target_writer', 'request', 'continue', 'maintain', 'confirm', 'continue', 'continue')],
  p8: [...night1Delivery, ...night2Withdraw, ...choose('target_writer', 'request', 'continue', 'withdraw', 'continue')],
  p9: [...night1Delivery, ...night2Withdraw, ...choose('target_matchgirl', 'request', 'continue', 'maintain', 'confirm', 'continue', 'continue')],
  p10: [...night1Delivery, ...night2Withdraw, ...choose('target_matchgirl', 'request', 'continue', 'withdraw', 'continue')],
};

const endings = [];
try {
  for (const row of paths) {
    const atClosure = play(row.id, sequences[row.id]);
    const history = atClosure.state.history.map(({ action, night, target }) => ({ action, night, target }));
    const sameHistory = JSON.stringify(history) === JSON.stringify(row.history);
    const sameNumbers = atClosure.state.ruby === row.ruby
      && atClosure.state.eyes === row.eyes
      && atClosure.state.agreedNights === row.agreedNights;
    const sameDeliveries = JSON.stringify(atClosure.state.deliveries.map(({ gem, recipient, night }) => ({ gem, recipient, night })))
      === JSON.stringify(row.deliveries);
    const samePhase = atClosure.state.phase === row.phase;
    const sameActions = JSON.stringify([...princePrototypeActions(atClosure)].sort()) === JSON.stringify([...row.closure_actions].sort());
    check(`path-${row.id}-history-numbers-phase`, sameHistory && sameNumbers && sameDeliveries && samePhase && sameActions,
      `history ${sameHistory} numbers ${sameNumbers} deliveries ${sameDeliveries} phase ${atClosure.state.phase}/${row.phase} actions ${sameActions}`);
    check(`path-${row.id}-closure-reason-paths`, atClosure.state.closureReason === row.closureReason,
      `engine ${atClosure.state.closureReason} / paths.json ${row.closureReason}`);
    if (row.phase === 'closure_sighted') {
      const modelReason = row.history.at(-1).action === 'F' ? 'student_stop_request' : 'swallow_initiated_departure';
      check(`path-${row.id}-closure-reason-model`, atClosure.state.closureReason === modelReason,
        `engine ${atClosure.state.closureReason} / model assignment ${modelReason}`);
    } else {
      record(`path-${row.id}-blind-reason-token`, 'note',
        `phase는 closure_blind라 배정 blind_stays를 단계로 고를 수 있다. 엔진 closureReason은 ${atClosure.state.closureReason}이고 paths.json은 ${row.closureReason}이다. model.json은 이 필드 값을 정하지 않는다.`);
    }
    for (const action of row.closure_actions) {
      let done = step(atClosure, action);
      observe(done, `${row.id}:${action}`);
      done = step(done, 'read_original');
      endings.push(done);
      observe(done, `${row.id}:${action}`);
      const restored = restorePrincePrototype(JSON.parse(JSON.stringify(done)));
      check(`ending-${row.id}-${action}`,
        done.state.phase === 'reading'
          && done.state.closureAction === action
          && princePrototypeView(done).originalReadingAvailable === true
          && JSON.stringify(restored) === JSON.stringify(done)
          && done.events.filter((event) => row.closure_actions.includes(event.type)).length === 1,
        `phase ${done.state.phase} action ${done.state.closureAction} restore ${restored === null ? 'null' : 'ok'}`);
    }
  }
  check('ending-count-20', endings.length === 20, `endings ${endings.length}`);
  check('path-count-10', paths.length === 10 && Object.keys(sequences).length === 10, `paths ${paths.length}`);
} catch (error) {
  record('path-play', 'fail', error.stack || error.message);
}

check('invariants-every-visited-state', invariantProblems.length === 0,
  invariantProblems.length ? JSON.stringify(invariantProblems.slice(0, 5)) : 'no resource, target, vision, or action-set break');

check('all-16-phases-visited', stages.every((phase) => exemplars.has(phase)) && exemplars.size === stages.length,
  `visited ${[...exemplars.keys()].sort().join(',')} missing ${stages.filter((phase) => !exemplars.has(phase)).join(',') || 'none'}`);

const illegal = ['request', 'finish_request', 'continue', 'target_writer', 'target_matchgirl', 'change_target', 'maintain', 'withdraw', 'write', 'confirm', 'change_choice', 'ask_about_egypt', 'say_goodbye', 'ask_city_report', 'ask_leave_for_egypt', 'read_original', 'not_an_action'];
let staleOk = true;
let staleDetail = 'same object, resources unchanged';
for (const [phase, sample] of exemplars) {
  const before = JSON.stringify(sample);
  for (const type of illegal) {
    if (princePrototypeActions(sample).includes(type)) continue;
    const rejected = advancePrincePrototype(sample, {
      type, revision: sample.state.revision,
      ...(type === 'write' ? { value: '버려진 말' } : {}),
    });
    if (rejected !== sample || JSON.stringify(sample) !== before) {
      staleOk = false;
      staleDetail = `${phase} changed on ${type}`;
    }
  }
  const oldRev = advancePrincePrototype(sample, { type: princePrototypeActions(sample)[0] || 'continue', revision: sample.state.revision - 1 });
  const future = advancePrincePrototype(sample, { type: princePrototypeActions(sample)[0] || 'continue', revision: sample.state.revision + 1 });
  const missing = advancePrincePrototype(sample, null);
  if (oldRev !== sample || future !== sample || missing !== sample || JSON.stringify(sample) !== before) {
    staleOk = false;
    staleDetail = `${phase} accepted an old, future, or empty command`;
  }
}
check('invalid-and-stale-commands-do-not-mutate', staleOk, staleDetail);

const resumed = [];
for (const [phase, sample] of exemplars) {
  const raw = JSON.stringify(sample);
  const direct = restorePrincePrototype(JSON.parse(raw));
  const empty = memoryStorage();
  const fromEmpty = createPrincePrototypeSession(empty, JSON.parse(raw));
  const seeded = memoryStorage();
  seeded.data.set(princePrototypeStoragePrefix + sample.id, raw);
  const fromSeed = createPrincePrototypeSession(seeded, JSON.parse(raw));
  const seededBefore = JSON.stringify(fromSeed.snapshot());
  const legal = princePrototypeActions(sample).find((action) => action !== 'write');
  let stepped = true;
  if (legal) {
    const next = fromSeed.dispatch({ type: legal, revision: fromSeed.snapshot().state.revision });
    stepped = next.ok === true && fromSeed.snapshot().state.revision === sample.state.revision + 1;
  }
  const ok = direct && JSON.stringify(direct) === raw
    && JSON.stringify(fromEmpty.snapshot()) === raw
    && seededBefore === raw
    && stepped;
  resumed.push(phase);
  check(`resume-${phase}`, ok, ok ? `restore and session round-trip${legal ? ` then ${legal}` : ''}` : 'round-trip mismatch');
}
check('resume-count-16', resumed.length === 16, `resumed ${resumed.length}`);

{
  const base = play('draft-base', [...night1Delivery, ...night2Withdraw, 'continue', 'target_writer']);
  const edited = step(base, 'change_target');
  const switched = edited.state.phase === 'target_choice' && edited.state.currentTarget === null
    && edited.state.agreedNights === 2 && edited.state.history.length === 2;
  let again = play('draft-switch-live', [...night1Delivery, ...night2Withdraw, 'continue', 'target_writer', 'change_target', 'target_matchgirl', 'change_target', 'target_writer', 'request', 'continue', 'maintain']);
  const longText = '가'.repeat(2000);
  const exact = step(again, 'write', longText);
  const tooLong = advancePrincePrototype(exact, { type: 'write', revision: exact.state.revision, value: `${longText}나` });
  const notString = advancePrincePrototype(exact, { type: 'write', revision: exact.state.revision, value: 12 });
  const staleWrite = advancePrincePrototype(exact, { type: 'write', revision: exact.state.revision - 1, value: '옛말' });
  const overwritten = step(exact, 'write', '오늘은 청년에게.\n"눈"을 전해 주겠니?');
  const cleared = step(overwritten, 'change_choice');
  const withdrawn = step(cleared, 'withdraw');
  check('uncommitted-target-switch', switched && again.state.currentTarget === 'writer' && again.state.history.length === 2,
    `switch ${switched} final target ${again.state.currentTarget}`);
  check('draft-length-boundary', exact.state.draft.length === 2000 && tooLong === exact && notString === exact && staleWrite === exact && exact.state.draft === longText,
    `len ${exact.state.draft.length} reject2001 ${tooLong === exact} rejectNumber ${notString === exact}`);
  check('draft-overwrite-and-discard', overwritten.state.draft.includes('오늘은 청년에게') && cleared.state.draft === '' && cleared.state.phase === 'eye_refusal'
    && withdrawn.state.history.at(-1).action === 'K' && withdrawn.state.history.at(-1).authored === undefined
    && withdrawn.state.eyes === 2,
    `cleared ${cleared.state.draft === ''} authored ${withdrawn.state.history.at(-1).authored}`);
  const committed = play('draft-commit', [...night1Delivery, 'request', 'continue', 'continue', 'maintain', 'confirm']);
  let withLine = play('draft-line', [...night1Delivery, 'request', 'continue', 'continue', 'maintain']);
  withLine = step(withLine, 'write', '한 문장');
  withLine = step(withLine, 'write', '고쳐 쓴 문장');
  const pending = step(withLine, 'confirm');
  const returned = step(pending, 'continue');
  check('delivery-atomicity-with-draft',
    pending.state.phase === 'delivery_pending' && pending.state.eyes === 2 && pending.state.draft === '고쳐 쓴 문장' && pending.state.deliveries.length === 1
      && returned.state.phase === 'return_response' && returned.state.eyes === 1 && returned.state.draft === ''
      && returned.state.deliveries.at(-1).gem === 'eye' && returned.state.deliveries.at(-1).recipient === 'writer'
      && returned.state.history.at(-1).authored === '고쳐 쓴 문장' && returned.events.filter((event) => event.type === 'write').length === 2,
    `pendingEyes ${pending.state.eyes} returnedEyes ${returned.state.eyes} phase ${returned.state.phase}`);
  const emptyPending = step(committed, 'continue');
  check('empty-draft-still-delivers', emptyPending.state.phase === 'return_response' && emptyPending.state.deliveries.at(-1)?.recipient === 'writer' && emptyPending.state.history.at(-1).authored === undefined,
    `phase ${emptyPending.state.phase} recipient ${emptyPending.state.deliveries.at(-1)?.recipient}`);
}

{
  const rubyPending = play('atom-ruby', ['request', 'continue']);
  const rubyDone = step(rubyPending, 'continue');
  const eyePending = play('atom-last', [...night1Delivery, ...night2Delivery, ...night3FixedDelivery.slice(0, 4)]);
  const eyeDone = step(eyePending, 'continue');
  const repeated = step(eyeDone, 'continue');
  check('ruby-and-last-eye-commit-together',
    rubyPending.state.phase === 'delivery_pending' && rubyPending.state.ruby === 1 && rubyPending.state.deliveries.length === 0
      && rubyDone.state.phase === 'return_response' && rubyDone.state.ruby === 0 && rubyDone.state.deliveries[0].recipient === 'seamstress'
      && eyePending.state.eyes === 1 && princePrototypeView(eyePending).canSeeCity === true
      && eyeDone.state.phase === 'return_response' && eyeDone.state.eyes === 0 && princePrototypeView(eyeDone).canSeeCity === false
      && eyeDone.state.deliveries.length === 3
      && repeated.state.phase === 'closure_blind' && repeated.state.eyes === 0,
    `ruby ${rubyDone.state.ruby} lastEyes ${eyeDone.state.eyes} afterReturn ${repeated.state.phase}`);
}

{
  const finished = endings.find((item) => item.state.eyes === 0);
  const originalRaw = JSON.stringify(finished);
  const early = play('retry-early', night1Delivery);
  const stopped = play('retry-stopped', ['finish_request', 'say_goodbye', 'read_original']);
  const mid = play('retry-mid', [...night1Delivery, 'request', 'continue', 'continue']);
  const retry = retryPrinceSecondNight(finished, 'retry-one');
  const retryEarly = retryPrinceSecondNight(early, 'retry-early-id');
  const sameId = retryPrinceSecondNight(finished, finished.id);
  const blankId = retryPrinceSecondNight(finished, '');
  const longId = retryPrinceSecondNight(finished, 'x'.repeat(101));
  const diverged = step(step(retry, 'finish_request'), 'ask_about_egypt');
  check('retry-second-night-preserves-first-delivery',
    retry?.state.phase === 'n2_context' && retry.state.eyes === 2 && retry.state.ruby === 0
      && retry.parentId === finished.id && retry.id === 'retry-one'
      && JSON.stringify(retry.state.deliveries.map((item) => item.recipient)) === '["seamstress"]'
      && JSON.stringify(finished) === originalRaw
      && retry.events.length < finished.events.length
      && restorePrincePrototype(JSON.parse(JSON.stringify(retry)))?.id === 'retry-one',
    `phase ${retry?.state.phase} events ${retry?.events.length}/${finished.events.length}`);
  check('retry-from-mid-night-drops-later-choice',
    retryEarly?.state.phase === 'n2_context' && retryPrinceSecondNight(mid, 'retry-mid-id')?.state.phase === 'n2_context'
      && mid.state.phase === 'eye_refusal',
    `early ${retryEarly?.state.phase} mid stays ${mid.state.phase}`);
  check('retry-rejects-unreached-or-bad-id',
    retryPrinceSecondNight(stopped, 'other') === null && sameId === null && blankId === null && longId === null
      && retryPrinceSecondNight(createPrincePrototype('fresh'), 'fresh-2') === null,
    'night1 finish, same id, blank, 101 chars, and untouched start return null');
  check('retry-divergence-does-not-rewrite-original',
    diverged.state.phase === 'closure_response' && diverged.state.eyes === 2 && diverged.state.agreedNights === 1
      && JSON.stringify(finished) === originalRaw,
    `diverged eyes ${diverged.state.eyes} original eyes ${finished.state.eyes}`);
}

{
  const record = play('save-record', night1Delivery);
  const storage = memoryStorage();
  storage.data.set('iyagi-experience-records-v1', 'keep-records');
  storage.data.set('iyagi-internal-prince-three-nights-v1', 'prefix-without-id');
  storage.data.set(`${princePrototypeStoragePrefix}other-student`, 'other student');
  const session = createPrincePrototypeSession(storage, record);
  const dispatch = (type, value) => session.dispatch({
    type, revision: session.snapshot().state.revision, ...(value !== undefined ? { value } : {}),
  });
  const entered = ['request', 'continue', 'continue', 'maintain'].every((action) => dispatch(action).ok);
  const draft = dispatch('write', '실패해도 남을 말');
  const pending = dispatch('confirm');
  const before = session.snapshot();
  const rawBefore = storage.data.get(princePrototypeStoragePrefix + before.id);
  storage.setItem = () => { throw new Error('quota'); };
  const thrown = dispatch('continue');
  storage.setItem = (key, value) => { storage.calls.push(['set', key]); storage.data.set(key, value); };
  const silent = memoryStorage();
  silent.data.set(princePrototypeStoragePrefix + record.id, JSON.stringify(record));
  const silentSession = createPrincePrototypeSession(silent, record);
  silent.setItem = () => {};
  const silentResult = silentSession.dispatch({ type: 'request', revision: silentSession.snapshot().state.revision });
  const readThrows = memoryStorage();
  const readSession = createPrincePrototypeSession(readThrows, record);
  readThrows.getItem = () => { throw new Error('disk'); };
  const readResult = readSession.dispatch({ type: 'request', revision:  readSession.snapshot().state.revision });
  check('save-failure-keeps-draft-and-resources',
    entered && draft.ok && pending.ok && thrown.ok === false && thrown.reason === 'save_failed'
      && session.snapshot().state.phase === 'delivery_pending' && session.snapshot().state.draft === '실패해도 남을 말'
      && session.snapshot().state.eyes === 2 && storage.data.get(princePrototypeStoragePrefix + before.id) === rawBefore,
    `reason ${thrown.reason} phase ${session.snapshot().state.phase}`);
  check('silent-and-read-errors-are-not-success',
    silentResult.reason === 'save_failed' && silentSession.snapshot().state.phase === 'n2_context'
      && readResult.reason === 'save_failed' && readSession.snapshot().state.phase === 'n2_context',
    `silent ${silentResult.reason} read ${readResult.reason}`);
  const transformed = memoryStorage();
  const transformedSession = createPrincePrototypeSession(transformed, record);
  transformed.setItem = (key, value) => { transformed.data.set(key, `${value}\n`); };
  const transformedResult = transformedSession.dispatch({ type: 'request', revision: transformedSession.snapshot().state.revision });
  const reopened = createPrincePrototypeSession(transformed, record);
  check('transformed-write-is-not-reported-as-session-success',
    transformedResult.reason === 'save_failed' && transformedSession.snapshot().state.phase === 'n2_context'
      && reopened.snapshot().state.phase === 'acceptance',
    `session stays ${transformedSession.snapshot().state.phase}; reopened ${reopened.snapshot().state.phase}`);
  check('existing-storage-keys-unchanged',
    storage.data.get('iyagi-experience-records-v1') === 'keep-records'
      && storage.data.get('iyagi-internal-prince-three-nights-v1') === 'prefix-without-id'
      && storage.data.get(`${princePrototypeStoragePrefix}other-student`) === 'other student',
    'records, bare prefix, and other id stayed');
}

{
  const initial = createPrincePrototype('shared-session');
  const storage = memoryStorage();
  const first = createPrincePrototypeSession(storage, initial);
  const second = createPrincePrototypeSession(storage, initial);
  const setsBefore = storage.calls.filter((call) => call[0] === 'set').length;
  const wrote = first.dispatch({ type: 'request', revision: 0 });
  const blocked = second.dispatch({ type: 'finish_request', revision: 0 });
  const setsAfterBlock = storage.calls.filter((call) => call[0] === 'set').length;
  const stored = restorePrincePrototype(JSON.parse(storage.data.get(`${princePrototypeStoragePrefix}shared-session`)));
  const reloaded = createPrincePrototypeSession(storage, initial);
  const wrongRevision = second.dispatch({ type: 'continue', revision: 1 });
  check('other-session-change-does-not-overwrite',
    wrote.ok === true && blocked.reason === 'storage_changed' && JSON.stringify(second.snapshot()) === JSON.stringify(initial)
      && stored.state.phase === 'acceptance' && setsAfterBlock === setsBefore + 1
      && reloaded.snapshot().state.phase === 'acceptance'
      && wrongRevision.reason === 'invalid_or_stale_action',
    `blocked ${blocked.reason} stored ${stored.state.phase} secondStill ${second.snapshot().state.phase} wrongRev ${wrongRevision.reason}`);

  const older = memoryStorage();
  older.data.set(`${princePrototypeStoragePrefix}shared-session`, JSON.stringify(initial));
  const newerArgument = createPrincePrototypeSession(older, stored);
  check('stored-copy-wins-over-newer-argument',
    newerArgument.snapshot().state.phase === 'n1_context' && newerArgument.snapshot().state.revision === 0,
    `loaded ${newerArgument.snapshot().state.phase} rev ${newerArgument.snapshot().state.revision}`);

  const clobber = memoryStorage();
  const left = createPrincePrototypeSession(clobber, createPrincePrototype('clobber'));
  const intruder = JSON.stringify(step(createPrincePrototype('clobber'), 'finish_request'));
  clobber.setItem = (key, value) => {
    clobber.data.set(key, intruder);
    clobber.data.set(key, value);
  };
  const clobberResult = left.dispatch({ type: 'request', revision: 0 });
  record('cross-tab-clobber-is-not-atomic', 'note',
    clobberResult.ok === true && clobber.data.get(`${princePrototypeStoragePrefix}clobber`) !== intruder
      ? 'README가 말한 대로 검사와 쓰기 사이에 다른 탭의 값이 있으면 성공으로 보고하면서 그 값을 덮어쓴다. 기존 테스트는 쓰기 전에 어긋난 경우만 본다.'
      : `unexpected ok=${clobberResult.ok}`);
}

{
  const good = createPrincePrototype('bad-json');
  const storage = memoryStorage();
  storage.data.set(`${princePrototypeStoragePrefix}bad-json`, '{');
  let errorName = '';
  try { createPrincePrototypeSession(storage, good); } catch (error) { errorName = error.name; }
  const wrongId = memoryStorage();
  wrongId.data.set(`${princePrototypeStoragePrefix}bad-json`, JSON.stringify(createPrincePrototype('someone-else')));
  let wrongMessage = '';
  try { createPrincePrototypeSession(wrongId, good); } catch (error) { wrongMessage = error.message; }
  const duplicated = JSON.parse(JSON.stringify(play('dup-event', ['finish_request'])));
  duplicated.events.push(duplicated.events[0]);
  const swapped = JSON.parse(JSON.stringify(play('swap-event', night1Delivery)));
  [swapped.events[0], swapped.events[1]] = [swapped.events[1], swapped.events[0]];
  const selfParent = JSON.parse(JSON.stringify(good));
  selfParent.parentId = selfParent.id;
  const longRecord = JSON.parse(JSON.stringify(good));
  longRecord.id = 'y'.repeat(101);
  check('malformed-storage-throws-syntax-error', errorName === 'SyntaxError', `error ${errorName || 'none'}`);
  check('invalid-records-do-not-resume',
    wrongMessage === 'Invalid stored prototype'
      && restorePrincePrototype(duplicated) === null
      && restorePrincePrototype(swapped) === null
      && restorePrincePrototype(selfParent) === null
      && restorePrincePrototype(longRecord) === null
      && restorePrincePrototype({ ...good, edition: 'other' }) === null,
    `stored ${wrongMessage}`);
}

{
  let thrown = false;
  const broken = play('double-night', ['request', 'continue']);
  broken.state.history.push({ turnId: 'night-1', night: 1, action: 'F', target: null });
  try { advancePrincePrototype(broken, { type: 'continue', revision: broken.state.revision }); } catch (error) {
    thrown = error.message === 'Night already committed';
  }
  record('duplicate-turn-throws-on-tampered-history', 'note',
    thrown
      ? '합법 재입력은 revision이 같은 객체를 돌려준다. 같은 turnId를 이력에 억지로 넣은 뒤에만 advance가 Night already committed를 던지며, 그 상태는 restore로 만들어지지 않는다.'
      : 'expected throw did not happen');
}

const summary = {
  pass: checks.filter((item) => item.status === 'pass').length,
  fail: checks.filter((item) => item.status === 'fail').length,
  note: checks.filter((item) => item.status === 'note').length,
};
const engineSha = createHash('sha256').update(fs.readFileSync(enginePath)).digest('hex');
const results = {
  executed_on: '2026-11-12',
  ui_checked: false,
  product_code_modified: false,
  engine: 'web/experiments/prince-three-nights.js',
  engine_sha256: engineSha,
  model: 'output/development/numeric-game-review-2026-11-12/transition-r3/model.json',
  paths: 'output/development/numeric-game-review-2026-11-12/transition-r3/paths.json',
  summary,
  failures: checks.filter((item) => item.status === 'fail'),
  notes: checks.filter((item) => item.status === 'note'),
  checks,
};
fs.writeFileSync(path.join(here, 'results.json'), `${JSON.stringify(results, null, 2)}\n`);
console.log(`SUMMARY pass=${summary.pass} fail=${summary.fail} note=${summary.note}`);
process.exit(summary.fail > 0 ? 2 : 0);
