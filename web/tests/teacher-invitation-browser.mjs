import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openRoomCreate } from './room-entry-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
if (out) await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://127.0.0.1:' + server.address().port;
const usingWebKit = process.env.IYAGI_BROWSER === 'webkit';
const browser = usingWebKit ? await webkit.launch() : await chromium.launch(process.env.IYAGI_CHROME ? {executablePath:process.env.IYAGI_CHROME} : {});
const errors = [];
async function open(width, height) {
  const context = await browser.newContext({viewport:{width,height},hasTouch:true,
    ...(usingWebKit ? {isMobile:true} : {permissions:['clipboard-read','clipboard-write']})});
  if (usingWebKit) await context.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {value:undefined}));
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  return page;
}
async function copiedLink(page) {
  if (!usingWebKit) return page.evaluate(() => navigator.clipboard.readText());
  const field = page.getByRole('textbox', {name:'복사할 참가 주소'});
  await field.waitFor();
  return field.inputValue();
}
try {
  for (const mode of ['classroom', 'ensemble']) {
    const single = mode === 'classroom';
    const teacher = await open(single ? 1024 : 844, single ? 768 : 390);
    await teacher.goto(origin + '/#solo');
    await teacher.getByRole('button', {name:'메뉴 모음', exact:true}).click();
    const panel = teacher.locator('#teacher-dialog');
    await panel.locator('#teacher-management').click();
    await panel.locator(`[data-teacher-mode=${mode}]`).check();
    await panel.locator(single ? '[data-class-view=before]' : '[data-teacher-view=before]').click();
    if (single) await panel.locator('[data-class-view=create]').click();
    await panel.locator(single ? '#teacher-groups' : '#dashboard-groups').fill('2');
    await panel.locator(single ? '#teacher-create button[type=submit]' : '#create button[type=submit]').click();
    const trigger = panel.getByRole('button',{name:'교실에 크게 띄우기'});
    await trigger.waitFor();
    const code = (await panel.locator('.join-code').innerText()).trim();
    const link = origin + '/index.html#class:' + code;
    await panel.getByRole('button',{name:'참가 링크 복사'}).click();
    assert.equal(await copiedLink(teacher), link);
    if (single) {
      await panel.locator('[data-class-view=prepare]').click();
    }
    const first = panel.locator('table.class-arrival tbody tr').first();
    assert.equal((await first.locator('td').allTextContents()).join('/'),'0명/0명/입장 중');
    await trigger.tap();
    const board = panel.locator('.class-invite-board[open]');
    await board.locator('img').waitFor();
    assert.equal(await board.locator('strong').innerText(), code);
    assert(!/열쇠|초안|피드백/.test(await board.innerText()));
    assert(await board.evaluate(d => d.clientWidth >= innerWidth - 2 && d.clientHeight >= innerHeight - 2 && d.scrollWidth <= d.clientWidth + 1));
    if (out) {
      await teacher.screenshot({path:`${out}/${mode}-board.png`});
      await writeFile(`${out}/${mode}-qr-url.txt`, link);
    }
    const initialSize = teacher.viewportSize();
    for (const [width,height] of [[667,375],[568,320]]) {
      await teacher.setViewportSize({width,height});
      assert(await board.evaluate(d => d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1), mode+' at '+width);
    }
    await teacher.setViewportSize(initialSize);
    await teacher.keyboard.press('Escape');
    assert(await panel.isVisible());
    await teacher.waitForFunction(button => document.activeElement === button, await trigger.elementHandle());
    const student = await open(844,390);
    let joins=0;
    student.on('request', req=>{if(req.method()==='POST' && req.url().endsWith('/join')) joins++;});
    await student.goto(link);
    await student.locator('#class-name').fill('참가확인');
    assert.equal(joins,0);
    assert.equal(await student.inputValue('#class-group'),'');
    await student.selectOption('#class-group','1');
    await student.locator('#class-join button[type=submit]').click();
    const ready = student.locator(single ? '[data-dialogue=ready]' : '[data-do=ready]');
    await ready.tap();
    assert.equal(joins,1);
    await first.getByRole('cell',{name:'1명',exact:true}).nth(1).waitFor();
    if (out) await first.locator('xpath=ancestor::table').screenshot({path:`${out}/${mode}-arrival.png`});
    await first.getByRole('button',{name:'1모둠'}).click();
    await panel.getByRole('heading',{name:'1모둠 진행·연결 복구'}).waitFor();
    await panel.getByRole('listitem').filter({hasText:'참가확인'}).filter({hasText:'준비됨'}).first().waitFor();
    await panel.locator(single?'[data-class-back]':'[data-teacher-back]').click();
    assert(await first.getByRole('button').evaluate(e=>document.activeElement===e));
    console.log(mode,'shared QR, focus, student entry, group and readiness verified');
    await student.context().close();
    await teacher.context().close();
  }
  const host=await open(1024,768), guest=await open(844,390);
  await host.goto(origin+'/#group');
  await openRoomCreate(host, 'palace-draft-v4');
  await host.fill('#room-nickname','친구진행');
  await host.locator('#room-entry button[type=submit]').click();
  await host.getByRole('button',{name:'친구 초대 링크 복사'}).click();
  const code=await host.locator('.room-code-inline').innerText();
  const href=await copiedLink(host);
  assert.equal(href,origin+'/index.html#group:'+code);
  await guest.goto(href);
  await guest.locator('#room-nickname').fill('초대친구');
  assert.equal(await guest.inputValue('#room-code'),code);
  await guest.locator('#room-entry button[type=submit]').click();
  await host.getByText('초대친구',{exact:true}).waitFor();
  assert.equal(await guest.locator('[data-host-recovery-key]').count(),0);
  console.log('friend host public link and independent guest verified');
  assert.deepEqual(errors,[]);
} finally {
  await browser.close(); server.closeAllConnections(); await new Promise(done=>server.close(done));
}
