import { princePrototypeActions, createPrincePrototype, retryPrinceSecondNight } from './prince-three-nights.js';
import { createPreviewStore, previewKey, activeEntry, dispatchPreview, retryPreview, previewEntry } from './prince-preview-state.js';
import { sceneBeats, actionLabel, readingRelation, readingQuestion, readingOwnWords } from './prince-preview-content.js';
const storageKey = document.body.dataset.storageKey || previewKey;
const stage = document.querySelector('#stage'), notice = document.querySelector('#save-status');
const recordsDialog = document.querySelector('#records-dialog');
const node = (tag, text, className) => { const n=document.createElement(tag); if(text)n.textContent=text;if(className)n.className=className;return n; };
const control = (text, callback, action) => { const b=node('button',text);b.type='button';if(action)b.dataset.action=action;b.onclick=callback;return b; };
let store, manuscript, reading, pending = null;
function save(next, redraw = true) {
  const result=store.save(next);
  if(!result.ok){
    pending=next;
    const openDialog = document.querySelector('dialog:modal');
    if(openDialog)openDialog.prepend(notice);
    notice.replaceChildren(node('span',result.reason==='conflict'?'다른 탭에서 기록이 바뀌었어요. 이 창의 글을 복사한 뒤 새로 열어 주세요.':'저장하지 못했어요. 이 창을 닫기 전에 다시 저장해 주세요.'));
    if(result.reason!=='conflict')notice.append(control('다시 저장',()=>save(pending), 'retry-save'));
    document.querySelectorAll('#stage button, #records-dialog button').forEach(b=>{if(!b.disabled && !b.closest('#save-status, form[method="dialog"]')){b.dataset.saveBlocked='';b.disabled=true;}});
    document.querySelector('#records').disabled=true;
    return false;
  }
  document.querySelector('.top').after(notice);
  pending=null;notice.textContent='';document.querySelectorAll('[data-save-blocked]').forEach(b=>{b.disabled=false;delete b.dataset.saveBlocked;});document.querySelector('#records').disabled=false;
  if(redraw)render();
  return true;
}
function changeUi(change, redraw=true){const next=structuredClone(pending || store.snapshot());Object.assign(activeEntry(next).ui,change);return save(next,redraw);}
function command(type, revision, value) {
  if(pending){
    if(type==='write')pending=dispatchPreview(pending,{type,value,revision:activeEntry(pending).record.state.revision});
    return;
  }
  const current=store.snapshot();const next=dispatchPreview(current,{type,revision,...(value!==undefined?{value}:{})});
  if(next!==current)save(next,type!=='write');
}
function makeDialog(title){
  const d=node('dialog'),h=node('h2',title);h.id='preview-dialog-title';h.tabIndex=-1;h.autofocus=true;
  d.setAttribute('aria-labelledby',h.id);
  const header=node('header'),form=node('form');form.method='dialog';form.append(node('button','닫기'));
  header.append(h,form);d.append(header);stage.append(d);d.addEventListener('close',()=>{if(d.contains(notice))document.querySelector('.top').after(notice);d.remove();},{once:true});return d;
}
function trace(entry){
  const list=node('ol',null,'trace');
  for(const turn of entry.record.state.history){
    const target=({seamstress:'어머니와 아이',writer:'청년',matchgirl:'성냥팔이 아이'})[turn.target];
    list.append(node('li',`${turn.night}번째 밤 · ${turn.action==='F'?'오늘 부탁을 마쳤다':turn.action==='K'?`${target}에게 전하는 부탁을 거두었다`:`${target}에게 보석을 전했다`}${turn.authored?` — 내가 쓴 말: ${turn.authored}`:''}`));
  }
  return list;
}
function inventory(s){
 const row=node('details',null,'inventory');row.append(node('summary',`내게 남은 보석 · 루비 ${s.ruby}개, 사파이어 ${s.eyes}개`));
 row.append(node('p',s.eyes>0?'나는 아직 도시를 볼 수 있다.':'나는 도시를 볼 수 없다. 제비가 들려주는 말을 듣는다.'));
 const turns=node('ul');for(const delivery of s.deliveries)turns.append(node('li',`${delivery.night}번째 밤 · ${delivery.gem==='ruby'?'루비':'사파이어'} → ${({seamstress:'어머니와 아이',writer:'청년',matchgirl:'성냥팔이 아이'})[delivery.recipient]}`));
 row.append(turns);return row;
}
function render(){
 const bundle=store.snapshot(),entry=activeEntry(bundle),s=entry.record.state;
 stage.replaceChildren();stage.dataset.phase=s.phase;
 if(s.phase==='reading'){renderReading(entry);return;}
 const beats=sceneBeats(manuscript,s),index=Math.min(entry.ui.beat,beats.length-1),beat=beats[index];
 const bar=node('div',null,'scene-heading');bar.append(node('span',`${s.night}번째 밤 · 나, 왕자`),inventory(s));stage.append(bar);
 const visual=node('figure',null,'scene');
 const departed = s.phase==='closure_response' && ['say_goodbye','ask_about_egypt'].includes(s.closureAction) && index===beats.length-1;
 if(departed){visual.classList.add('listening');visual.append(node('p','제비가 시야에서 멀어진다.'));}
 else if(s.eyes>0){const img=node('img');img.src=document.body.dataset.scene || './scene.webp';img.alt='높은 받침대에서 바라보는 밤의 도시와 곁의 제비';visual.append(img);}
 else {visual.classList.add('listening');visual.append(node('p','이제 도시를 볼 수 없다.\n곁에 있는 제비의 말을 듣는다.'));}
 stage.append(visual);
 const speech=node('section',null,'speech');speech.setAttribute('aria-label','지금 오가는 말');
 speech.append(node('p',['utterance_preview','n3_request'].includes(s.phase)?'이렇게 말할까?':({'나':'내가 보고 느낀 것','나의 말':'내가 한 말'}[beat.speaker] || beat.speaker),'speaker'),node('p',beat.text,'utterance'));
 const nav=node('div',null,'actions');
 if(index>0)nav.append(control('앞의 말',()=>changeUi({beat:index-1}),'previous-beat'));
 if(index<beats.length-1)nav.append(control('이어서 듣기',()=>changeUi({beat:index+1}),'next-beat'));
 else {
  if(s.phase==='utterance_preview'){
   const label=node('label','보석을 전해 달라는 뜻으로 고쳐 써요. 뜻을 바꾸려면 ‘부탁을 다시 생각하기’를 눌러요.');label.htmlFor='utterance-draft';
   const field=node('textarea');field.id='utterance-draft';field.maxLength=2000;field.value=entry.record.events.at(-1)?.type==='write'?s.draft:beat.text;
   field.oninput=()=>{const current=activeEntry(store.snapshot()).record;command('write',current.state.revision,field.value);};
   speech.append(label,field);
  }
  for(const action of princePrototypeActions(entry.record).filter(a=>a!=='write'))nav.append(control(actionLabel(action,s),()=>{
    const revision=s.phase==='utterance_preview'?activeEntry(store.snapshot()).record.state.revision:s.revision;
    command(action,revision);
  },action));
 }
 speech.append(nav);stage.append(speech);
 stage.append(node('small','작품에서 출발한 가상 체험 · 원작은 체험 뒤에 함께 읽어요.','provenance'));
 focusStage(speech);
}
function focusStage(el){el.tabIndex=-1;el.focus({preventScroll:true});window.scrollTo(0,0);}
function pageText(page){const article=node('article',null,'source');article.append(node('small','작품에서 · 제작진 '+page.kind),node('h2',page.title),node('p',page.text));return article;}
function showContents(entry){
 const dialog=makeDialog('작품 대목 고르기');const nav=node('nav',null,'contents');
 reading.pages.forEach((page,index)=>nav.append(control(page.title,()=>{dialog.close();changeUi({page:index});},'page-'+index)));dialog.append(nav);dialog.showModal();
}
function renderReading(entry){
 const page=reading.pages[entry.ui.page],s=entry.record.state;
 const header=node('div',null,'scene-heading');header.append(node('h1','내 말 뒤에 다시 읽는 작품'),control('다른 대목',()=>showContents(entry),'contents'));stage.append(header);
 stage.append(node('p',readingQuestion(page,entry.record),'reading-question'));
 const tabs=node('div',null,'reading-layout');
 const original=pageText(page);original.prepend(node('p',readingRelation(page,entry.record),'relation'));
 const nav=node('nav',null,'actions');
 if(entry.ui.page>0)nav.append(control('← '+reading.pages[entry.ui.page-1].title,()=>changeUi({page:entry.ui.page-1}),'previous-page'));
 if(entry.ui.page<reading.pages.length-1)nav.append(control(reading.pages[entry.ui.page+1].title+' →',()=>changeUi({page:entry.ui.page+1}),'next-page'));
 original.append(nav);
 const own=node('aside',null,'own');own.append(node('h2','내 체험'),node('p',readingOwnWords(page,entry.record),'my-words'),trace(entry),inventory(s));
 tabs.append(original,own);stage.append(tabs);
 if(entry.ui.completed){
  const result=node('section',null,'result');result.append(node('h2','내가 남긴 생각'),node('p',entry.ui.reflection||'글 대신 말로 생각을 나누었어요.'));
  if(entry.ui.evidence!==null)result.append(node('p','함께 읽은 대목: '+reading.pages[entry.ui.evidence].title));
  const retry=retryPrinceSecondNight(entry.record);
  if(retry)result.append(control('두 번째 밤에서 다르게 말해 보기',()=>save(retryPreview(store.snapshot())),'retry-night'));
  const parent=store.snapshot().attempts.find(item=>item.record.id===entry.record.parentId);
  if(parent){result.append(node('h2','다시 말하기 전의 내 체험'),trace(parent),node('p',parent.ui.reflection));}
  stage.append(result);
 }else{
  const footer=node('div',null,'actions');footer.append(control(entry.ui.reflection?'쓰던 생각 이어 쓰기':'작품을 보며 내 생각 쓰기',showWriting,'reflection'));stage.append(footer);
 }
 const info=node('details',null,'provenance');info.append(node('summary','원작·생략·생성 이력'),node('p',reading.omissions),node('p','Oscar Wilde, The Happy Prince. Project Gutenberg #902. 체험은 원작에 없는 선택·반응을 포함하며 논문의 해석이 사건 자체를 입증하지는 않습니다. 장면은 기존 AI 생성 적용본을 재사용했습니다.'));
 const link=node('a','원작 전체 읽기');link.href='https://www.gutenberg.org/files/902/902-h/902-h.htm';link.target='_blank';link.rel='noopener';info.append(link);stage.append(info);focusStage(header);
}
function showWriting(){
 const entry=activeEntry(pending || store.snapshot());
 const dialog=makeDialog('작품을 보며 내 생각 쓰기'),layout=node('div',null,'reading-layout'),page=reading.pages[entry.ui.page];
 let paging=false;
 dialog.addEventListener('close',()=>{
  if(!paging && !pending){render();stage.querySelector('[data-action=reflection]')?.focus();}
 },{once:true});
 const source=pageText(page),nav=node('nav',null,'actions');nav.setAttribute('aria-label','글을 쓰며 원작 쪽 넘기기');
 for(const [delta,label,action] of [[-1,'← 앞쪽','writing-previous'],[1,'뒤쪽 →','writing-next']]){
  const index=entry.ui.page+delta;
  const b=control(label,()=>{
   if(changeUi({page:index},false)){
    paging=true;dialog.close();dialog.remove();showWriting();
    const target=document.querySelector(`dialog:modal [data-action=${action}]:not(:disabled)`) || document.querySelector('dialog:modal .actions button:not(:disabled)');
    target?.focus();
   }
  },action);b.disabled=index<0 || index>=reading.pages.length;nav.append(b);
 }
 source.append(nav);layout.append(source);const editor=node('section');
 editor.append(node('p',readingQuestion(page,entry.record),'writing-question'));
 if(readingOwnWords(page,entry.record))editor.append(node('p',readingOwnWords(page,entry.record),'my-words'));
 if(entry.ui.evidence!==null && entry.ui.evidence!==entry.ui.page)editor.append(node('p','앞서 고른 근거: '+reading.pages[entry.ui.evidence].title));
 const evidence=node('label',null,'evidence');const check=node('input');check.type='checkbox';check.checked=entry.ui.evidence===entry.ui.page;
 check.onchange=()=>changeUi({evidence:check.checked?entry.ui.page:null},false);evidence.append(check,document.createTextNode('이 대목을 근거로 남기기'));editor.append(evidence);
 const label=node('label','내 느낌과 그 까닭 · 말로 나누어도 좋아요.');label.htmlFor='reflection-draft';const field=node('textarea');field.id='reflection-draft';field.maxLength=2000;field.value=entry.ui.reflection;
 field.oninput=()=>changeUi({reflection:field.value},false);
 const finish=control('생각 남기고 마치기',()=>{if(changeUi({reflection:field.value,completed:true}))dialog.close();},'finish');
 editor.append(label,field,finish);layout.append(editor);dialog.append(layout);dialog.showModal();
}
recordsDialog.addEventListener('close',()=>{if(recordsDialog.contains(notice))document.querySelector('.top').after(notice);});
document.querySelector('#records').onclick=()=>{
 const list=document.querySelector('#records-list');list.replaceChildren();const bundle=store.snapshot();
 bundle.attempts.forEach((entry,index)=>{
  list.append(control(`${index+1}번째 체험 · ${entry.ui.completed?'생각 남김':entry.record.state.phase==='reading'?'작품 읽는 중':`${entry.record.state.night}번째 밤`}`,()=>{const next=store.snapshot();next.activeId=entry.record.id;if(save(next))recordsDialog.close();},'record-'+index));
 });
 list.append(control('처음부터 새 체험',()=>{const next=store.snapshot(),record=createPrincePrototype();next.activeId=record.id;next.attempts.push(previewEntry(record));if(save(next))recordsDialog.close();},'new'));
 recordsDialog.showModal();
};
try {
 [manuscript,reading]=await Promise.all(['./dialogue-draft.json','./reading-pages.json'].map(async url=>{const response=await fetch(url);if(!response.ok)throw Error('원고 파일을 읽지 못했습니다.');return response.json();}));
 const isNew = localStorage.getItem(storageKey) === null;
 store=createPreviewStore(localStorage,storageKey);if(isNew)save(store.snapshot());else render();
}catch(error){notice.textContent=error.message;document.querySelector('#records').disabled=true;}
