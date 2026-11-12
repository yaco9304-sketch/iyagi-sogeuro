// Real browser journeys for the 2026-11-09 reading editions: new tokki r2 and prince v3, and resuming the saved
// r1 and v2 activities. Runs on port 0 with a memory room store. Saved-activity fixtures are built with the app's own
// classes because the previous build is no longer served; each one is checked against the recorded previous script.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { firstSpeechVisibility } from './comparison-reading-visibility.mjs';
import { ExperienceRecords, experienceStorageKey } from '../dist/experience-records.js';
import { TokkiExperience, tokkiScriptR1 } from '../dist/tokki-experience.js';
import { applyAction, enterCourt } from '../dist/tokki-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { characterWorks } from '../dist/character-experience-data.js';
import { characterChoices, speakAsCharacter } from '../dist/character-experience-engine.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT must identify the evidence folder');
await mkdir(out, { recursive: true });
const sizes = [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1366, height: 768 }];
const store = new RoomStore(), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const results = [], layouts = [], captures = [], errors = [], readable = [];
// Opening the work's pane shows the start of what was actually said, at each agreed screen. Text scale is recorded only.
async function assertOpensOnSpeech(p, tag) {
  for (const size of sizes) {
    await p.setViewportSize(size);
    await p.evaluate(() => { document.querySelector('#experience').scrollTop = 0; document.querySelector('[data-comparison-panel=source]').scrollTop = 0; });
    const seen = await firstSpeechVisibility(p); readable.push({ tag, ...size, ...seen });
    assert(seen.whole || seen.lines >= 2, `${tag} ${size.width}x${size.height}: only ${seen.lines} line(s) of the first speech show`);
  }
  await p.setViewportSize(sizes[0]);
}
const banned = /Rosenblatt|Langer|Miall|전경화|점수|오답|정답은|교훈:/;

async function context() {
  const c = await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce', hasTouch: false, acceptDownloads: true });
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); return p;
}
const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
async function seed(p, raw) { await p.goto(origin); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [experienceStorageKey, raw]); await p.reload(); await p.locator('[data-mode="solo"]').waitFor(); }
async function start(p, episode, role) {
  await p.goto(origin); await p.locator('[data-mode="solo"]').click();
  await openSoloBook(p, episode); await p.locator(`[name="role"][value="${role}"]`).check();
  await p.locator('[data-action="start-solo"]').click();
}
const palace = (p, id) => p.locator(`[data-palace="${id}"]`).click();
const character = (p, id) => p.locator(`[data-character="${id}"]`).click();
const record = (p, id) => p.locator(`[data-record-action="${id}"]`).click();
async function storedRecords(p) { return p.evaluate(k => JSON.parse(localStorage.getItem(k)).records, experienceStorageKey); }

