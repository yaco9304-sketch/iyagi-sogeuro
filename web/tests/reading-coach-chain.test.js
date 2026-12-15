import test from 'node:test';
import assert from 'node:assert/strict';
import {roles, readingLesson, sharedRoles, sharedLesson} from './reading-support-fixture.mjs';

const assignment=(mode, goal, prompt, extra={})=>({type:'assign',mode,goal,prompt,...extra});
const confirmed=id=>({type:'review',id,review:'새로 관찰',comparable:true});
const response=(id, passage, text)=>({type:'answer',id,quote:passage.trim().slice(0,8),text});

for (const [name,lesson] of [
 ...Object.keys(roles).map(e=>[e,()=>readingLesson(e)]),
 ...sharedRoles.map(d=>[d.episode+' · '+d.role,()=>sharedLesson(d)])
]) test(name+' · only compare the same student and reading goal, distinguish unaided passages from teacher help',()=>{
 const f=lesson();
 f.finish();
 const {guide}=f.writing();
 if(f.state(0).readingNotice.available===false) {
  for(let i=0;i<4;i++) f.cmd(i,{type:'compare-done'});
  f.cmd(0,{type:'open-wrap'});
 }
 const mine=i=>(f.writing().support ?? f.writing().records).find(r=>r.participant===f.state(i).me).aid.tasks;
 assert.equal(guide.pairs.length,4);
 assert(!('pairs' in f.pupil(0).guide));
 for(const [i,[label,prompt]] of guide.prompts.entries()){
  const [first,second]=guide.pairs[i];
  assert(first && second && first!==second);
  assert(!JSON.stringify(f.pupil(i)).includes(second));
  const send=(mode,question=prompt,extra)=>f.teach(i,assignment(mode,i,question,extra));
  const answer=(id,passage,text)=>f.pupil(i,response(id,passage,text));
  send('baseline'); send('initial');
  assert(!JSON.stringify(f.pupil(i)).includes(second));
  answer('baseline-'+i,first,'혼자 읽은 첫 생각 '+label);
  answer('initial-'+i,guide.excerpt,'처음 쓴 설명 '+label);
  const guided='guided-'+i;
  send('guided','어떤 말에서 그렇게 느꼈나요?');
  const follow={follow:guided};
  assert.throws(()=>send('guided','다시 보니 어때요?',follow));
  answer(guided,guide.excerpt,'같은 판단에 까닭을 보탰어요.');
  f.teach(i,confirmed(guided));
  assert.throws(()=>send('guided','다시 보니 어때요?',{...follow,group:true}));
  send('guided','다시 보니 어때요?',follow);
  send('guided','다시 보니 어때요?',follow);
  assert.throws(()=>send('guided','바꿔 쓴 질문',follow));
  answer(guided+'-2',guide.excerpt,'친구의 생각도 짚었어요.');
  f.teach(i,confirmed(guided+'-2'));
  send('fresh');
  assert.throws(()=>answer('fresh-'+i,first,'앞 글을 잘못 짚었어요.'));
  answer('fresh-'+i,second,'두 번째 글은 스스로 읽었어요.');
  f.teach(i,confirmed('fresh-'+i));
  const rows=mine(i);
  assert.equal(rows.length,5);
  const followUp=rows.find(t=>t.previous===guided), independent=rows.find(t=>t.mode==='fresh');
  assert.equal(followUp.before,'처음 쓴 설명 '+label);
  assert.equal(followUp.sourceId,'initial-'+i);
  assert.equal(independent.before,'혼자 읽은 첫 생각 '+label);
  assert.equal(independent.sourceId,'baseline-'+i);
  assert.equal(independent.passage,second);
  assert.equal(rows.filter(t=>t.comparable).length,3);
  assert(!JSON.stringify(f.pupil(i)).includes('새로 관찰'));
  assert(!JSON.stringify(f.pupil((i+1)%4)).includes('처음 쓴 설명 '+label));
 }
});

test('a late baseline, different question, generic first response or different goal cannot be treated as matched evidence',()=>{
 const f=readingLesson();
 f.finish();
 const {guide}=f.writing();
 for(const i of [0,1,2,3]){
  const goal=i===2?3:0;
  const [pre,post]=guide.pairs[goal];
  const q=guide.prompts[goal][1];
  f.pupil(i,{type:'fact',choice:guide.correct,text:'이 문장은 다른 과제의 답입니다.'});
  f.teach(i,assignment('baseline',goal,q));
  if(i===1) f.pupil(i,response('baseline-'+goal,pre,'첫 글의 설명'));
  f.teach(i,assignment('guided',goal,q));
  assert.throws(()=>f.teach(i,assignment('initial',goal,q)));
  f.pupil(i,response('guided-'+goal,guide.excerpt,'교사 도움을 받았어요.'));
  assert.throws(()=>f.teach(i,confirmed('guided-'+goal)));
  if(i===0) f.pupil(i,response('baseline-'+goal,pre,'도움 뒤에 쓴 답'));
  f.teach(i,assignment('fresh',goal,i===1?'다른 질문':q));
  f.pupil(i,response('fresh-'+goal,post,'두 번째 글'));
  assert.throws(()=>f.teach(i,confirmed('fresh-'+goal)));
 }
 assert(f.writing().records.every(r=>r.aid.tasks.every(t=>!t.before)));
});
