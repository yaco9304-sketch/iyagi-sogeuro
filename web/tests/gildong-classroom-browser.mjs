import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
const out = process.env.IYAGI_QA_OUTPUT || '../output/development/n4a-gildong-classroom-2026-11-07/main-browser';
await mkdir(out, { recursive: true });
let now = Date.now();
const store = new RoomStore({ clock: () => now }), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const contexts = [], errors = [], checks = [], geometry = [], requests = [];
let activePage = null;
const recordKey = 'iyagi-class-dialogue-records-v1', privateText = 'N4A_내가직접쓴말', privateThought = 'N4A_들었던말을근거로남긴생각';
async function page(width = 1366, height = 900) {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true }); contexts.push(c);
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('request', r => { if (r.url().includes('/api/')) requests.push({ url: r.url(), body: r.postData() || '' }); }); return p;
}
const snapshot = p => p.evaluate(async () => (await import('/room-client.js')).roomClient.snapshot);
const poll = p => p.evaluate(async () => (await import('/room-client.js')).roomClient.poll());
async function clientRef(p) { await p.evaluate(async()=>{window.__iyagiQaRoom=(await import('/room-client.js')).roomClient;}); }
async function idle(p) { await clientRef(p); await p.waitForFunction(() => !window.__iyagiQaRoom.busy); }
async function stage(p, value) { await clientRef(p); await p.waitForFunction(v => window.__iyagiQaRoom.snapshot?.stage === v, value); await idle(p); }
async function choose(p, id) { activePage = p; await p.locator(`[name=character-action][value=${id}]`).check(); await p.locator('[data-character=commit]').click(); await idle(p); }
async function act(p, name) { activePage = p; await p.locator(`[data-dialogue=${name}]`).click(); await idle(p); }
async function measure(p, tag) {
  const m = await p.evaluate(() => ({ width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('#experience').scrollWidth - document.querySelector('#experience').clientWidth), vertical: document.querySelector('#experience').scrollHeight - document.querySelector('#experience').clientHeight, font: getComputedStyle(document.querySelector('.palace-sheet') || document.querySelector('#experience')).fontSize }));
  geometry.push({ tag, ...m }); assert(m.horizontal <= 1, `${tag}: horizontal ${m.horizontal}`); return m;
}
async function download(p) { const waiting = p.waitForEvent('download'); await p.locator('[data-record-action=download-text]').click(); const d = await waiting; return readFile(await d.path(), 'utf8'); }
try {
  const teacher = await page(); teacher.on('dialog',d=>d.accept());
  await teacher.goto(origin); await teacher.locator('[data-class-entry]').click();await teacher.locator('.class-entry-footer a[href="#group"]').click(); await teacher.locator('.class-entry-links a[href="classroom.html"]').click();
  await teacher.locator('[name=episode][value=honggildong-v3]').check(); await teacher.fill('#teacher-groups', '2');
  await teacher.locator('#teacher-create button[type=submit]').click(); await teacher.locator('.join-code').waitFor();
  const code = (await teacher.locator('.join-code').innerText()).trim(); assert.equal(Object.values(store.classrooms)[0].activityVersion, 'gildong-dialogue-v1');
  const students = [];
  for (let i = 0; i < 8; i++) {
    const p = await page(i === 0 ? 390 : 1366, i === 0 ? 844 : 900); students.push(p);
    await p.goto(origin); await p.locator('[data-class-entry]').click();
    await p.fill('#class-code-input', code); await p.locator('#class-code button').click(); await p.fill('#class-name', `친구${i + 1}`); await p.selectOption('#class-group', String(Math.floor(i / 4) + 1));
    await p.locator('#class-join button').click(); await p.locator('[data-dialogue=ready]').waitFor(); await act(p,'ready');
  }
  await teacher.locator('[data-class-command=start]').filter({ hasText: '2모둠' }).waitFor(); await teacher.locator('[data-class-command=start]').click();
  for (const p of students) { await stage(p,'first'); await p.locator('[data-character=begin]').click(); }
  assert.equal(await students[0].locator('#character-authored').count(),0);
  assert(await students[0].locator('.tools-launcher').isHidden());
  for (let i = 0; i < 3; i++) await choose(students[i], ['g-name','g-chance','g-hard'][i]);
  assert(!(await snapshot(students[0])).current.firstChoices); assert(!(await snapshot(students[0])).current.paths);
  await choose(students[3],'g-name'); for (let i = 0; i < 4; i++) await stage(students[i],'discuss');
  await students[0].screenshot({ path: `${out}/discussion-390.png` }); await measure(students[0], 'discussion');
  for (let i = 0; i < 4; i++) await act(students[i],'discussion-done'); for (let i = 0; i < 4; i++) await stage(students[i],'final');
  assert.equal(await students[0].locator('[name=character-action]:checked').count(),0);
  const a = students[0]; await a.locator('[name=character-action][value=g-name]').check(); await a.locator('[data-character=edit]').click(); await a.fill('#character-authored', privateText);
  await choose(students[1],'g-chance'); await choose(students[2],'g-hard'); await poll(a); assert.equal(await a.inputValue('#character-authored'),privateText);
  // A real POST is committed but its response is discarded; polling/retry must not advance twice.
  let lost = false;
  await a.route('**/api/rooms/*/commands', async route => { const body = route.request().postDataJSON(); if (!lost && body.type === 'final') { lost = true; await route.fetch(); await route.abort('failed'); } else await route.continue(); });
  await a.locator('[data-character=commit]').click(); await idle(a); await poll(a);
  if (await a.locator('[data-action=retry-room]').count()) { await a.locator('[data-action=retry-room]').click(); await idle(a); }
  await choose(students[3],'g-name'); for (let i = 0; i < 4; i++) await stage(students[i],'branch');
  activePage=a;
  const observed=await snapshot(a);
  if(observed.current.dialogue.actions.length!==1){
    const direct=await a.evaluate(async()=>{const c=(await import('/room-client.js')).roomClient;return (await (await fetch(`/api/rooms/${c.session.code}?protocol=6`,{headers:{Authorization:`Bearer ${c.session.token}`}})).json()).snapshot;});
    await writeFile(`${out}/failure-snapshots.json`,JSON.stringify({observed,direct,server:store.rooms[observed.code].dialogue[observed.me]},null,2));
  }
  assert.equal(observed.current.dialogue.actions.length,1); assert((await a.locator('.palace-my-line').innerText()).includes(privateText));
  await a.reload(); await stage(a,'branch'); assert((await a.locator('.palace-my-line').innerText()).includes(privateText));
  checks.push('landing → teacher + eight independent seats; first/second choice privacy; empty final selection; private speech and lost response/reload');
  await a.locator('[name=character-action][value=g-mother]').check(); await a.locator('[data-character=edit]').click(); await a.fill('#character-authored','N4A_다음말초안');
  await a.reload(); await stage(a,'branch'); assert.equal(await a.inputValue('#character-authored'),'N4A_다음말초안');
  await a.locator('#character-authored').evaluate(e => { e.focus(); e.setSelectionRange(3,6); });
  await choose(students[1],'g-why'); await poll(a);
  assert.equal(await a.inputValue('#character-authored'),'N4A_다음말초안'); assert.deepEqual(await a.locator('#character-authored').evaluate(e=>[e.selectionStart,e.selectionEnd]),[3,6]);
  await a.locator('#character-authored').dispatchEvent('compositionstart'); await teacher.locator('[data-class-command=pause]:not([data-group])').click(); await poll(a);
  await a.waitForFunction(() => window.__iyagiQaRoom.snapshot.paused);
  assert.equal(await a.inputValue('#character-authored'),'N4A_다음말초안'); await a.locator('#character-authored').dispatchEvent('compositionend'); await idle(a);
  assert.equal(await a.inputValue('#character-authored'),'N4A_다음말초안'); assert(await a.locator('[data-character=commit]').isDisabled());
  assert.equal(await a.evaluate(()=>document.activeElement.id),'character-authored'); assert.deepEqual(await a.locator('#character-authored').evaluate(e=>[e.selectionStart,e.selectionEnd]),[3,6]);
  await teacher.locator('[data-class-command=resume]:not([data-group])').click(); await poll(a); await a.waitForFunction(()=>!window.__iyagiQaRoom.snapshot.paused);
  assert.equal(await a.evaluate(()=>document.activeElement.id),'character-authored');
  await a.locator('[data-character=commit]').click(); await idle(a);
  await choose(a,'g-near'); assert((await snapshot(a)).current.dialogue.ended);
  assert.equal(await a.locator('[data-character=original]').count(),0); assert.equal(await a.locator('.palace-source-text').count(),0);
  await a.screenshot({ path: `${out}/early-ending.png` });
  checks.push('peer polling and pause/resume preserve draft/focus/caret; synthetic IME defers rerender; no early original');
  // A finishes first; the others still make their own following decisions.
  await a.fill('#character-reflection',privateThought+'_대기중');
  await act(a,'read'); assert.equal((await snapshot(students[2])).current.dialogue.revision,1);
  await choose(students[1],'g-sorrow'); await act(students[1],'read');
  await choose(students[2],'g-hear'); await choose(students[2],'g-mother-later'); await choose(students[2],'g-outside'); await act(students[2],'read');
  await choose(students[3],'g-why'); await choose(students[3],'g-quiet'); await act(students[3],'read');
  for (let i=0;i<4;i++) await stage(students[i],'compare');
  assert.equal(await a.locator('.palace-source-text').first().getAttribute('data-source-page'),'2');
  await a.locator('[data-character=source-prev]').click(); assert.equal(await a.locator('.palace-source-text').first().getAttribute('data-source-page'),'1');
  assert.equal(await students[1].locator('.palace-source-text').first().getAttribute('data-source-page'),'2');
  await a.locator('[data-character=source-next]').click();
  assert.equal(await a.locator('#character-reflection').count(),0);
  assert.equal(await a.locator('.palace-memory[open]').count(),0);
  const peerDetail=a.locator('.dialogue-peer-moments > details').first();
  await peerDetail.locator(':scope > summary').click(); assert(await peerDetail.evaluate(e=>e.open));
  assert(!((await peerDetail.innerText()).includes(privateText))); await peerDetail.locator(':scope > summary').click();
  for (const size of [{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:768}]) { await a.setViewportSize(size); await measure(a,`comparison-${size.width}`); }
  await a.evaluate(()=>{document.querySelector('#experience').scrollTop=0;window.scrollTo(0,0);});
  await a.screenshot({ path: `${out}/comparison-1366.png` });
  await a.locator('.settings-launcher').click();
  await a.locator('#text-size').focus(); await a.locator('#text-size').press('End');
  await a.selectOption('#reading-background','contrast'); await a.locator('#settings-dialog [data-close]').first().click();
  await a.setViewportSize({width:320,height:740}); await measure(a,'comparison-320-large-contrast');
  await a.screenshot({path:`${out}/comparison-320-large-contrast.png`});
  const peerText = await a.locator('.dialogue-peer-moments').innerText(); assert(!peerText.includes(privateText));
  for(let i=0;i<4;i++) await act(students[i],'compare-done'); for(let i=0;i<4;i++) await stage(students[i],'wrap');
  assert.equal(await a.inputValue('#character-reflection'),privateThought+'_대기중');
  assert.equal(await a.locator('.dialogue-peer-moments').count(),1);
  await a.locator('.dialogue-peer-return > summary').click();
  assert(!((await a.locator('.dialogue-peer-moments').innerText()).includes(privateText)));
  assert.equal(await a.inputValue('#character-reflection'),privateThought+'_대기중');
  await a.fill('#character-reflection',privateThought);
  await measure(a,'wrap-320-large-contrast');
  for(let i=0;i<4;i++) await act(students[i],'done');
  const gameRequests = requests.filter(r => !new URL(r.url).pathname.endsWith('/writing'));
  assert(!JSON.stringify(gameRequests).includes(privateText)); assert(!JSON.stringify(gameRequests).includes(privateThought)); assert(!JSON.stringify(store.rooms).includes(privateText));
  assert(Object.values(store.classrooms).some(c => JSON.stringify(c.writings).includes(privateThought)), 'submitted reflection reaches teacher collection');
  assert(!JSON.stringify(await snapshot(students[1])).includes(privateThought));
  checks.push('3/3/4/3 routes, common original page two, folded peer reading, early reflection carried to wrap, submitted writing restricted to teacher collection');
  const current = await snapshot(a); const rid=`class-${current.round}-${current.me}`;
  await a.goto(`${origin}/#experience-record:${rid}`); await a.locator('article.experience-record').waitFor();
  assert.equal(await a.locator('[data-record-action=resume]').count(),0); assert.equal(await a.locator('[data-record-script-note]').count(),0);
  const txt = await download(a); assert(txt.includes(privateText)); assert(txt.includes(privateThought)); await writeFile(`${out}/record.txt`,txt);
  const solo = await a.evaluate(()=>localStorage.getItem('iyagi-experience-records-v1'));
  await a.locator('[data-record-action=delete-ask]').click(); await a.locator('[data-record-action=delete-confirm]').click();
  await poll(a); assert.equal(await a.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).records.some(r=>r.id===id),{key:recordKey,id:rid}),false);
  assert.equal(await a.evaluate(()=>localStorage.getItem('iyagi-experience-records-v1')),solo);
  checks.push('read-only classroom record exports actual private text, deletes without resurrecting or changing solo storage');
  // The second group loses one physical browser context after authored speech.
  for (let i=4;i<8;i++) await choose(students[i],'g-name');
  for (let i=4;i<8;i++) await stage(students[i],'discuss');
  for (let i=4;i<8;i++) await act(students[i],'discussion-done');
  for (let i=4;i<8;i++) await stage(students[i],'final');
  const oldPage=students[4]; await oldPage.locator('[name=character-action][value=g-hard]').check();
  await oldPage.locator('[data-character=edit]').click(); await oldPage.fill('#character-authored','N4A_새기기에게보내지않는말');
  await oldPage.locator('[data-character=commit]').click(); await idle(oldPage);
  for(let i=5;i<8;i++) await choose(students[i],'g-name');
  await stage(oldPage,'branch'); const oldSeat=await snapshot(oldPage); await oldPage.context().close(); now+=13000;
  for(let i=5;i<8;i++) await poll(students[i]);
  await teacher.locator('#help-2 summary').click();
  await teacher.locator(`[data-class-command=recover][data-player="${oldSeat.me}"]`).click();
  await teacher.locator('.recovery').waitFor();
  const recoveryCodes=await teacher.locator('.recovery strong').allTextContents(); assert.equal(recoveryCodes.length,2);
  const returned=await page(390,844); await returned.goto(origin+'/#group');
  await returned.getByRole('button',{name:'복구코드로 돌아가기',exact:true}).click();
  await returned.fill('#room-code',recoveryCodes[0].trim()); await returned.fill('#recovery-code',recoveryCodes[1].trim());
  await returned.locator('#room-entry button[type=submit]').click(); await stage(returned,'branch');
  const unknownRecordId=`class-${oldSeat.round}-${oldSeat.me}`;
  const unknown=await returned.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).records.find(r=>r.id===id),{key:recordKey,id:unknownRecordId});
  const fabricated=characterWorkFor('honggildong-v3').nodes.courtyard.choices.find(c=>c.id==='g-hard').speech;
  assert(!unknown.snapshot.lines.some(l=>l.kind==='mine'&&l.text===fabricated));
  assert(!JSON.stringify(unknown).includes('N4A_새기기에게보내지않는말'));
  await returned.screenshot({path:`${out}/recovered-unknown.png`});
  await teacher.locator('[data-class-command=close][data-group="2"]').click();
  await returned.waitForFunction(()=>window.__iyagiQaRoom.snapshot.phase==='closed');
  assert.equal(Object.values(store.classrooms)[0].closed,false); assert.equal((await snapshot(students[5])).current.done,false);
  await returned.goto(`${origin}/#experience-record:${unknownRecordId}`); await returned.locator('article.experience-record').waitFor();
  const unknownText=await download(returned); assert(!unknownText.includes(fabricated)); assert(!unknownText.includes('N4A_새기기에게보내지않는말'));
  await writeFile(`${out}/unknown-record.txt`,unknownText);
  checks.push('new-device browser seat recovery shows unknown speech as meaning only; recovered record/txt never invents the student words; group-only close leaves other group intact');
  await teacher.locator('#class-ending summary').click(); await teacher.locator('[data-class-command=close]:not([data-group])').click(); await teacher.locator('#class-forget').waitFor();
  assert.equal(Object.values(store.classrooms)[0].closed,true);
  await students[1].waitForFunction(()=>window.__iyagiQaRoom.snapshot.phase==='closed');
  checks.push('teacher closes whole class after a partial group close');
  assert.deepEqual(errors,[]);
  await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks,geometry,errors,limits:['synthetic IME events, not native keyboard IME','Chromium only; no real pupils or Safari interaction','restart in separate real-HTTP checks']},null,2));
  console.log(JSON.stringify({result:'pass',checks,geometry}));
} catch(error) {
  if (activePage && !activePage.isClosed()) { await activePage.screenshot({path:`${out}/failure-screen.png`,fullPage:true}); await writeFile(`${out}/failure-ui.txt`,await activePage.locator('#experience').innerText()); }
  await writeFile(`${out}/failure.json`,JSON.stringify({error:String(error),checks,geometry,errors},null,2));
  throw error;
} finally { await browser.close(); await new Promise(r=>server.close(r)); }
