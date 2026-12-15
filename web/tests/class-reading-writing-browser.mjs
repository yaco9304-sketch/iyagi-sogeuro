import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { dialogueForRole } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { getTeacherWriting, readingSupport } from '../server/class-writing-store.js';
import {experienceFixture} from './record-fixtures.mjs';
import {experienceStorageKey} from '../dist/experience-records.js';
import { legacyShortCases } from './legacy-short-cases.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const errors = [], checks = [], pages = [], stops = [], posts = [], imeChecks=[], geometry=[];
const archived=process.env.IYAGI_QA_ARCHIVED_SHORT==='1';
const participants = Number(process.env.IYAGI_QA_PARTICIPANTS || 4), limit = Number(process.env.IYAGI_QA_CASE_LIMIT || 8);
assert([3,4].includes(participants)); assert(Number.isInteger(limit) && limit >= 1 && limit <= 8);
async function page(width = 1366, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true });
  const p = await context.newPage(); pages.push(p); p.setDefaultTimeout(12000); p.on('pageerror', e => errors.push(e.message)); p.on('dialog', d => d.accept());
  p.on('request', r => { if (r.method() === 'POST' && /\/writing$/.test(r.url())) posts.push(r.postDataJSON()); }); return p;
}
async function api(path, { body, token } = {}) {
  const r = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const value = await r.json(); assert(r.ok, JSON.stringify(value)); return value;
}
const snap = async seat => (await api(`/api/rooms/${seat.snapshot.code}?protocol=8`, { token: seat.token })).snapshot;
async function act(seat, type, fields = {}) { const s = await snap(seat); return api(`/api/rooms/${s.code}/commands`, { token: seat.token, body: { type, protocol: 8, requestId: crypto.randomUUID(), version: s.version, round: s.round, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, beat: s.beat, configEpoch: s.configEpoch, ...fields } }); }
const idle = p => waitForAsyncCondition(p, async () => { const r = (await import('/room-client.js')).roomClient; return !r.busy && !r.pending; });
const stage = (p, value) => waitForAsyncCondition(p, async v => { const r = (await import('/room-client.js')).roomClient; await r.poll(); return r.snapshot?.stage === v; }, value);
async function command(p, type) { await p.locator(`[data-command="${type}"]:not(:disabled)`).last().click(); await idle(p); }
const shot = (p, name) => p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
async function create(episode, role, deep = false) {
  const teacher = await page();
  if(archived&&!deep){const created=await api('/api/classes',{body:{episode,role,groups:1,writingVersion:readingWritingVersion,rosterVersion:'class-roster-v1',requestId:crypto.randomUUID()}});await teacher.addInitScript(value=>sessionStorage.setItem('iyagi-teacher-class-v1',JSON.stringify({session:{code:value.snapshot.code,token:value.token},pending:null})),created);await teacher.goto(origin+'/classroom.html');await teacher.locator('.join-code').waitFor();}
  else{await teacher.goto(origin + '/classroom.html');
  await teacher.locator(`[name=episode][value="${episode}"]`).check(); await teacher.locator(`[name=role][value="${role}"]`).check();
  if (deep) await teacher.locator('[name=activityVersion][value="literary-class-v3"]').check();
  await teacher.fill('#teacher-groups', '1'); await teacher.locator('#teacher-create button[type=submit]').click();}
  const code = (await teacher.locator('.join-code').innerText()).trim(); assert.equal(store.classrooms[code].writingVersion, readingWritingVersion);
  const student = await page(1024, 768); await student.goto(origin); await student.locator('[data-class-entry]').click();
  await student.fill('#class-code-input', code); await student.locator('#class-code button').click(); await student.fill('#class-name', '검증학생'); await student.selectOption('#class-group', '1'); await student.locator('#class-join button').click();
  await student.locator(deep ? '[data-reading-room=ready]' : '[data-command=ready]').click(); await idle(student);
  const peers = [];
  for (let i = 0; i < participants - 1; i++) { const s = await api(`/api/classes/${code}/join`, { body: { protocol: 8, nickname: '합성친구' + i, group: 1, requestId: crypto.randomUUID() } }); peers.push(s); await act(s, 'ready', { ready: true }); }
  const timer = setInterval(() => { for (const s of peers) snap(s).catch(() => {}); }, 2000); stops.push(() => clearInterval(timer));
  await teacher.locator(participants === 3 ? '[data-class-command=start-three]:not(:disabled)' : '[data-class-command=start]:not(:disabled)').click();
  return { teacher, student, peers, code, close: async () => { clearInterval(timer); await teacher.context().close(); await student.context().close(); } };
}

