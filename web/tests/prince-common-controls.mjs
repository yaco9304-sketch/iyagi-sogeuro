import {enterPrinceScene} from './prince-entry-reading-journey.mjs';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
const out=new URL(process.env.IYAGI_COMMON_OUTPUT || '../../output/development/completion-2026-11-13/carbon-final-fixes/common-controls/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={scope:'Main Chrome headless; audio playback/time measured, not listening or physical-device testing',checks:[],errors:[]};let p;
try{
 const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
 await context.addInitScript(()=>{
  window.failSave=false;window.failRemove=false;const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
  Storage.prototype.setItem=function(k,v){if(k==='iyagi-prince-three-nights-v1'&&window.failSave)throw Error('blocked');return set.call(this,k,v);};
  Storage.prototype.removeItem=function(k){if(k==='iyagi-prince-three-nights-v1'&&window.failRemove)throw Error('blocked');return remove.call(this,k);};
 });
 p=await context.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>result.errors.push(e.message));
 await p.goto(origin+'/index.html#solo');await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('[data-setting-page=sound]').click();await p.locator('#music-volume').fill('67');
 await p.goto(origin+'/prince-three-nights/index.html');await enterPrinceScene(p);await p.locator('#stage[data-phase=n1_context]').waitFor();
 await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('[data-setting-page=sound]').click();assert.equal(await p.locator('#music-volume').inputValue(),'67');
 await p.locator('#music-toggle').click();await p.waitForFunction(()=>{const a=document.querySelector('#background-music');return a&&!a.paused&&a.currentTime>.2;});
 assert.match(await p.locator('#background-music').getAttribute('src'),/\/assets\/music\/prince-gymnopedie.mp3$/);assert.match(await p.locator('#music-credit').textContent(),/CC BY 4.0/);
 await p.locator('#music-volume').fill('42');assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-music-volume')),'42');
 await p.locator('#music-toggle').click();assert(await p.locator('#background-music').evaluate(a=>a.paused));
 await p.locator('#prince-reset-settings').click();assert.equal(await p.locator('#music-volume').inputValue(),'30');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-reading-settings')).scale),100);
 await p.screenshot({path:fileURLToPath(new URL('music-settings.png',out))});await p.keyboard.press('Escape');
 await p.goto(origin+'/index.html#solo');await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('[data-setting-page=sound]').click();assert.equal(await p.locator('#music-volume').inputValue(),'30');
 result.checks.push('main→prince shared volume, real Gymnopedie playback/time, off, reset, prince→main shared volume');
 await p.goto(origin+'/prince-three-nights/index.html');
 for(const action of ['request','ask_stay','continue','continue','continue','request','continue','continue','maintain']){
  while(await p.locator('[data-action=next-beat]').count())await p.locator('[data-action=next-beat]').click();await p.locator(`[data-action=${action}]`).click();
 }
 await p.evaluate(()=>window.failSave=true);await p.locator('#utterance-draft').fill('저장되지 않은 내 부탁도 내려받아야 해요.');
 const event=p.waitForEvent('download');await p.locator('[data-action=download-unsaved]').click();const download=await event;
 assert.match(await readFile(await download.path(),'utf8'),/저장되지 않은 내 부탁도 내려받아야 해요/);
 await p.evaluate(()=>window.failSave=false);await p.locator('[data-action=retry-save]').click();
 await p.locator('#records').click();await p.locator('[data-action=delete-records]').click();await p.evaluate(()=>window.failRemove=true);await p.locator('[data-action=confirm-delete]').click();
 assert.match(await p.locator('#delete-prince-records').textContent(),/지우지 못했어요/);assert(await p.evaluate(()=>localStorage.getItem('iyagi-prince-three-nights-v1')));
 await p.evaluate(()=>window.failRemove=false);await p.locator('[data-action=confirm-delete]').click();assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-prince-three-nights-v1')),null);
 await p.locator('#stage [data-action=new]').click();await enterPrinceScene(p);await p.locator('#stage[data-phase=n1_context]').waitFor();
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-prince-three-nights-v1')).attempts.length),1);
 result.checks.push('save-failure download preserves pending draft, retry, delete failure preserves records, successful delete and explicit new attempt');
 await p.locator('#records').click();await p.locator('[data-action=delete-records]').click();
 const second=await context.newPage();await second.goto(origin+'/prince-three-nights/index.html');
 while(await second.locator('[data-action=next-beat]').count())await second.locator('[data-action=next-beat]').click();await second.locator('[data-action=request]').click();
 await p.bringToFront();await p.locator('[data-action=confirm-delete]').click();assert.match(await p.locator('#delete-prince-records').textContent(),/다른 탭/);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-prince-three-nights-v1')).attempts[0].record.state.phase),'n1_reply');
 result.checks.push('stale-tab delete refuses to erase another tab’s new progress');
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(e){result.failure=e.stack;process.exitCode=1;if(p&&!p.isClosed())await p.screenshot({path:fileURLToPath(new URL('failure.png',out))});}
finally{console.log(JSON.stringify(result));await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
