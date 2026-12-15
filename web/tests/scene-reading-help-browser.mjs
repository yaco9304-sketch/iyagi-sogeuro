import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleStep } from '../dist/ensemble-engine.js';

const server = createServer({store:new RoomStore()});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  page.setDefaultTimeout(8000);
  const work = 'honggildong-v3', seat = 1;
  const world = ensembleStep(createEnsembleWorld(work,['partner','me']),0,'wish');
  await page.addInitScript(({work,world,seat}) => {
    const id = 'help-test';
    localStorage.setItem('iyagi-ensemble-solo-v1:'+work+':seat'+seat,JSON.stringify({id,world}));
    const place = JSON.stringify([id,seat,world.revision,world.node]);
    sessionStorage.setItem('ensemble-scene-position:'+place,JSON.stringify({choosing:true,page:0}));
    window.spoken = [];
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:()=>[], speak:u=>window.spoken.push(u.text), cancel:()=>window.spoken.push('STOP'),
    }});
  },{work,world,seat});
  await page.goto(base+'/ensemble.html?solo='+work+'&seat='+seat);
  await page.getByRole('button',{name:'이어하기',exact:true}).click();
  const help = page.getByRole('dialog',{name:'읽기 도움'});
  await page.locator('.scene-reading-context button').first().click();
  await help.waitFor();
  assert(!await help.getByText('원작 전체 읽기',{exact:false}).count());
  await help.getByRole('button',{name:'지금까지 오간 말'}).click();
  assert.equal(await help.count(),0);
  const history = page.locator('#reading[open]');
  await history.waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement?.id==='scene-help');
  await page.getByRole('button',{name:'장면 다시 읽기'}).click();
  const read = page.getByRole('button',{name:'이 쪽 읽어 주기'});
  await read.click();
  assert.equal(await page.evaluate(()=>window.spoken.at(-1)),await page.locator('#scene-passage').innerText());
  await page.getByRole('button',{name:'읽기 멈추기'}).click();
  assert.equal(await page.evaluate(()=>window.spoken.at(-1)),'STOP');
  await read.click();
  await page.locator('.scene-reading-nav button').last().click();
  await page.waitForFunction(()=>window.spoken.at(-1)==='STOP');
  await page.goto(base+'/teacher.html');
  await page.getByRole('button',{name:/교사용 매뉴얼/}).click();
  const guides = page.getByText('수록 작품 전체 줄거리 열기',{exact:true}).locator('..');
  await guides.locator(':scope > summary').click();
  const lessonPlans = guides.locator('.teacher-lesson-guide');
  assert.equal(await lessonPlans.count(),5);
  for (const plan of await lessonPlans.all()) {
    await plan.locator('summary').click();
    assert.match(await plan.innerText(),/짝 토의 8분/);
    assert.match(await plan.innerText(),/도서관/);
    await plan.locator('summary').click();
  }
  console.log('교사용 매뉴얼 다섯 작품 운영안 확인');
  console.log('가로 휴대폰에서 도움 → 대화 기록 → 읽기 복귀, 표시된 본문 낭독 요청·중단·쪽 변경 취소 통과 (음성 엔진 대역)');
} finally {await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
