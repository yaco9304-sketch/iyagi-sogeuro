// Replays the published room and the two proposed classroom readings on loopback.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom } from '../server/classroom-store.js';
import { getTeacherWriting } from '../server/class-writing-store.js';
import { ensembleVersion, ensembleReflectionForm, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { emperorProposalPilot, hasProposalScenes } from '../dist/ensemble-picture-editions.js';
import { dialogueLine } from '../dist/ensemble-content-v13.js';
import { roomSessionKey } from '../dist/story-storage-keys.js';
import { openTeacherTask } from './teacher-navigation.mjs';

const preview = process.argv.includes('--preview');
const out = process.env.IYAGI_QA_OUTPUT;
if (out) await mkdir(out, {recursive:true});
const store = new RoomStore();
const server = createServer({store});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: !preview,
});
const sizes = {tablet:{width:1024,height:768}, phone:{width:844,height:390}, smallPhone:{width:667,height:375}, laptop:{width:1366,height:768}};
const errors = [], results = [];
const episode = 'emperor-clothes-v1', decision = 'king-plan-response';
const privateNotes = ['직공의 설명과 내 눈에 보인 것을 따로 적어 두었다.', '베틀을 떠나기 전에 내 눈에 보인 자리를 따로 적었다.'];
const offers = [
  {action:'together', speech:'폐하, 저와 함께 베틀을 보러 가시지요.', contrary:'행진 준비를 먼저 미루고 싶습니다.'},
  {action:'hold', speech:'폐하, 옷감을 볼 때까지 행진 준비를 미루면 어떨까요?', contrary:'지금 함께 베틀을 보러 가시지요.'},
];
const cleanText = str => str.replace(/\s/g, '');
const eventRequest = snap => ({
  protocol:9, version:snap.version, activityVersion:snap.activityVersion, instanceId:snap.instanceId,
  contentDigest:snap.contentDigest, round:snap.round, beat:snap.beat, configEpoch:snap.configEpoch, requestId:randomUUID(),
});

function classroom(edition) {
  const teacher = createClassroom(store, {episode, role:'emperor-minister', groups:1, activityVersion:edition,
    writingVersion:ensembleWritingVersion, reflectionForm:ensembleReflectionForm, requestId:randomUUID()}, {allowEmperorPilot:true});
  const code = teacher.snapshot.code;
  const seats = ['여울','별빛','솔잎','단비'].map(nickname =>
    joinClassroom(store, code, {group:1,nickname,protocol:9,requestId:randomUUID()}));
  const snap = index => store.get(seats[index].snapshot.code, seats[index].token, 9);
  const send = (index, body) => store.command(seats[index].snapshot.code, seats[index].token, body);
  const act = (index, action, speech) => {
    const state = snap(index);
    return send(index, {...eventRequest(state), type:'ensemble-action', action, ensembleRevision:state.current.revision, ...(speech ? {speech} : {})});
  };
  seats.forEach((_, index) => send(index, {...eventRequest(snap(index)), type:'ready', ready:true}));
  classroomCommand(store, code, teacher.token, {type:'start', requestId:randomUUID()});
  function prepare(pair) {
    for (const action of ['separate-notes','both','compare','plan']) {
      const index = pair * 2 + snap(pair * 2).current.actor;
      act(index, action, action === 'both' ? privateNotes[pair] : undefined);
    }
    assert.equal(snap(pair*2).current.node, 'minister-plan');
  }
  return {code, teacher, seats, snap, send, act, prepare};
}

async function pageFor(f, index, size = 'tablet') {
  const ctx = await browser.newContext({viewport:sizes[size], hasTouch:size !== 'laptop'});
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(({key,session}) => sessionStorage.setItem(key,JSON.stringify(session)), {
    key:roomSessionKey, session:{code:f.seats[index].snapshot.code, token:f.seats[index].token, protocol:9},
  });
  await page.goto(base + '/ensemble.html?class=' + f.code);
  return page;
}

async function snapshotImage(page, name) {
  if (out) await page.screenshot({path:join(out, name + '.jpg'), type:'jpeg', quality:84});
}

