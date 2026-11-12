import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const contexts = [], errors = [], results = [], captures = [];
async function page(width = 1366, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  contexts.push(context); const p = await context.newPage(); p.setDefaultTimeout(12000);
  p.on('pageerror', error => errors.push(error.message)); return p;
}
const character = (p, action) => p.locator(`[data-character="${action}"]`).click();
const palace = (p, action) => p.locator(`[data-palace="${action}"]`).click();
async function shot(p, name) {
  await p.evaluate(() => document.fonts.ready);
  const path = `${out}/${name}.png`; await p.screenshot({ path, fullPage: true });
  captures.push({ path, sha256: createHash('sha256').update(await readFile(path)).digest('hex'), capturedAt: new Date().toISOString(), url: p.url(), tool: 'Playwright / system Google Chrome headless screenshot', purpose: 'Synthetic persona task evidence; no real pupil data; not an app asset' });
}
async function run(id, fn) {
  const result = { id, status: 'pass', goal: 'met', observations: [] }; results.push(result);
  try { await fn(result); } catch (error) { result.status = 'fail'; result.goal = 'not_met'; result.error = error.stack; }
  console.log(`${id} execution=${result.status}, goal=${result.goal}`);
}
async function start(p, episode, role) {
  await p.goto(origin); await p.locator('[data-mode="solo"]').click();
  await openSoloBook(p, episode); await p.locator(`[name="role"][value="${role}"]`).check();
  await p.locator('[data-action="start-solo"]').click();
}
async function begin(p, episode, role) { await start(p, episode, role); await character(p, 'begin'); }
async function say(p, id, words) {
  await p.locator(`[name="character-action"][value="${id}"]`).check();
  if (words !== undefined) { await character(p, 'edit'); await p.locator('#character-authored').fill(words); }
  await character(p, 'commit');
}
async function finish(p, sequence) {
  for (const id of sequence) await say(p, id);
  await character(p, 'original');
  for (let n=0;n<10 && await p.locator('[data-character-page=original]').count();n++) await character(p, 'next');
  await p.locator('#character-reflection').waitFor();
}
async function disclose(p, selector) { if (!await p.locator(selector).evaluate(e => e.open)) await p.locator(`${selector} > summary`).click(); }
async function geometry(p, action) {
  const control = p.locator(action); await control.scrollIntoViewIfNeeded();
  return control.evaluate(el => {
    const box = el.getBoundingClientRect(), pane = document.querySelector('#experience');
    return { width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), scroll: pane.scrollHeight - pane.clientHeight, buttonHeight: box.height, buttonVisible: el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)) };
  });
}
let teacher, members = [], code;
try {
  await run('G5-01', async r => {
    const p = await page(820, 1180); await start(p, 'palace-draft-v4', 'rabbit');
    await p.locator('[data-palace-page="opening"]').waitFor();
    await palace(p, 'opening-next'); assert((await p.locator('.palace-status').innerText()).includes('나 · 토끼'));
    assert(await p.locator('[data-palace="commit"]').isDisabled());
    await p.locator('[name="palace-action"][value="protest"]').check(); await palace(p, 'commit'); await palace(p, 'enter');
    r.observations.push({ firstDialogue: await p.locator('.palace-dialogue').innerText(), choices: await p.locator('[name="palace-action"]').count() });
    for (const action of ['claim', 'persist', 'escort']) { await p.locator(`[name="palace-action"][value="${action}"]`).check(); await palace(p, 'commit'); }
    await palace(p, 'original');
    let passages = 0; while (await p.locator('[data-palace="original-next"]').count()) { passages++; await palace(p, 'original-next'); }
    await p.locator('#palace-reflection').fill('토끼는 간이 없다는 말을 분명하게 해서 용왕을 설득하려 한 것 같다.');
    r.observations.push({ requiredPassages: passages, visibleCharactersAtReflection: (await p.locator('#experience').innerText()).length });
    assert.equal(await p.locator('[data-correct], [data-score]').count(), 0); await shot(p, 'g5-tokki-finish');
  });
  await run('G5-02', async r => {
    const p = await page(390, 844); await begin(p, 'everlasting-shirt-v1', 'shirt-changnam');
    await p.locator('[name="character-action"][value="s-private"]').check();
    await p.getByRole('button', { name: '설정', exact: true }).click();
    await p.locator('#text-size').focus(); await p.keyboard.press('End');
    await p.locator('#line-spacing').selectOption('wide'); await p.locator('#reading-background').selectOption('contrast');
    await p.locator('[data-setting-page="screen"]').click(); await p.locator('#motion-preference').selectOption('reduce');
    await p.getByRole('button', { name: '이대로 읽기', exact: true }).click();
    assert(await p.locator('[value="s-private"]').isChecked());
    const layout = await geometry(p, '[data-character="commit"]'); assert(layout.horizontal <= 1); assert(layout.buttonVisible);
    r.observations.push({ layout, settings: await p.evaluate(() => ({ scale: document.querySelector('#text-size').value, contrast: document.documentElement.dataset.contrast, spacing: document.documentElement.dataset.spacing })) });
    await shot(p, 'g5-mobile-readable'); await character(p, 'commit'); await p.locator('[value="s-private-short"]').waitFor();
  });
  await run('G5-03', async r => {
    const p = await page(); await begin(p, 'honggildong-v3', 'gildong');
    const first = { url: new URL(p.url()).hash, firstPersonStage: await p.locator('.character-stage').count(), choices: await p.locator('[name="character-action"]').count() };
    await start(p, 'honggildong-v3', 'father'); await p.locator('.scene-reading').waitFor();
    const other = { url: new URL(p.url()).hash, firstPersonStage: await p.locator('.character-stage').count(), manualChoices: await p.locator('[name="choice"]').count(), programAction: await p.locator('[data-action="program"]').count(), text: await p.locator('.scene-reading').innerText() };
    r.goal = 'gap'; r.observations.push({ first, other, finding: '대표와 다른 역할은 서로 다른 체험/진행 형식이다. 역할 선택 단계의 차이 안내를 실제 학생에게 확인할 필요.' }); await shot(p, 'g5-other-role');
  });
  await run('G5-04', async r => {
    const p = await page(); const dialogs = []; p.on('dialog', async d => { dialogs.push(d.type()); await d.accept(); });
    const enter = async () => { await begin(p, 'honggildong-v3', 'gildong'); await finish(p, ['g-name', 'g-why', 'g-quiet']); await p.locator('#character-reflection').fill('새로고침하기 전 내 생각'); };
    // N1: re-entry asks first; earlier writing appears only after choosing to continue.
    const reopen = async marker => {
      await p.locator('[data-character-page="choose"]').waitFor();
      const hiddenBeforeChoice = !(await p.locator('#experience').innerText()).includes(marker);
      await p.locator('[data-record-action="resume"]').click();
      return { page: await p.locator('.character-work').getAttribute('data-character-page'), hiddenBeforeChoice, textRetained: await p.locator('#character-reflection').inputValue() === marker, dialogs: [...dialogs] };
    };
    await enter(); await p.reload();
    const afterReload = await reopen('새로고침하기 전 내 생각');
    await p.locator('#character-reflection').fill('책장으로 나가기 전 내 생각'); await p.locator('.chapter-nav a[href="#solo"]').click();
    await openSoloBook(p, 'honggildong-v3'); await p.locator('[data-action="start-solo"]').click();
    const afterExit = await reopen('책장으로 나가기 전 내 생각');
    r.goal = [afterReload, afterExit].every(item => item.textRetained && item.hiddenBeforeChoice) ? 'met' : 'gap'; r.observations.push({ afterReload, afterExit }); await shot(p, 'g5-reload-resume');
  });
  await run('G6-01', async r => {
    const p = await page(); await begin(p, 'emperor-clothes-v1', 'emperor-minister');
    await p.locator('[value="e-praise"]').check(); await character(p, 'edit');
    const contract = await p.locator('#character-rule').innerText();
    await p.locator('#character-authored').fill('제 눈에는 옷감이 보이지 않습니다.'); await shot(p, 'g6-authored-before'); await character(p, 'commit');
    const actual = { contract, ownSpeech: await p.locator('.palace-my-line').innerText(), response: await p.locator('.palace-utterance').innerText() };
    assert(actual.ownSpeech.includes('제 눈에는 옷감이 보이지')); assert(actual.response.includes('알아보시는군요'));
    r.goal = 'gap'; r.observations.push({ ...actual, finding: '뜻을 따른다는 안내는 있지만, 반대 뜻 문장을 써도 기존 뜻대로 반응한다. 자유 작성의 인식과 어긋날 가능성은 실제 학생 검증 대상.' }); await shot(p, 'g6-authored-after');
  });
  await run('G6-02', async r => {
    const p = await page(); const sequence = ['s-private', 's-private-fire', 's-keep'];
    await begin(p, 'everlasting-shirt-v1', 'shirt-changnam'); await finish(p, sequence); await p.locator('#character-reflection').fill('첫 번째 생각을 유지한다.');
    await disclose(p, '.palace-retry'); await character(p, 'retry'); await finish(p, sequence);
    assert.equal(await p.locator('.palace-retry-comparison').count(), 0); await p.locator('#character-reflection').fill('다시 해도 같은 뜻을 고른다.');
    await disclose(p, '.palace-retry'); await character(p, 'retry'); await finish(p, ['s-joke', 's-boundary']);
    await disclose(p, '.palace-retry-comparison'); const pair = await p.locator('.palace-retry-comparison').innerText();
    await disclose(p, '.palace-reference-tools'); await disclose(p, '.palace-past'); assert((await p.locator('.palace-past').innerText()).includes('첫 번째 생각을 유지한다.'));
    await p.locator('#character-reflection').fill('다른 말도 사정을 드러내지 않는 방법이다.');
    await p.locator('.palace-retry-comparison [data-character="reread"]').click(); await character(p, 'return');
    assert.equal(await p.locator('#character-reflection').inputValue(), '다른 말도 사정을 드러내지 않는 방법이다.');
    r.observations.push({ identicalRetry: '비교 없음', changedRetry: pair, previousWriting: '유지', rereading: '보존' }); await shot(p, 'g6-retry');
  });
  await run('G6-03', async r => {
    const p = await page(); await begin(p, 'happy-prince-v1', 'prince-statue'); await finish(p, ['p-time', 'p-night', 'p-stay']);
    assert.equal(await p.locator('.character-extra-readings').evaluate(e => e.open), false);
    await disclose(p, '.character-extra-readings'); await p.locator('[data-character="topic"][data-topic="2"]').click();
    const text = await p.locator('.palace-compare-grid').innerText(); assert(text.includes('체험보다 뒤')); assert(text.includes('이 대목의 사건을 겪지 않았어요'));
    await p.locator('#character-reflection').fill('교수가 쓸모없다고 한 말에 동의하지 않는다.'); await character(p, 'reread'); await character(p, 'return');
    assert.equal(await p.locator('#character-reflection').inputValue(), '교수가 쓸모없다고 한 말에 동의하지 않는다.');
    r.observations.push({ originalAndExperience: text, optionalReadingsOpenAfterChoice: await p.locator('.character-extra-readings').evaluate(e => e.open) }); await shot(p, 'g6-later-original');
  });
  await run('G6-04', async r => {
    const p = await page(); await begin(p, 'honggildong-v3', 'gildong'); await finish(p, ['g-hard', 'g-hear', 'g-quiet']);
    await p.locator('#character-reflection').fill('제출하고 다음 시간에 읽고 싶은 생각.');
    await p.locator('[data-record-action="finish-activity"]').click();
    await p.locator('[data-character-page="done"]').waitFor();
    const ready=p.waitForEvent('download'); await p.locator('[data-record-action="download-text"]').click();
    const downloaded=await readFile(await (await ready).path(),'utf8');assert(downloaded.includes('제출하고 다음 시간에 읽고 싶은 생각.'));
    await p.locator('[data-record-action="open-record"]').click();await p.locator('article.experience-record').waitFor();
    assert((await p.locator('article.experience-record').innerText()).includes('제출하고 다음 시간에 읽고 싶은 생각.'));
    await p.reload();await p.locator('article.experience-record').waitFor();
    assert((await p.locator('article.experience-record').innerText()).includes('제출하고 다음 시간에 읽고 싶은 생각.'));
    await p.goto(origin+'/#records');await p.locator('.record-item[data-record-kind="experience"]').waitFor();
    r.goal = 'met'; r.observations.push({finished:true,downloadedOwnThought:true,recordReadableAfterReload:true,listed:true});await shot(p,'g6-finish-record');
  });
  await run('T-01', async r => {
    teacher = await page(1366, 900); await teacher.goto(origin);
    const direct = await teacher.locator('a[href="classroom.html"]:visible').count();
    await teacher.locator('[data-class-entry]').click();await teacher.locator('.class-entry-footer a[href="#group"]').click(); await teacher.locator('.class-entry-links a[href="classroom.html"]').click();
    await teacher.locator('#teacher-create').waitFor(); r.observations.push({ landingVisibleDirectTeacherLinks: direct, path: '멀티플레이 → 선생님 · 수업 열기', actionClicks: 2 }); await shot(teacher, 'teacher-entry');
  });
  await run('T-03', async r => {
    if (!teacher || !await teacher.locator('#teacher-create').count()) { teacher = await page(); await teacher.goto(`${origin}/classroom.html`); }
    await teacher.locator('[name="episode"][value="honggildong-v3"]').check(); await teacher.locator('#teacher-groups').fill('2'); await teacher.locator('#teacher-groups').press('Tab');
    await teacher.getByRole('button', { name: '수업 열기' }).click(); code = (await teacher.locator('.join-code').innerText()).trim();
    async function join(name) { const p = await page(820, 1180); await p.goto(`${origin}/#class:${code}`); await p.getByRole('button', { name: '수업 찾기', exact: true }).click(); await p.locator('#class-name').fill(name); await p.locator('#class-group').selectOption('1'); await p.getByRole('button', { name: '참가', exact: true }).click(); await p.locator('[data-command="ready"]').click(); return p; }
    for (let i = 0; i < 3; i++) members.push(await join(`시나리오학생${i + 1}`));
    await teacher.waitForFunction(() => document.querySelector('.class-group')?.textContent.includes('3'));
    const three = { startDisabled: await teacher.locator('[data-class-command="start"]').isDisabled(), groupText: await teacher.locator('.class-group').first().innerText() };
    members.push(await join('시나리오학생4'));
    await teacher.locator('[data-class-command="start"]:not(:disabled)').waitFor(); await teacher.locator('[data-class-command="start"]').click();
    await members[0].locator('[name="discussion-choice"]').first().waitFor();
    const four = await teacher.locator('.class-group').first().innerText();
    r.goal = three.startDisabled ? 'gap' : 'met'; r.observations.push({ three, four, finding: '4명 고정 규칙대로 3명은 시작 불가. 결석·지각·3인 모둠을 위한 교실 운영 방안은 별도 설계 필요.' }); await shot(teacher, 'teacher-three-and-four');
  });
  await run('G5-05', async r => {
    assert(code); const p = await page(390, 844); await p.goto(`${origin}/#class`);
    await p.locator('#class-code-input').fill(code === '000000' ? '999999' : '000000'); await p.getByRole('button', { name: '수업 찾기', exact: true }).click(); await p.locator('[role="alert"]').first().waitFor();
    const error = await p.locator('[role="alert"]').first().innerText();
    await p.locator('#class-code-input').fill(code); await p.getByRole('button', { name: '수업 찾기', exact: true }).click();
    assert(await p.locator('#class-group option[value="1"]').isDisabled()); await p.locator('#class-name').fill('다섯번째학생'); await p.locator('#class-group').selectOption('2'); await p.getByRole('button', { name: '참가', exact: true }).click();
    await p.locator('[data-command="ready"]').waitFor(); r.observations.push({ wrongCodeMessage: error, fullGroupDisabled: true, otherGroupJoin: 'success' }); await shot(p, 'student-class-entry-recovered');
  });
  await run('T-06', async r => {
    assert(members[0]); const p = await page(820, 1180); await begin(p, 'honggildong-v3', 'gildong');
    const solo = { choices: await p.locator('[name="character-action"]').count(), stageImages: await p.locator('.character-stage').count(), text: await p.locator('#experience').innerText() };
    const classroom = { choices: await members[0].locator('[name="discussion-choice"]').count(), stageImages: await members[0].locator('.character-stage').count(), text: await members[0].locator('#experience').innerText() };
    r.goal = 'gap'; r.observations.push({ solo, classroom, finding: '동일 작품/인물이어도 대표 싱글 대화와 기본 수업 첫선택은 다른 콘텐츠·표현 흐름이다.' }); await shot(members[0], 'teacher-student-first-choice');
  });
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ date: new Date().toISOString(), method: 'Synthetic persona task walkthrough; not child/teacher participation or learning effect measurement', origin, results, errors, captures }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
process.exitCode = results.some(r => r.status === 'fail') || errors.length ? 1 : 0;
