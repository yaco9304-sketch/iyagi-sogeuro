import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { ExperienceRecords, experienceStorageKey, validExperienceRecord } from '../dist/experience-records.js';
import { createLegacySceneStore } from '../src/services/legacy-scene-store.ts';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const targets = [['palace-draft-v4','rabbit'], ['honggildong-v3','father'], ['happy-prince-v1','prince-statue'], ['everlasting-shirt-v1','shirt-changnam'], ['emperor-clothes-v1','emperor-minister']];
function seed(work,role) {
  const values=new Map(), records=new ExperienceRecords({ getItem:k=>values.get(k)??null, setItem:(k,v)=>values.set(k,v) });
  const owner=role==='rabbit'?new TokkiExperience(records):new CharacterExperience(records);
  if(role!=='rabbit') owner.configure(characterWorkFor(work,role));
  owner.entered=true;owner.page='play';if(owner.firstReading){owner.firstReading.entered=true;owner.firstReading.note='체험 전에 읽고 쓴 처음 생각';}
  const store=createLegacySceneStore(owner,()=>assert.fail('unexpected legacy renderer'));
  for(let i=0;i<50;i++){const s=store.getSnapshot().screen;if(s.ending)break;if(s.choices.length){store.select(s.choices[0].id);store.commit(s.revision);}else store.enter();}
  assert(store.getSnapshot().screen.ending);store.original();
  for(let i=0;i<30&&store.getSnapshot().screen.kind==='original';i++)store.originalNext();
  assert.equal(store.getSnapshot().screen.kind,'reflection');store.response('예전 활동에서 쓴 비공개 생각');
  return { raw:values.get(experienceStorageKey), id:owner.attempt.id, script:owner.record('active').script, attempt:structuredClone(owner.attempt) };
}
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const offline=process.env.IYAGI_LEGACY_USB==='1',base=offline?new URL('../build/usb/index.html',import.meta.url).href:`http://127.0.0.1:${server.address().port}/`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const report={scope:'Chrome emulation, actual CDP Korean IME and deliberately failed storage; no physical devices or student observation',offline,cases:[],layouts:[],archiveAndRecap:[],errors:[],writes:[],external:[]};
try {
  for(const [work,role] of targets){
    const initial=seed(work,role),rabbit=role==='rabbit',prefix=rabbit?'palace':'character', context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),p=await context.newPage();p.setDefaultTimeout(10000);
    p.on('pageerror',e=>report.errors.push(e.message));p.on('request',r=>{if(r.method()==='POST')report.writes.push(r.url());if(offline&&/^https?:/.test(r.url()))report.external.push(r.url());});
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:experienceStorageKey,raw:initial.raw});
    const saved=()=>p.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).records.find(r=>r.id===id),{key:experienceStorageKey,id:initial.id});
    await p.goto(`${base}#${rabbit?'tokki-experience':`character-experience:${work}/${role}`}`);await p.locator('[data-record-action=resume]').click();await p.locator('.palace-reflection').waitFor();if(await p.locator('[data-reflection=next]:visible').count())await p.locator('[data-reflection=next]').click();
    for(const viewport of [{width:1024,height:768},{width:768,height:1024},{width:1366,height:768},{width:390,height:844}])for(const scale of [1,2]){
      await p.setViewportSize(viewport);await p.waitForFunction(wide=>document.querySelector('[data-comparison-wide]')?.dataset.comparisonWide===String(wide),viewport.width>=1080);await p.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',String(scale)),scale);
      assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
      if(viewport.width>=1080){assert(await p.locator('[data-comparison-panel=source]').isVisible());assert(await p.locator('[data-comparison-panel=experience]').isVisible());assert.equal(await p.locator('[data-comparison-pane=source]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('[data-comparison-pane=experience]').getAttribute('aria-pressed'),'true');}
      await p.locator('[data-reflection=write]').scrollIntoViewIfNeeded();const b=await p.locator('[data-reflection=write]').boundingBox();assert(b.y>=-1&&b.y+b.height<=viewport.height+1);
      report.layouts.push({work,viewport,scale,horizontalOverflow:false,writingReachable:true});
    }
    await p.setViewportSize({width:1024,height:768});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1'));
    if(await p.locator('[data-reflection=next]:visible').count())await p.locator('[data-reflection=next]').click();await p.locator('[data-reflection=write]').click();const dialog=p.locator('[data-reflection-writing]:modal'),field=dialog.locator('textarea[name=reflection]');await dialog.waitFor();
    const sentence='私は <img src=x onerror=alert(1)> 원작을 보고 처음 생각을 다시 살폈다. ';
    await field.fill(sentence);await p.evaluate(()=>window.qaReflection=document.querySelector('textarea[name=reflection]'));
    const cdp=await context.newCDPSession(p);await cdp.send('Input.imeSetComposition',{text:'한',selectionStart:1,selectionEnd:1});
    await p.setViewportSize({width:768,height:1024});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1.25'));
    assert(await p.evaluate(()=>window.qaReflection===document.querySelector('textarea[name=reflection]')));await cdp.send('Input.insertText',{text:'한글로 이어 썼다.'});const written=await field.inputValue();assert(written.includes('한글로 이어 썼다.'));
    await dialog.locator('[data-reflection=find-source]').click();await dialog.locator('[data-source-mark]').first().click();assert(await p.evaluate(()=>window.qaReflection===document.querySelector('textarea[name=reflection]')));
    assert.equal(await field.inputValue(),written);assert.equal(await p.locator('img[src=x]').count(),0);const mark=await dialog.locator('.reflection-selected-line').innerText();assert(mark.includes('짚은 말'));
    const before=await dialog.locator('.reflection-reference-text .palace-source-text').innerText(),prev=dialog.locator('[data-reflection=source-prev]'),next=dialog.locator('[data-reflection=source-next]');
    if(await prev.isEnabled()||await next.isEnabled()) {const direction=await prev.isEnabled()?'source-prev':'source-next';await dialog.locator(`[data-reflection=${direction}]`).click();assert.notEqual(await dialog.locator('.reflection-reference-text .palace-source-text').innerText(),before);assert.equal(await field.inputValue(),written);assert(await p.evaluate(()=>window.qaReflection===document.querySelector('textarea[name=reflection]')));}
    await dialog.locator('[name=reading-thought-change][value=clearer]').check();
    await field.focus();await field.evaluate(e=>e.setSelectionRange(5,11));const pageBefore=await dialog.locator('.palace-source-text').getAttribute('data-source-page');
    await dialog.locator(`[data-${prefix}=reread]`).click();await p.locator(`[data-${prefix}=${rabbit?'reading-return':'return'}]`).click();await dialog.waitFor();assert.equal(await field.inputValue(),written);
    assert.deepEqual(await field.evaluate(e=>({start:e.selectionStart,end:e.selectionEnd,focus:e===document.activeElement})),{start:5,end:11,focus:true});
    await dialog.locator('[data-reflection=find-source]').click();assert.equal(await dialog.locator('.palace-source-text').getAttribute('data-source-page'),pageBefore);
    await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));assert(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
    await p.screenshot({path:`${out}/${role}-writing-portrait-200.png`});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1'));await p.setViewportSize({width:1024,height:768});
    await p.keyboard.press('Escape');assert.equal(await dialog.count(),0);await p.waitForFunction(()=>document.activeElement?.dataset.reflection==='write');
    await p.locator('[data-reflection=resources]').click();const resources=p.locator('[data-reflection-resources]:modal');await resources.locator(`[data-${prefix}=reading-support]`).click();
    assert.equal(await p.locator('dialog:modal').count(),2);await p.keyboard.press('Escape');assert.equal(await p.locator('dialog:modal').count(),1);assert(await resources.locator(`[data-${prefix}=reading-support]`).evaluate(e=>e===document.activeElement));
    if(!rabbit){await resources.locator('[data-character=retry-picker]').click();assert.equal(await p.locator('dialog:modal').count(),2);await p.keyboard.press('Escape');assert(await resources.locator('[data-character=retry-picker]').evaluate(e=>e===document.activeElement));}
    await p.keyboard.press('Escape');await p.reload();await p.locator('[data-record-action=resume]').click();if(await p.locator('[data-reflection=next]:visible').count())await p.locator('[data-reflection=next]').click();await p.locator('[data-reflection=write]').click();assert.equal(await field.inputValue(),written);assert.equal(await dialog.locator('.reflection-selected-line').innerText(),mark);assert(await dialog.locator('[value=clearer]').isChecked());
    const record=await saved();assert(validExperienceRecord(record));assert.equal(record.script,initial.script);assert.deepEqual(record.attempt,initial.attempt);
    await dialog.locator('[data-record-action=finish-activity]').click();await p.locator('.experience-done').waitFor();assert.equal(await p.locator('dialog:modal').count(),0);
    const download=p.waitForEvent('download');await p.locator('[data-record-action=download-text]').click();await(await download).saveAs(`${out}/${role}-reflection.txt`);
    await p.locator('[data-record-action=delete-ask]').click();assert(await p.locator('[data-record-action=delete-cancel]').evaluate(e=>e===document.activeElement));await p.locator('[data-record-action=delete-cancel]').click();assert(await saved());
    if(rabbit){await p.evaluate(()=>{window.qaSetItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('QA failure','QuotaExceededError')};});await p.locator('[data-record-action=delete-ask]').click();await p.locator('[data-record-action=delete-confirm]').click();await p.locator('[data-record-delete-failed]').waitFor();assert(await saved());await p.evaluate(()=>Storage.prototype.setItem=window.qaSetItem);}
    await p.locator('[data-record-action=delete-ask]').click();await p.locator('[data-record-action=delete-confirm]').click();await p.locator('[data-record-deleted]').waitFor();assert.equal(await saved(),undefined);
    report.cases.push({work,role,stableIMENode:true,sourceMarkAndPages:true,rereadCaretAndPage:true,portrait200:true,nativeDialogStackAndFocus:true,reloadAndEdition:true,escapeSafeText:true,downloadAndDelete:true,deleteFailureRecovery:rabbit});await context.close();
  }
  for(const [work,role] of targets.filter((_,i)=>i<2)){
    const initial=seed(work,role),data=JSON.parse(initial.raw),record=data.records.find(r=>r.id===initial.id);record.script+='-unavailable';assert(validExperienceRecord(record));
    const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),p=await context.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>report.errors.push(e.message));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:experienceStorageKey,raw:JSON.stringify(data)});
    const route=role==='rabbit'?'tokki-experience':`character-experience:${work}/${role}`;
    await p.goto(`${base}#${route}`);await p.locator('[data-experience-entry=choose]').waitFor();assert.equal(await p.locator('[data-record-action=resume]').count(),0);assert(!(await p.locator('[data-experience-entry=choose]').innerText()).includes('예전 활동에서 쓴 비공개 생각'));
    await p.locator('[data-record-action=open-record]').click();await p.waitForFunction(id=>location.hash===`#experience-record:${id}`,initial.id);await p.locator('.experience-record').waitFor();assert((await p.locator('#experience').innerText()).includes('예전 활동에서 쓴 비공개 생각'));
    await p.goto(`${base}#solo`);await p.goto(`${base}#${route}`);await p.locator('[data-record-action=start-new]').click();
    assert(await p.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).records.some(r=>r.id===id),{key:experienceStorageKey,id:initial.id}));
    if(role==='rabbit'){
      await p.locator('[data-palace=watch-recap]').click();await p.locator('dialog:modal video').waitFor();assert.equal(await p.locator('#chapter-title').count(),1);assert.equal(await p.locator('#legacy-recap-title').count(),1);await p.keyboard.press('Escape');await p.locator('[data-palace=begin]').click();await p.locator('[data-palace=opening-next]').waitFor();
    }
    report.archiveAndRecap.push({work,unavailableEditionReadOnly:true,privateChoose:true,newStartKeepsArchive:true,recapNativeDialog:role==='rabbit'});await context.close();
  }
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.writes,[]);assert.deepEqual(report.external,[]);report.passed=true;
}catch(e){report.failure=e.stack;process.exitCode=1;}finally{await writeFile(`${out}/results.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