async function readPages(page, expected, name) {
  const text = page.locator('#scene-passage');
  await text.waitFor();
  await page.evaluate(async () => { await document.fonts.ready; await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); });
  const pages = [];
  for (let turn = 0; turn < 20; turn++) {
    const part = await text.innerText();
    pages.push(part);
    // Check the actual glyphs, including the last line, against the visible page.
    const clipped = await text.evaluate(el => {
      const panel = el.closest('.scene-passage-leaf').getBoundingClientRect();
      const main = el.closest('#scene-reading-area').getBoundingClientRect();
      const range = document.createRange(), node = el.firstChild;
      for (let i = 0; i < node.length; i++) {
        if (!node.textContent[i].trim()) continue;
        range.setStart(node,i); range.setEnd(node,i+1);
        const r = range.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        if (!el.contains(hit) || r.top < Math.max(0,panel.top,main.top)-2 || r.bottom > Math.min(innerHeight,panel.bottom,main.bottom)+2 ||
            r.left < panel.left-2 || r.right > Math.min(innerWidth,panel.right)+2) {
          return {letter:node.textContent[i],left:r.left,right:r.right,top:r.top,bottom:r.bottom,leaf:panel.toJSON()};
        }
      }
      return null;
    });
    if (clipped && name) await snapshotImage(page, name + '-clipped');
    assert.equal(clipped,null,name + ': visible letters on leaf ' + (turn+1));
    if (name) await snapshotImage(page, turn === 0 ? name : name+'-p'+(turn+1));
    const next = page.getByRole('button', {name:'다음 쪽',exact:true});
    if (!await next.count()) break;
    await next.click();
    await page.waitForFunction(previous => document.querySelector('#scene-passage')?.textContent !== previous,part);
    await page.locator('.paper-turn').waitFor({state:'detached'});
  }
  assert.equal(cleanText(pages.join('')), cleanText(expected), name + ': whole passage');
  return pages.length;
}

async function openActions(page) {
  const skip = page.locator('[data-act-now]:visible').first();
  if (await skip.count()) await skip.click();
  else await page.getByRole('button',{name:'행동 고르기',exact:true}).click();
  await page.locator('input[name=action]').first().waitFor({state:'attached'});
}

async function submit(page, action, speech) {
  await page.locator('label[for="choice-' + action + '"]').click();
  if (speech) {
    await page.locator('#write-own button[aria-haspopup=dialog]').click();
    await page.locator('#speech:visible').fill(speech);
    await page.getByRole('button',{name:'닫고 계속하기',exact:true}).click();
  }
  const sent = page.waitForRequest(req => req.method() === 'POST' && req.url().endsWith('/commands') && req.postDataJSON()?.action === action);
  await page.locator('#act button[type=submit]').click();
  const request = await sent;
  const response = await request.response();
  assert(response?.ok(), 'action accepted: ' + action);
  return request.postDataJSON();
}

async function visibleOnPage(locator) {
  assert(await locator.isVisible());
  assert(await locator.evaluate(el => {
    const box = el.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0 || box.top < -1 || box.bottom > innerHeight + 1) return false;
    const hit = document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
    return Boolean(hit && (el.contains(hit) || hit.contains(el)));
  }), 'the element is reachable on the open page');
}

async function checkLettering(page) {
  // Check the lettering itself: a floating settings button can cover just the first word.
  const covered = await page.locator('#ensemble .paper-spread[data-turn-phase]').evaluate(el => {
    const range = document.createRange();
    for (const target of el.querySelectorAll('.scene-first-reply .dialogue-receipt, .paper-illustration > .choice-moment, .proposal-action, .proposal-words > strong, .proposal-preview, label[for="choice-inspect"], label[for="choice-hold"]')) {
      const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      const bottom = target.getBoundingClientRect().bottom;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let i = 0; i < node.length; i++) {
          if (!node.data[i].trim()) continue;
          range.setStart(node,i); range.setEnd(node,i+1);
          const box = range.getBoundingClientRect();
          if (box.width < 1 || (target.matches('.proposal-preview') && box.top >= bottom - 1)) continue;
          const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          if (!hit || !target.contains(hit)) return {letter:node.data[i], over:hit?.tagName, target:target.className, x:box.x, y:box.y};
        }
      }
    }
    return null;
  });
  if (covered) await snapshotImage(page, 'covered');
  assert.equal(covered, null, 'visible words clear the settings button and page number');
}

