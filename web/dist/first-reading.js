import { editorialData } from './editorial-copy.js';
import { soloRoleBriefing, roleBriefingMarkup } from './solo-role-briefing.js';
import { playEffect } from './sound-effects.js';
import {characterWorkFor} from './character-experience-data.js';
import {getEpisode} from './episode-registry.js';
import {originalPages} from './tokki-experience-data-v5r2.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const selections = {
  'palace-draft-v4/turtle': {pages:[0,1], question:'토끼의 장담에 용왕은 무엇을 되묻나요?'},
  'palace-draft-v4/king': {pages:[0,1], question:'용왕은 토끼의 말을 어떤 태도로 듣고 있나요?'},
  'honggildong-v3/gildong': {pages:[0], question:'길동이 서럽다고 한 까닭은 무엇인가요? 눈에 들어온 말을 남겨도 좋아요.'},
  'honggildong-v3/father': {pages:[0], question:'길동의 말에서 아버지가 귀 기울여야 할 부분은 어디일까요?'},
  'happy-prince-v1/prince-statue': {pages:[0,1], question:'왕자는 왜 제비에게 하룻밤만 머물러 달라고 하나요?'},
  'happy-prince-v1/prince-swallow': {pages:[0,1], question:'이집트로 가려던 제비는 어떤 부탁 앞에서 망설이나요?'},
  'everlasting-shirt-v1/shirt-changnam': {pages:[0], question:'평소와 다른 창남이의 모습을 어떤 말에서 찾을 수 있나요?'},
  'everlasting-shirt-v1/shirt-teacher': {sourceRole:'shirt-changnam',pages:[0], question:'선생님이 지금 볼 수 있는 창남이의 모습은 어떤가요? 아직 모르는 사정도 생각해 보세요.'},
  'emperor-clothes-v1/emperor-minister': {pages:[0,1], question:'신하는 본 것과 입 밖에 낼 말 사이에서 무엇을 걱정하나요?'},
  'emperor-clothes-v1/emperor-king': {pages:[0], question:'임금은 아무것도 보이지 않자 무엇을 두려워하나요?'},
};
export function firstReadingFor(workId,role) {
  const key=`${workId}/${role}`;
  if(key==='palace-draft-v4/rabbit')return {key,question:'토끼의 장담과 용왕의 되물음에서 눈에 들어온 말은 무엇인가요?',source:getEpisode(workId).source,
    pages:originalPages.slice(0,2).map(p=>({title:p.title,label:'원작 대목 · 현대어 풀이',location:p.location,
      blocks:[{kind:'summary',text:p.before},...(p.blocks || [{speaker:'용왕',text:p.text}]).map(b=>({...b,kind:b.speaker?'speech':'narration'}))]}))};
  const spec=selections[key];if(!spec)return null;
  const work=characterWorkFor(workId,spec.sourceRole || role),r=work.readings[0],p={...getEpisode(workId).passages.find(p=>p.id===r.passage),...r};
  return {key,question:spec.question,source:getEpisode(workId).source,pages:spec.pages.map(i=>({title:p.title,label:`원작 대목 · ${p.readingLabel}`,location:p.location,blocks:p.pages[i]}))};
}
export function newFirstReading(config){return config?{version:'first-reading-v1',key:config.key,position:0,note:'',entered:false}:null;}
export function validFirstReading(value){
  if(!value || value.version!=='first-reading-v1' || typeof value.key!=='string')return false;
  const [work,role]=value.key.split('/'),config=firstReadingFor(work,role);
  return Boolean(config && Number.isInteger(value.position) && value.position>=0 && value.position<=config.pages.length && typeof value.note==='string' && value.note.length<=1000 && typeof value.entered==='boolean');
}
export function restoreFirstReading(record,chain=[]){
  const value=record.ui?.firstReading ?? [...chain].reverse().find(r=>r.id!==record.id && r.work===record.work && r.role===record.role && r.ui?.firstReading)?.ui.firstReading;
  return value && validFirstReading(value)?structuredClone(value):null;
}
const sourcePage=source=>{const p=editorialData(source);return `<section class="first-reading-passage"><p class="palace-kicker">${escape(p.label)}</p><h2>${escape(p.title)}</h2>${p.blocks.map(b=>b.kind==='speech'?`<blockquote><span class="palace-speaker">${escape(b.speaker)}</span>${escape(b.text)}</blockquote>`:`<p${b.kind==='summary'?' class="small-note"':''}>${b.kind==='summary'?'앞뒤 상황 · 원작 요약: ':''}${escape(b.text)}</p>`).join('')}<details><summary>이 대목의 출처</summary><p>${escape(p.location)}</p></details></section>`;};
export function firstReadingView(config,state){
 const p=config.pages[state.position];
 const [work,role]=config.key.split('/'),briefing=soloRoleBriefing(work,role);
 const boundary=briefing?.frame?`<details class="first-reading-role-boundary"><summary>인물이 되어 시작할 때, 내가 아는 것은?</summary>${roleBriefingMarkup(briefing)}<p class="small-note">원작에서 미리 읽은 다른 인물의 속마음은, 체험 속 내가 직접 아는 사실과 달라요.</p></details>`:'';
 return `<section class="first-reading-stage"><p class="palace-kicker">체험 전 원작 읽기 · ${state.position+1} / ${config.pages.length+1}</p><h1 id="chapter-title" tabindex="-1">${p?'인물이 마주한 상황 읽기':'지금 떠오른 생각'}</h1>${p?sourcePage(p):`<p>${escape(config.question)}</p>${boundary}<form data-first-reading-form aria-labelledby="first-reading-note-label"><label id="first-reading-note-label" for="first-reading-note">지금 떠오른 생각 · 쓰지 않아도 괜찮아요.</label><textarea id="first-reading-note" name="initialThought" rows="3" maxlength="1000" aria-describedby="first-reading-help">${escape(state.note)}</textarea><p id="first-reading-help" class="small-note">이 기기에 저장해요. 같은 기기를 쓰는 사람도 볼 수 있어요. 교사나 친구에게 자동 전송하지 않아요.</p><button type="submit" class="story-button" data-first-reading="start">인물이 되어 시작하기</button></form>`}<nav class="palace-turns" aria-label="체험 전 대목 넘기기">${state.position?'<button type="button" class="story-button" data-first-reading="previous">← 앞쪽</button>':''}${p?'<button type="button" class="story-button" data-first-reading="next">다음 →</button>':''}</nav></section>`;
}
export function firstReadingMemory(config,state){
 if(!config || !state?.entered)return '';
 return `<details class="first-reading-memory"><summary>체험 전에 읽은 대목과 내 생각</summary><p class="user-text">${escape(state.note || '글로 남긴 생각은 없어요.')}</p>${config.pages.map(sourcePage).join('')}</details>`;
}
export function firstReadingSnapshot(config,state){
 return config && state && (state.entered || state.position || state.note)?[{title:'체험 전 첫 생각',label:'체험 전 원작 대목 · 선택 메모',text:config.pages.map(p=>[p.label,p.title,...p.blocks.map(b=>`${b.kind==='summary'?'원작 요약 · ':''}${b.speaker?b.speaker+': ':''}${b.text}`),p.location].join('\n')).join('\n\n'),response:state.note}]:[];
}
export function mountFirstReading(sheet,owner,render,sync){
 const state=owner.firstReading,config=owner.firstReadingConfig();if(!state || !config)return;
 const redraw=()=>{owner.persist();render();document.querySelector('#chapter-title')?.focus();};
 sheet.querySelector('#first-reading-note')?.addEventListener('input',event=>{state.note=event.target.value;owner.persist();sync?.();});
 sheet.querySelector('[data-first-reading-form]')?.addEventListener('submit',event=>{event.preventDefault();state.entered=true;owner.page='play';redraw();});
 sheet.querySelectorAll('[data-first-reading]').forEach(button=>button.addEventListener('click',()=>{
  if(button.dataset.firstReading==='start')return;
  const previous=state.position;
  state.position=Math.max(0,Math.min(config.pages.length,state.position+(button.dataset.firstReading==='next'?1:-1)));if(previous!==state.position)playEffect('page');redraw();
 }));
}