// One reading state, at every agreed screen: nothing clipped sideways, the next control reachable and unobstructed.
async function measure(p, name, selector) {
  for (const size of sizes) for (const scale of [1, 1.25]) {
    await p.setViewportSize(size);
    await p.evaluate(s => { if (s === 1) document.documentElement.style.removeProperty('--read-scale'); else document.documentElement.style.setProperty('--read-scale', String(s)); }, scale);
    await p.evaluate(() => { document.querySelector('#experience')?.scrollTo?.(0, 0); });
    await record_(p, `${name}-${size.width}x${size.height}${scale === 1 ? '' : '-text125'}`, selector, size, scale);
  }
  await p.evaluate(() => document.documentElement.style.removeProperty('--read-scale'));
  await p.setViewportSize({ width: 1093, height: 614 }); // 1366×768 at 125% browser zoom shows this many CSS pixels
  await record_(p, `${name}-1366x768-zoom125`, selector, { width: 1093, height: 614 }, 1);
  await p.setViewportSize(sizes[0]);
}
async function record_(p, name, selector, size, scale) {
  const control = p.locator(selector).last();
  await control.scrollIntoViewIfNeeded();
  const g = await control.evaluate(el => {
    const pane = document.querySelector('#experience'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = Math.min(r.bottom - 2, r.top + r.height / 2);
    const clipped = [...document.querySelectorAll('.palace-source-text :is(p, blockquote)')].filter(node => node.scrollWidth - node.clientWidth > 1).length;
    return { horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane ? pane.scrollWidth - pane.clientWidth : 0), vertical: pane ? pane.scrollHeight - pane.clientHeight : 0, reachable: r.top >= 0 && r.bottom <= innerHeight && el.contains(document.elementFromPoint(x, y)), clipped, fontSize: parseFloat(getComputedStyle(document.querySelector('.palace-source-text [data-original-kind], .palace-source-text blockquote')).fontSize) };
  });
  layouts.push({ name, ...size, textScale: scale, ...g });
  assert(g.horizontal <= 1, `${name}: horizontal overflow ${g.horizontal}`);
  assert(g.reachable, `${name}: control reachable`);
  assert.equal(g.clipped, 0, `${name}: reading text clipped`);
  await p.evaluate(() => document.fonts.ready);
  const path = `${out}/${name}.png`;
  await p.screenshot({ path, fullPage: false });
  captures.push({ path, sha256: createHash('sha256').update(await readFile(path)).digest('hex'), url: p.url() });
}
async function run(id, fn) {
  const result = { id, status: 'pass', observations: [] }; results.push(result);
  try { await fn(result); } catch (error) { result.status = 'fail'; result.error = error.stack; }
  console.log(`${id}: ${result.status}${result.error ? ' — ' + result.error.split('\n')[0] : ''}`);
}

function r1Fixture({ ended }) {
  const storage = memory(), s = new ExperienceRecords(storage), ui = new TokkiExperience(s); ui.script = tokkiScriptR1;
  ui.attempt = enterCourt(ui.attempt);
  ui.attempt = applyAction(ui.attempt, 'claim', ui.attempt.state.revision, ended ? undefined : '내가 쓴 토끼의 말');
  if (ended) {
    ui.attempt = applyAction(ui.attempt, 'ask-turtle', ui.attempt.state.revision); ui.attempt = applyAction(ui.attempt, 'escort', ui.attempt.state.revision);
    ui.page = 'finish'; ui.topic = 'shore'; ui.responses = { shore: '구판 요약을 읽고 쓴 내 생각' };
  } else { ui.page = 'play'; ui.selected = 'ask-turtle'; ui.editing = true; ui.drafts[ui.draftKey()] = '이어 쓰던 초안'; ui.draftEdits[ui.draftKey()] = true; }
  ui.persist(); assert.equal(s.get(ui.attempt.id).script, 'tokki-palace-experience-v5#05cb3927');
  return { raw: storage.getItem(experienceStorageKey), id: ui.attempt.id };
}
function v2Fixture() {
  const work = characterWorks.find(w => w.role === 'prince-statue'), storage = memory(), s = new ExperienceRecords(storage), ui = new CharacterExperience(s);
  ui.configure(work);
  ui.attempt = speakAsCharacter(work, ui.attempt, 'p-time', '내가 직접 쓴 왕자의 말');
  ui.page = 'play'; ui.selected = characterChoices(work, ui.attempt)[0].id; ui.editing = true; ui.draft = '이어 쓰던 왕자의 초안'; ui.draftEdited = true; ui.persist();
  assert.equal(s.get(ui.attempt.id).script, 'prince-conversation-v2#aec51b80');
  return { raw: storage.getItem(experienceStorageKey), id: ui.attempt.id };
}