async function inspectProposal(page, message, size, phase, tag) {
  const receipt = page.getByRole('region', {name:'신하의 제안'});
  const label = receipt.getByText('신하가 고른 행동', {exact:true});
  await label.waitFor();
  await visibleOnPage(label);
  await visibleOnPage(receipt.getByText(message.label, {exact:true}));
  const words = receipt.getByText('신하가 덧붙인 말', {exact:true});
  const quote = receipt.locator('.proposal-preview');
  assert.equal(await page.locator('.scene-first-reply:visible').count(), 0);
  if (!message.speech) {
    assert.equal(await words.count(), 0);
    assert.equal(await quote.count(), 0);
    return;
  }
  await visibleOnPage(words.first());
  await visibleOnPage(quote);
  assert.equal(await quote.textContent(), message.speech);
  if (message.speech.length < 500) {
    assert(await quote.evaluate(el => el.scrollHeight <= el.clientHeight + 1), 'the complete short reply is visible');
    return;
  }
  const full = receipt.getByRole('button', {name:/말 전체/});
  await full.waitFor();
  await visibleOnPage(full);
  if (size === 'laptop') {
    await full.focus();
    await page.keyboard.press('Enter');
  } else await full.tap();
  const dialog = page.getByRole('dialog', {name:'신하가 덧붙인 말'});
  const body = dialog.locator('.story-info-body');
  assert.equal(await body.locator('p').textContent(), message.speech);
  await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
  assert(await body.evaluate(el => {
    const node = el.querySelector('p').firstChild;
    const range = document.createRange();
    range.setStart(node, node.length - 1); range.setEnd(node, node.length);
    const last = range.getBoundingClientRect(), viewport = el.getBoundingClientRect();
    return last.top >= viewport.top - 1 && last.bottom <= Math.min(innerHeight, viewport.bottom) + 1;
  }), 'the final character can be reached in the open letter');
  if (tag && size === 'smallPhone' && phase === 'reading') await snapshotImage(page, 'long-speech-final-line');
  if (size === 'laptop') await page.keyboard.press('Escape');
  else await dialog.getByRole('button', {name:'닫고 계속하기'}).tap();
  await dialog.waitFor({state:'hidden'});
  assert(await full.evaluate(el => el === document.activeElement), 'closing returns focus to the full-text button');
}

async function inspectDecision(f, index, size, tag) {
  const page = await pageFor(f, index, size);
  try {
    const view = f.snap(index).current;
    assert.equal(view.node, decision);
    await page.locator('#scene-passage').waitFor();
    await page.reload();
    const message = view.events.at(-1);
    await page.locator('.scene-chapter-progress').filter({hasText:'가상 체험'}).waitFor();
    const pilot = hasProposalScenes(view.edition);
    if (pilot) await inspectProposal(page, message, size, 'reading', tag);
    else if (message.speech) {
      await page.locator('.scene-first-reply').getByText('“'+message.speech+'”',{exact:true}).waitFor();
    }
    for (const note of privateNotes) assert(!await page.getByText(note,{exact:false}).count());
    await checkLettering(page);
    if (size === 'laptop') {
      await page.locator('#scene-passage').focus();
      await page.keyboard.press('Tab');
      assert(await page.locator('.scene-reading-nav button:last-child').evaluate(el=>el===document.activeElement),
        'the action button follows the last paragraph in keyboard order');
    }
    const pages = await readPages(page, view.text, tag);
    await openActions(page);
    assert.deepEqual(await page.locator('input[name=action]').evaluateAll(els => els.map(e=>e.value)), ['inspect','hold']);
    for (const option of ['inspect','hold']) {
      const label = page.locator('label[for="choice-'+option+'"]');
      await label.click();
      assert(await page.locator('#choice-'+option).isChecked());
    }
    if (!pilot && size === 'smallPhone') await snapshotImage(page, tag + '-choosing');
    await checkLettering(page);
    if (pilot) {
      await inspectProposal(page, message, size, 'choosing', tag);
      assert(await page.locator('#choice-hold').isChecked());
      if (tag.includes('contrary')) await snapshotImage(page, tag + '-choosing');
    }
    const history = page.locator('#open-history');
    if (!await history.isVisible()) await page.locator('#scene-help').click();
    await history.click();
    const log = page.locator('#reading:visible');
    const actionEntry = log.locator('p').filter({hasText:message.label}).locator('..');
    await actionEntry.waitFor();
    if (message.speech) await actionEntry.getByText(message.speech,{exact:true}).waitFor();
    for (const note of privateNotes) assert(!await log.getByText(note,{exact:true}).count());
    return {text:view.text,pages};
  } finally {await page.context().close();}
}

