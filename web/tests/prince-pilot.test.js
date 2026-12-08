import test from 'node:test';
import assert from 'node:assert/strict';
import {fitPassages, passagePages} from '../src/experience/prince-passages.ts';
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

test('fitting preserves the whole text and stable offsets for previously numbered pages', () => {
  const source = ['기억한 말입니다. 다음 말입니다. ', '👑아주길어서낱말이구분되지않아요\n\n'];
  const fits = text => Array.from(text).length <= 9;
  const pages = fitPassages(source, fits);
  assert(pages.every(page => fits(page.text)));
  assert.deepEqual(source.map((_, authored) =>
    pages.filter(page => page.page === authored).map(page => page.text).join('')), source);
  for (const page of pages) assert.equal(source[page.page].slice(page.offset, page.offset + page.text.length), page.text);
});

test('a scene reflows across old page breaks without losing an old bookmark', () => {
 const source = ['뜰에 나가 보았다. ', '달이 뜨고 있었다. ', '누군가 문을 열었다. ', '뒤를 돌아보았다.'];
 for (const limit of [20, 23, 29, 44]) {
  const pages = fitPassages(source, text => text.length <= limit, true);
  assert.equal(pages.map(page => page.text).join(''), source.join(''));
  let consumed = 0;
  for (const page of pages) {
   assert.equal(source.slice(0, page.page).join('').length + page.offset, consumed);
   assert(page.text.length <= limit);
   assert(page.text.trim().split(/\s+/u).length > 2);
   consumed += page.text.length;
  }
 }
});

test('the first spread fits the response above the text and later pages use the full height', () => {
 const source = ['자라에게 물었다. '.repeat(10), '들은 대답을 떠올렸다. '.repeat(12)];
 const fits = (text, index) => text.length <= (index === 0 ? 22 : 80);
 const pages = fitPassages(source, fits, true);
 assert(pages.every((p, i) => fits(p.text, i)));
 assert(pages.some((p, i) => i > 0 && !fits(p.text, 0)));
 assert.equal(pages.map(p => p.text).join(''), source.join(''));
 let offset = 0;
 for (const page of pages) {
   assert.equal(source.slice(0, page.page).join('').length + page.offset, offset);
   offset += page.text.length;
 }
});

test('a final short sentence shares a page with its preceding context in a wide spread', () => {
 const sentence = '길동은 아버지가 문을 열고 나올 때까지 마당에서 조용히 기다렸다. ';
 const text = sentence.repeat(6).trim();
 const limit = text.length - sentence.length;
 const pages = fitPassages([text], part => part.length <= limit);
 assert.equal(pages.length, 2);
 assert.equal(pages.map(page => page.text).join(''), text);
 assert(pages.every(page => page.text.length >= text.length / 3 && page.text.length <= limit));
});
