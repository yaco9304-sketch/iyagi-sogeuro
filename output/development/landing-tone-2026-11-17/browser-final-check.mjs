const task=await taskSpace(28),page=task.page('p1'),fs=await import('node:fs/promises');
const out='/tmp/iyagi-brand-unify-20261117/output/development/landing-tone-2026-11-17',base='http://127.0.0.1:50605/';
const report=JSON.parse(await fs.readFile(out+'/browser-results.json','utf8'));
function check(v,m){if(!v)throw Error(m);}
async function ready(selector){await page.evaluate(async s=>{await document.fonts.ready;await Promise.all(document.querySelector(s).getAnimations().map(a=>a.finished.catch(()=>{})));},selector);}
try{
 for(const [width,height] of [[1180,820],[820,1180],[1366,620],[390,844]]) for(const route of ['teacher-guide.html','reading-guide.html']){
  await page.cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await page.goto(base+route);await ready('main');
  const m=await page.evaluate(()=>{const e=document.querySelector('main'),r=e.getBoundingClientRect();return{viewport:[innerWidth,innerHeight],x:r.x,right:r.right,overflow:e.scrollWidth-e.clientWidth,documentOverflow:document.documentElement.scrollWidth-innerWidth,font:getComputedStyle(e.querySelector('h1')).fontFamily};});
  check(m.overflow<=1&&m.documentOverflow<=1&&m.x>=0&&m.right<=m.viewport[0]+1,route+' guide bounds');
  check(m.viewport[0]===width&&m.viewport[1]===height,route+' viewport');check(m.font.includes('Story Interface'),route+' font');report.cases.push({name:route,...m});
 }
 await page.goto(base);await page.click('[aria-label="설정"]');await page.selectOption('#reading-background','contrast');await page.keyboard.press('Escape');await page.click('[data-dialog="privacy-dialog"]');
 report.highContrast=await page.evaluate(()=>{const e=document.querySelector('#privacy-dialog'),s=getComputedStyle(e);return{paper:s.backgroundColor,texture:s.backgroundImage,color:s.color};});
 check(report.highContrast.paper==='rgb(255, 255, 255)'&&report.highContrast.texture==='none','contrast');
 await page.keyboard.press('Escape');await page.click('[aria-label="설정"]');await page.click('#reset-settings');await page.keyboard.press('Escape');
 await page.cdp('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});await page.click('[aria-label="설정"]');await ready('#settings-dialog');
 report.forcedColors=await page.evaluate(()=>{const e=document.querySelector('#settings-dialog'),s=getComputedStyle(e),b=e.querySelector('.solid-button'),bs=getComputedStyle(b);return{texture:s.backgroundImage,paper:s.backgroundColor,color:s.color,buttonBackground:bs.backgroundColor,buttonColor:bs.color,border:bs.borderStyle};});
 check(report.forcedColors.texture==='none'&&report.forcedColors.border==='solid'&&report.forcedColors.buttonColor!==report.forcedColors.buttonBackground,'forced colors');
 await page.keyboard.press('Escape');await page.cdp('Emulation.setEmulatedMedia',{features:[]});
 // The legacy tools popup has no new landing launcher. Check its compatibility surface without adding one.
 await page.evaluate(()=>document.querySelector('#tools-dialog').showModal());await ready('#tools-dialog');
 report.tools=await page.evaluate(()=>{const e=document.querySelector('#tools-dialog'),s=getComputedStyle(e),r=e.getBoundingClientRect();return{font:getComputedStyle(e.querySelector('h2')).fontFamily,paper:s.backgroundColor,overflow:e.scrollWidth-e.clientWidth,inside:r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1};});
 check(report.tools.inside&&report.tools.overflow<=1&&report.tools.font.includes('Story Interface'),'tools compatibility');
 await page.keyboard.press('Escape');
 await page.cdp('Emulation.setDeviceMetricsOverride',{width:1180,height:820,deviceScaleFactor:1,mobile:false});await page.goto(base+'teacher.html');await ready('main');
 report.passed=true;
}catch(e){report.errors.push(e.stack);console.error(e.stack);await page.screenshot({path:out+'/final-failure.png'});}
await fs.writeFile(out+'/browser-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,cases:report.cases.length,highContrast:report.highContrast,forcedColors:report.forcedColors,tools:report.tools,errors:report.errors}));
