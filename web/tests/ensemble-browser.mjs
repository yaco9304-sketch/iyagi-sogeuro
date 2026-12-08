import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleVersion, ensembleWorks } from '../dist/ensemble-content.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { answerEndingLens, dismissUnexpectedReactionFilms, openDecision, openSpeech, sendAction } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
const requestedScenarios = process.env.IYAGI_QA_SCENARIOS?.split(',') ?? [];
assert(out);
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation; no physical devices or student observation', works: [], solo: [], errors: [] };

async function pageFor(viewport = { width: 1024, height: 768 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await dismissUnexpectedReactionFilms(page);
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && !response.url().includes('/api/')) report.errors.push(`${response.status()} ${response.url()}`);
  });
  return page;
}
const snapshot = page => page.evaluate(async () => {
  window.qaRoom = (await import('./room-client.js')).roomClient;
  return window.qaRoom.snapshot;
});
const confirmRole = async (page, capture) => {
  const button = page.locator('[data-do=confirm-role]');
  if (!await button.count()) return false;
  assert.equal(await page.locator('.paper-interlude [data-do=confirm-role]').count(), 1);
  if (capture) await page.screenshot({ path: capture });
  await button.click();
  return true;
};

async function openOriginal(page, markAndWrite = false) {
  await page.locator('#open-reading').click();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.id === 'open-reading');
  await page.locator('#open-reading').click();
  if (markAndWrite) {
    const firstQuote = page.locator('#reading [data-source-pick]').first();
    await firstQuote.click();
    assert(await page.locator('#reading').isVisible());
    await page.getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();
    await page.waitForFunction(() => document.activeElement.id === 'reflection-title');
    return;
  }
  while (await page.locator('[data-page="1"]').isEnabled()) await page.locator('[data-page="1"]').click();
  await page.locator('#reading form button').click();
  await page.locator('[data-do=read]').click();
}

async function checkDecisionGeometry(page, id) {
  await page.evaluate(() => scrollTo(0, 0));
  const rect = await page.locator('#act button[type=submit]').boundingBox();
  assert(rect && rect.y >= 0 && rect.y + rect.height <= 768, `${id}: primary action outside tablet viewport ${JSON.stringify(rect)}`);
  assert(await page.locator('#act button[type=submit]').evaluate(button => {
    const { x, y, width, height } = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  }), 'the primary control must be reachable by touch');
  return rect.y + rect.height;
}

async function chooseSourceInline(page, option = '1', oldQuote = '') {
  await page.locator('#source-scene').selectOption(option);
  for (const source of await page.locator('.learning-source details').all()) {
    if (!await source.evaluate(element => element.open)) await source.locator('summary').click();
    for (const button of await source.locator('[data-source-pick]').all()) {
      const quote = await button.evaluate(element => document.getElementById(element.getAttribute('aria-describedby')).textContent);
      if (quote === oldQuote) continue;
      await button.click();
      await page.waitForFunction(() => document.activeElement.id === 'reflection-title');
      assert.equal(await page.locator('#reflection-evidence').textContent(), quote);
      return quote;
    }
  }
  assert.fail('linked source scene has no available quote');
}

async function writeReflection(page, index, isSolo = false, prince = false) {
  const quote = await page.locator('#reflection-evidence').count()
    ? await page.locator('#reflection-evidence').textContent() : await chooseSourceInline(page);
  const meaning = `짚은 말에서 알 수 있는 것 ${index}`;
  const thought = `내 해석 ${index}: 원작의 말과 내 행동을 견주었다.`;
  await page.locator('#reflection-meaning').fill(meaning);
  await page.locator('#reflection-text').fill(thought);
  assert(!await page.locator('.reflection-more').evaluate(element => element.open));
  await page.getByRole('button', { name: '짚은 말 바꾸기', exact: true }).click();
  if (prince) {
    const otherScene = await page.locator('#source-scene').inputValue() === '0' ? '1' : '0';
    await page.locator('#source-scene').selectOption(otherScene);
    await page.getByRole('button', { name: '짚어 둔 말로 계속 쓰기' }).click();
    assert.equal(await page.locator('#reflection-evidence').textContent(), quote);
    assert.equal(await page.locator('#reflection-meaning').inputValue(), meaning);
    assert.equal(await page.locator('#reflection-text').inputValue(), thought);
    assert.equal(await page.locator('#reflection .ending-lens').count(), await page.locator('.ending-lens').count());
    await page.getByRole('button', { name: '짚은 말 바꾸기', exact: true }).click();
  }
  const newQuote = await chooseSourceInline(page, '0', quote);
  assert.notEqual(newQuote, quote);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('#reflection-meaning').inputValue(), meaning);
  assert.equal(await page.locator('#reflection-text').inputValue(), thought);
  assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
  await answerEndingLens(page);
  await page.locator('#reflection .primary').click();
  await page.locator('#submitted-thought').waitFor();
  assert.equal(await page.locator('#submitted-thought ~ blockquote').first().textContent(), newQuote);
  await page.getByText(isSolo ? '이 기기에 보관했어요.' : '선생님에게 제출했어요.', { exact: isSolo }).waitFor();
}

