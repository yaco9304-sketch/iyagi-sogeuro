import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright-core';
import { mkdir,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from '../server.js';
import { ensembleEnding } from '../dist/ensemble-engine.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { finish,scenarios } from './fixtures/played-paths.js';

const out=process.env.IYAGI_QA_OUTPUT;
if(out)await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=process.env.IYAGI_TEST_BROWSER==='webkit' ? await webkit.launch() :
 await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const sizes=[[844,390],[1024,768],[1366,768]];
const findings=[],issues=[];

async function checkPair([episode,seat,path,first,second,left,right],later=false) {
 const original=finish(episode,seat,path+' '+first), replay=finish(episode,seat,path+' '+second);
 const key='iyagi-ensemble-solo-v1:'+episode+':seat'+seat;
 const older={id:'original',world:original,savedAt:101}, newer={id:'replay',world:replay,savedAt:102,previousId:older.id};
 const turn=path.split(' ').length+1;
 const label=later?'later':episode;
 const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(4500);
 page.on('pageerror',e=>issues.push([label,e.message]));
 try {
  await page.goto(base+'/#solo');
  await page.evaluate(({key,older,newer})=>{
   for(const entry of [older,newer])localStorage.setItem('iyagi-ensemble-archive:'+entry.id,JSON.stringify(entry));
   localStorage.setItem(key,JSON.stringify(newer));
  },{key,older,newer});
  await page.goto(base+'/ensemble.html?solo='+episode+'&seat='+seat);
  await page.getByRole('button',{name:'이어하기',exact:true}).click();
  const lens=page.locator('.ending-lens [data-lens]').first();
  if(await lens.isVisible())await lens.click();
  const compare=async kind=>{
   const pair=page.locator('[data-fork-turn="'+turn+'"]');
   await pair.waitFor();
   const rows=await pair.locator('dd').allTextContents();
   assert.equal(rows.length,4);
   assert.match(rows[1],left);assert.match(rows[3],right);
   const link=kind==='map'?page.locator('.walked-ending .reread-replay'):page.locator('.ending-fork [data-replay-choice="'+turn+'"]');
   await link.waitFor();
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    const result=await pair.evaluate(el=>{
     const pane=el.closest('.ending-fork-result,.reread-body');
     const rect=pane.getBoundingClientRect(), bounds=el.getBoundingClientRect();
     return {scroll:pane.scrollHeight-pane.clientHeight,spill:pane.scrollWidth-pane.clientWidth,cut:Math.max(0,Math.ceil(bounds.bottom-rect.bottom))};
    });
    const inReach=await link.evaluate(el=>{
     const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    });
    findings.push({label,kind,width,...result,inReach});
    if(result.spill>1||result.cut>1||!inReach)issues.push(findings.at(-1));
    if(out)await page.screenshot({path:join(out,label+'-'+kind+'-'+width+'.jpg'),quality:80});
   }
   return rows;
  };
  const ending=await compare('ending');
  const summary=await page.locator('.ending-previous').first().textContent();
  const oldEnd=ensembleEnding(original), newEnd=ensembleEnding(replay);
  if(oldEnd.id===newEnd.id) {
   assert.match(summary,/같은 결말/);
   assert(!summary.includes(oldEnd.title));
  } else assert(summary.includes(oldEnd.title));
  await page.goto(base+'/#solo');
  await openSoloBook(page,episode);
  await page.getByRole('button',{name:/^갈림길 지도/}).click();
  assert.deepEqual(await compare('map'),ending);
  if(later)await page.getByRole('heading',{name:'이 선택이 뒤에 남긴 차이'}).waitFor();
  const link=page.locator('.reread-replay');
  const href=await link.getAttribute('href');
  assert(href.includes('from=replay&turn='+turn),href);
  await link.click();
  await page.waitForURL(/branch=/);
  const branch=key+':branch:'+new URL(page.url()).searchParams.get('branch');
  const draft=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),branch);
  assert.equal(draft.world.revision,turn-1);
  assert.equal(draft.previousId,newer.id);
  assert.equal(draft.world.node,replay.events[turn-1].node);
  const retained=await page.evaluate(()=>['original','replay'].map(id=>JSON.parse(localStorage.getItem('iyagi-ensemble-archive:'+id)).world));
  assert.deepEqual(retained,[original,replay]);
 } catch(error) {
  if(out)await page.screenshot({path:join(out,label+'-failure.jpg')});
  issues.push([label,String(error).slice(0,270)]);
 } finally {await page.close();}
}
try {
 for(const example of scenarios)await checkPair(example);
 await checkPair(['emperor-clothes-v1',0,'separate-notes',
  'empty compare plan hold hold town-announce march to-crowd','both compare plan hold hold town-announce march to-crowd',/보지 못/,/무늬/],true);
 if(out)await writeFile(join(out,'pair.json'),JSON.stringify({findings,issues},null,2));
 console.log(findings.length,'comparisons',JSON.stringify(issues));
 assert.equal(issues.length,0);
}finally{await browser.close();server.close();}
