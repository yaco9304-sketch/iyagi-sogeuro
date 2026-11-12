import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT;
assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],writes=[],layouts=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
const click=id=>page.locator(`[data-palace="${id}"]`).click();
const choose=id=>page.locator(`[name="palace-action"][value="${id}"]`).check();
const action=async id=>{await choose(id);await click('commit');};
const editor=()=>page.locator('#palace-authored');
async function openDetails(selector) { const details=page.locator(selector); if(await details.getAttribute('open')===null) await details.locator(':scope > summary').click(); }
async function shot(name){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.palace-sheet img')].map(i=>i.decode()));});const m=await page.evaluate(()=>{const p=document.querySelector('#experience');return {width:innerWidth,height:innerHeight,horizontal:Math.max(document.documentElement.scrollWidth-innerWidth,p.scrollWidth-p.clientWidth),vertical:p.scrollHeight-p.clientHeight};});assert(m.horizontal<=1);layouts.push({name,...m});await page.screenshot({path:`${out}/${name}.png`});}
async function read(){await click('original');for(let i=0;i<3;i++)await click('original-next');await page.locator('#palace-reflection').waitFor();}
try{
 await page.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`);await click('begin');await click('opening-next');
 assert.equal(await page.locator('.palace-stage').getAttribute('data-stage-place'), 'foyer');
 await choose('ask-turtle');await click('edit-speech');assert(await editor().evaluate(e=>e===document.activeElement));
 // An untouched example follows the chosen meaning and is never mixed into another meaning.
 assert.equal(await editor().inputValue(),'자라야, 나를 다시 육지로 데려다줄 수 있어?');await choose('protest');assert.equal(await editor().inputValue(),'간은 내 몸 안에 있어. 왜 나를 데려온 거야?');await choose('ask-turtle');
 // N3 (2026-11-07, actual Claude final PASS; representative-n3.test.js 'rabbit typed flags survive meaning changes'): within one turn
 // the student's own words stay when the meaning changes, and only the declared meaning follows the choice.
 await editor().fill('자라야, 돌아갈 길을 알려 줘.');await click('cancel-draft');await choose('protest');await click('edit-speech');assert.equal(await editor().inputValue(),'자라야, 돌아갈 길을 알려 줘.');assert((await page.locator('[data-palace-meaning]').innerText()).includes('몸 안'));
 await click('cancel-draft');await choose('ask-turtle');await click('edit-speech');assert.equal(await editor().inputValue(),'자라야, 돌아갈 길을 알려 줘.');
 await click('clear-draft');assert.equal(await editor().inputValue(),'');assert(await page.locator('[data-palace="commit"]').isDisabled());
 await editor().fill('가'.repeat(101));assert.equal((await editor().inputValue()).length,101);assert(await page.locator('[data-palace="commit"]').isDisabled());assert((await page.locator('#palace-write-error').innerText()).includes('100자'));
 await editor().fill('</textarea><img src=x onerror="window.badInput=1">');assert.equal(await page.locator('.palace-composer img').count(),0);assert.equal(await page.evaluate(()=>window.badInput),undefined);
 await click('cancel-draft');await choose('protest');await click('edit-speech');
 const privateWords='간은 산에 있어. 내가 어떻게 돌아갈지 들어 봐.';
 await editor().fill(privateWords);await click('opening');await click('opening-next');assert.equal(await editor().inputValue(),privateWords);
 await editor().dispatchEvent('keydown',{key:'Enter',code:'Enter',isComposing:true});assert(await editor().isVisible());
 await shot('editor-1366');
 for(const width of [390,320]) {await page.setViewportSize({width,height:740});await shot(`editor-${width}`);}
 await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));await shot('editor-320-200pct');assert.equal(await editor().inputValue(),privateWords);
 await page.evaluate(()=>document.documentElement.style.removeProperty('--read-scale'));await page.setViewportSize({width:1366,height:768});await click('commit');
 assert((await page.locator('.palace-my-line .palace-spoken').innerText()).includes(privateWords));assert((await page.locator('.palace-my-line .palace-meaning').innerText()).includes('몸 안'));
 await click('enter');assert.equal(await page.locator('.palace-stage').getAttribute('data-stage-place'), 'court');
 await choose('claim');await click('edit-speech');const courtWords='제 간은 몸 안에 있어요.';await editor().fill(courtWords);await click('commit');
 assert((await page.locator('.palace-dialogue').innerText()).includes('앞서 전한 뜻'));assert(!(await page.locator('.palace-dialogue').innerText()).includes('몸 안에 있다고 했잖아'));await shot('authored-response');
 await action('clarify');await choose('search');await click('edit-speech');await editor().fill('약이 듣는지 함께 살피고 돌아오겠습니다.');await click('commit');
 // v5 (Phase K): the King refuses the other medicine, so the ending stays in the court.
 assert.equal(await page.locator('.palace-stage').getAttribute('data-stage-place'), 'court');assert((await page.locator('.palace-sheet').innerText()).includes('용궁에 남았다'));await shot('refused');await read();
 await page.locator('[data-palace="topic"][data-topic="doubt"]').click();assert((await page.locator('.palace-comparison').innerText()).includes(courtWords));
 // The history now sits inside the folded '도움·기록·출처' tools of the reflection page.
 await openDetails('.palace-reference-tools');await openDetails('.palace-reference-tools > .palace-memory');assert((await page.locator('.palace-reference-tools > .palace-memory').innerText()).includes(privateWords));await shot('comparison-and-history');
 await page.locator('.palace-retry > summary').click();await click('retry');await openDetails('.palace-tools .palace-memory');assert((await page.locator('.palace-tools .palace-memory').innerText()).includes(privateWords));
 await action('help');await action('search');await read();await openDetails('.palace-reference-tools');await openDetails('.palace-past');await openDetails('.palace-past .palace-memory');assert((await page.locator('.palace-past').innerText()).includes(courtWords));
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks:['action-scoped drafts, cancel, blank, long paste retained, escaped input, focus, composition does not submit','draft survives source reread, opposite meaning is distinguished from actual student words','foyer/court/departure illustrations, source comparison, foyer history and previous attempt speech preserved','320px and 200% no horizontal overflow; no API writes'],layouts,errors,writes},null,2));console.log('Authored speech browser: pass');
}catch(e){await page.screenshot({path:`${out}/failure.png`});await writeFile(`${out}/failure.json`,JSON.stringify({error:e.stack,errors,writes},null,2));throw e;}
finally{await browser.close();await new Promise(r=>server.close(r));}
