import {connectedResume} from '../src/services/connected-resume.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {princeProse,princeProseEdition,princeProseText} from '../dist/prince-pilot-prose.js';
import {ensembleVersion,ensembleWork} from '../dist/ensemble-content.js';
import {createEnsembleStore} from '../src/services/ensemble-store.ts';
import {solo as parseSolo} from '../src/contracts/ensemble.ts';
import {createEnsembleWorld,ensembleWorldView,ensembleNode,ensembleChoices,ensembleStep} from '../dist/ensemble-engine.js';
import {passagePages} from '../src/experience/prince-passages.ts';
const values=new Map();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}});
const key='iyagi-ensemble-solo-v1:happy-prince-v1:seat0',open=()=>createEnsembleStore('?solo=happy-prince-v1&seat=0');
const legacyEdition='ensemble-v6', episode='happy-prince-v1';
test('new Prince attempts use the current manuscript and restart archives existing progress before upgrading',()=>{
 const currentText=ensembleWork(episode).nodes['ruby-request'].text;
 values.clear();const s=open();s.begin();assert.equal(JSON.parse(values.get(key)).world.edition,ensembleVersion);assert.equal(s.getSnapshot().screen.scene.view.text,currentText);
 let w=createEnsembleWorld(episode,['me','partner'],legacyEdition);w=ensembleStep(w,0,'request');const legacy={id:'existing',world:w,proseEdition:princeProseEdition};values.clear();values.set(key,JSON.stringify(legacy));const old=open();old.resume();assert.equal(old.getSnapshot().screen.scene.view.text,ensembleWorldView(legacy.world,'me').text);assert(old.getSnapshot().screen.scene.upgrade);assert.deepEqual(JSON.parse(values.get(key)),legacy);
 old.restart();assert.deepEqual(JSON.parse(values.get('iyagi-ensemble-archive:existing')),legacy);assert.equal(JSON.parse(values.get(key)).world.edition,ensembleVersion);old.begin();assert.equal(old.getSnapshot().screen.scene.view.text,currentText);
});
test('other works do not receive the Prince prose edition',()=>{
 values.clear();const s=createEnsembleStore('?solo=honggildong-v3&seat=0');s.begin();const record=JSON.parse(values.get('iyagi-ensemble-solo-v1:honggildong-v3:seat0'));assert.equal(record.proseEdition,undefined);
 assert.throws(()=>parseSolo({...record,proseEdition:princeProseEdition}));assert.throws(()=>parseSolo({id:'unknown',world:createEnsembleWorld('happy-prince-v1',['me','partner']),proseEdition:'future-unknown'}));
});
test('every expanded passage retains all characters through pagination and never changes canonical worlds or choices',()=>{
 let w=createEnsembleWorld(episode,['me','partner'],legacyEdition),changed=0;
 while(w.node!=='end'){for(const who of['me','partner']){const v=ensembleWorldView(w,who),before=structuredClone(v),text=princeProseText(v,princeProseEdition);assert.deepEqual(v,before);assert.equal(passagePages(text).join(''),text);if(v.myTurn&&princeProse[v.node]){assert(text.length>v.text.length);changed++;}else assert.equal(text,v.text);assert.equal(princeProseText(v,undefined),v.text);}w=ensembleStep(w,ensembleNode(w).actor,ensembleChoices(w)[0].id);}assert(changed>=12);
 for(const [node,text]of Object.entries(princeProse)){assert.equal(passagePages(text).join(''),text);assert.equal(princeProseText({episode:'other',edition:'ensemble-v3',myTurn:true,node,text:'old'},princeProseEdition),'old');}
 const variant={episode:'happy-prince-v1',edition:'ensemble-v3',myTurn:true,node:'ruby-request',text:'A distinct conditional variant'};assert.equal(princeProseText(variant,princeProseEdition),variant.text);
});

test('resume preview uses the manuscript pinned to the saved attempt',()=>{
 let w=createEnsembleWorld(episode,['me','partner'],legacyEdition);while(w.node!=='eye-request')w=ensembleStep(w,ensembleNode(w).actor,ensembleChoices(w)[0].id);
 for(const expanded of[false,true]){values.clear();values.set(key,JSON.stringify({id:'resume',world:w,...(expanded?{proseEdition:princeProseEdition}:{})}));assert.equal(connectedResume({work:'happy-prince-v1',role:'prince-statue'}).text,expanded?princeProse['eye-request']:ensembleWorldView(w,'me').text);}
});
