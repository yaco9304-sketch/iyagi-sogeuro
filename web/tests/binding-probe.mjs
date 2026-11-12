import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { mkdir,writeFile } from 'node:fs/promises';
const out='../output/development/phase-42/proof/probe';await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const errors=[];
try {
 for(const width of [1280,390,820]) {
 const c=await browser.newContext({viewport:{width,height:width<500?740:900}});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 for(const mode of ['solo','group']) {
 await p.goto(`http://127.0.0.1:${server.address().port}`);await p.locator(`[data-mode="${mode}"]`).click();await p.waitForTimeout(1000);
 console.log(width,mode,await p.locator('.solo-book-stage').getAttribute('data-shelf-art'));
 await p.screenshot({path:`${out}/${width}-${mode}.png`});
 if(width===1280&&mode==='solo') {await p.locator('[data-book="happy-prince-v1"]').click();await p.waitForTimeout(700);await p.screenshot({path:out+'/opening.png'});await p.locator('.solo-book-details').waitFor({state:'visible'});}
 }
 await c.close();
 }
 console.log({errors});
}finally {await browser.close();server.closeAllConnections();server.close();}
