import {createAttempt as createLegacyAttempt} from '../../output/development/finish-2026-11-07/before/web/dist/story-engine.js';
import {openSoloBook} from './book-selection-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT;await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const checks=[],errors=[];
async function at(p,id){for(let i=0;i<80;i++){if(await p.locator('.reader-sheet').getAttribute('data-reader-position')===id)return;await p.locator('[data-reader="next"]').click();}throw Error(`not at ${id}`);}
try{
 const c=await browser.newContext({viewport:{width:390,height:740},reducedMotion:'reduce'});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 // Failure remains retryable without creating attempts or rooms.
 let fail=true;await p.route('**/literary-reader-data.json',r=>fail?r.fulfill({status:503,body:'no'}):r.continue());
 await p.goto(`${origin}/#reading-preview`);await p.locator('[data-reader="retry"]').waitFor();fail=false;await p.locator('[data-reader="retry"]').click();await p.locator('[data-reader="next"]').waitFor();checks.push('load failure and retry');
 await p.locator('.chapter-nav a').click();await p.getByRole('button',{name:'행복한 왕자',exact:true}).click();await p.locator('.reader-preview-link').click();assert.equal(await p.locator('.reader-sheet').getAttribute('data-reader-position'),'cover');checks.push('book shelf entry');
 await at(p,'d1');await p.locator('[name="reader-choice"][value="c"]').check();await p.locator('[data-reader="commit"]').click();await p.locator('[data-reader="previous"]').click();
 assert(await p.locator('[name="reader-choice"][value="c"]').isChecked());assert(await p.locator('[name="reader-choice"][value="a"]').isDisabled());await p.locator('[data-reader="next"]').click();checks.push('reread does not revise committed first choice');
 await at(p,'d2-first');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${out}/390-choice.png`});await p.setViewportSize({width:1280,height:900});await p.screenshot({path:`${out}/1280-choice.png`});await p.setViewportSize({width:390,height:740});await p.locator('[name="reader-choice"][value="take"]').check();await p.locator('[data-reader="commit"]').click();
 await p.locator('[data-reader="reread"][data-page="c2"]').click();
 const observed=[];for(let i=0;i<10;i++){observed.push(await p.locator('[data-reader-page]').getAttribute('data-reader-page'));if(await p.locator('[data-reader="return"]').count()) break;await p.locator('[data-reader="next"]').click();}
 assert(observed.every(id=>id==='c2'));assert(observed.length>1);await p.locator('[data-reader="return"]').click();assert.equal(await p.locator('.reader-sheet').getAttribute('data-reader-position'),'reconsider');checks.push('all split rereading parts and return');
 await p.locator('[data-reader="next"]').click();assert(await p.locator('[name="reader-choice"][value="take"]').isChecked());await p.locator('[name="reader-choice"][value="leave"]').check();await p.locator('[data-reader="commit"]').click();assert.equal(await p.locator('.reader-sheet').getAttribute('data-reader-position'),'leave-result');
 await at(p,'original');await p.screenshot({path:`${out}/original-boundary.png`});await at(p,'o01');
 const before=await p.locator('[data-reader-text]').first().textContent();await p.setViewportSize({width:1280,height:900});await p.waitForTimeout(100);assert((await p.locator('.reader-prose').textContent()).includes(before.trim()));checks.push('resize preserves reading location');
 await at(p,'reflection');await p.locator('[data-question="value"]').click();assert.equal(await p.locator('[data-question="value"]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('[data-question="value"]').evaluate(e=>e===document.activeElement),true);
 await p.locator('[data-reader="reread"][data-page="o07"]').click();await p.locator('[data-reader="return"]').click();assert.equal(await p.locator('[data-question="value"]').getAttribute('aria-pressed'),'true');checks.push('reflection question and reread retained');
 await p.locator('[data-reader="next"]').click();await p.reload();await p.locator('[data-reader="next"]').waitFor();assert.equal(await p.locator('.reader-sheet').getAttribute('data-reader-position'),'cover');checks.push('draft refresh resets with disclosed no-save behavior');
 await p.locator('.chapter-nav a').click();await p.locator('.solo-book-stage').waitFor();assert.equal(await p.locator('.tools-launcher').evaluate(e=>e.hidden),false);await p.evaluate(a=>{const k='iyagi-attempts-v1',c=JSON.parse(localStorage.getItem(k)||'{"version":1,"activeId":null,"attempts":[]}');c.attempts.push(a);c.activeId=a.id;localStorage.setItem(k,JSON.stringify(c));},createLegacyAttempt('solo','turtle',null,'palace-draft-v4'));await p.goto(new URL('#story',p.url()).href);await p.reload();await p.locator('.scene-reading').waitFor();assert.equal(await p.locator('.tools-launcher').isVisible(),true);checks.push('normal tools restored in existing story after exit');
 await c.close();assert.deepEqual(errors,[]);await writeFile(out+'/evidence.json',JSON.stringify({result:'pass',checks,errors},null,2));console.log('Reader navigation: pass');
}catch(e){await writeFile(out+'/failure.json',JSON.stringify({error:e.stack,checks,errors},null,2));console.error(e);process.exitCode=1;}finally{await browser.close();server.closeAllConnections();server.close();}