try {
  const cases = archived?legacyShortCases:legacyShortCases.filter(([e, r]) => !dialogueForRole(e.id, r.id));
  for (const [index, [e, role]] of cases.slice(0, limit).entries()) {
    const f = await create(e.id, role.id), { teacher: t, student: p, peers, code } = f;
    await stage(p, 'first');
    const current=!dialogueForRole(e.id,role.id);
    if(current) {
      await p.locator('.reading-help-open').click();
      const dialog=p.locator('dialog.reading-help[open]');
      await dialog.getByRole('button',{name:'선생님께 질문하기'}).click();
      await dialog.getByText('질문을 보냈어요',{exact:true}).waitFor();
      await dialog.getByRole('button',{name:'닫기'}).click();
    }
    await p.locator('[name=discussion-choice], [data-action=discussion-next]').first().waitFor({state:'attached'});
    for (let n = 0; n < 30 && !await p.locator('[name=discussion-choice]').count(); n++) await p.locator('[data-action=discussion-next]').click();
    const choice = choiceScene(e.id, role.id).choices[0].id;
    await p.locator(`[name=discussion-choice][value="${choice}"]`).check(); await command(p, 'first'); for (const s of peers) await act(s, 'first', { action: choice });
    await stage(p, 'discuss');
    await p.locator('[data-action=discussion-next], [data-command=discussion-done]').first().waitFor();
    if (await p.locator('[data-action=discussion-next]').count()) await p.locator('[data-action=discussion-next]').click();
    await command(p, 'discussion-done'); for (const s of peers) await act(s, 'discussion-done');
    await command(p, 'open-final'); await stage(p, 'final');
    await p.locator(`[name=discussion-choice][value="${choice}"]`).check(); await command(p, 'final'); for (const s of peers) await act(s, 'final', { action: choice });
    await stage(p, 'branch');
    await p.locator('[data-command=read], [data-action=discussion-next]').first().waitFor();
    for (let n = 0; n < 30 && !await p.locator('[data-command=read]').count(); n++) await p.locator('[data-action=discussion-next]').click();
    await command(p, 'read'); for (const s of peers) await act(s, 'read'); await stage(p, 'compare');
    await p.locator('[data-command=compare-done], [data-command=compare-page]').first().waitFor();
    for (let n = 0; n < 10 && !await p.locator('[data-command=compare-done]').count(); n++) await command(p, 'compare-page');
    await command(p, 'compare-done'); for (const s of peers) await act(s, 'compare-done'); await command(p, 'open-wrap'); await stage(p, 'wrap');
    await p.locator('[data-action=open-original]').click();
    // S4: every non-reading-only source offered by this actual role screen belongs to the server edition.
    const shown = [];
    for (let n = 0; n < e.passages.length; n++) {
      const text = await p.locator('.original-passage .source-text').innerText();
      const source = e.passages.find(v => v.reading === text); assert(source, 'visible source matches canonical edition'); shown.push(source.id);
      if (n < e.passages.length - 1) await p.locator('[data-action=next-source]').click();
    }
    assert.deepEqual(shown, e.passages.map(v => v.id));
    while (await p.locator('[data-action=interpret]').count() === 0) await p.locator('[data-action=previous-source]').click();
    await p.locator('[data-action=interpret]').click();
    const thought = `${role.id}_원작을_읽은_감상`, count = posts.length;
    await p.fill('#room-reflection', thought);
    if(current) {
      const key=store.classrooms[code].token;
      const {round,participant,aid}=getTeacherWriting(store,code,key).support.find(r=>r.aid.requests?.[0]);
      assert(aid.requests[0]);
      readingSupport(store,code,key,true,{type:'assign',round,participant,mode:'guided',goal:2,prompt:'어떤 말이 마음에 남았나요?'});
      await p.setViewportSize({width:844,height:390});
      await p.getByRole('button',{name:'선생님 질문 1'}).click();
      const dialog=p.locator('dialog.reading-help[open]');
      await dialog.getByText('어떤 말이 마음에 남았나요?').waitFor();
      await dialog.locator('section button').first().click();
      await dialog.getByLabel('내 생각',{exact:true}).fill('토끼가 꾀를 내는 말이 마음에 남았어요.');
      await dialog.getByRole('button',{name:'선생님께 답 보내기'}).click();
      await dialog.getByText(/보낸 생각/).waitFor();
      await dialog.getByRole('button',{name:'닫기'}).click();
      assert.equal(await p.inputValue('#room-reflection'),thought);
      await p.setViewportSize({width:1366,height:768});
    }
    await p.waitForTimeout(1800); assert.equal(posts.length, count, 'typing sends no writing');
    if(archived){
      await p.locator('#room-reflection').focus();await p.evaluate(()=>{window.reactRoomEditor=document.querySelector('#room-reflection');});const cdp=await p.context().newCDPSession(p);
      await cdp.send('Input.imeSetComposition',{text:'함',selectionStart:1,selectionEnd:1});await t.locator('[data-class-command=pause][data-group="1"]').click();await p.evaluate(async()=>{const r=(await import('/room-client.js')).roomClient;await r.poll();r.emit('status');});assert(await p.evaluate(()=>window.reactRoomEditor===document.querySelector('#room-reflection')&&document.activeElement===window.reactRoomEditor));
      await cdp.send('Input.insertText',{text:'함'});await t.locator('[data-class-command=resume][data-group="1"]').click();await p.evaluate(async()=>{await(await import('/room-client.js')).roomClient.poll();});assert(await p.evaluate(()=>window.reactRoomEditor===document.querySelector('#room-reflection')));await p.fill('#room-reflection',thought);await cdp.detach();
      const original=experienceFixture(e.id,e.roles[0].id),raw=JSON.stringify({version:1,records:[original],active:{}});await p.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:experienceStorageKey,raw});await p.locator('[data-solo-thought-for="room-reflection"]').click();await p.locator('.solo-thought-dialog[open]').waitFor();await p.selectOption('#solo-thought-select','0');await p.fill('#solo-thought-text','혼자 할 때 쓴 생각 일부');
      await p.locator('.solo-thought-dialog button[type=submit]').click();assert.equal(await p.inputValue('#room-reflection'),thought);await p.locator('.solo-thought-dialog [name=myWriting]').check();await p.locator('.solo-thought-dialog button[type=submit]').click();await p.locator('.solo-thought-dialog[open]').waitFor({state:'hidden'});assert.match(await p.inputValue('#room-reflection'),/혼자 할 때 쓴 생각 일부/);assert.equal(await p.evaluate(key=>localStorage.getItem(key),experienceStorageKey),raw);assert.equal(await p.locator('img[src=x]').count(),0);await p.fill('#room-reflection',thought);assert.equal(posts.length,count,'IME, pause and confirmed local import do not submit writing');
      imeChecks.push({episode:e.id,role:role.id,realKoreanComposition:true,stableEditorDuringRealPauseAndResume:true,localImportRequiresConsent:true,sourceRecordBytesPreserved:true,noWritingPost:true});
    }
    await p.locator('[data-action=reading-reason]').click();
    if(archived){for(const [width,height]of [[1024,768],[768,1024],[1366,620],[390,844]])for(const scale of [1,2]){await p.setViewportSize({width,height});await p.evaluate(n=>document.documentElement.style.setProperty('--read-scale',n),scale);for(const control of [p.locator('#room-reflection'),p.locator('[data-action=group-finish]')]){await control.scrollIntoViewIfNeeded();assert(await control.evaluate(n=>{const b=n.getBoundingClientRect();return n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}));}const values=await p.evaluate(()=>({horizontal:document.documentElement.scrollWidth-innerWidth,text:document.querySelector('#room-reflection').value,same:window.reactRoomEditor===document.querySelector('#room-reflection')}));assert(values.horizontal<=1);assert.equal(values.text,thought);assert(values.same);geometry.push({episode:e.id,role:role.id,width,height,scale,...values});}await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));await p.setViewportSize({width:390,height:844});}
    if(archived){await p.reload();await p.locator('#room-reflection').waitFor();assert.equal(await p.inputValue('#room-reflection'),thought);await p.waitForFunction(({work,skin})=>document.body.dataset.bgmWork===work&&document.body.dataset.bookTheme===skin,{work:e.id,skin:e.presentation});if(await p.locator('[data-action=reading-reason]').count())await p.locator('[data-action=reading-reason]').click();}
    if (index === 0) {
      for (const [width, height] of [[320, 740], [390, 844], [820, 1180], [1366, 768]]) {
        await p.setViewportSize({ width, height });
        const g = await p.evaluate(() => ({ horizontal: document.documentElement.scrollWidth - innerWidth, text: document.querySelector('#room-reflection').value })); assert(g.horizontal <= 1); assert.equal(g.text, thought); await shot(p, `short-${width}`);
      }
      let drop = true;
      await p.route('**/api/rooms/*/writing', async route => { if (drop && route.request().method() === 'POST') { drop = false; await route.fetch(); await route.abort('failed'); } else await route.continue(); });
      await p.locator('[data-action=group-finish]').click(); await p.locator('[data-class-writing-status]', { hasText: '보내지 못' }).waitFor();
      assert.equal(await p.locator('[data-class-writing-skip]').count(), 1); assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records[0].revision, 1);
      await p.unroute('**/api/rooms/*/writing'); await p.reload();
      await p.locator('[data-class-writing-status]', { hasText: '1회 제출' }).waitFor();
      assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records[0].revision, 1, 'lost reply/reload is idempotent');
      if (await p.locator('[data-action=reading-reason]').count()) await p.locator('[data-action=reading-reason]').click();
    }
    if (index === 1) {
      await p.route('**/api/rooms/*/writing', route => route.request().method() === 'POST' ? route.abort('failed') : route.continue());
      await p.locator('[data-action=group-finish]').click();
      await p.locator('[data-class-writing-status]', { hasText: '보내지 못' }).waitFor();
      assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records.length, 0);
      await p.locator('[data-class-writing-skip]').click(); await p.locator('.finish-role').waitFor();
      assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records.length, 0, 'finish without submission never claims a collected essay');
      await p.unroute('**/api/rooms/*/writing');
      await p.locator('.class-writing-record > summary').click(); await p.locator('[data-class-writing-send]').click();
      await p.locator('[data-class-writing-status]', { hasText: '1회 제출' }).waitFor();
    } else {
      await p.locator('[data-action=group-finish]').click();
      await p.locator('.finish-role').waitFor();
    }
    const result = getTeacherWriting(store, code, store.classrooms[code].token); assert.equal(result.records[0].reflections[0].text, thought);
    assert(shown.includes(result.records[0].reflections[0].passage));
    for (const s of peers) { assert(!JSON.stringify(await snap(s)).includes(thought)); await act(s, 'done'); }
    await t.locator('#writing-load').click(); await t.locator('#writing-content > details > summary').first().click(); await t.locator('#writing-content').getByText(thought, { exact: true }).waitFor();
    await shot(t, `teacher-${role.id}`);
    checks.push({ episode: e.id, role: role.id, result: 'pass', shownSources: shown, submittedSource: result.records[0].reflections[0].passage, coverage: `teacher and one student actual UI, ${participants - 1} synthetic HTTP peers` });
    await f.close();
  }
  assert.deepEqual(errors, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, errors, imeChecks, geometry, writingPosts: posts.length, scope: `${checks.length} ${archived?'archived':'default'} short roles, ${participants} participants; deep reading covered separately; no real students` }, null, 2));
} catch (error) {
  for (const [i, p] of pages.entries()) if (!p.isClosed()) await shot(p, `failure-${i}`);
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, checks, errors, posts }, null, 2)); throw error;
} finally { for (const stop of stops) stop(); await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
