const task = await taskSpace(28), page = task.page('p1');
const base = 'http://127.0.0.1:50605/';
const fs = await import('node:fs/promises');
const out = '/tmp/iyagi-brand-unify-20261117/output/development/landing-tone-2026-11-17';
const report = { cases: [], errors: [], scope: 'Ego Lite, emulated viewport and CSS reading scale; no physical device or student observation' };
function check(condition, label) { if (!condition) throw Error(label); }
async function settle(selector) {
  await page.evaluate(async selector => {
    await document.fonts.ready;
    await Promise.all(document.querySelector(selector).getAnimations().map(a => a.finished.catch(() => {})));
  }, selector);
}
async function measure(selector, name) {
  const m = await page.evaluate(selector => {
    const node = document.querySelector(selector), box = node.getBoundingClientRect(), heading = node.querySelector('.dialog-header h2,#teacher-panel-title,h1,h2'), close = node.querySelector('[aria-label$="닫기"]'), style = getComputedStyle(node), c = close?.getBoundingClientRect();
    return { viewport: [innerWidth, innerHeight], box: {x:box.x,y:box.y,right:box.right,bottom:box.bottom}, overflow: node.scrollWidth-node.clientWidth, documentOverflow: document.documentElement.scrollWidth-innerWidth, font: heading && getComputedStyle(heading).fontFamily, paper: style.backgroundColor, ink: style.color, closeVisible: !c || c.top>=box.top-1 && c.bottom<=Math.min(box.bottom,innerHeight)+1, texture: style.backgroundImage, scale:getComputedStyle(document.documentElement).getPropertyValue('--read-scale') };
  }, selector);
  check(m.overflow<=1 && m.documentOverflow<=1, name+': horizontal overflow');
  check(m.box.x>=-1 && m.box.right<=m.viewport[0]+1, name+': bounds');
  if (selector.startsWith('#')) check(m.box.y>=-1 && m.box.bottom<=m.viewport[1]+1 && m.closeVisible, name+': modal or close out of viewport');
  check(m.font.includes('Story Interface'), name+': title does not match shared landing face');
  report.cases.push({name,...m});
}
try {
  for (const viewport of [[1180,820],[820,1180],[1366,620],[390,844]]) for (const scale of [1,2]) {
    await page.cdp('Emulation.setDeviceMetricsOverride',{width:viewport[0],height:viewport[1],deviceScaleFactor:1,mobile:false});
    await page.goto(base);
    await page.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',String(scale)),scale);
    for (const [launch,id] of [['button[aria-label="설정"]','#settings-dialog'],['[data-dialog="privacy-dialog"]','#privacy-dialog'],['[data-dialog="terms-dialog"]','#terms-dialog'],['[data-dialog="sources-dialog"]','#sources-dialog'],['[data-open-teacher]','#teacher-dialog']]) {
      await page.click(launch); await page.waitForSelector(id+':modal');
      if (id==='#teacher-dialog') await page.waitForSelector('#teacher-dialog .teacher-task');
      await settle(id); await measure(id,`${id}-${viewport.join('x')}-${scale}`);
      if (id==='#settings-dialog') for (const panel of ['screen','sound','reading']) { await page.click(`[data-setting-page=${panel}]`); await measure(id,`settings-${panel}-${viewport.join('x')}-${scale}`); }
      await page.keyboard.press('Escape');
      check(await page.evaluate(launch=>document.activeElement===document.querySelector(launch),launch),id+': focus did not return');
    }
    await page.goto(base+'teacher.html');
    await page.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',String(scale)),scale);
    await page.waitForSelector('.teacher-task'); await settle('main');
    await measure('main',`teacher-page-${viewport.join('x')}-${scale}`);
  }
  // Every settings consumer loads the same shell through its existing stylesheet.
  for (const route of ['ensemble.html?solo=honggildong-v3&seat=0','prince-three-nights/index.html']) {
    await page.goto(base+route); await page.waitForSelector('button[aria-label="설정"]');
    await page.click('button[aria-label="설정"]');
    const id = route.startsWith('prince') ? '#prince-reading-settings' : '#settings-dialog';
    await page.waitForSelector(id+':modal'); await settle(id); await measure(id,route);
    await page.keyboard.press('Escape');
  }
  for (const route of ['teacher-guide.html','reading-guide.html']) {
    await page.goto(base+route); await settle('main'); await measure('main',route);
  }
  await page.goto(base); await page.click('[aria-label="설정"]');
  await page.selectOption('#reading-background','contrast');
  await page.keyboard.press('Escape'); await page.click('[data-dialog="privacy-dialog"]');
  const high = await page.evaluate(()=>{const e=document.querySelector('#privacy-dialog'),s=getComputedStyle(e);return{paper:s.backgroundColor,texture:s.backgroundImage,color:s.color};});
  check(high.paper==='rgb(255, 255, 255)' && high.texture==='none','contrast must remove paper texture');report.highContrast=high;
  await page.keyboard.press('Escape');await page.click('[aria-label="설정"]');await page.click('#reset-settings');await page.keyboard.press('Escape');
  await page.cdp('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  await page.click('[aria-label="設定"],[aria-label="설정"]');await settle('#settings-dialog');
  report.forcedColors=await page.evaluate(()=>{const e=document.querySelector('#settings-dialog'),s=getComputedStyle(e),b=e.querySelector('.solid-button');return{texture:s.backgroundImage,paper:s.backgroundColor,color:s.color,buttonBackground:getComputedStyle(b).backgroundColor,buttonColor:getComputedStyle(b).color,border:getComputedStyle(b).borderStyle};});
  check(report.forcedColors.texture==='none' && report.forcedColors.border==='solid','forced colors needs plain paper and a real button border');
  await page.keyboard.press('Escape');await page.cdp('Emulation.setEmulatedMedia',{features:[]});
  await page.goto(base+'teacher.html'); await settle('main');
  report.passed=true;
} catch (e) { report.errors.push(e.stack); console.error(e.stack); await page.screenshot({path:out+'/browser-failure.png'}); }
await fs.writeFile(out+'/browser-results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({passed:report.passed,cases:report.cases.length,errors:report.errors,highContrast:report.highContrast,forcedColors:report.forcedColors}));
