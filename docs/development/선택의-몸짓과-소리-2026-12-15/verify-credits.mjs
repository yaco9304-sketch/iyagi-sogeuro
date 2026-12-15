// Exercise the same credits page that students and teachers can open.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename} from 'node:path';
import {createServer} from '../../../web/server.js';
import {RoomStore} from '../../../web/server/room-store.js';

const {chromium, webkit} = createRequire(new URL('../../../web/package.json',import.meta.url))('playwright-core');
const record = JSON.parse(readFileSync(new URL('../../../evidence/media/choice-sound-20261215.json',import.meta.url),'utf8'));
const media = [...Object.keys(record.stills),...Object.keys(record.clips)].map(f=>basename(f));
const sources = [...new Set([...Object.values(record.flow),...Object.values(record.kling)].map(x=>x.model))];
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
  for(const engine of [chromium,webkit]) {
    const browser = await engine.launch(engine===chromium ? {channel:'chrome'} : {});
    try {
      const page = await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.setDefaultTimeout(8000);
      await page.goto('http://127.0.0.1:'+server.address().port+'/sources.html');
      const root=page.locator('#all-sources');
      const open=async label=>{
        const header=root.locator('summary').filter({hasText:label});
        await header.tap();
        return header.locator('..').innerText();
      };
      const sounds=await open(/^효과음$/);
      assert.match(sounds,/효과음 11가지는 제작진이 직접 합성/);
      const art=await open(/영상/);
      for (const item of [...media,...sources]) assert(art.includes(item),item);
      assert.equal(await root.locator('[data-reading-credit]').count(),5);
      assert.deepEqual(errors,[]);
      console.log(engine.name(),media.length,'files and',sources.length,'models, 11 sound credits, 5 reading credits ok');
    } finally {await browser.close();}
  }
} finally {server.close();}
