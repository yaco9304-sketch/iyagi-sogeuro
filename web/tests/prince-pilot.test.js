import test from 'node:test';
import assert from 'node:assert/strict';
import {passagePages} from '../src/experience/prince-passages.ts';
import {ensembleWork} from '../dist/ensemble-content.js';
test('Prince reading pages retain every manuscript character, in order, without inventing a summary',()=>{
 const nodes=Object.values(ensembleWork('happy-prince-v1').nodes);let count=0;
 for(const node of nodes)for(const text of[node.text,...(node.variants??[]).map(v=>v.text)])if(typeof text==='string'){
  const pages=passagePages(text);assert.equal(pages.join(''),text);assert(pages.length>0);assert(pages.every(p=>p.length>0));count++;
 }
 assert(count>=10);
});
test('Prince reading pagination preserves spacing, punctuation and non-BMP text',()=>{
 for(const text of['','두 말.  다음 말!\n\n마지막 문장','“정말이니?” 나는 물었다.\n끝.','👑 '+ '긴문장과 공백을 그대로 읽어요. '.repeat(30),'한글'.repeat(90)])assert.equal(passagePages(text).join(''),text);
});
test('the reader breaks at complete sentences and respects paragraph boundaries',()=>{
 const long='가만히 놓인 '+ '아주 긴 문장을 '.repeat(40)+'끝까지 읽는다.';
 const paragraphs=`첫 장면입니다. ${long}\n\n“다음 장면이에요.” 끝났습니다.`;
 assert.deepEqual(passagePages(paragraphs,45),['첫 장면입니다. ',`${long}\n\n`,'“다음 장면이에요.” 끝났습니다.']);
});
