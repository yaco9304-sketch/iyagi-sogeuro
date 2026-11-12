import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const output = new URL('../../output/development/literary-depth-reset-2026-11-11/implementation/browser/', import.meta.url);
await mkdir(output, {recursive:true});
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const results=[],errors=[];
try {
 for(const viewport of [{width:1024,height:768},{width:1366,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin);
  await page.evaluate(async()=>{
   const {characterWorkFor}=await import('/character-experience-data.js');
   const {CharacterExperience}=await import('/character-experience.js');
   const {ExperienceRecords}=await import('/experience-records.js');
   const {createCharacterAttempt,speakAsCharacter}=await import('/character-experience-engine.js');
   const work=characterWorkFor('honggildong-v3','gildong');
   const ui=new CharacterExperience(new ExperienceRecords(localStorage));ui.configure(work);
   ui.attempt=['g-hard','g-hear','g-quiet'].reduce((a,id)=>speakAsCharacter(work,a,id),createCharacterAttempt(work));
   ui.page='finish';ui.responses['honggildong-name']='처음에는 듣는 것이 허락인 줄 알았다.';ui.persist();
  });
  await page.goto(origin+'/#character-experience:honggildong-v3');
  await page.reload();
  await page.locator('[data-record-action="resume"]').click();
  await page.locator('[data-reflection="resources"]').click();
  const dialog=page.locator('[data-reflection-resources][open]');
  await dialog.locator('.palace-reference-tools > summary').click();
  await dialog.locator('.palace-source > summary').click();
  const trigger=dialog.locator('[data-branch-basis] > summary');
  await trigger.focus();await page.keyboard.press('Enter');
  const entries=dialog.locator('[data-branch-basis-id]');
  assert.equal(await entries.count(),3);
  assert.equal(await entries.nth(1).getAttribute('data-branch-basis-id'),'answer/g-hear/g-hard');
  assert((await dialog.locator('[data-branch-basis]').innerText()).includes('문학 검수 전'));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert(overflow<=1);
  await page.screenshot({path:fileURLToPath(new URL(`basis-${viewport.width}.png`,output))});
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.reload();await page.locator('[data-record-action="resume"]').click();
  await page.locator('[data-reflection="write"]').waitFor({state:'attached'});
  if(!(await page.locator('[data-reflection="write"]').isVisible()))await page.locator('[data-reflection="next"]').click();
  await page.locator('[data-reflection="write"]').click();
  assert.equal(await page.locator('#character-reflection').inputValue(),'처음에는 듣는 것이 허락인 줄 알았다.');
  results.push({viewport,conditionalEvidence:true,keyboardDisclosure:true,escapeClose:true,reflectionPreserved:true,overflow});
  await page.close();
 }
 assert.deepEqual(errors,[]);
 await writeFile(new URL('results.json',output),JSON.stringify({surface:'Headless Chrome emulation, not physical device/student testing',results,errors},null,2));
 console.log(JSON.stringify(results));
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
