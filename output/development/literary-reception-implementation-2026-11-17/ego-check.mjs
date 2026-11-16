import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const folder='/Users/yaco/orca/projects/이야기속으로(가칭)/output/development/literary-reception-implementation-2026-11-17';
export async function run(task,base){
 const p=task.page('p1'),checks=[];
 const ids=['palace-draft-v4','honggildong-v3','happy-prince-v1','everlasting-shirt-v1','emperor-clothes-v1'];
 for(const id of ids)for(const seat of [0,1]){
  await p.goto(base+'/ensemble.html?solo='+id+'&seat='+seat);
  await p.evaluate(async({id,seat})=>{
   const engine=await import('/ensemble-engine.js');
   let world=engine.createEnsembleWorld(id,seat===0?['me','partner']:['partner','me']);
   while(world.node!=='end'){
    if(world.revision>=64)throw Error('unexpected cycle');
    world=engine.ensembleStep(world,engine.ensembleNode(world).actor,engine.ensembleChoices(world)[0].id);
   }
   localStorage.setItem(`iyagi-ensemble-solo-v1:${id}:seat${seat}`,JSON.stringify({id:`qa-learning-${id}-${seat}`,world}));
  },{id,seat});
  await p.reload();
  await p.cdp('Emulation.setDeviceMetricsOverride',{width:1024,height:768,deviceScaleFactor:1,mobile:false});
  await p.waitForSelector('#open-reading');
  const actual=await p.evaluate(async()=>{
   const id=new URLSearchParams(location.search).get('solo'),seat=new URLSearchParams(location.search).get('seat');
   const record=JSON.parse(localStorage.getItem(`iyagi-ensemble-solo-v1:${id}:seat${seat}`));
   const {ensembleWorldView}=await import('/ensemble-engine.js'),{ensembleLearning}=await import('/ensemble-learning.js');
   const focus=ensembleLearning(ensembleWorldView(record.world,'me'));
   return {title:focus.pages[0].title,own:focus.own.label,reply:focus.reply?.label,scene:focus.scene};
  });
  assert(await p.evaluate(text=>document.querySelector('.learning-exchange').textContent.includes(text),actual.own));
  await p.click('#open-reading');
  assert.equal(await p.evaluate(()=>document.querySelector('#reading-title').textContent),actual.title);
  await p.click('loc=css:#reading [data-source-pick] >> nth=0');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#reading').open&&document.activeElement.id==='open-reading');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'open-reading');
  await p.click('[data-do="read"]');
  await p.waitForSelector('#reflection-text');
  const text=`${id} ${seat}: 처음 생각은 유지하지만 작품의 말을 읽고 그 까닭이 더 분명해졌다.`;
  await p.fill('#reflection-text',text);
  const marked=await p.evaluate(()=>document.querySelector('.source-selection blockquote').textContent);
  await p.cdp('Emulation.setDeviceMetricsOverride',{width:768,height:1024,deviceScaleFactor:1,mobile:false});
  await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));
  assert.equal(await p.evaluate(()=>document.querySelector('#reflection-text').value),text);
  assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
  if(id==='happy-prince-v1'&&seat===1){
   await p.click('#reflection-text');
   await p.screenshot({path:folder+'/writing-prince-portrait-200.png'});
  }
  await p.reload();
  await p.waitForSelector('#reflection-text');
  assert.equal(await p.evaluate(()=>document.querySelector('#reflection-text').value),text);
  assert.equal(await p.evaluate(()=>document.querySelector('.source-selection blockquote').textContent),marked);
  const duplicateIds=await p.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i);});
  assert.deepEqual(duplicateIds,[]);
  await p.click('#reflection .primary');
  await p.waitForSelector('#submitted-thought');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'submitted-thought');
  await p.reload();
  await p.waitForSelector('#submitted-thought');
  const saved=await p.evaluate(({id,seat})=>JSON.parse(localStorage.getItem(`iyagi-ensemble-solo-v1:${id}:seat${seat}`)).world.reflections.me,{id,seat});
  assert.equal(saved.text,text);assert.equal(saved.scene,actual.scene);assert(saved.sourceMark);
  checks.push({id,seat,actualExchange:true,relatedSource:true,sourceMark:true,draftAfterRotationAndReload:true,scale200NoHorizontalOverflow:true,submittedAndRestored:true,duplicateIds:false});
  console.log(JSON.stringify(checks.at(-1)));
 }
 const result={scope:'Ego Lite browser; viewport emulation, not physical devices or student observation',checks,passed:true};
 await writeFile(folder+'/ego-results.json',JSON.stringify(result,null,2));
 console.log(await p.snapshot());
}
