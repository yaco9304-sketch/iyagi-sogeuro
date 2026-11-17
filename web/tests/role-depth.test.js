import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { roleDepthWorks } from '../dist/role-depth-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { episodes } from '../dist/episode-registry.js';
import { characterScript } from '../dist/character-script.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, characterMoment } from '../dist/character-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';

const baseline = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-e-role-depth/implementation/baseline.json', import.meta.url)));
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const work = role => roleDepthWorks.find(work => work.role === role);
function route(work, first, second, authored) {
  return speakAsCharacter(work, speakAsCharacter(work, createCharacterAttempt(work), first), second, authored);
}

test('new role manuscripts preserve all seven previous scripts, twelve unrelated class editions and five source episodes', () => {
  for (const w of roleWorks) {
    const old = baseline.roles.find(row => row.episode === w.episode && row.role === w.role);
    assert.equal(characterScript(w), old.script); assert.equal(hash(w), old.jsonSha256);
  }
  // The seamstress manuscript is being revised by the separate Claude review owner.
  for (const d of baseline.dialogues.filter(d => d.activityVersion !== 'seamstress-dialogue-v1')) assert.equal(dialogueDefinitions[d.activityVersion].digest, d.digest, d.activityVersion);
  for (const e of episodes) assert.equal(hash(e), baseline.episodes.find(row => row.id === e.id).jsonSha256, e.id);
  for (const next of roleDepthWorks) assert.notEqual(characterScript(next), characterScript(roleWorks.find(old => old.role === next.role)));
});

test('after rebuke Gildong remains hesitant, while a prior hearing and a prior question receive their own answers', () => {
  const w = work('father');
  const rebuked = route(w, 'hf-rule', 'hf-hear'), heard = route(w, 'hf-listen', 'hf-hear'), asked = route(w, 'hf-ask', 'hf-hear');
  // The rebuke itself is what stops him: he cannot find words that stay inside it. Not the first reply said again.
  assert.match(rebuked.state.last.text, /삼가라 하셨지요.*넘지 않고 드릴 말씀이/);
  assert(!rebuked.state.last.text.includes(rebuked.state.history[0].response));
  assert(!rebuked.state.last.text.includes('앞에 서지 말'));
  assert.match(heard.state.last.text, /들어 주셔도.*허락해 주실까요/);
  assert.match(asked.state.last.text, /부름.*말씀드려도 되는/);
  assert.equal(new Set([rebuked.state.last.text, heard.state.last.text, asked.state.last.text]).size, 3);
  assert(![rebuked, heard, asked].some(a => /호칭을 허락|아버지라 불러도/.test(a.state.last.text)));
  assert.match(route(w, 'hf-ask', 'hf-later').state.last.text, /답을 듣지 못/);
  assert.match(route(w, 'hf-listen', 'hf-end').state.last.text, /답답한 마음을 들어.*물러가/);
  // Leaving still points back to the gap the original names: what the father said and what he felt.
  assert.match(characterResult(w, route(w, 'hf-rule', 'hf-end')).text, /내가 한 말과 속에 남은 마음/);
  // The opening note leaves the motive to the narrator's own words on page 2.
  assert(!/일부러|짐작/.test(w.readings[0].context)); assert(w.readings[0].pages[1].some(p => /가엾었다.*꾸짖었다/.test(p.text)));
});

