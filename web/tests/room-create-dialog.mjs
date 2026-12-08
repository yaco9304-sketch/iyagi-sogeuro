import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { showShelfWork } from './book-selection-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';
import { openRoomCreate, openRoomRecovery, showRoomShelf } from './room-entry-journey.mjs';
const run = process.argv[2]; assert(run, 'isolated run ID required');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
assert.notEqual(new URL(origin).port, '4173');
const out = process.env.IYAGI_QA_OUTPUT || join((await readFile(join(state, 'out'), 'utf8')).trim(), 'room-create-dialog'); await mkdir(out, { recursive: true });
const proof = { run, origin, checks: [], geometry: [], errors: [], injections: 'Network/4xx/lost response/delayed response faults via Playwright routing; all entry through visible native work buttons.' };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const pages = [];
async function open() { const p = await browser.newPage({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' }); pages.push(p); p.setDefaultTimeout(7000); p.on('pageerror', e => proof.errors.push(e.message)); await p.goto(origin); await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click(); await p.evaluate(() => document.fonts.ready); return p; }
const click = (p, a) => p.locator(`[data-action="${a}"]`).click();
const dialog = p => p.locator('#room-create-dialog[open]');
const submit = p => p.locator('#room-entry button[type="submit"]');
const work = (p, id) => p.locator(`[data-action="room-work"][data-work="${id}"]`);
const active = p => p.evaluate(() => ({ id: document.activeElement.id, action: document.activeElement.dataset.action, work: document.activeElement.dataset.work, inside: !!document.activeElement.closest('#room-create-dialog') }));
async function shot(p, name) { await p.screenshot({ path: join(out, name + '.png') }); }
async function settled(p) { await waitForAsyncCondition(p, async () => !(await import('/room-client.js')).roomClient.busy); }
async function snapshot(p) { const s = await p.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1'))); return (await (await fetch(`${origin}/api/rooms/${s.code}?protocol=4`, { headers: { Authorization: `Bearer ${s.token}` } })).json()).snapshot; }
try {
 const direct = await open();const beforeHistory = await direct.evaluate(()=>history.length);
 await direct.goto(origin+'/#room');await showRoomShelf(direct);await work(direct,episodes[0].id).waitFor();assert.equal(new URL(direct.url()).hash,'#group');assert.equal(await direct.evaluate(()=>history.length),beforeHistory+1);
 await direct.locator('.chapter-nav a[href="#"]').click();await direct.goBack();await showRoomShelf(direct);await work(direct,episodes[0].id).waitFor();assert.equal(new URL(direct.url()).hash,'#group');await openRoomCreate(direct);await direct.keyboard.press('Escape');
 proof.checks.push('Direct sessionless #room replaces hash with #group, adds no extra history, and back restores working work buttons.');
 const p = await open();
 assert.equal(await p.locator('[name="work"]').count(), 0); assert.equal(await p.locator('#room-entry').count(), 0);
 await showRoomShelf(p);
 for (const e of episodes) { await showShelfWork(p, `[data-action="room-work"][data-work="${e.id}"]`); assert.equal(await work(p,e.id).getAttribute('aria-haspopup'), 'dialog'); assert.equal(await work(p,e.id).getAttribute('aria-expanded'), 'false'); }
 for (const [width,height] of [[1440,900],[1180,820],[820,1180],[390,844]]) for (const scale of [1,1.25,2]) {
  await p.setViewportSize({width,height}); await p.evaluate(s=>document.documentElement.style.setProperty('--read-scale',s),scale);await p.waitForFunction(s=>document.querySelector('#work-choice')?.dataset.large===String(s>1.2),scale);
  const geo = await p.evaluate(()=>{const e=document.querySelector('#experience');return{width:innerWidth,height:innerHeight,paneOverflow:e.scrollHeight-e.clientHeight,horizontal:document.documentElement.scrollWidth>innerWidth||e.scrollWidth>e.clientWidth+1};});
  proof.geometry.push({scale,...geo}); assert(!geo.horizontal); if(scale===1)assert(geo.paneOverflow<=1,JSON.stringify(geo));
  await shot(p,`shelf-${width}-${scale}`); await openRoomCreate(p,episodes[1].id);
  assert.equal((await active(p)).id,'room-nickname');
  const d=await dialog(p).evaluate(e=>{const b=e.getBoundingClientRect();return{left:b.left,right:b.right,top:b.top,bottom:b.bottom,overflow:e.scrollWidth-e.clientWidth,font:parseFloat(getComputedStyle(e).fontSize)};});
  assert(d.left>=0&&d.right<=width&&d.top>=0&&d.bottom<=height&&d.overflow<=1);assert(d.font>=20*scale);
  for(const field of await dialog(p).locator('input,button').all()){await field.scrollIntoViewIfNeeded();assert(await field.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}));}
  await shot(p,`dialog-${width}-${scale}`); await p.keyboard.press('Escape');assert.equal((await active(p)).work,episodes[1].id);
 }
 proof.checks.push('Ordinary page fits four viewports at 100%; 125/200% uses the settled enlarged layout and preserves type, work selection, and reachable internal dialog scrolling. Phone 125% may scroll vertically.');
 await p.setViewportSize({width:1180,height:820}); await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));
 await work(p,episodes[0].id).focus();await p.keyboard.press('ArrowRight');assert.equal(await dialog(p).count(),0);await p.keyboard.press('Enter');assert.equal((await active(p)).id,'room-nickname');
 await p.fill('#room-nickname','초안별명');for(let i=0;i<6;i++){await p.keyboard.press('Tab');assert(await p.evaluate(()=>document.activeElement===document.body||Boolean(document.activeElement.closest('#room-create-dialog'))));}await p.keyboard.press('Shift+Tab');assert(await p.evaluate(()=>document.activeElement===document.body||Boolean(document.activeElement.closest('#room-create-dialog'))));
 await p.keyboard.press('Escape');assert.equal((await active(p)).work,episodes[0].id);
 await work(p,episodes[1].id).focus();await p.keyboard.press('Space');assert.match(await p.locator('#room-dialog-title').innerText(),/홍길동전/);assert.equal(await p.inputValue('#room-nickname'),'초안별명');
 // Removing an old native dialog may queue close; its event must not close the replacement.
 await p.evaluate(()=>{window.qaOldRoomDialog=document.querySelector('#room-create-dialog');});
 await p.route('**/api/rooms',r=>r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'별명을 다시 살펴봐요.'})}));
 await p.locator('#room-nickname').focus();await p.locator('#room-nickname').evaluate(e=>e.setSelectionRange(1,3));await p.keyboard.press('Enter');await settled(p);assert.equal((await active(p)).id,'room-nickname');assert.deepEqual(await p.locator('#room-nickname').evaluate(e=>[e.selectionStart,e.selectionEnd]),[1,3]);assert.equal(await dialog(p).count(),1);assert.equal(await p.locator('.room-error').count(),1);assert((await active(p)).inside);assert.equal(await p.inputValue('#room-nickname'),'초안별명');assert.equal(await p.locator('#room-nickname').getAttribute('readonly'),null);
 await p.evaluate(()=>window.qaOldRoomDialog.dispatchEvent(new Event('close')));assert.equal(await dialog(p).count(),1);assert((await active(p)).inside);await shot(p,'validation-error');
 await click(p,'close-room-dialog');assert.equal((await active(p)).work,episodes[1].id);await p.unroute('**/api/rooms');
 proof.checks.push('Native buttons Enter/Space, arrow inert, native Tab keeps background inert (browser chrome may receive focus), Escape/cancel precise focus and draft; one inline 4xx error and stale close guarded.');
 await p.getByRole('button',{name:'설정',exact:true}).click();await p.selectOption('#reading-background','contrast');await p.keyboard.press('Escape');await openRoomCreate(p);assert.deepEqual(await dialog(p).evaluate(e=>({background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color})),{background:'rgb(255, 255, 255)',color:'rgb(0, 0, 0)'});await shot(p,'high-contrast');await p.keyboard.press('Escape');
 for(const e of episodes){const q=await open();const requests=[];q.on('request',r=>{if(r.url()===origin+'/api/rooms'&&r.method()==='POST')requests.push(r.postDataJSON());});await openRoomCreate(q,e.id);await submit(q).click();assert.equal(requests.length,0);assert.equal(await q.locator('#room-nickname').evaluate(e=>e.validity.valueMissing),true);await q.fill('#room-nickname','네명함께');await submit(q).click();await q.waitForURL('**/#room');const s=await snapshot(q);assert.equal(s.episode,e.id);assert.equal(requests.length,1);assert.equal(requests[0].episode,e.id);assert.equal(await q.locator('dialog[open]').count(),0);await shot(q,e.id+'-lobby');await q.goto(origin+'/#group');await q.locator('[data-action="return-room"]').waitFor();assert.equal(await work(q,e.id).count(),0);proof.checks.push(e.id+': required validation no request; one create -> authenticated lobby same edition; saved room priority.');}
 const lost=await open();const bodies=[];let code;let drop=true;
 await lost.route('**/api/rooms',async r=>{bodies.push(r.request().postDataJSON());if(drop){drop=false;const v=await(await r.fetch()).json();code=v.snapshot.code;await r.abort();}else await r.continue();});
 await openRoomCreate(lost,episodes[1].id);await lost.fill('#room-nickname','복구별명');await submit(lost).click();await lost.locator('[data-action="retry-room"]').waitFor();await settled(lost);assert.equal(bodies.length,1);assert(await submit(lost).isDisabled());assert.equal(await lost.locator('#room-nickname').getAttribute('readonly'),'');
 await click(lost,'close-room-dialog');assert.equal(await lost.locator('[data-action="retry-room"]').count(),1);assert.match(await lost.locator('.room-pending-summary').innerText(),/홍길동전/);assert(await work(lost,episodes[0].id).isDisabled());assert(await work(lost,episodes[1].id).isEnabled());
 await openRoomCreate(lost,episodes[1].id);assert.equal(await lost.inputValue('#room-nickname'),'복구별명');assert.equal(await lost.locator('[data-action="retry-room"]').count(),1);await lost.keyboard.press('Escape');
 await click(lost,'entry-join');assert.equal(await lost.locator('#room-nickname').getAttribute('readonly'),'');await lost.fill('#room-code','123456');assert(await submit(lost).isDisabled());await lost.locator('#room-code').press('Enter');assert.equal(bodies.length,1);await openRoomRecovery(lost);await lost.fill('#recovery-code','654321');await lost.locator('#recovery-code').press('Enter');assert.equal(bodies.length,1);await click(lost,'entry-create');
 assert.deepEqual(await lost.evaluate(()=>JSON.parse(sessionStorage.getItem('iyagi-room-pending-v1')).body),bodies[0]);
 await lost.reload();await work(lost,episodes[1].id).waitFor();assert.equal(await dialog(lost).count(),0);assert.equal(await lost.locator('[data-action="retry-room"]').count(),1);assert.match(await lost.locator('.room-pending-summary').innerText(),/홍길동전/);await shot(lost,'pending-reload');await lost.goto(origin+'/#room');await work(lost,episodes[1].id).waitFor();assert.equal(new URL(lost.url()).hash,'#group');assert.deepEqual(await lost.evaluate(()=>JSON.parse(sessionStorage.getItem('iyagi-room-pending-v1')).body),bodies[0]);
 await openRoomCreate(lost,episodes[1].id);assert.equal(await lost.inputValue('#room-nickname'),'복구별명');await click(lost,'retry-room');await lost.waitForURL('**/#room');assert.deepEqual(bodies[0],bodies[1]);assert.equal((await snapshot(lost)).code,code);assert.equal(await lost.locator('dialog[open]').count(),0);
 proof.checks.push('Lost server response -> close summary -> same-work reopen -> locked new/join/recover -> reload closed -> identical body/requestId retry returns original room.');
 for(const retry of [false,true])for(const comeBack of [false,true]){
  const q=await open();let release;const gate=new Promise(r=>release=r);const sent=[];
  if(retry){await q.route('**/api/rooms',r=>r.abort());await openRoomCreate(q);await q.fill('#room-nickname','늦은응답');await submit(q).click();await q.locator('[data-action="retry-room"]').waitFor();await q.unroute('**/api/rooms');}
  else{await openRoomCreate(q);await q.fill('#room-nickname','늦은응답');}
  await q.route('**/api/rooms',async r=>{sent.push(r.request().postDataJSON());await gate;await r.continue();});
  if(retry)await click(q,'retry-room');else await submit(q).click();await waitForAsyncCondition(q, async()=>(await import('/room-client.js')).roomClient.busy);
  assert(await submit(q).isDisabled());assert(await q.locator('[data-action="close-room-dialog"]').isDisabled());assert.equal(await q.locator('#room-nickname').getAttribute('readonly'),'');await q.keyboard.press('Escape');assert.equal(await dialog(q).count(),1);
  await q.evaluate(()=>{location.hash='#records';});await q.waitForURL('**/#records');assert.equal(await q.locator('dialog[open]').count(),0);
  if(comeBack){await q.locator('.chapter-nav a[href="#"]').click();await q.locator('[data-class-entry]').click();await q.locator('.class-entry-footer a[href="#group"]').click();}
  release();await settled(q);await q.waitForFunction(()=>Boolean(sessionStorage.getItem('iyagi-room-v1')));assert.equal(new URL(q.url()).hash,comeBack?'#group':'#records');assert.equal(await q.locator('dialog[open]').count(),0);
  if(comeBack){await q.locator('[data-action="return-room"]').waitFor();await click(q,'return-room');await q.waitForURL('**/#room');}assert.equal(sent.length,1);proof.checks.push(`Busy nickname/submit/cancel/Escape locked; ${retry?'retry':'create'} late success ${comeBack?'away/back':'away'} preserves route and session.`);
 }
 const joiner=await open();await click(joiner,'entry-join');await joiner.fill('#room-nickname','합류시험');await joiner.fill('#room-code',code);
 let releaseJoin;const joinGate=new Promise(r=>releaseJoin=r);
 await joiner.route('**/api/rooms/*/join',async r=>{await joinGate;await r.continue();});await submit(joiner).click();await waitForAsyncCondition(joiner, async()=>(await import('/room-client.js')).roomClient.busy);
 await click(joiner,'entry-create');releaseJoin();await settled(joiner);await joiner.locator('[data-action="return-room"]').waitFor();assert.equal(new URL(joiner.url()).hash,'#group');assert.equal((await snapshot(joiner)).code,code);assert.equal(await joiner.locator('dialog[open]').count(),0);
 proof.checks.push('Changing entry mode during delayed join preserves successful session and saved-room return instead of navigating.');
 assert.deepEqual(proof.errors,[]);proof.result='pass';
}catch(error){proof.result='fail';proof.error=error.stack;console.error(error);for(const [i,p]of pages.entries())await p.screenshot({path:join(out,`failure-${i}.png`)}).catch(()=>{});process.exitCode=1;}
finally{await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2));await browser.close();}
console.log(JSON.stringify({result:proof.result,checks:proof.checks.length,error:proof.error}));