async function finishAndRead(f, page, kingIndex) {
  for (const pair of [0,1]) {
    for (let step=0; f.snap(pair*2).current.node !== 'end'; step++) {
      assert(step < 55);
      const index = pair*2 + f.snap(pair*2).current.actor;
      const v = f.snap(index).current, choice = v.choices[0];
      f.act(index, choice.id, dialogueLine(episode, v.edition, v.node, choice.id) ? choice.label : undefined);
    }
  }
  for (const i of [0,1,2,3].filter(i=>i!==kingIndex)) f.act(i,'read-original');
  assert.equal(f.snap(kingIndex).current.comparisons,null);
  await page.reload();
  await page.locator('#write-from-play').click();
  const event = f.snap(kingIndex).current.events.find(e => e.node === decision);
  await page.locator('#reflection-choice').selectOption(String(event.id));
  const inspected = event.action === 'inspect';
  const firstThought = inspected ? '직공의 설명만 듣고 옷감을 봤다고 할 수는 없다고 생각했다.'
    : '옷감이 있는지 아직 몰라서 준비를 미루고 싶었다.';
  const teacherNote = inspected ? '베틀을 보러 간 일과 신하에게 들은 말을 나누어 읽었다.'
    : '신하가 베틀 앞에서 한 말과 내가 준비를 미룬 까닭을 비교했다.';
  const imageSuffix = inspected ? '' : '-hold';
  await page.locator('#reflection-text').fill(firstThought);
  await page.getByRole('button',{name:'선생님에게 제출하기',exact:true}).click();
  await page.locator('#submitted-thought').waitFor();
  await page.locator('#append-reading').click();
  const marks = page.locator('#reading [data-source-pick]');
  for (let turn=0; (await page.locator('#reading-title').innerText()) !== '신하의 말, 임금의 말'; turn++) {
    assert(turn < 50, 'reach the pilot scene in the original');
    await page.locator('#reading button[data-page="1"]').click();
  }
  await marks.first().click();
  await page.locator('#after-reading').fill(teacherNote);
  await page.getByRole('button',{name:'선생님에게 덧붙여 제출하기',exact:true}).click();
  await page.locator('#reading').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'결말과 체험 기록 열기'}).click();
  await page.locator('.learning-comparisons > summary').click();
  await page.locator('.learning-comparisons .compare').waitFor();
  const data = f.snap(kingIndex).current;
  assert.equal(data.comparisons.length,2);
  const pairActions = [];
  for (const pair of data.comparisons) {
    const expected = pair.pair === 1 ? ['together', inspected ? 'inspect' : 'hold'] : ['hold', inspected ? 'hold' : 'inspect'];
    const offer = pair.events.find(e => e.node === 'minister-plan'), reply = pair.events.find(e => e.node === decision);
    assert.deepEqual([offer.action,reply.action], expected);
    const card = page.locator('.learning-comparisons .compare > section').filter({has:page.getByRole('heading',{name:pair.pair+'쌍의 결과'})});
    await card.getByText('선택한 행동 보기',{exact:true}).click();
    const records = card.locator('details[open] p');
    for (const entry of [offer,reply]) {
      const row = records.filter({hasText:entry.label});
      assert.equal(await row.count(),1);
      assert.equal(await row.locator('strong').innerText(),entry.role);
      await row.scrollIntoViewIfNeeded();
      await visibleOnPage(row);
    }
    pairActions.push({pair:pair.pair, proposal:offer.action, decision:reply.action, label:reply.label});
  }
  const firstReply = page.locator('.learning-comparisons .compare > section').first().locator('details[open] p').filter({hasText:pairActions[0].label});
  await firstReply.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  await visibleOnPage(firstReply);
  await snapshotImage(page, 'class-pair-comparison' + imageSuffix);
  assert(data.comparisons.every(pair=>pair.events.every(e=>!e.private && !e.speech)));
  assert(!JSON.stringify(f.snap(2).current).includes(teacherNote));
  const teacher = await browser.newPage({viewport:sizes.laptop});
  try {
    await teacher.addInitScript(credentials=>sessionStorage.setItem('iyagi-ensemble-teacher-v1',JSON.stringify(credentials)),
      {code:f.code,token:f.teacher.token,key:''});
    await teacher.goto(base+'/teacher.html');
    await openTeacherTask(teacher,'writing');
    const writing = teacher.locator('#teacher-writing');
    await writing.getByRole('button',{name:'감상 제출 1',exact:true}).click();
    await writing.locator('.student-writing > summary').filter({hasText:'별빛'}).click();
    const entry = getTeacherWriting(store,f.code,f.teacher.token).records.find(r=>r.nickname==='별빛').reflections[0];
    await writing.getByText(firstThought,{exact:true}).waitFor();
    await writing.getByText('돌아본 선택 · '+entry.choiceLabel,{exact:true}).waitFor();
    await writing.getByText('나중에 짚은 원작 대목',{exact:true}).click();
    await writing.getByText(entry.source.text,{exact:true}).waitFor();
    await writing.getByText(teacherNote,{exact:true}).waitFor();
    await snapshotImage(teacher, 'teacher-original-and-response' + imageSuffix);
    for (const note of privateNotes) assert(!JSON.stringify(getClassroom(store,f.code,f.teacher.token)).includes(note));
    await writing.getByRole('button',{name:'전체 학생 4',exact:true}).click();
    const minister = writing.locator('.student-writing').filter({hasText:'여울'});
    await minister.locator('summary').filter({hasText:'대사 1 · 메모 1 · 감상 0'}).click();
    await minister.getByText(/짝에게 전하지 않은 메모/).waitFor();
    await minister.getByText(privateNotes[0], {exact:true}).waitFor();
    await snapshotImage(teacher, 'teacher-private-note' + imageSuffix);
    const submissions = getTeacherWriting(store,f.code,f.teacher.token).records;
    for (const [pair, nickname] of ['여울','솔잎'].entries()) {
      const submitted = submissions.find(record => record.nickname === nickname);
      const proposal = f.snap(pair*2).current.events.find(e => e.node === 'minister-plan');
      assert.equal(submitted.speeches.filter(line => line.text === proposal.speech).length, 1);
      assert.deepEqual(submitted.privateNotes.map(note=>note.text), [privateNotes[pair]]);
      assert(!JSON.stringify(submitted.speeches).includes(privateNotes[pair]));
      assert(!JSON.stringify(submitted).includes(privateNotes[1-pair]));
    }
    return {action:event.action,ending:data.ending?.title,source:entry.source.title,choice:entry.choiceLabel,pairActions};
  } finally {await teacher.close();}
}

