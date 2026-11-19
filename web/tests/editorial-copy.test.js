import test from 'node:test';
import assert from 'node:assert/strict';
import { editorialData, editorialText } from '../dist/editorial-copy.js';
import {recordContentMarkup} from './render-record-content.mjs';
import {experienceFixture} from './record-fixtures.mjs';

test('source labels simplify without changing edition data or student words', () => {
 const source=Object.freeze({readingLabel:'제작진 현대어 옮김',context:'제작진의 상황 안내',pages:Object.freeze([Object.freeze({text:'[제작진 안내: 중간 생략]'})])});
 const before=JSON.stringify(source),view=editorialData(source);
 assert.equal(view.readingLabel,'현대어 옮김');assert.equal(view.context,'상황 안내');
 assert.equal(JSON.stringify(source),before);assert.notEqual(view,source);
 assert.equal(editorialText('원작 줄거리 · 제작진 요약'),'원작 요약');
 assert.equal(editorialText('『토생전』 PDF 21–23쪽 · 제작진 요약'),'『토생전』 필사본 사진 21–23쪽 · 원작 요약');
 assert.equal(editorialText('스캔 PDF 27쪽, 하단 번호 26'),'필사본 사진 27쪽, 하단 번호 26');
 assert.equal(editorialText('토생전 필사본 · 스캔 PDF35~39쪽'),'토생전 필사본 · 사진 35~39쪽');
 const words='제작진이라는 말에 대해 내가 쓴 생각';
 const record={...experienceFixture('honggildong-v3','gildong'),id:'test',status:'finished',snapshot:{workTitle:'작품',roleName:'나',title:'장면',ending:null,lines:[{kind:'mine',label:'나',text:words}],readings:[{title:'원작',label:'제작진 현대어 옮김',text:'원작의 문장',response:words}]}};
 const html=recordContentMarkup(record,{restorable:true});
 assert.equal(html.split(words).length-1,2);assert(!html.includes('제작진 현대어 옮김'));
});