try {
  const prince = 'happy-prince-v1';
  const classroomScenarios = Object.keys(ensembleWorks).map(id => ({ id, discussion: id === prince ? 'unasked' : 'work-default' }));
  for (const discussion of ['delivered', 'writer', 'last-sapphire', 'gold', 'split-nights', 'last-eye-leave']) classroomScenarios.push({ id: prince, discussion });
  classroomScenarios.push({ id: prince, discussion: 'early-departure' }, { id: 'palace-draft-v4', discussion: 'held-palace' }, { id: 'palace-draft-v4', discussion: 'both-held' });
  const alternativePaths = {
    'early-departure': ['request', 'decline', 'release', 'leave', 'city', 'tell', 'watch', 'landmark', 'remember-town', 'return', 'ask-help', 'look'],
    'held-palace': ['liver', 'quote', 'escort', 'mission', 'wait', 'hold-out', 'ask-place', 'wait'],
  };
  for (const { id, discussion } of classroomScenarios) {
    if (requestedScenarios.length && !requestedScenarios.includes(discussion)) continue;
    const captureName = discussion && !['unasked', 'work-default'].includes(discussion) ? `${id}-${discussion}` : id;
    const teacher = await pageFor({ width: 1366, height: 768 });
    await teacher.goto(`${base}/teacher.html`);
    await openTeacherTask(teacher, 'create');
    await teacher.locator('select[name=episode]').selectOption(id);
    await teacher.locator('#create button').click();
    await teacher.locator('.code').waitFor();
    const code = (await teacher.locator('.code').innerText()).trim();
    const students = [];
    for (let i = 0; i < 4; i++) {
      const page = await pageFor();
      students.push(page);
      await page.goto(`${base}/ensemble.html?class=${code}`);
      await page.locator('#nickname').fill(`학생${i + 1}`);
      await page.locator('#join button').click();
      const ready = page.locator('.paper-interlude [data-do=ready]');
      if (i === 0 && id === 'honggildong-v3') {
        await ready.waitFor();
        await page.screenshot({ path: `${out}/${captureName}-lobby.png` });
      }
      await ready.click();
    }
    await teacher.locator('[data-command=start]').click();
    await students[0].locator('#stage-title').waitFor();
    let turns = 0, roleChanges = 0, primaryBottom;
    const endings = [];
    for (let pair = 0; pair < 2; pair++) {
      const first = students[pair * 2];
      await first.locator('#stage-title').waitFor();
      let { current } = await snapshot(first);
      while (current.node !== 'end') {
        assert(++turns < 120);
        const page = students[pair * 2 + current.actor];
        await snapshot(page);
        await page.waitForFunction(revision => {
          const current = window.qaRoom.snapshot?.current;
          return current?.revision === revision && current.myTurn;
        }, current.revision);
        try {
          await page.locator('#act, [data-turn-phase=reading], [data-turn-phase=decision], [data-do=confirm-role]').first().waitFor();
        } catch (error) {
          await page.screenshot({ path: `${out}/student-turn-failed.png`, fullPage: true });
          throw new Error(JSON.stringify({ id, pair, current, body: await page.locator('body').innerText() }), { cause: error });
        }
        const captureRole = !roleChanges && id === 'honggildong-v3' ? `${out}/${captureName}-role-change.png` : undefined;
        if (await confirmRole(page, captureRole)) roleChanges++;
        await openDecision(page);
        assert.equal(current.edition, ensembleVersion);
        assert.equal(await page.locator('.choice-costs').count(), 0);
        let action;
        if (id === 'honggildong-v3') {
          if (pair === 0 && current.node === 'father') action = 'comfort';
          if (pair === 0 && current.node === 'parting') action = 'ask-shelter';
          if (pair === 0 && current.node === 'morning-gildong') action = 'stay-again';
          if (pair === 0 && current.node === 'household-gildong') action = 'mother';
          if (pair === 1 && current.node === 'parting') action = 'tell';
        }
        if (discussion === 'last-eye-leave' && current.node === 'match-departure') action = pair === 0 ? 'leave' : 'stay';
        if (discussion === 'unasked' && pair === 0) {
          if (current.node === 'ruby-request') action = 'withdraw';
          if (current.node === 'ruby-no-request') action = 'leave';
        }
        if (discussion === 'delivered') {
          if (pair === 0 && current.node === 'ruby-report') action = 'brief';
          // v11 offers the return once; the next night the prince lets the swallow go.
          if (pair === 1 && current.node === 'ruby-deliver' && !current.events.some(event => event.node === 'ruby-next-night')) action = 'return';
          if (pair === 1 && current.node === 'ruby-next-night') action = 'let-go';
        }
        if (discussion === 'writer' && pair === 1) {
          if (current.node === 'eye-answer') action = 'object';
          if (current.node === 'writer-look') action = 'wait';
          if (current.node === 'writer-return') action = 'brief';
        }
        if (discussion === 'delivered') {
          if (current.node === 'writer-prince-reply') action = 'travel';
          if (current.node === 'eye-travel-choice') action = 'leave';
        }
        if (discussion === 'writer') {
          if (pair === 0 && current.node === 'last-request') action = 'keep';
          if (pair === 1 && current.node === 'last-answer') action = 'decline';
          // v11 brings the held-back eye back the next night; letting the swallow go keeps both pairs on the writer's night.
          if (current.node === 'last-next-night') action = 'let-go';
        }
        if (discussion === 'last-sapphire' && pair === 1 && current.node === 'gold-answer') action = 'rest';
        if (discussion === 'split-nights') {
          if (pair === 0 && current.node === 'city') action = 'stay';
          if (pair === 1 && current.node === 'ruby-next-plan') action = 'leave';
        }
        if (discussion === 'gold' && pair === 1) {
          if (current.node === 'gold-observe') action = 'return';
          if (current.node === 'gold-return') action = 'brief';
        }
        if (discussion === 'both-held') {
          const path = ['liver', 'quote', 'escort', 'delay', 'hold-out', 'ask-place', pair === 0 ? 'wait' : 'bargain'];
          action = path[current.revision];
          assert(action, current.node);
        }
        if (pair === 0 && alternativePaths[discussion]) {
          action = alternativePaths[discussion][current.revision];
          assert(action, current.node);
          const illustration = {egypt: 'prince-nile', 'prince-winter': 'prince-winter'}[current.node];
          if (illustration) {
            const art = page.locator(`img[src*="${illustration}"]`);
            await art.waitFor();
            await art.evaluate(element => element.decode());
            await page.screenshot({ path: `${out}/${captureName}-${current.node}.png` });
          }
        }
        const choice = action ? page.locator(`[name=action][value=${action}]`) : page.locator('[name=action]').first();
        await choice.check();
        if (turns === 1) {
          primaryBottom = await checkDecisionGeometry(page, id);
          await page.screenshot({ path: `${out}/${captureName}-active-tablet.png` });
          await openSpeech(page);
          await page.locator('#speech').fill('첫째 쌍의 개인 대사');
          await page.reload();
          await snapshot(page);
          await openDecision(page);
          await openSpeech(page);
          assert.equal(await page.locator('#speech').inputValue(), '첫째 쌍의 개인 대사');
          await page.keyboard.press('Escape');
          assert(await page.locator('#write-own .story-info-trigger').evaluate(button => document.activeElement === button));
          assert(await choice.isChecked());
        }
        await sendAction(page);
        await first.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision > revision, current.revision);
        ({ current } = await snapshot(first));
      }
      endings.push(current.ending?.id);
      const newEnding = first.locator('.ending-book');
      await first.locator('.ending-book, .ending-card[data-ending]').first().waitFor();
      if (await newEnding.count()) {
        await first.locator('#open-reading').click();
        await first.locator('#reading[open]').waitFor();
        await first.keyboard.press('Escape');
      }
      const common = first.locator('[data-common-original]');
      await common.locator('summary').click();
      assert(await common.locator('blockquote p').count() >= 2);
      if (pair === 0) {
        assert.equal((await snapshot(students[2])).current.node === 'end', false);
        assert.equal(await first.locator('.pair-discussion').count(), 0);
      } else {
        assert.equal(await common.locator('blockquote').textContent(),
          await students[0].locator('[data-common-original] blockquote').textContent());
      }
      await common.locator('summary').click();
    }
    if (discussion) {
      for (const [width, height] of [[1024, 768], [390, 844]]) {
        await students[0].setViewportSize({ width, height });
        const cta = students[0].locator('#open-reading');
        await cta.waitFor();
        await students[0].evaluate(() => scrollTo(0, 0));
        const box = await cta.boundingBox();
        assert(box && box.y >= 0 && box.y + box.height <= height, `ending reading action outside ${width}×${height}`);
      }
      await students[0].setViewportSize({ width: 1024, height: 768 });
    }
    const ending = students[0].locator('.ending-card[data-ending]');
    assert(await ending.isVisible());
    const expectedEnding = (await snapshot(students[0])).current.ending;
    assert.equal(await ending.locator('h2').textContent(), expectedEnding.title);
    assert.deepEqual(await ending.locator('p').allTextContents(), expectedEnding.text.split('\n\n'));
    await openOriginal(students[0], discussion === 'unasked');
    assert.equal(await students[0].locator('.learning-comparisons').count(), 0);
    if (discussion) {
      await writeReflection(students[0], 0, false, true);
      assert.equal(await students[0].locator('.pair-discussion').count(), 0);
    }
    for (const page of students.slice(1)) await openOriginal(page);
    for (const [index, page] of students.entries()) {
      if (discussion) {
        const olderPrompts = page.getByText('결말과 원작도 함께 이야기하기', {exact: true});
        if (await olderPrompts.count()) {
          await page.locator('[data-class-fork]').waitFor();
          await olderPrompts.click();
        }
        await page.locator('.pair-discussion').waitFor();
        assert.equal(await page.locator('.learning-comparisons').evaluate(element => element.open), false);
        if (index === 0) assert(await page.locator('#submitted-thought').isVisible());
      }
      await page.locator('.learning-comparisons > summary').click();
      assert.equal(await page.locator('.pair-discussion').count(), discussion ? 1 : 0);
      if (discussion) {
        assert.equal(await page.locator('.learning-comparisons > summary').textContent(), '두 쌍의 선택과 결과');
        const [witness, reading] = await page.locator('.pair-discussion li').allTextContents();
        assert.equal(await page.locator('.pair-discussion li').count(), 2);
        assert.equal(await page.locator('.learning-comparisons .critique-question').count(), 0);
        const results = page.locator('.learning-comparisons .compare');
        assert(await results.getByRole('heading', { name: '1쌍의 결과' }).isVisible());
        assert(await results.getByRole('heading', { name: '2쌍의 결과' }).isVisible());
        for (const history of await results.locator('details').all()) assert.equal(await history.evaluate(element => element.open), false);
        if (discussion === 'gold') {
          assert.match(witness, /제비는 거리에서 무엇을 보거나 들었나요\? 왕자는 제비에게 어디까지 들었나요\?/);
          assert.equal(witness.includes('제비가 거리에서 보거나 들은 일도 전해 들었어요.'), index < 2);
          assert.equal(witness.includes('금박을 나눠 준 결과만 들었어요.'), index >= 2);
          assert.match(reading, /이제 우리에게 빵이 있어!/);
          assert.match(reading, /이제 아름답지 않으니 더는 쓸모가 없군\./);
          assert.match(await results.textContent(), /금박을 나누어 주겠다고 답하고 전하기/);
          assert.doesNotMatch(await results.textContent(), /본 일을 생각하며 먼저 왕자 곁으로 돌아가기/);
        } else if (discussion === 'last-sapphire') {
          assert.match(witness, /하룻밤은 머물면서 왕자님의 심부름을 할게요\./);
          assert.match(witness, /늘 곁에 있을게요\./);
          assert.match(reading, /그렇게 들린 까닭을 이야기 속 장면을 들어/);
          assert.match(await results.textContent(), /지금은 쉬어야 한다고 답하기/);
          assert.match(await results.textContent(), /금박을 나누어 주겠다고 답하고 전하기/);
        } else if (discussion === 'writer') {
          assert.match(witness, /제비는 작가의 방에서 무엇을 보거나 들었나요\? 왕자는 제비에게 무엇을 전해 들었나요\?/);
          assert.equal(witness.includes('작가가 한 말도 전해 들었어요.'), index < 2);
          assert.equal(witness.includes('보석을 전했다는 말만 들었어요.'), index >= 2);
          assert.match(reading, /대단한 누군가가 내 글을 좋아해서 보냈나 봐\./);
          assert.match(reading, /작가는 왜 그렇게 생각했을까요\? 우리는 작가가 모르는 어떤 일을 알고 있나요\?/);
          assert.match(await results.textContent(), /작가가 한 말과 보석을 놓은 일을 함께 전하기/);
          assert.match(await results.textContent(), /이번에는 전달을 마쳤다는 말까지만 하기/);
          assert.doesNotMatch(await results.textContent(), /현장에서 들은 말은 마음에 두고/);
          assert.match(await results.textContent(), /남은 눈의 보석을 지키기/);
          assert.match(await results.textContent(), /더는 눈의 보석을 떼지 않겠다고 답하기/);
        } else if (discussion === 'delivered') {
          assert.match(witness, /제비는 아이의 방에서 무엇을 봤나요\? 왕자는 돌아온 제비에게 어떤 이야기를 들었나요\?/);
          assert.match(reading, /이상해요\. 이렇게 추운데도 몸이 아주 따뜻하게 느껴져요\./);
          // v11: both departures continue to Egypt; the labels show where each pair parted.
          assert.match(await results.textContent(), /이번 일을 마치고 떠나겠다고 말하기/);
          assert.match(await results.textContent(), /제비를 붙잡지 않고 이집트로 보내 주기/);
        } else if (discussion === 'split-nights') {
          assert.match(witness, /서로 다른 밤에서 갈라졌어요/);
          assert.match(witness, /왕자의 보석과 제비가 머문 밤/);
          assert.match(reading, /너는 이집트로 떠나야 해\./);
        } else if (discussion === 'last-eye-leave') {
          assert.match(witness, /제비가 떠날 때 왕자에게 남은 것/);
          assert.match(reading, /왕자는 이집트로 가라 하고, 제비는 늘 곁에/);
          assert.equal(await results.locator('.state-board__pair').count(), 0);
        } else if (discussion === 'early-departure') {
          assert.equal(endings[0], 'spring-return');
          assert(['grey', 'blind'].includes(endings[1]));
          assert.match(witness, /한 쌍에서는 제비가 남쪽으로 떠났어요.*이 도시에 남았어요/);
          assert.match(reading, /두 인물이 서로를 걱정하는 말이나 행동/);
          assert.match(await results.textContent(), /왕자에게 인사하고 남쪽으로 날아가기/);
        } else if (discussion === 'both-held') {
          assert.deepEqual(endings, ['held-waiting', 'held-bargain']);
          assert.match(witness, /두 쌍 모두 토끼가 용궁에 남았어요/);
          assert.doesNotMatch(witness, /육지/);
          assert.match(reading, /원작에서 자가사리/);
        } else if (discussion === 'held-palace') {
          assert.equal(endings[0], 'held-waiting');
          assert(!endings[1]?.startsWith('held-'));
          assert.match(witness, /한 쌍에서는 토끼가 용궁에 남았어요.*육지로 간 쌍/);
          assert.match(reading, /자가사리.*용왕/);
        } else if (discussion === 'work-default') {
          assert(witness.length > 10 && reading.length > 10);
          if (id === 'honggildong-v3') assert.match(witness, /한 쌍에서는 길동이 집에 남았고/);
        } else {
          assert.match(witness, /처음 루비가 나왔을 때.*내가 맡은 인물은 무엇을 보거나 들었나요/);
          assert.equal(witness.includes('우리 쌍에서 제비는 지붕 너머로 날아갔어요.'), index < 2);
          assert.match(reading, /하룻밤만 내 곁에 머물며 심부름을 해 주지 않겠니\?/);
          // v11: the swallow's departure no longer ends the story; it goes on to Egypt and spring.
          assert.match(await results.textContent(), /여행을 계속하기/);
          assert.match(await results.textContent(), /이집트/);
        }
      }
      await page.locator('.learning-comparisons > summary').click();
      if (!discussion || index !== 0) await writeReflection(page, index, false, Boolean(discussion));
    }
    for (const page of students.slice(2)) assert(!(await page.locator('body').textContent()).includes('첫째 쌍의 개인 대사'));

    await openTeacherTask(teacher, 'writing');
    await teacher.locator('[data-do=writing-load]').click();
    await teacher.getByText('학생4', { exact: false }).first().waitFor();
    assert((await teacher.locator('body').textContent()).includes('내 해석 3'));
    await students[0].screenshot({ path: `${out}/${captureName}-finish-mobile.png`, fullPage: true });
    teacher.on('dialog', dialog => dialog.accept());
    await openTeacherTask(teacher, 'monitor');
    await teacher.locator('[data-command=close]').click();
    await openTeacherTask(teacher, 'storage');
    await teacher.locator('[data-do=writing-delete]').click();
    await teacher.getByText('서버 수집 글을 지웠습니다.').waitFor();
    report.works.push({ id, ...(discussion ? { discussion } : {}), endings, turns, roleChanges, primaryBottom, authoredDraftReload: true, privateReflection: true, deletion: true });
    for (const page of [...students, teacher]) await page.context().close();
  }

  for (const id of requestedScenarios.length ? [] : Object.keys(ensembleWorks)) for (const seat of [0, 1]) {
    const page = await pageFor();
    await page.goto(`${base}/ensemble.html?solo=${id}`);
    await page.locator(`[data-seat="${seat}"]`).click();
    while (await page.locator('[data-first-reading=next]').count()) await page.locator('[data-first-reading=next]').click();
    await page.locator('[data-first-reading=start]').click();
    let turns = 0, primaryBottom, readingPosition = false;
    while (!await page.locator('.ending-overview').count()) {
      assert(++turns < 65);
      await confirmRole(page);
      if (await page.locator('[data-do=npc]').count()) {
        await page.locator('[data-do=npc]').click();
      } else {
        if (primaryBottom === undefined) {
          const next = page.getByRole('navigation', { name: '장면의 쪽 넘기기' }).getByRole('button', { name: '다음 쪽' });
          if (await next.count()) {
            await next.click();
            const readingText = await page.locator('[data-scene-passage]').textContent();
            await openDecision(page);
            await page.setViewportSize({ width: 768, height: 1024 });
            await page.getByRole('button', { name: '장면 다시 읽기', exact: true }).click();
            assert.equal(await page.locator('[data-scene-passage]').textContent(), readingText);
            await page.reload();
            await page.getByRole('button', { name: '이어하기', exact: true }).click();
            assert.equal(await page.locator('[data-scene-passage]').textContent(), readingText);
            await page.setViewportSize({ width: 1024, height: 768 });
            readingPosition = true;
          }
          await openDecision(page);
          primaryBottom = await checkDecisionGeometry(page, id);
        } else await openDecision(page);
        await page.locator('[name=action]').first().check();
        await sendAction(page);
      }
    }
    const ending = page.locator('.ending-book [data-ending], .ending-card[data-ending]').first();
    assert(await ending.isVisible());
    await openOriginal(page);
    if (id === prince) assert.doesNotMatch(await page.locator('.ending-overview').textContent(), /이 쌍/);
    await writeReflection(page, seat, true, id === prince);
    await page.reload();
    await page.getByRole('button', { name: '이어하기', exact: true }).click();
    await page.locator('#submitted-thought').waitFor();
    report.solo.push({ id, seat, turns, primaryBottom, readingPosition });
    await page.context().close();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify(report));