async function runClass(edition, opposed) {
  const f = classroom(edition);
  const pilot = hasProposalScenes(edition);
  let retainedKing;
  const originalTexts = [];
  try {
    for (const [pair,offer] of offers.entries()) {
      const speech = opposed ? offer.contrary : offer.speech;
      const ministerIndex=pair*2, kingIndex=ministerIndex+1;
      const otherIndex=pair===0?2:0, otherRevision=f.snap(otherIndex).current.revision;
      f.prepare(pair);
      const minister=await pageFor(f,ministerIndex), king=await pageFor(f,kingIndex);
      try {
        await minister.locator('#scene-passage').waitFor();
        await openActions(minister);
        const packet=await submit(minister,offer.action,speech);
        // Retry the actual HTTP command after its first success.
        const retry = (page, index, body) => page.request.post(base+'/api/rooms/'+f.seats[index].snapshot.code+'/commands',{
          headers:{Authorization:'Bearer '+f.seats[index].token}, data:body,
        });
        assert((await retry(minister,ministerIndex,packet)).ok());
        assert.equal(f.snap(kingIndex).current.events.filter(e=>e.node==='minister-plan').length,1);
        assert(f.snap(ministerIndex).current.events.some(e=>e.node==='loom-notes'&&e.private));
        assert(f.snap(kingIndex).current.events.every(e=>!e.private));
        assert(!JSON.stringify(f.snap(otherIndex).current).includes(privateNotes[pair]));
        assert(!JSON.stringify(f.snap(otherIndex).current).includes(speech));
        const text = f.snap(kingIndex).current.text;
        const label = edition===ensembleVersion ? edition.replace('ensemble-', '') : pilot ? 'pilot' : 'v16';
        const measure = {};
        for (const size of Object.keys(sizes)) {
          const tag = opposed ? (size === 'smallPhone' ? 'contrary-'+offer.action : '') : label+'-'+offer.action+'-'+size;
          const measured=await inspectDecision(f,kingIndex,size,tag);
          measure[size]=measured.pages;
        }
        originalTexts.push(text);
        await king.reload();
        await king.locator('#scene-passage').waitFor();
        await openActions(king);
        const action=(pair===0)!==opposed?'inspect':'hold';
        if (pilot && opposed) {
          const button = king.locator('#act button[type=submit]');
          const choice = king.locator('#choice-'+action);
          await king.locator('label[for="choice-'+action+'"]').click();
          await king.context().setOffline(true);
          try {
            await king.locator('#error').filter({hasText:'연결이 끊겼어요'}).waitFor({state:'attached'});
            assert(await button.isDisabled());
            assert(await choice.isChecked());
            assert.equal(f.snap(kingIndex).current.node, decision);
          } finally {
            await king.context().setOffline(false);
          }
          await king.waitForFunction(() => document.querySelector('#act button[type=submit]')?.disabled === false);
          assert(await choice.isChecked());
        }
        const kingPacket=await submit(king,action);
        assert((await retry(king,kingIndex,kingPacket)).ok());
        await king.reload();
        await king.locator('#stage-title').filter({hasText:f.snap(kingIndex).current.title}).waitFor();
        const after=f.snap(kingIndex).current;
        assert.equal(after.node, action==='inspect'?'inspection':'weavers-press');
        assert.equal(after.events.filter(e=>e.node===decision).length,1);
        const snapshot = JSON.parse(JSON.stringify({version:3,rooms:store.rooms,classrooms:store.classrooms}));
        const restored = new RoomStore({snapshot,pauseOnRestore:false});
        for (const [index,seat] of f.seats.entries()) {
          assert.deepEqual(restored.get(seat.snapshot.code,seat.token,9).current,f.snap(index).current);
        }
        assert.equal(f.snap(otherIndex).current.revision,otherRevision);
        results.push({edition,offer:offer.action,speech,text,action,next:after.node,pages:measure,offlineCheck:pilot && opposed});
        console.log(label,offer.action,action,after.node,JSON.stringify(measure));
      } finally {
        await minister.context().close();
        if (pilot && pair===0) retainedKing=king;
        else await king.context().close();
      }
    }
    if (pilot) assert.notEqual(originalTexts[0],originalTexts[1]);
    else assert.equal(originalTexts[0],originalTexts[1]);
    if (retainedKing) results.push({downstream:await finishAndRead(f,retainedKing,1)});
  } finally {if(retainedKing) await retainedKing.context().close();}
}

