import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
export async function checkTeacherFeedback({teacher, student, peer, store, code, roomURL, out, role}) {
  const form = teacher.locator('[data-teacher-feedback]').first(), input = form.locator('textarea');
  const note = `교사질문_${role}: 작품의 어떤 말이 이 생각을 뒷받침하나요?`;
  await input.fill(note); await input.evaluate(el=>{el.focus();el.setSelectionRange(2,5);});
  const scope = await form.getAttribute('data-teacher-feedback');
  assert.equal(Object.keys(store.classrooms[code].feedback || {}).length,0,'typing is not submission');
  await teacher.locator('#writing-load').click();
  assert.equal(await input.inputValue(),note,'refreshing submissions preserves unsent teacher draft');
  await input.dispatchEvent('compositionstart');
  await teacher.locator('#writing-load').click();
  assert.equal(await input.inputValue(),note,'refresh while composing preserves draft');
  await input.dispatchEvent('compositionend');
  if(process.env.IYAGI_TEACHER_REAL_IME==='1') {
    await input.focus();await input.evaluate(el=>{window.teacherFeedbackField=el;window.teacherIMEEvents=[];for(const n of ['compositionstart','compositionupdate','compositionend','beforeinput','input','blur'])el.addEventListener(n,e=>window.teacherIMEEvents.push({type:e.type,data:e.data,inputType:e.inputType,isComposing:e.isComposing}));});
    const ime=await teacher.context().newCDPSession(teacher);
    await ime.send('Input.imeSetComposition',{text:'함',selectionStart:1,selectionEnd:1});
    await teacher.setViewportSize({width:768,height:1024});
    await teacher.waitForTimeout(1200);
    assert(await input.evaluate(el=>el===window.teacherFeedbackField&&document.activeElement===el),'poll and rotation retain the composing textarea');
    await teacher.keyboard.press('Enter');
    assert.equal(Object.keys(store.classrooms[code].feedback||{}).length,0,'composition Enter never sends feedback');
    await ime.send('Input.insertText',{text:'함께'});await ime.detach();await input.press('Tab');await writeFile(`${out}/${role}-teacher-ime-events.json`,JSON.stringify(await teacher.evaluate(()=>window.teacherIMEEvents),null,2));await input.fill(note);
  }
  await input.evaluate(el=>{el.focus();el.setSelectionRange(2,5);});
  for(const size of [{width:1180,height:820},{width:1366,height:768},{width:390,height:844}]) {
    await teacher.setViewportSize(size);
    await teacher.evaluate(()=>document.documentElement.style.fontSize='125%');
    assert.equal(await input.inputValue(),note);
    assert(await teacher.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'teacher feedback fits viewport at 125%');
    await form.evaluate(el=>el.scrollIntoView({block:'center'}));
    await teacher.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await teacher.screenshot({path:`${out}/${role}-feedback-${size.width}.png`,fullPage:false});
  }
  await teacher.setViewportSize({width:1366,height:900});
  let sentBody;
  await teacher.route('**/api/classes/*/feedback',async route=>{sentBody=route.request().postDataJSON();await route.fetch();await route.abort('failed');},{times:1});
  await form.locator('button[type=submit]').click();
  await form.locator('[data-feedback-status]').filter({hasText:'전송을 확인하지 못했습니다'}).waitFor();
  assert.equal(store.classrooms[code].feedback[scope].revision,1);
  assert(await form.locator('button[type=submit]').evaluate(el=>document.activeElement===el),'retry button keeps keyboard focus after failure');
  const afterRetry=teacher.waitForResponse(r=>r.url().endsWith('/feedback')&&r.status()===200);
  await form.getByRole('button',{name:'같은 피드백 다시 보내기',exact:true}).click();
  const response=await afterRetry;assert.deepEqual(response.request().postDataJSON(),sentBody);
  await form.locator('[data-feedback-status]').filter({hasText:'학생에게 보냈습니다'}).waitFor();
  assert.equal(store.classrooms[code].feedback[scope].revision,1,'lost reply retry does not duplicate feedback');
  assert(await form.locator('button[type=submit]').evaluate(el=>document.activeElement===el),'send button keeps keyboard focus after success');
  await student.goto(roomURL);await student.locator('[data-writing-own]').click();
  const letter=student.getByRole('button',{name:'선생님 답장 보기'});
  await letter.click();
  const received=student.locator('[data-teacher-feedback-received]');await received.waitFor();assert((await received.innerText()).includes(note));
  await peer.locator('[data-writing-own]').click();assert.equal(await peer.locator('[data-teacher-feedback-received]').count(),0,'peer cannot read teacher feedback');
  assert.equal(await peer.getByRole('button',{name:'선생님 답장 보기'}).count(),0);
  assert(await received.locator('.user-text').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=20),'student feedback uses reading-size type');
  for(const size of [{width:1180,height:820},{width:1366,height:768},{width:390,height:844}]) {
    await student.setViewportSize(size);
    assert(await student.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'feedback has no horizontal overflow');
    await received.evaluate(el=>el.scrollIntoView({block:'center'}));
    await student.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await student.screenshot({path:`${out}/${role}-feedback-student-${size.width}.png`});
    if(size.width===1366) await writeFile(`${out}/${role}-feedback-layout.json`,JSON.stringify(await student.evaluate(()=>[...document.querySelectorAll('[data-shared-device-note], .teacher-feedback-received, .experience-record-actions')].map(el=>({tag:el.className,text:el.textContent.slice(0,80),rect:el.getBoundingClientRect().toJSON(),visible:el.checkVisibility(),parents:[el.parentElement?.className,el.parentElement?.parentElement?.className,el.parentElement?.parentElement?.parentElement?.className]}))),null,2));
  }
  await student.setViewportSize({width:1366,height:900});
  await student.getByRole('dialog',{name:'선생님이 보낸 답장'}).getByRole('button',{name:/닫기/}).click();
  const thought = student.locator('#character-reflection'), revised = (await thought.inputValue()) + '\n작품의 말을 다시 읽고 근거를 보완했어요.';
  await thought.fill(revised); await student.locator('[data-writing-submit]').click();
  await student.locator('[data-writing-status]').filter({hasText:'2회 제출'}).waitFor();
  await letter.click();
  assert((await received.innerText()).includes('앞서 1회째 제출한 글'),'feedback remains linked to previous submission');
  const changedNote = note+' 다른 대목과도 견주어 볼까요?';
  await input.fill(changedNote); await form.locator('button[type=submit]').click();
  await form.locator('[data-feedback-status]').filter({hasText:'학생이 글을 다시 제출했어요'}).waitFor();
  assert.equal(await input.inputValue(),changedNote,'revision conflict preserves draft');
  await teacher.locator('#writing-load').click(); assert.equal(await input.inputValue(),changedNote);
  await form.locator('button[type=submit]').click();
  await form.locator('[data-feedback-status]').filter({hasText:'아직 보내지 않았습니다'}).waitFor();
  assert.equal(store.classrooms[code].feedback[scope].writingRevision,1,'refresh does not move the draft to a new submission');
  const review=form.locator('[data-feedback-review]');
  assert(await review.evaluate(el=>document.activeElement===el),'blocked send focuses the review action');
  for(const size of [{width:1024,height:768},{width:1366,height:768},{width:390,height:844}]) {
    await teacher.setViewportSize(size); await review.evaluate(el=>el.scrollIntoView({block:'nearest'}));
    assert(await teacher.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert((await review.boundingBox()).height>=48);
    await teacher.screenshot({path:`${out}/${role}-feedback-review-${size.width}.png`});
  }
  await review.press('Enter');
  assert.equal(store.classrooms[code].feedback[scope].writingRevision,1,'confirming review is not submission');
  assert(await input.evaluate(el=>document.activeElement===el),'review returns to the preserved draft');
  assert.equal(await input.inputValue(),changedNote);
  await form.locator('button[type=submit]').click();await form.locator('[data-feedback-status]').filter({hasText:'학생에게 보냈습니다'}).waitFor();
  assert.equal(store.classrooms[code].feedback[scope].writingRevision,2);

  await teacher.reload();await teacher.locator('#writing-load').click();await teacher.locator('#writing-content details > summary').first().click();
  assert.equal(await input.inputValue(),changedNote,'sent feedback survives teacher reload');
  assert.equal(await teacher.locator('#four-lesson-guide').count(),0,'obsolete lesson guide is absent');
  assert((await teacher.locator('#teacher-writing').innerText()).includes('학생 글'));
  return true;
}
