import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {ensembleWorks} from '../dist/ensemble-content.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const checks=[],errors=[];
try{for(const id of Object.keys(ensembleWorks))for(const [width,height]of [[1024,768],[768,1024],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));await p.goto(`http://127.0.0.1:${server.address().port}/ensemble.html?solo=${id}&seat=0`);
 while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();await p.locator('[data-first-reading=start]').click();while(await p.locator('[data-do=npc]').count())await p.locator('[data-do=npc]').click();await p.locator('[name=action]').first().check();await p.locator('#act .primary').click();if(await p.locator('[data-lens]').count())await p.locator('[data-lens]').first().click();
 while(await p.locator('[data-do=npc]').count())await p.locator('[data-do=npc]').click();
 if(await p.locator('[data-do=confirm-role]').count())await p.locator('[data-do=confirm-role]').click();
 await p.locator('#write-own summary').click();await p.locator('#speech').fill('도중에 적던 나의 말');
 const title=await p.locator('#stage-title').innerText(),teacher=p.getByRole('button',{name:'메뉴 모음',exact:true});await teacher.click();assert(await p.locator('#teacher-dialog').isVisible());assert.equal(await p.locator('#workspace-tools-dialog').count(),0);await p.keyboard.press('Escape');assert(await teacher.evaluate(e=>e===document.activeElement));assert.equal(await p.locator('.top a[href="teacher.html"]').count(),0);
 await p.locator('#open-history').click();assert(await p.locator('#reading').isVisible());assert((await p.locator('#reading-body').innerText()).includes('지금까지 오간 말'));const downloaded=p.waitForEvent('download');await p.locator('[data-history-download]').click();await downloaded;await p.keyboard.press('Escape');assert.equal(await p.locator('#stage-title').innerText(),title);assert.equal(await p.locator('#speech').inputValue(),'도중에 적던 나의 말');
 await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('#experience-text-size').selectOption('125');await p.locator('#experience-contrast').selectOption('contrast');await p.keyboard.press('Escape');
 assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));await p.screenshot({path:`${out}/workspace-${id}-${width}.png`,fullPage:true});checks.push({id,width,height,draftPreserved:true,history:true,download:true,teacherSpace:true,focusReturn:true,scaleContrast:true});await p.close();
}assert.deepEqual(errors,[]);}finally{await writeFile(`${out}/results.json`,JSON.stringify({checks,errors,scope:'Chrome viewport emulation'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,checks:checks.length}));
