import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {episodes} from '../dist/episode-registry.js';
import {roomSessionKey} from '../dist/story-storage-keys.js';
import {sharedLesson,sharedRoles} from './reading-support-fixture.mjs';

const expected=episodes.flatMap(w=>w.roles.map(r=>w.id+'/'+r.id));
assert.deepEqual(sharedRoles.map(d=>d.episode+'/'+d.role).sort(),expected.sort());
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
try {
 for(const d of sharedRoles) {
  const f=sharedLesson(d), server=createServer({store:f.store});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
  page.on('pageerror',e=>errors.push(d.role+' '+e.message));
  page.setDefaultTimeout(8500);
  try {
   await page.addInitScript(([key,s])=>sessionStorage.setItem(key,JSON.stringify(s)),[roomSessionKey,{code:f.room,token:f.seats[0].token,protocol:f.protocol}]);
   await page.goto('http://127.0.0.1:'+server.address().port+'/#room');
   const open=page.locator('.reading-help-open'),dialog=page.locator('dialog.reading-help[open]');
   await open.tap();
   await dialog.getByRole('button',{name:'선생님께 질문하기'}).tap();
   await dialog.getByText('질문을 보냈어요',{exact:true}).waitFor();
   assert.deepEqual(f.monitor()[0].requests,[0]);
   await dialog.getByRole('button',{name:'닫기'}).tap();
   f.finish();
   if(d.short) {
    for(let i=0;i<4;i++) f.cmd(i,{type:'compare-done'});
    f.cmd(0,{type:'open-wrap'});
   }
   f.teach(0,{type:'assign',mode:'guided',goal:2,prompt:'어떤 말을 보고 그렇게 생각했나요?'});
   await page.setViewportSize({width:844,height:390});
   await page.reload();
   await page.getByRole('button',{name:'선생님 질문 1',exact:true}).tap();
   const task=dialog.locator('section');
   await task.locator('button').first().tap();
   await task.getByLabel('내 생각',{exact:true}).fill('이 말에서 인물의 처지를 짐작했어요.');
   await task.getByRole('button',{name:'선생님께 답 보내기'}).tap();
   await task.getByText(/보낸 생각/).waitFor();
   assert.equal(f.writing().support[0].aid.tasks[0].answer.text,'이 말에서 인물의 처지를 짐작했어요.');
   assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().bottom<=innerHeight+1));
   assert.equal(f.pupil(1).tasks.length,0);
   console.log('PASS',d.episode,d.role);
  } catch(e) {
   console.error(d.role,(await page.locator('body').innerText()).slice(0,210));
   throw e;
  } finally {
   await page.close();server.closeAllConnections();
   await new Promise(resolve=>server.close(resolve));
  }
 }
 assert.deepEqual(errors,[]);
} finally {await browser.close();}