try {
  if (preview) {
    const f=classroom(emperorProposalPilot);
    f.prepare(0);
    const pages = [await pageFor(f,0), await pageFor(f,1)];
    console.log('첫 창에서 신하의 제안을 보내고 둘째 창에서 임금의 상황을 읽으세요. 두 창을 닫으면 종료됩니다.');
    await Promise.all(pages.map(page=>page.waitForEvent('close',{timeout:0})));
  } else {
    await runClass('ensemble-v16',false);
    await runClass(emperorProposalPilot,false);
    await runClass(ensembleVersion,false);
    await runClass(ensembleVersion,true);
    const edge = classroom(ensembleVersion);
    const longSpeech = '직접 베틀에 가서 옷감을 확인하고 싶습니다. '.repeat(19) + '우리 눈으로 옷감이 있는지 살펴보고 싶습니다.';
    assert.equal(longSpeech.length, 500);
    for (const [pair,speech] of [undefined,longSpeech].entries()) {
      edge.prepare(pair);
      edge.act(pair*2,'hold',speech);
      assert.equal(edge.snap(pair*2+1).current.events.at(-1).speech ?? '', speech ?? '');
      const pages = {};
      for (const size of Object.keys(sizes)) {
        const tag = size === 'smallPhone' ? (speech ? 'long-speech' : 'action-only') : '';
        pages[size] = (await inspectDecision(edge,pair*2+1,size,tag)).pages;
      }
      results.push({speechLength:speech?.length ?? 0,pages});
    }
    assert.deepEqual(errors,[]);
    if(out) await writeFile(join(out,'browser-results.json'),JSON.stringify({browser:browser.version(),sizes,results,errors},null,2)+'\n');
  }
} finally {await browser.close(); server.closeAllConnections(); await new Promise(resolve=>server.close(resolve));}