test('the emperor hears evasion that remembers his words; the weaver cannot quote a private question', () => {
  const w = work('emperor-king');
  const praised = route(w, 'ek-agree', 'ek-check'), privateQuestion = route(w, 'ek-private', 'ek-check');
  assert.match(praised.state.last.text, /아름답다 하시고 준비하라/);
  assert.match(privateQuestion.state.last.text, /들었습니다.*본 빛깔.*어렵/);
  assert(!praised.state.last.text.includes('다시 살피겠습니다'));
  // After the emperor's own delay, the courtier hides behind it rather than refusing without a reason.
  assert.match(route(w, 'ek-delay', 'ek-check').state.last.text, /폐하께서도 더 살피시겠다.*섣불리/);
  // The weaver presses rather than simply waiting: time before the procession, and the cloth shown again.
  assert.match(route(w, 'ek-delay', 'ek-wait').state.last.text, /큰 행진이 머지않았/);
  assert.match(route(w, 'ek-private', 'ek-wait').state.last.text, /빛깔과 무늬를 다시 한번 보시지요/);
  assert.equal(praised.state.end, 'questioned'); assert(!characterResult(w, praised).text.includes('아직 정하지'));
  assert.deepEqual(privateQuestion.state.history[0].listeners, ['courtier']);
  const waits = route(w, 'ek-private', 'ek-wait');
  assert.equal(waits.state.last.speaker, 'weaver'); assert(!/따로|신하|직접 무엇/.test(waits.state.last.text));
  assert.match(route(w, 'ek-agree', 'ek-wait').state.last.text, /준비하라.*이제는 정하지/);
  const continued = route(w, 'ek-delay', 'ek-go'); assert.match(continued.state.last.text, /더 살피겠다.*이제 준비/);
  assert.equal(continued.state.end, 'parade'); assert.match(characterResult(w, continued).text, /아직 작업실/);
});

test('all eighteen complete paths compare the response actually heard and preserve typed words without pretending to understand them', () => {
  let paths = 0;
  for (const w of roleDepthWorks) {
    const firsts = characterChoices(w, createCharacterAttempt(w));
    for (const first of firsts) {
      const halfway = speakAsCharacter(w, createCharacterAttempt(w), first.id);
      assert.equal(characterMoment(w, halfway, w.readings[0].passage).action, first.id);
      for (const second of characterChoices(w, halfway)) {
        const done = speakAsCharacter(w, halfway, second.id), typed = speakAsCharacter(w, halfway, second.id, '<b>내 뜻이 반대여도 자동으로 알아듣지는 않아요</b>');
        assert(characterResult(w, done)); assert.equal(done.state.history.length, 2);
        const moment = characterMoment(w, done, w.readings[0].passage);
        assert.equal(moment, done.state.history[1]); assert.equal(moment.origin.kind, 'new');
        assert.equal(typed.state.last.text, done.state.last.text); assert.equal(typed.state.history[1].speech, '<b>내 뜻이 반대여도 자동으로 알아듣지는 않아요</b>');
        const ui = new CharacterExperience(); ui.configure(w); ui.attempt = typed;
        const snapshot = ui.snapshot();
        assert(snapshot.lines.some(line => line.kind === 'reply' && line.text === moment.response));
        assert.equal(snapshot.readings[0].text, w.readings[0].reading);
        const html = renderLegacy(ui, 'comparison'); assert(html.includes(moment.response)); assert(!html.includes('undefined'));
        paths++;
      }
    }
  }
  assert.equal(paths, 18);
});

test('the situation line is labelled as the production team’s note on the first page and on a later compared page', () => {
  for (const w of roleDepthWorks) {
    const ui = new CharacterExperience(); ui.configure(w); const p = ui.passage();
    ui.sourcePage = 0; const first = renderLegacy(ui, 'source');
    assert.match(first, /<p class="palace-source-lead"><small>이 대목의 상황 · 안내<\/small> /); assert(first.includes(p.context));
    assert(!first.includes('palace-source-context')); assert.equal((first.match(/안내/g) || []).length, 1);
    // Translated lines stay outside the labelled note.
    assert(first.indexOf('palace-source-lead') < first.indexOf('data-original-kind'));
    ui.sourcePage = 1;
    assert(renderLegacy(ui, 'source').includes(p.context),'unread comparison page retains its situation');
    ui.readThrough.add(p.id);assert(!renderLegacy(ui, 'source').includes('안내'));ui.page='original';assert(!renderLegacy(ui, 'source').includes(p.context));
  }
});
