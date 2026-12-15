import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { getTeacherWriting, putTeacherFeedback } from '../server/class-writing-store.js';
import { ensembleVersion, ensembleWritingVersion, ensembleReflectionForm } from '../dist/ensemble-content.js';
import { dialogueScene } from '../dist/ensemble-content-v13.js';
import { roomSessionKey } from '../dist/story-storage-keys.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { openReplyFromNewBrowser } from './feedback-recovery-browser.mjs';

const routes = [
  ['palace-draft-v4','rabbit',['stop','relay']],
  ['honggildong-v3','gildong',['wish','rule','leave','threat','stay','tell']],
  ['happy-prince-v1','prince-statue',['request','question','explain','accept','deliver','fan','report','stay']],
  ['everlasting-shirt-v1','shirt-changnam',['greet','fire','private','listen','mother']],
  ['emperor-clothes-v1','emperor-minister',['look','compare','plan','hold','hold']],
];
const store = new RoomStore(), server = createServer({store});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch(process.env.IYAGI_CHROME ? {executablePath:process.env.IYAGI_CHROME} : {});
try {
  for (const [index, [episode, role, prefix]] of routes.entries()) {
    const same = index % 2 === 0;
    const teacher = createClassroom(store,{episode,role,groups:1,activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,reflectionForm:ensembleReflectionForm,requestId:randomUUID()});
    const code = teacher.snapshot.code;
    const students = Array.from({length:4},(_,i)=>joinClassroom(store,code,{group:1,nickname:'독자'+(i+1),protocol:9,requestId:randomUUID()}));
    const snap = i => store.get(students[i].snapshot.code, students[i].token, 9);
    const command = (i, fields) => {
      const s = snap(i);
      return store.command(s.code, students[i].token, { instanceId:s.instanceId, round:s.round, beat:s.beat, version:s.version,
        activityVersion:s.activityVersion,contentDigest:s.contentDigest,configEpoch:s.configEpoch,protocol:9, requestId:randomUUID(), ...fields });
    };
    students.forEach((_,i) => command(i,{type:'ready',ready:true}));
    classroomCommand(store,code,teacher.token,{type:'start',requestId:randomUUID()});
    const fork = dialogueScene(episode, ensembleVersion);
    const said = [], heard = [];
    for (let pair=0;pair<2;pair++) {
      const line = fork.lines[same ? 0 : pair];
      said[pair] = fork.opening + line.end + (pair ? ' …' : '');
      heard[pair] = line.answer + (pair ? ' …' : '');
      while (snap(pair*2).current.node !== 'end') {
        const i = pair*2+snap(pair*2).current.actor, s=snap(i).current;
        const action = s.node===fork.node ? line.id : s.node===fork.replyNode ? line.reply : (prefix[s.revision] ?? s.choices[0].id);
        const speech = s.node===fork.node ? said[pair] : s.node===fork.replyNode ? heard[pair] : undefined;
        command(i,{type:'ensemble-action',ensembleRevision:s.revision,action,...(speech?{speech}:{})});
      }
    }
    for(const i of [1,2,3]) command(i,{type:'ensemble-action',ensembleRevision:snap(i).current.revision,action:'read-original'});
    assert.equal(snap(0).current.comparisons,null);
    const pages = [];
    try {
      for (const i of [0,2]) {
        const ctx = await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
        const p = await ctx.newPage();
        p.setDefaultTimeout(6000); pages.push(p);
        await p.addInitScript(({k,session})=>sessionStorage.setItem(k,JSON.stringify(session)), {k:roomSessionKey,session:{code:students[i].snapshot.code,token:students[i].token,protocol:9}});
        await p.goto(base+'/ensemble.html?class='+code);
        if (i===0) {
          await p.locator('#write-from-play').click();
          const event = snap(0).current.events.find(e=>e.actor===0 && [fork.node,fork.replyNode].includes(e.node));
          assert(event,episode);
          await p.locator('#reflection-choice').selectOption(String(event.id));
          await p.locator('.reflection-reasons button').first().click();
          await p.getByRole('button',{name:'선생님에게 제출하기',exact:true}).click();
          await p.locator('#submitted-thought').waitFor();
          assert.equal(snap(0).current.read, false, 'choice reflection alone');
          await p.locator('#append-reading').click();
          await p.locator('#reading [data-source-pick]').first().click();
          await p.locator('#after-reading').fill('다시 읽은 뒤에만 선생님께 낸 생각');
          await p.getByRole('button',{name:'선생님에게 덧붙여 제출하기',exact:true}).click();
          await p.locator('#reading').waitFor({state:'hidden'});
          assert.equal(snap(0).current.read, true, 'accepted passage addition');
          assert.equal(snap(1).current.read, true, 'the partner’s earlier confirmation is preserved');
          const mine=getTeacherWriting(store,code,teacher.token).records.find(r=>r.nickname==='독자1');
          assert(mine.reflections[0].source.text);
          assert.equal(mine.reflections[0].additionText,'다시 읽은 뒤에만 선생님께 낸 생각');
        }
        const overview = p.getByRole('button',{name:'결말과 체험 기록 열기'});
        if (await overview.isVisible()) await overview.click();
        const shared=p.locator('[data-class-fork]');
        await shared.waitFor();
        const own = await shared.locator('dl').first().locator('dd').allTextContents();
        assert.deepEqual(own, [said[i/2],heard[i/2]].map(t=>'“'+t+'”'), episode);
        assert.equal(await shared.locator('dl').count(),same ? 1 : 2);
        assert(!(await shared.innerText()).includes(heard[1-i/2]+'”'));
        if(i===2)assert(!(await p.locator('body').innerText()).includes('다시 읽은 뒤에만 선생님께 낸 생각'));
      }
      const context = await browser.newContext({viewport: index % 2 ? {width:844,height:390} : {width:1024,height:768}});
      const teacherPage = await context.newPage();
      pages.push(teacherPage);
      await teacherPage.addInitScript(credentials=>sessionStorage.setItem('iyagi-ensemble-teacher-v1',JSON.stringify(credentials)),{code,token:teacher.token,key:''});
      await teacherPage.goto(base+'/teacher.html');
      await openTeacherTask(teacherPage,'during');
      const map = teacherPage.getByRole('region',{name:'우리 반이 찾은 길'});
      await map.waitFor();
      assert((await map.locator('strong').innerText()).startsWith(String(new Set([snap(0).current.ending.id,snap(2).current.ending.id]).size)+' / '));
      assert(!(await map.innerText()).includes('독자1'));
      await openTeacherTask(teacherPage,'writing');
      const writing=teacherPage.locator('#teacher-writing');
      await writing.getByRole('button',{name:'감상 제출 1',exact:true}).click();
      assert.equal(await writing.locator('.student-writing').count(),1);
      await writing.locator('.student-writing > summary').filter({hasText:'독자1'}).click();
      const observations = writing.locator('.writing-observations');
      await observations.locator(':scope > summary').click();
      assert.equal(await observations.getByRole('checkbox').count(),4);
      const storedMark = teacherPage.waitForResponse(r=>r.url().endsWith('/writing/observations') && r.status()===200);
      await observations.getByRole('checkbox').first().check();
      await storedMark;
      assert.equal(getTeacherWriting(store,code,teacher.token).records.find(record=>record.nickname==='독자1').observationMask,1);
      const submitted=getTeacherWriting(store,code,teacher.token).records.find(record=>record.nickname==='독자1').reflections[0];
      await writing.getByText('돌아본 선택 · '+submitted.choiceLabel,{exact:true}).waitFor();
      await writing.getByText('예시 문장을 고름',{exact:true}).waitFor();
      await writing.getByText('나중에 짚은 원작 대목',{exact:true}).click();
      await writing.getByText(submitted.source.text,{exact:true}).waitFor();
      await writing.getByText(submitted.additionText,{exact:true}).waitFor();
      const form = writing.locator('[data-teacher-feedback]');
      let question = index === 0 ? '자라가 어디까지 약속했는지, 자라의 말에서 짚어 볼래?' : '이 장면의 어느 말이 너한테 남았니?';
      const target = snap(0).current.events.find(e => e.actor === 0 && [fork.node, fork.replyNode].includes(e.node));
      await form.locator('select').selectOption('event-' + target.id);
      await form.locator('[data-feedback-text]').fill(question);
      await form.getByRole('button', {name:'학생에게 답장 보내기'}).click();
      await form.getByRole('status').filter({hasText:'학생에게 보냈습니다.'}).waitFor();
      const recipient = pages[0], otherPair = pages[1];
      const feedback = getTeacherWriting(store,code,teacher.token).records.find(r => r.participant === snap(0).me).feedback;
      const otherStudentDraft = 'iyagi-feedback-draft:' + JSON.stringify([snap(0).round, snap(1).me, feedback.writingRevision, feedback.revision]);
      await recipient.evaluate(key => localStorage.setItem(key, JSON.stringify({quote:'', thought:'다른 학생이 쓰던 생각'})), otherStudentDraft);
      await recipient.reload();
      const letter = recipient.getByRole('button',{name:'선생님 답장 보기'});
      await letter.waitFor();
      assert.equal(await letter.getAttribute('data-unread'),'true');
      await letter.click();
      const inbox = recipient.getByRole('dialog', {name:'선생님이 보낸 답장'});
      await inbox.getByText(question, {exact:true}).waitFor();
      await inbox.getByText('한 줄 덧붙이기', {exact:true}).click();
      assert.equal(await inbox.getByRole('textbox').inputValue(), '', 'a shared pad keeps the other student’s draft private');
      await inbox.getByRole('textbox').fill('보내기 전에 이어 쓸 내 생각');
      await recipient.reload();
      await letter.waitFor();
      assert.equal(await letter.getAttribute('data-unread'),'false');
      await letter.click();
      assert.equal(await inbox.getByRole('textbox').inputValue(), '보내기 전에 이어 쓸 내 생각');
      assert.equal(getTeacherWriting(store,code,teacher.token).records.find(r => r.participant === snap(0).me).feedback.responses?.length ?? 0, 0);
      question += ' 한 구절만 골라도 좋아.';
      putTeacherFeedback(store,code,teacher.token,{round:snap(0).round, participant:snap(0).me, writingRevision:feedback.writingRevision,
        expectedRevision:feedback.revision, requestId:randomUUID(), text:question, exchangeId:'event-' + target.id});
      await recipient.reload();
      await letter.waitFor();
      assert.equal(await letter.getAttribute('data-unread'),'true');
      await letter.click();
      await inbox.getByText(question,{exact:true}).waitFor();
      await inbox.getByText('선생님이 답장을 고쳤어요. 이전 초안 보기', {exact:true}).click();
      await inbox.getByText('보내기 전에 이어 쓸 내 생각', {exact:true}).waitFor();
      await inbox.getByRole('button',{name:'이 초안으로 이어 쓰기'}).click();
      assert.equal(await inbox.getByRole('textbox').inputValue(), '보내기 전에 이어 쓸 내 생각');
      const oldDraft = 'iyagi-feedback-draft:' + JSON.stringify([snap(0).round, snap(0).me, feedback.writingRevision, feedback.revision]);
      assert.equal(await recipient.evaluate(key => localStorage.getItem(key), oldDraft), null);

      await inbox.getByRole('textbox').fill('');
      await inbox.getByText('한 줄 덧붙이기', {exact:true}).click();
      await inbox.getByText('그때 대화 보기', {exact:true}).click();
      assert.deepEqual(await inbox.locator('.remembered-exchange dd').allTextContents(), [said[0], heard[0]]);
      if (index === 0 && process.env.IYAGI_FEEDBACK_SCREENSHOT) await recipient.screenshot({path:process.env.IYAGI_FEEDBACK_SCREENSHOT});
      assert(!(await otherPair.locator('body').textContent()).includes(question));
      assert.equal(snap(1).teacherFeedback, null, 'even the partner has no personal note');
      const original = submitted.text;
      if (index === 1) {
        await inbox.getByRole('button', {name:'처음 생각 그대로 두기'}).click();
      } else {
        await inbox.getByText('한 구절 고르기', {exact:true}).click();
        await inbox.getByRole('button', {name:'낱말로 고르기'}).click();
        const word = inbox.locator('.feedback-quotes fieldset').last().getByRole('button').first();
        const quote = await word.innerText();
        assert(heard[0].includes(quote)); await word.click();
        if (index !== 3) {
          await inbox.getByText('한 줄 덧붙이기', {exact:true}).click();
          await inbox.getByRole('textbox').fill('친구가 답한 이 말을 다시 생각했어요.');
        }
        await inbox.getByRole('button', {name:'선생님께 전하기'}).click();
      }
      await inbox.locator('.feedback-response').waitFor();
      assert.equal(await recipient.evaluate(key => JSON.parse(localStorage.getItem(key)).thought, otherStudentDraft), '다른 학생이 쓰던 생각');
      const entry = getTeacherWriting(store,code,teacher.token).records.find(r => r.participant === snap(0).me);
      assert.equal(entry.reflections[0].text, original);
      assert.equal(entry.feedback.responses.length, 1);
      assert.equal(entry.feedback.responses[0].keep, index === 1);
      assert.equal(entry.feedback.responses[0].text, [1,3].includes(index) ? '' : '친구가 답한 이 말을 다시 생각했어요.');
      if (index !== 1) assert(heard[0].includes(entry.feedback.responses[0].quote));
      await writing.getByRole('button',{name:'새로 불러오기'}).click();
      await writing.locator('.feedback-response').waitFor();
      assert(!(await otherPair.locator('body').textContent()).includes('친구가 답한 이 말을 다시 생각했어요.'));
      await recipient.goto(base + '/#records');
      await recipient.getByRole('button',{name:'선생님 답장 보기'}).click();
      const reopened = recipient.getByRole('dialog',{name:/수업에서 받은 답장/});
      await reopened.getByText(question,{exact:true}).waitFor();
      await reopened.locator('.feedback-response').waitFor();
      if (index === 0) {
        const source = await form.locator('option[value^="mark-source-"]').first().getAttribute('value');
        const followup = '원작에서 네가 짚은 구절을 다시 읽어 볼래?';
        await form.locator('select').selectOption(source);
        await form.locator('[data-feedback-text]').fill(followup);
        await form.getByRole('button',{name:'학생에게 답장 보내기'}).click();
        await form.getByRole('status').filter({hasText:'학생에게 보냈습니다.'}).waitFor();
        await recipient.reload();
        await recipient.getByRole('button',{name:'선생님 답장 보기'}).click();
        await reopened.getByText(followup,{exact:true}).waitFor();
        await reopened.getByText('그때 짚은 구절 보기',{exact:true}).click();
        assert.equal(await reopened.locator('.remembered-exchange dd').innerText(),submitted.source.text);
        await reopened.locator('.feedback-response').getByText(question,{exact:true}).waitFor();
        assert.equal(snap(1).teacherFeedback,null);
      }
      await writing.getByRole('button',{name:'감상 제출 전 3',exact:true}).click();
      assert.equal(await writing.locator('.student-writing').count(),3);
      assert(!(await writing.innerText()).includes(submitted.additionText));
      assert.equal(await recipient.locator('.writing-observations').count(),0);
      await recipient.context().close();
      const participant = students[0].snapshot.me;
      store.seen.delete(participant);
      classroomCommand(store,code,teacher.token,{type:'close',requestId:randomUUID()});
      await teacherPage.reload();
      await openTeacherTask(teacherPage,'writing');
      await writing.locator('.student-writing > summary').filter({hasText:'독자1'}).click();
      await observations.locator(':scope > summary').click();
      assert(await observations.getByRole('checkbox').first().isChecked());
      const recoveredWindow = await browser.newContext();
      try {
        const nextTeacher = await recoveredWindow.newPage();
        await nextTeacher.addInitScript(credentials=>sessionStorage.setItem('iyagi-ensemble-teacher-v1',JSON.stringify(credentials)),{code,token:teacher.token,key:''});
        await nextTeacher.goto(base+'/teacher.html');
        await openTeacherTask(nextTeacher,'writing');
        await nextTeacher.locator('.student-writing > summary').filter({hasText:'독자1'}).click();
        const reloaded = nextTeacher.locator('.student-writing[open] .writing-observations');
        await reloaded.locator(':scope > summary').click();
        assert(await reloaded.getByRole('checkbox').first().isChecked());
      } finally { await recoveredWindow.close(); }
      await openReplyFromNewBrowser(browser,writing,base,students[0].snapshot.code,index===0?'원작에서 네가 짚은 구절을 다시 읽어 볼래?':question);
      assert(store.classrooms[code].closed);
      console.log(episode,same?'same actions':'different actions','teacher and student replies, original thought, private records and both pairs OK');
    } finally { await Promise.all(pages.filter(p=>!p.isClosed()).map(p=>p.context().close())); }
  }
} finally { await browser.close(); server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
