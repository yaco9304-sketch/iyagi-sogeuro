import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';import {RoomStore} from '../server/room-store.js';
import {experienceFixture,classroomFixture} from './record-fixtures.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),p=await browser.newPage(),a=experienceFixture('honggildong-v3','gildong'),c=classroomFixture(a),other={...structuredClone(c),id:c.id+'-other'},errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
const solo=JSON.stringify({version:1,records:[a],active:{}}),classroom=JSON.stringify({version:1,records:[c,other],active:{}});
await p.addInitScript(({solo,classroom})=>{localStorage.setItem('iyagi-experience-records-v1',solo);localStorage.setItem('iyagi-class-dialogue-records-v1',classroom);},{solo,classroom});
const report={scope:'Isolated Chrome, actual ClassroomDialogue.forget and storage sidecar, deliberate failed write'};
try{
 await p.goto(`http://127.0.0.1:${server.address().port}/#experience-record:${c.id}`);await p.locator('[data-record-id]').waitFor();
 await p.evaluate(()=>{window.qaSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='iyagi-class-dialogue-forgotten-v1')throw new DOMException('QA failure','QuotaExceededError');return window.qaSet.call(this,k,v);};});
 await p.locator('[data-record-action=delete-ask]').click();await p.locator('[data-record-action=delete-confirm]').click();await p.locator('[data-record-delete-failed]').waitFor();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-class-dialogue-records-v1')).records.length),2);
 await p.evaluate(()=>Storage.prototype.setItem=window.qaSet);await p.locator('[data-record-action=delete-confirm]').click();await p.locator('[data-record-deleted]').waitFor();
 const state=await p.evaluate(()=>({records:JSON.parse(localStorage.getItem('iyagi-class-dialogue-records-v1')).records,forgotten:JSON.parse(localStorage.getItem('iyagi-class-dialogue-forgotten-v1')),solo:localStorage.getItem('iyagi-experience-records-v1')}));assert.deepEqual(state.records.map(r=>r.id),[other.id]);assert(state.forgotten.includes(c.id));assert.equal(state.solo,solo);assert.deepEqual(errors,[]);report.passed=true;report.failedWritePreservesRecords=true;report.retryForgetsOnlySelectedRecord=true;report.soloBytesPreserved=true;
}catch(e){report.failure=e.stack;process.exitCode=1;}finally{report.errors=errors;await writeFile(`${out}/results.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
