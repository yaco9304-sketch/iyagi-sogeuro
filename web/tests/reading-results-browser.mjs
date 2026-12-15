import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { readingLesson, roles, sharedLesson, sharedRoles } from './reading-support-fixture.mjs';
import { openTeacherTask } from './teacher-navigation.mjs';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const button=(page,name)=>page.getByRole('button',{name,exact:true});

async function check(episode,shared=null) {
  const f=shared ? sharedLesson(shared) : readingLesson(episode);
  const {guide}=f.writing();
  assert.equal(f.teacher.snapshot.episode,episode);
  f.finish();
  if(shared?.short) {
    for(let i=0;i<4;i++) f.cmd(i,{type:'compare-done'});
    f.cmd(0,{type:'open-wrap'});
  }
  f.pupil(0,{type:'fact',choice:guide.correct,text:'처음 읽고 생각한 까닭'});
  const passages={guided:guide.excerpt,fresh:guide.fresh};
  const selected={};
  for (const [mode,passage] of Object.entries(passages)) {
    f.teach(0,{type:'assign',mode,goal:2,prompt:'어떤 표현을 보고 그렇게 생각했나요?'});
    // Check both a repeated expression and a single exact selection.
    selected[mode]=mode==='guided' && passage.split('다.').length>2 ? '다.' : passage.trim().slice(0,9).trim();
    f.pupil(0,{type:'answer',id:mode+'-2',quote:selected[mode],text:'표현을 다시 읽고 쓴 생각'});
    f.teach(0,{type:'review',id:mode+'-2',comparable:mode==='guided',review:mode==='guided'?'앞서도 관찰':'확인함'});
  }
  const server=createServer({store:f.store});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    const url='http://127.0.0.1:'+server.address().port;
    const session={code:f.code,token:f.teacher.token};
    if(shared) {
      await page.addInitScript(s=>sessionStorage.setItem('iyagi-teacher-class-v1',JSON.stringify({session:s,pending:null})),{...session,teacherKey:'ABCD-EFGH-JKMN'});
      await page.goto(url+'/');
      await button(page,'메뉴 모음').click();
      await page.locator('#teacher-dialog').getByRole('button',{name:/수업 관리/}).click();
      await page.getByRole('button',{name:/^수업 중/}).click();
    } else {
      await page.addInitScript(s=>sessionStorage.setItem('iyagi-ensemble-teacher-v1',JSON.stringify(s)),{...session,key:''});
      await page.goto(url+'/teacher.html');
      await openTeacherTask(page,'during');
    }
    await button(page,'1모둠').click();
    await button(page,'1모둠 학생 글 확인').click();
    await page.getByText(/학습 결과 · 교사가/).click();
    await page.getByText(/원작 근거.*전후 비교 1명/).click();
    for(const [mode,passage] of Object.entries(passages)) {
      const result=button(page,'1모둠 푸름 · '+(mode==='guided'?'앞서도 관찰':'새 글 보기'));
      await result.press('Enter');
      const task=page.locator('[data-reading-task="'+mode+'-2"][open]');
      assert(await task.locator(':scope > summary').evaluate(el=>el===document.activeElement));
      await task.locator('.reading-passage summary').tap();
      const source=task.locator('.reading-passage blockquote');
      assert.equal(await source.textContent(),passage);
      assert.deepEqual(await source.locator('mark').allTextContents(),passage.split(selected[mode]).slice(1).map(()=>selected[mode]));
      assert.equal(await task.getByText('처음 읽고 생각한 까닭',{exact:true}).count(),mode==='guided'?1:0);
      await button(task,'학습 결과로 돌아가기').tap();
      assert(await result.evaluate(el=>el===document.activeElement));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',episode,shared?.role ?? 'pair');
  } finally {
    await page.close();
    await new Promise(resolve=>server.close(resolve));
  }
}

try {
  for(const episode in roles) await check(episode);
  for(const role of sharedRoles) await check(role.episode,role);
} finally {
  await browser.close();
}