try {
  await run('tokki-new-solo-r2', async r => {
    const p = await context(); await start(p, 'palace-draft-v4', 'rabbit');
    await palace(p, 'opening-next'); await palace(p, 'enter');
    await p.locator('[name="palace-action"][value="claim"]').check(); await palace(p, 'commit');
    await p.locator('[name="palace-action"][value="ask-turtle"]').check(); await palace(p, 'commit');
    await p.locator('[name="palace-action"][value="escort"]').check(); await palace(p, 'edit-speech');
    await p.locator('#palace-authored').fill('자라야, 함께 가서 간을 보자.'); await palace(p, 'commit');
    await p.locator('.palace-sheet[data-palace-page="ending"]').waitFor(); await palace(p, 'original');
    await palace(p, 'original-next'); await palace(p, 'original-next');
    let text = await p.locator('.palace-original').innerText();
    assert(text.includes('3 / 4')); assert(text.includes('긴 목이 두 동강')); assert(text.includes('비지땀')); assert(text.includes('앞뒤 줄거리 요약')); assert(!/수궁으로 돌아간다|수궁으로 돌아갔다/.test(text)); assert(!banned.test(text));
    r.observations.push({ page3: text });
    await measure(p, 'tokki-r2-plea', '.palace-turns button');
    await p.reload(); await record(p, 'resume');
    assert((await p.locator('.palace-original').innerText()).includes('3 / 4'), 'reload keeps the reading page');
    await palace(p, 'original-next');
    text = await p.locator('.palace-original').innerText();
    assert(text.includes('4 / 4')); assert(text.includes('수궁 구경을 잘하고 나왔다고')); assert(text.includes('요술인 줄 몰랐더냐')); assert(text.includes('나도 네게 속아 용궁 귀신이 될 뻔했다')); assert(text.includes('원작의 말을 줄인 자리')); assert(!text.includes('앞뒤 줄거리 요약')); assert(!text.includes('이야기\n'));
    assert.equal(await p.locator('[data-original-kind="narration"]').count(), 1);
    r.observations.push({ page4: text });
    await measure(p, 'tokki-r2-reversal', '.palace-turns button');
    await palace(p, 'original-next');
    await p.locator('#palace-reflection').waitFor();
    assert.equal(await p.locator('[data-palace="topic"]').count(), 3);
    await p.locator('[data-palace="topic"][data-topic="shore"]').click();
    await p.fill('#palace-reflection', '자라가 불쌍하면서도 토끼 말이 시원했다.');
    text = await p.locator('.palace-reflection').innerText();
    assert(text.includes('요술인 줄 몰랐더냐')); assert(text.includes('남은 것이라도 달라고 매달렸다')); assert(!banned.test(text));
    await assertOpensOnSpeech(p, 'tokki-r2-compare');
    await measure(p, 'tokki-r2-compare', '#palace-reflection');
    await p.setViewportSize(sizes[2]); await p.locator('[data-comparison-panel=source] blockquote').scrollIntoViewIfNeeded();
    assert(await p.locator('[data-comparison-panel=source] blockquote').isVisible(), 'the rabbit’s words can be reached in the comparison pane'); await p.setViewportSize(sizes[0]);
    assert.equal(await p.inputValue('#palace-reflection'), '자라가 불쌍하면서도 토끼 말이 시원했다.', 'rotation keeps the writing');
    await palace(p, 'reread');
    assert((await p.locator('.palace-original').innerText()).includes('3 / 4'), 'rereading starts at the plea');
    await palace(p, 'original-next'); await palace(p, 'reading-return');
    assert.equal(await p.inputValue('#palace-reflection'), '자라가 불쌍하면서도 토끼 말이 시원했다.');
    await p.reload(); await record(p, 'resume');
    assert.equal(await p.inputValue('#palace-reflection'), '자라가 불쌍하면서도 토끼 말이 시원했다.', 'reload keeps the writing');
    await record(p, 'finish-activity');
    await p.locator('[data-palace-page="done"]').waitFor();
    const saved = (await storedRecords(p)).find(item => item.kind === 'tokki-experience');
    assert.notEqual(saved.script, 'tokki-palace-experience-v5#05cb3927'); assert.equal(saved.status, 'finished'); assert(JSON.stringify(saved.snapshot).includes('나도 네게 속아'));
    r.observations.push({ script: saved.script });
    await p.context().close();
  });

  await run('tokki-r1-resume-inprogress', async r => {
    const f = r1Fixture({ ended: false }), p = await context(); await seed(p, f.raw);
    await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'palace-draft-v4'); await p.locator('[name="role"][value="rabbit"]').check(); await p.locator('[data-action="start-solo"]').click();
    await p.locator('[data-experience-entry="choose"]').waitFor();
    assert.equal(await p.locator('[data-record-action="resume"]').count(), 1, 'an r1 activity offers resume');
    await record(p, 'resume');
    assert.equal(await p.inputValue('#palace-authored'), '이어 쓰던 초안');
    await p.fill('#palace-authored', '이어서 더 쓴 초안');
    await p.setViewportSize(sizes[1]); assert.equal(await p.inputValue('#palace-authored'), '이어서 더 쓴 초안');
    await p.reload(); await record(p, 'resume');
    assert.equal(await p.inputValue('#palace-authored'), '이어서 더 쓴 초안');
    const saved = (await storedRecords(p)).find(item => item.id === f.id);
    assert.equal(saved.script, 'tokki-palace-experience-v5#05cb3927'); assert.equal(saved.attempt.state.history[0].speech, '내가 쓴 토끼의 말');
    r.observations.push({ script: saved.script });
    await p.setViewportSize(sizes[0]);
    await start(p, 'palace-draft-v4', 'rabbit'); await p.locator('[data-experience-entry="choose"]').waitFor(); await record(p, 'start-new');
    assert.equal(await p.locator('[data-palace-page="choose"]').count(), 0, 'start-new leaves the choice screen');
    await palace(p, 'opening-next'); await palace(p, 'enter');
    await p.locator('[name="palace-action"][value="claim"]').check(); await palace(p, 'commit');
    await p.locator('[name="palace-action"][value="ask-turtle"]').check(); await palace(p, 'commit');
    await p.locator('[name="palace-action"][value="escort"]').check(); await palace(p, 'commit');
    await p.locator('.palace-sheet[data-palace-page="ending"]').waitFor(); await palace(p, 'original');
    assert((await p.locator('.palace-original').innerText()).includes('1 / 4'), 'a new start reads r2');
    await p.context().close();
  });

  await run('tokki-r1-resume-reading', async r => {
    const f = r1Fixture({ ended: true }), p = await context(); await seed(p, f.raw);
    await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'palace-draft-v4'); await p.locator('[name="role"][value="rabbit"]').check(); await p.locator('[data-action="start-solo"]').click();
    await record(p, 'resume'); await p.locator('#palace-reflection').waitFor();
    assert.equal(await p.inputValue('#palace-reflection'), '구판 요약을 읽고 쓴 내 생각');
    let text = await p.locator('.palace-reflection').innerText();
    assert(text.includes('수궁으로 돌아간다'), 'r1 keeps the summary it was read with'); assert(!text.includes('요술인 줄'));
    r.observations.push({ reflection: text.slice(0, 400) });
    await palace(p, 'reread');
    text = await p.locator('.palace-original').innerText(); assert(text.includes('3 / 3')); assert(text.includes('원작 줄거리'));
    await palace(p, 'reading-return');
    await p.fill('#palace-reflection', '구판 요약을 읽고 쓴 내 생각. 더 썼다.');
    await record(p, 'finish-activity'); await p.locator('[data-palace-page="done"]').waitFor();
    const saved = (await storedRecords(p)).find(item => item.id === f.id);
    assert.equal(saved.script, 'tokki-palace-experience-v5#05cb3927'); assert.equal(saved.responses.shore, '구판 요약을 읽고 쓴 내 생각. 더 썼다.');
    await p.context().close();
  });

  await run('prince-new-v3', async r => {
    const p = await context(); await start(p, 'happy-prince-v1', 'prince-statue');
    assert.equal(await p.locator('.character-work').getAttribute('data-character-version'), 'prince-conversation-v3');
    await character(p, 'begin');
    for (const id of ['p-time', 'p-night']) { await p.locator(`[name="character-action"][value="${id}"]`).check(); await character(p, 'commit'); }
    await p.locator('[name="character-action"][value="p-stay"]').check(); await character(p, 'edit'); await p.fill('#character-authored', '네 곁에 조금 더 있고 싶어.'); await character(p, 'commit');
    await character(p, 'original');
    for (let n = 0; n < 12 && await p.locator('[data-character-page=original]').count(); n++) await character(p, 'next');
    await p.locator('#character-reflection').waitFor();
    assert.equal(await p.locator('.character-extra-readings').evaluate(e => e.open), false, 'the extra reading stays optional');
    await p.locator('.character-extra-readings > summary').click(); await p.locator('[data-character="topic"][data-topic="2"]').click();
    await p.fill('#character-reflection', '시장과 하느님의 말이 달라서 이상했다.');
    let text = await p.locator('.palace-compare-grid').innerText();
    assert(text.includes('2 / 3쪽')); assert(text.includes('이제 아름답지 않으니 더는 쓸모가 없군.')); assert(text.includes('체험보다 뒤')); assert(!banned.test(text));
    r.observations.push({ compareFirst: text.slice(0, 500) });
    assert.equal(await p.locator('.character-extra-readings').evaluate(e => e.open), false, 'choosing a passage folds the list');
    assert((await p.locator('[data-extra-reading-current]').innerText()).includes('왕자를 두고 한 말들'));
    assert.notEqual(await p.evaluate(() => document.activeElement?.tagName), 'BODY', 'choosing from the list keeps focus on the page');
    const gap = p.locator('[data-comparison-panel=source] [data-source-note=excerpt]');
    assert.equal(await gap.count(), 1); assert.equal((await gap.innerText()), '제작진 안내 · 중간의 일부 내용은 생략했어요.');
    assert.equal(await p.locator('[data-original-kind] [data-source-note], [data-source-note][data-original-kind]').count(), 0, 'the note is not a source line');
    await assertOpensOnSpeech(p, 'prince-v3-compare');
    await p.setViewportSize(sizes[2]);
    const fold = p.locator('.palace-context-fold');
    assert.equal(await fold.evaluate(e => e.open), false);
    await fold.locator('summary').click();
    assert.equal(await fold.evaluate(e => e.open), true); assert((await fold.innerText()).includes('하느님이 천사에게 한 말'), 'the whole note can be read');
    await p.screenshot({ path: `${out}/prince-v3-context-open-1366x768.png` });
    await fold.locator('summary').click(); await p.setViewportSize(sizes[0]);
    assert.equal(await p.inputValue('#character-reflection'), '시장과 하느님의 말이 달라서 이상했다.', 'the fold keeps the writing');
    await p.locator('.character-extra-readings > summary').click(); await p.locator('[data-character="topic"][data-topic="1"]').click();
    assert.equal(await p.locator('.character-extra-readings').evaluate(e => e.open), false, 'another passage can be chosen');
    await p.locator('.character-extra-readings > summary').click(); await p.locator('[data-character="topic"][data-topic="2"]').click();
    assert((await p.locator('.palace-source-text').getAttribute('data-source-page')) === '2', 'choosing again returns to the comparison page');
    assert.equal(await p.inputValue('#character-reflection'), '시장과 하느님의 말이 달라서 이상했다.', 'changing passage keeps its writing');
    await measure(p, 'prince-v3-compare', '#character-reflection');
    await character(p, 'reread');
    for (const [n, expected] of [[1, '금이 자기들을 행복하게'], [2, '거지나 다름없군'], [3, '네가 바르게 골랐다']]) {
      text = await p.locator('.palace-original').innerText();
      assert(text.includes(`${n} / 3쪽`)); assert(text.includes(expected)); assert(!banned.test(text));
      assert(text.includes('제작진 안내 · 중간의 일부 내용은 생략했어요.'), 'the reading page says it is an excerpt');
      r.observations.push({ [`page${n}`]: text });
      await measure(p, `prince-v3-page${n}`, '.palace-turns button');
      if (n < 3) await character(p, 'next');
    }
    await p.reload(); await record(p, 'resume');
    assert((await p.locator('.palace-source-text').getAttribute('data-source-page')) === '3', 'reload keeps the page');
    await character(p, 'return');
    assert.equal(await p.inputValue('#character-reflection'), '시장과 하느님의 말이 달라서 이상했다.', 'rereading keeps the writing');
    assert.equal(await p.locator('[name="character-verdict"], [data-character="verdict"]').count(), 0);
    await record(p, 'finish-activity');
    await p.locator('[data-character-page="done"]').waitFor();
    const saved = (await storedRecords(p)).find(item => item.kind === 'character-experience');
    assert.match(saved.script, /^prince-conversation-v3#/);
    await p.context().close();
  });

  await run('prince-v2-resume', async r => {
    const f = v2Fixture(), p = await context(); await seed(p, f.raw);
    await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'happy-prince-v1'); await p.locator('[name="role"][value="prince-statue"]').check(); await p.locator('[data-action="start-solo"]').click();
    await p.locator('[data-experience-entry="choose"]').waitFor();
    assert.equal(await p.locator('[data-record-action="resume"]').count(), 1, 'a v2 activity is not read-only');
    await record(p, 'resume');
    const version = () => p.locator('.character-work').getAttribute('data-character-version');
    assert.equal(await version(), 'prince-conversation-v2'); assert.equal(await p.inputValue('#character-authored'), '이어 쓰던 왕자의 초안');
    await p.fill('#character-authored', '이어서 더 쓴 왕자의 초안');
    await p.locator('[name="character-action"]').first().check();
    await character(p, 'cancel'); await character(p, 'edit'); // each click renders, and each render configures from the route
    assert.equal(await version(), 'prince-conversation-v2', 'renders must not replace the resumed edition'); assert.equal(await p.inputValue('#character-authored'), '이어서 더 쓴 왕자의 초안');
    for (const size of sizes) { await p.setViewportSize(size); assert.equal(await p.inputValue('#character-authored'), '이어서 더 쓴 왕자의 초안'); assert.equal(await version(), 'prince-conversation-v2'); }
    await p.setViewportSize(sizes[0]);
    await p.reload(); await record(p, 'resume');
    assert.equal(await version(), 'prince-conversation-v2'); assert.equal(await p.inputValue('#character-authored'), '이어서 더 쓴 왕자의 초안');
    let saved = (await storedRecords(p)).find(item => item.id === f.id);
    assert.equal(saved.script, 'prince-conversation-v2#aec51b80'); assert.equal(saved.attempt.state.history[0].speech, '내가 직접 쓴 왕자의 말');
    assert((await p.locator('.palace-my-line').innerText()).includes('내가 직접 쓴 왕자의 말'), 'the authored line is shown again');

    await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'happy-prince-v1'); await p.locator('[name="role"][value="prince-swallow"]').check(); await p.locator('[data-action="start-solo"]').click();
    assert.equal(await version(), 'swallow-grounded-conversation-v1', 'another role is not held by the resumed edition');
    await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'happy-prince-v1'); await p.locator('[name="role"][value="prince-statue"]').check(); await p.locator('[data-action="start-solo"]').click();
    await p.locator('[data-experience-entry="choose"]').waitFor(); assert.equal(await p.locator('[data-record-action="resume"]').count(), 1, 'coming back still offers the v2 activity');
    await record(p, 'resume'); assert.equal(await version(), 'prince-conversation-v2');
    await p.locator('[data-character="cancel"]').click();
    await p.locator('[name="character-action"]').first().check(); await character(p, 'commit');
    const after = (await storedRecords(p)).find(item => item.id === f.id);
    assert.equal(after.script, 'prince-conversation-v2#aec51b80'); assert(after.attempt.state.history.length >= 2, 'the resumed activity continues');
    r.observations.push({ turns: after.attempt.state.history.length });

    await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'happy-prince-v1'); await p.locator('[name="role"][value="prince-statue"]').check(); await p.locator('[data-action="start-solo"]').click();
    await p.locator('[data-experience-entry="choose"]').waitFor(); await record(p, 'start-new');
    assert.equal(await version(), 'prince-conversation-v3', 'explicit start-new takes the current edition');
    const records = await storedRecords(p);
    assert(records.some(item => item.id === f.id && item.script === 'prince-conversation-v2#aec51b80'), 'starting anew keeps the old record');
    await p.context().close();
  });
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ results, layouts, readable, captures, errors, tool: 'Playwright / system Google Chrome headless', note: 'Chrome emulation; not a real tablet, Safari or pupil check. Saved-activity fixtures built with the app classes.' }, null, 1));
  await browser.close(); await new Promise(r => server.close(r));
}
assert.deepEqual(errors, [], 'page errors');
assert(results.every(r => r.status === 'pass'), results.filter(r => r.status !== 'pass').map(r => `${r.id}: ${r.error}`).join('\n'));
console.log('all journeys passed');
