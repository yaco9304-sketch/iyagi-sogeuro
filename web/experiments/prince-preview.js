import { princeSourceQuotes, princeEvidenceLine } from './prince-reading-evidence.js';
import { roleFrameFor, roleBriefingMarkup } from '../dist/role-briefing-view.js';
import { playEffect } from '../dist/sound-effects.js';
import { openSynopsis } from '../dist/work-synopsis.js';
import { reflectionWritingHint, thoughtChanges } from '../dist/reading-support.js';
import { readingRoute } from '../dist/work-reading-route.js';
import {mountPrinceReadingSettings} from './prince-reading-settings.js';
import { princePrototypeActions, createPrincePrototype, retryPrinceSecondNight } from './prince-three-nights.js';
import { createPreviewStore, previewKey, activeEntry, dispatchPreview, retryPreview, previewEntry, initialEntryReading } from './prince-preview-state.js';
import { sceneBeats, actionLabel, readingRelation, readingQuestion, readingOwnWords, chosenMeaning, writingHelp, observationArt } from './prince-preview-content.js';
import { firstRequestView, firstRequestBeats, firstRequestPresentation, rubyTrace, isImmersiveScene } from './prince-first-request.js';
import { princeEntryReading } from './prince-entry-reading.js';
import { princeReplayComparison } from './prince-replay-comparison.js';
const entryOptions = { entryReading: document.body.dataset.production === 'true' };
const storageKey = document.body.dataset.storageKey || previewKey;
const stage = document.querySelector('#stage'), notice = document.querySelector('#save-status');
const recordsDialog = document.querySelector('#records-dialog');
const node = (tag, text, className) => { const n=document.createElement(tag); if(text)n.textContent=text;if(className)n.className=className;return n; };
const control = (text, callback, action) => { const b=node('button',text);b.type='button';if(action)b.dataset.action=action;b.onclick=callback;return b; };
let store, manuscript, reading, pending = null, recordsCleared = false;
function save(next, redraw = true) {
  const result=store.save(next);
  if(!result.ok){
    pending=next;
    const openDialog = document.querySelector('dialog:modal');
    if(openDialog)openDialog.prepend(notice);
    notice.replaceChildren(node('span',result.reason==='conflict'?'다른 탭에서 기록이 바뀌었어요. 이 창의 글을 내려받은 뒤 새로 열어 주세요.':'저장하지 못했어요. 이 창을 닫기 전에 다시 저장해 주세요.'));
    notice.append(control('글 내려받기',()=>downloadRecords(pending), 'download-unsaved'));
    if(result.reason!=='conflict')notice.append(control('다시 저장',()=>save(pending), 'retry-save'));
    document.querySelectorAll('#stage button, #records-dialog button').forEach(b=>{if(!b.disabled && !b.closest('#save-status, [data-record-tools], form[method="dialog"]')){b.dataset.saveBlocked='';b.disabled=true;}});
    document.querySelector('#records').disabled=true;
    return false;
  }
  document.querySelector('.top').after(notice);
  pending=null;recordsCleared=false;notice.textContent='';document.querySelectorAll('[data-save-blocked]').forEach(b=>{b.disabled=false;delete b.dataset.saveBlocked;});document.querySelector('#records').disabled=false;
  if(redraw)render();
  return true;
}
function changeUi(change, redraw=true){const next=structuredClone(pending || store.snapshot()),previous=activeEntry(next).ui;const turned=(change.page!==undefined && change.page!==previous.page)||(change.entryReading && change.entryReading.page!==previous.entryReading?.page);Object.assign(previous,change);const saved=save(next,redraw);if(saved && turned)playEffect('page');return saved;}
function command(type, revision, value) {
  if(pending){
    if(type==='write')pending=dispatchPreview(pending,{type,value,revision:activeEntry(pending).record.state.revision});
    return;
  }
  const current=store.snapshot();const next=dispatchPreview(current,{type,revision,...(value!==undefined?{value}:{})});
  if(next!==current && save(next,type!=='write') && ['request','ask_stay','finish_request','confirm','withdraw','say_goodbye','ask_about_egypt','ask_city_report','ask_leave_for_egypt'].includes(type))playEffect('confirm');
}
function makeDialog(title){
  const d=node('dialog'),h=node('h2',title);h.id='preview-dialog-title';h.tabIndex=-1;h.autofocus=true;
  d.setAttribute('aria-labelledby',h.id);
  const header=node('header'),form=node('form');form.method='dialog';form.append(node('button','닫기'));
  header.append(h,form);d.append(header);stage.append(d);d.addEventListener('close',()=>{if(d.contains(notice))document.querySelector('.top').after(notice);d.remove();},{once:true});return d;
}
function showSceneDetail(art, src){
 const d=makeDialog('그림 자세히 보기');d.classList.add('scene-detail-dialog');
 d.append(node('p',art.detailLabel));
 const frame=node('figure',null,'observation-closeup'),img=node('img');
 const [x,y,w,h]=art.detail;
 frame.style.aspectRatio=String((1672*w)/(941*h));
 img.src=src;img.alt=art.alt;
 Object.assign(img.style,{width:`${100/w}%`,height:`${100/h}%`,left:`${-100*x/w}%`,top:`${-100*y/h}%`});
 frame.append(img);d.append(frame);d.showModal();
}
function trace(entry){
  const list=node('ol',null,'trace');
  for(const turn of entry.record.state.history){
    const target=({seamstress:'어머니와 아이',writer:'청년',matchgirl:'성냥팔이 아이'})[turn.target];
    list.append(node('li',`${turn.night}번째 밤 · ${turn.action==='F'?'오늘 부탁을 마쳤다':turn.action==='K'?`${target}에게 전하는 부탁을 거두었다`:`${target}에게 보석을 전했다`}${turn.authored?.trim()?` — 내가 쓴 말: ${turn.authored} · 이야기에 전한 뜻: ${chosenMeaning(turn)}`:''}`));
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
 if(recordsCleared){renderEmpty();return;}
 const bundle=store.snapshot(),entry=activeEntry(bundle),s=entry.record.state;
 stage.replaceChildren();stage.dataset.phase=s.phase;
 stage.classList.remove('observation-stage');
 stage.classList.toggle('scene-stage',isImmersiveScene(s));
 if(entry.ui.entryReading && !entry.ui.entryReading.entered){renderEntryReading(entry);return;}
 if(s.phase==='reading'){renderReading(entry);return;}
 const beats=firstRequestBeats(s,sceneBeats(manuscript,s),entry.ui.firstRequestPresentation),index=Math.min(entry.ui.beat,beats.length-1),beat=beats[index];
 const view=firstRequestView(s,index,beat,entry.ui.firstRequestPresentation,entry.ui.firstLook);
 const bar=node('div',null,'scene-heading');bar.append(node('span',`${s.night}번째 밤 · 나, 왕자`),inventory(s));stage.append(bar);
 const visual=node('figure',null,'scene');
 let detailControl;
 const departed = s.phase==='closure_response' && ['say_goodbye','ask_about_egypt'].includes(s.closureAction) && index===beats.length-1;
 const art=observationArt(s,index,departed && view ? {...view,scene:'away'} : view);
 if(departed && !art){visual.classList.add('listening');visual.append(node('p','제비가 시야에서 멀어진다.'));}
 else if(s.eyes>0){
  const img=node('img');
  img.src=art ? `${document.body.dataset.production==='true'?'../':'/'}assets/scenes/${art.file}` : document.body.dataset.scene || './scene.webp';
  img.alt=art?.alt || (['window','away'].includes(view?.scene)?'제비가 보이지 않는 도시 지붕 부분을 확대한 삽화':'높은 받침대에서 바라보는 밤의 도시와 곁의 제비');
  visual.dataset.view=view?.scene || 'swallow';
  if(art){
   stage.classList.add('observation-stage');visual.classList.add('observation');
   const frame=node('div',null,'observation-frame');frame.append(img);visual.append(frame);
   detailControl=control('그림 자세히 보기',()=>showSceneDetail(art,img.src),'scene-detail');detailControl.className='scene-detail';
  }else if(['window','away'].includes(view?.scene)){
   const crop=node('div',null,'city-crop');crop.append(img);
   if(view.scene==='window'){const anchor=node('span',null,'window-anchor');anchor.append(node('span','어머니와 아이가 있는 집','window-cue'));crop.append(anchor);}
   visual.append(crop);
  }else visual.append(img);
 }
 else {visual.classList.add('listening');visual.append(node('p','이제 도시를 볼 수 없다.\n곁에 있는 제비의 말을 듣는다.'));}
 stage.append(visual);
 if(s.eyes>0 && (!departed || art)){
  const trace=rubyTrace(s),caption=node('figcaption',null,'ruby-trace');
  caption.dataset.ruby=trace.present?'present':'sent';
  const mark=node('span',null,'ruby-mark');mark.setAttribute('aria-hidden','true');
  caption.append(mark,node('span',trace.text));
  if(detailControl)caption.append(detailControl);
  visual.append(caption);
 }
 const speech=node('section',null,'speech');speech.setAttribute('aria-label','지금 오가는 말');
 speech.append(node('p',view?.speaker || (['utterance_preview','n3_request'].includes(s.phase)?'이렇게 말할까?':({'나':'내가 보고 느낀 것','나의 말':'내가 한 말'}[beat.speaker] || beat.speaker)),'speaker'),node('p',view?.text || beat.text,'utterance'));
 if(view?.note)speech.prepend(node('p',view.note,'scene-note'));
 if(s.night===1 && s.phase==='acceptance' && entry.ui.firstRequestPresentation===2 && index===0){
  speech.prepend(node('p','내가 한 부탁: '+firstRequestPresentation.context[2].text,'my-request'));
 }
 if(s.night===1 && s.phase==='acceptance' && entry.ui.firstRequestPresentation===undefined){
  const request=manuscript.entries.find(item=>item.id==='n1_context')?.beats?.find(item=>item.speaker==='나의 말');
  if(request){const own=node('details',null,'my-request');own.append(node('summary','내가 한 부탁'),node('p',request.text));speech.append(own);}
 }
 const transmitted = s.phase==='delivery_pending' ? {action:'D',authored:s.draft} : s.phase==='withdraw_response' ? s.history.at(-1) : null;
 if(transmitted?.authored?.trim())speech.append(node('p',`내가 쓴 말: ${transmitted.authored}\n이야기에 전한 뜻: ${chosenMeaning(transmitted)}`,'my-words'));
 if(entry.ui.firstRequestPresentation===3 && s.phase==='n1_context'){
  const observations=node('div',null,'observations');observations.setAttribute('role','group');observations.setAttribute('aria-label','내가 살펴볼 곳');
  for(const [look,label] of [['window','저 창문 살피기'],['ruby','내가 할 수 있는 일 살피기']]){
   const button=control(label,()=>changeUi({firstLook:entry.ui.firstLook===look?'swallow':look}),'look-'+look);
   button.setAttribute('aria-pressed',String(entry.ui.firstLook===look));observations.append(button);
  }
  speech.append(observations);
 }
 if(s.phase==='acceptance' && s.night===1 && entry.ui.firstRequestPresentation===3)speech.prepend(node('p','내가 한 부탁: 하룻밤만 머물며 내 심부름을 해 주겠니?','my-request'));
 if(s.phase==='n1_reply')speech.prepend(node('p','내가 한 부탁: 루비를 저 집에 가져다주겠니?','my-request'));
 const nav=node('div',null,'actions');
 if(index>0)nav.append(control(s.phase==='n1_context'?(index===1?'처음 장면으로':'창문 다시 보기'):'앞의 말',()=>changeUi({beat:index-1}),'previous-beat'));
 if(index<beats.length-1){
  nav.append(control(view?.next || '이어서 듣기',()=>changeUi({beat:index+1}),'next-beat'));
  if(s.phase==='n1_context' && index===0)nav.append(control('곁의 제비에게 말 걸기',()=>changeUi({beat:beats.length-1}),'look-swallow'));
 }
 else {
  if(s.phase==='utterance_preview'){
   const label=node('label','내가 쓸 말 · 쓰지 않아도 괜찮아요.');label.htmlFor='utterance-draft';
   const help=node('p',writingHelp(entry.record.edition),'writing-help');help.id='utterance-help';
   const meaning=node('p','내가 고른 뜻: 보석을 부탁하거나, 부탁을 거둘 수 있어요.','chosen-meaning');
   const field=node('textarea');field.id='utterance-draft';field.maxLength=2000;field.name='utterance';field.setAttribute('aria-describedby','utterance-help');field.value=s.draft;
   field.oninput=()=>{const current=activeEntry(store.snapshot()).record;command('write',current.state.revision,field.value);};
   speech.append(label,help,field,meaning);
  }
  for(const action of princePrototypeActions(entry.record).filter(a=>a!=='write'))nav.append(control(action==='finish_request'?(s.phase==='n1_reply'?'부탁을 거두기':s.phase==='n1_context'&&entry.ui.firstRequestPresentation===3?'지금은 부탁하지 않기':'부탁을 그만하고 작별하기'):s.phase==='n1_context' && action==='request'?'루비를 전해 달라고 부탁하기':s.night===1 && s.phase==='delivery_pending' && action==='continue'?'루비를 보내고 제비 기다리기':actionLabel(action,s,entry.record.edition),()=>{
    const revision=s.phase==='utterance_preview'?activeEntry(store.snapshot()).record.state.revision:s.revision;
    command(action,revision);
  },action));
 }
 speech.append(nav);stage.append(speech);
 const provenance=node('div',null,'provenance');
 provenance.append(node('small','작품에서 출발한 가상 체험 · 원작의 다음 대목은 체험 뒤에 함께 읽어요.'));
 if(initialEntryReading(store.snapshot(),entry))provenance.append(control('처음 읽은 대목',showEntryPassages,'entry-passages'));
 stage.append(provenance);
 focusStage(speech);
}
function focusStage(el){el.tabIndex=-1;el.focus({preventScroll:true});(document.querySelector('.prince-page') || window).scrollTo(0,0);}
function pageText(page){const article=node('article',null,'source');article.append(node('small','작품에서 · '+page.kind.replace(/제작진\s*/g,'')),node('h2',page.title),node('p',page.text));return article;}
function entryPassage(page){
 const article=node('article',null,'source entry-passage');
 article.append(node('small',princeEntryReading.label),node('h2',page.title));
 for(const text of page.paragraphs)article.append(node('p',text));
 return article;
}
function entrySource(){
 const details=node('details',null,'provenance');details.append(node('summary','원작 출처와 생략한 부분'),node('p',princeEntryReading.source),node('p',princeEntryReading.omissions));
 const link=node('a','영문 원작 전체 읽기');link.href=princeEntryReading.url;link.target='_blank';link.rel='noopener';details.append(link);return details;
}
function showEntryPassages(){
 const dialog=makeDialog('처음 읽은 대목');
 for(const page of princeEntryReading.pages)dialog.append(entryPassage(page));
 const first=initialEntryReading(store.snapshot());
 if(first?.note)dialog.append(node('h3','체험 전에 남긴 생각'),node('p',first.note,'my-words'));
 dialog.append(entrySource());dialog.showModal();
}
function renderEntryReading(entry){
 const first=entry.ui.entryReading,count=princeEntryReading.pages.length;
 stage.classList.remove('scene-stage');stage.dataset.phase='entry_reading';
 const heading=node('h1',first.page<count?'왕자를 만나기 전에':'읽고 떠오른 생각');
 stage.append(heading,node('p',first.page<count?`원작 대목 ${first.page+1} / ${count}`:'이제 왕자의 자리에서 이야기를 시작해요.','entry-progress'));
 const nav=node('nav',null,'actions');nav.setAttribute('aria-label','첫 읽기 이동');
 const update=change=>changeUi({entryReading:{...activeEntry(pending || store.snapshot()).ui.entryReading,...change}});
 if(first.page>0)nav.append(control('← 앞 대목',()=>update({page:first.page-1}),'entry-previous'));
 if(first.page<count){
  stage.append(entryPassage(princeEntryReading.pages[first.page]));
  nav.append(control(first.page<count-1?'다음 대목 →':'생각해 보기 →',()=>update({page:first.page+1}),'entry-next'));
  stage.append(nav,entrySource());
 }else{
  const form=node('form');form.setAttribute('aria-label','체험 전 생각');
  const question=node('p',princeEntryReading.question);question.id='entry-question';
  const label=node('label','지금 떠오른 생각 · 쓰지 않아도 괜찮아요.');label.htmlFor='entry-note';
  const field=node('textarea');field.id='entry-note';field.name='initial-thought';field.maxLength=2000;field.value=first.note;field.setAttribute('aria-describedby','entry-question entry-save-help');
  field.oninput=()=>changeUi({entryReading:{...activeEntry(pending || store.snapshot()).ui.entryReading,note:field.value}},false);
  const help=node('p','이 기기에만 저장돼요. 체험 뒤에 다시 볼 수 있어요.','writing-help');help.id='entry-save-help';
  const begin=node('button','왕자가 되어 시작하기');begin.type='submit';begin.dataset.action='entry-start';nav.append(begin);
  form.onsubmit=event=>{event.preventDefault();if(!pending)update({note:field.value,entered:true});};
  const boundary=node('details',null,'first-reading-role-boundary');
  boundary.append(node('summary','인물이 되어 시작할 때, 내가 아는 것은?'));
  boundary.insertAdjacentHTML('beforeend',roleBriefingMarkup({frame:roleFrameFor('prince-statue'),lines:[]}));
  boundary.append(node('p','원작에서 읽은 제비의 속마음은, 왕자가 직접 들은 말과 달라요.','writing-help'));
  form.append(question,boundary,label,field,help,nav);stage.append(form,entrySource());
 }
 focusStage(heading);
}
function showContents(entry){
 const dialog=makeDialog('작품 대목 고르기');const nav=node('nav',null,'contents');
 reading.pages.forEach((page,index)=>nav.append(control(page.title,()=>{dialog.close();changeUi({page:index});},'page-'+index)));dialog.append(nav);dialog.insertAdjacentHTML('beforeend',readingRoute('happy-prince-v1'));dialog.showModal();
}
function showReplayComparison(comparison){
 const dialog=makeDialog('두 번째 밤의 두 선택'),start=comparison.start;
 dialog.append(node('p',`같은 출발 상황 · 루비 ${start.ruby}개, 눈의 사파이어 ${start.eyes}개. 첫날의 루비는 어머니와 아이에게 보냈고, 내 발은 받침대에 붙어 있어요.`));
 const layout=node('div',null,'reading-layout');
 for(const [label,path] of [['앞선 체험',comparison.before],['다시 한 체험',comparison.after]]){
  const section=node('section',null,'own');section.append(node('h3',label));
  section.append(node('p',`내가 고른 뜻: ${chosenMeaning(path.turn)}`));
  if(path.turn.authored)section.append(node('p',`내가 쓴 말: ${path.turn.authored}`,'my-words'));
  section.append(node('p',`그 선택 뒤 · 루비 ${path.result.ruby}개, 눈의 사파이어 ${path.result.eyes}개`));
  const delivery=path.result.deliveries.find(item=>item.night===2);
  section.append(node('p',delivery?'청년에게 사파이어를 보냈어요.':'이번 선택에서는 청년에게 보석을 보내지 않았어요.'));
  const response=node('details');response.append(node('summary','이 선택에 이어진 반응'));
  for(const beat of sceneBeats(manuscript,path.result))response.append(node('p',`${beat.speaker}: ${beat.text}`));
  section.append(response);layout.append(section);
 }
 dialog.append(layout,node('p','두 선택 뒤에도 나는 받침대에 붙어 있어 직접 갈 수 없어요.','replay-unchanged'),node('p',comparison.sameAction?'같은 뜻을 골랐어요. 직접 쓴 말이나 그 까닭은 달랐나요?':'부탁을 바꾸니 무엇이 달라지고, 무엇은 그대로 남았나요?'));
 const source=reading.pages.find(page=>page.id==='second-night');
 if(source)dialog.append(pageText(source));
 dialog.append(node('p','두 번째 밤의 선택 직후를 비교해요. 그 뒤에 한 선택까지 한 번에 바꾼 효과로 보지는 않아요.','provenance'));
 dialog.showModal();
}
function renderReading(entry){
 const page=reading.pages[entry.ui.page],s=entry.record.state;
 const header=node('div',null,'scene-heading');header.append(node('h1','내 말 뒤에 다시 읽는 작품'),control('다른 대목',()=>showContents(entry),'contents'));stage.append(header);
 stage.append(node('p',readingQuestion(page,entry.record),'reading-question'));
 const parent=store.snapshot().attempts.find(item=>item.record.id===entry.record.parentId);
 const comparison=parent && princeReplayComparison(parent.record,entry.record);
 if(comparison)stage.append(control('두 번째 밤의 두 선택 비교하기',()=>showReplayComparison(comparison),'compare-replay'));
 const initial=initialEntryReading(store.snapshot(),entry);
 if(initial?.entered){
  const before=node('details',null,'initial-thought');before.append(node('summary','체험 전에 남긴 생각'),node('p',initial.note || '글로 남긴 생각은 없어요.','my-words'));stage.append(before);
 }
 if(!entry.ui.completed){
  const writing=node('div',null,'actions reading-action');writing.append(control(entry.ui.reflection?'쓰던 생각 이어 쓰기':'작품을 보며 내 생각 쓰기',showWriting,'reflection'));stage.append(writing);
 }
 const tabs=node('div',null,'reading-layout');
 const original=pageText(page);original.prepend(node('p',readingRelation(page,entry.record),'relation'));
 const nav=node('nav',null,'actions');
 if(entry.ui.page>0)nav.append(control('← '+reading.pages[entry.ui.page-1].title,()=>changeUi({page:entry.ui.page-1}),'previous-page'));
 if(entry.ui.page<reading.pages.length-1)nav.append(control(reading.pages[entry.ui.page+1].title+' →',()=>changeUi({page:entry.ui.page+1}),'next-page'));
 original.append(nav);
 const own=node('aside',null,'own');own.append(node('h2','내 체험'),node('p',readingOwnWords(page,entry.record,manuscript),'my-words'),trace(entry),inventory(s));
 tabs.append(original,own);stage.append(tabs);
 if(entry.ui.completed){
  const result=node('section',null,'result');result.append(node('h2','내가 남긴 생각'),node('p',entry.ui.reflection||'글 대신 말로 생각을 나누었어요.'));
  if(entry.ui.evidence!==null)result.append(node('p','함께 읽은 대목: '+reading.pages[entry.ui.evidence].title));
  const marked=princeEvidenceLine(entry.ui.evidenceMark);
  if(marked)result.append(node('p',`${marked.label}에서 짚은 말: “${marked.text}”`));
  if(thoughtChanges[entry.ui.thoughtChange])result.append(node('p','읽고 난 내 생각: '+thoughtChanges[entry.ui.thoughtChange]));
  const retry=retryPrinceSecondNight(entry.record);
  if(retry)result.append(control('두 번째 밤에서 다르게 말해 보기',()=>save(retryPreview(store.snapshot())),'retry-night'));
  const parent=store.snapshot().attempts.find(item=>item.record.id===entry.record.parentId);
  if(parent){result.append(node('h2','다시 말하기 전의 내 체험'),trace(parent),node('p',parent.ui.reflection));}
  if(document.body.dataset.production==='true'){
   const link=node('a','제비의 자리에서 체험하기');link.href='../index.html#character-experience:happy-prince-v1/prince-swallow';result.append(link);
  }
  result.append(recordTools(entry));stage.append(result);
 }
 const info=node('details',null,'provenance');const devNote=node('details');devNote.append(node('summary','제작·이미지 참고(교사용)'),node('p','장면은 기존 AI 생성 적용본을 재사용했습니다. 창문의 표지는 위치를 짚는 연출이며 방 안을 그린 새 삽화는 아닙니다.'),node('p','첫 부탁은 원작의 모자 설명·루비 부탁·이집트 답변·재부탁·수락을 간추렸습니다. 제비가 골무 옆에 루비를 놓고 부채질한 일을 왕자에게 보고하는 구체 대사는 원작 행동을 대사로 각색한 것입니다. 원작에 그대로 실린 대사가 아닙니다.'));info.append(node('summary','원작과 출처'),node('p',reading.omissions),node('p','Oscar Wilde, The Happy Prince. Project Gutenberg #902. 체험은 원작에 없는 선택·반응을 포함하며 참고 문헌이 사건 자체를 입증하지는 않습니다.'),devNote);
 const link=node('a','영어 원작 전체 보기 · 새 탭');link.href='https://www.gutenberg.org/files/902/902-h/902-h.htm';link.target='_blank';link.rel='noopener';info.append(link);stage.append(info);focusStage(header);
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
 const focus=node('p',readingQuestion(page,entry.record),'writing-question');focus.id='reflection-writing-focus';
 const initial=initialEntryReading(pending || store.snapshot(),entry);
 const hint=node('p',reflectionWritingHint(Boolean(initial?.entered)),'draft-note');hint.id='reflection-writing-hint';
 editor.append(focus,hint);
 if(initial?.entered){
  const first=node('details',null,'initial-thought');
  first.append(node('summary','체험 전에 남긴 내 생각'),node('p',initial.note || '처음 생각은 글로 남기지 않았어요.'));
  editor.append(first);
 }
 if(readingOwnWords(page,entry.record,manuscript))editor.append(node('p',readingOwnWords(page,entry.record,manuscript),'my-words'));
 const selected=node('p',null,'my-words');selected.dataset.selectedEvidence='';selected.setAttribute('role','status');
 const evidence=node('label',null,'evidence');const check=node('input');check.type='checkbox';check.checked=entry.ui.evidence===entry.ui.page;
 const quoteControls=[];
 const clear=control('짚은 말 지우기',()=>{if(changeUi({evidenceMark:null},false))updateEvidence();},'clear-evidence-mark');
 const updateEvidence=()=>{
  const ui=activeEntry(pending || store.snapshot()).ui,line=princeEvidenceLine(ui.evidenceMark);
  selected.textContent=line?`${line.label} · ${line.title} · “${line.text}”`:ui.evidence!==null?`근거로 고른 대목: ${reading.pages[ui.evidence].title} · ${reading.pages[ui.evidence].kind}`:'아직 짚은 말이 없어요. 표시하지 않고 말로 이야기해도 좋아요.';
  clear.hidden=!line;check.checked=ui.evidence===entry.ui.page;
  for(const b of quoteControls)b.setAttribute('aria-pressed',String(line?.page===entry.ui.page && line?.quote===Number(b.dataset.quote)));
 };
 const quotes=princeSourceQuotes(entry.ui.page);
 if(quotes.length){
  const picker=node('details',null,'evidence-quotes');picker.append(node('summary','대사에서 근거 짚기'),node('p','다른 말을 짚으면 앞서 짚은 말이 바뀌어요.'));
  for(const quote of quotes){
   const b=control(`“${quote.text}” 짚기`,()=>{if(changeUi({evidence:entry.ui.page,evidenceMark:{page:entry.ui.page,quote:quote.quote}},false))updateEvidence();},'mark-evidence');
   b.dataset.quote=String(quote.quote);b.setAttribute('aria-pressed','false');quoteControls.push(b);picker.append(b);
  }
  source.insertBefore(picker,nav);
 }
 check.onchange=()=>{if(changeUi({evidence:check.checked?entry.ui.page:null,evidenceMark:null},false))updateEvidence();};
 evidence.append(check,document.createTextNode('이 대목을 근거로 남기기'));editor.append(evidence,selected,clear);updateEvidence();
 const label=node('label','내 느낌과 그 까닭 · 말로 나누어도 좋아요.');label.htmlFor='reflection-draft';const field=node('textarea');field.id='reflection-draft';field.maxLength=2000;field.value=entry.ui.reflection;
 field.setAttribute('aria-describedby','reflection-writing-focus reflection-writing-hint');
 field.oninput=()=>changeUi({reflection:field.value},false);
 const finish=control('생각 남기고 마치기',()=>{if(changeUi({reflection:field.value,completed:true}))dialog.close();},'finish');
 const thoughts=node('fieldset');thoughts.dataset.thoughtChange='';thoughts.append(node('legend','원작을 읽고 난 내 생각 · 선택'));
 for(const [value,text] of Object.entries(thoughtChanges)){
  const option=node('label',null,'evidence'),radio=node('input');radio.type='radio';radio.name='prince-thought-change';radio.value=value;radio.checked=entry.ui.thoughtChange===value;
  radio.onchange=()=>changeUi({thoughtChange:value},false);option.append(radio,document.createTextNode(text));thoughts.append(option);
 }
 thoughts.append(control('선택 지우기',()=>{if(changeUi({thoughtChange:''},false))thoughts.querySelectorAll('input').forEach(input=>{input.checked=false;});},'clear-thought-change'));
 editor.append(label,field,thoughts,finish);layout.append(editor);dialog.append(layout);dialog.showModal();
}
recordsDialog.addEventListener('close',()=>{if(recordsDialog.contains(notice))document.querySelector('.top').after(notice);});
function downloadRecords(bundle = pending || store.snapshot(), onlyId = null){
 const entries=onlyId?bundle.attempts.filter(e=>e.record.id===onlyId):bundle.attempts;
 const text=['행복한 왕자 · 세 밤 — 이 기기의 개인 기록', '작품에서 출발한 가상 체험입니다. 내가 쓴 말과 이야기에 전한 뜻을 구분해 읽어요.', ...entries.map((entry,index)=>{
  const lines=[`${index+1}번째 체험`,[...trace(entry).children].map(item=>item.textContent).join('\n')];
  if(entry.ui.entryReading){const first=entry.ui.entryReading;lines.push(`체험 전 원작 대목: ${princeEntryReading.source} · 한국어 옮김`, `체험 전 생각: ${first.note || '글로 남기지 않음'}`);}
  if(entry.record.state.draft)lines.push('쓰던 말: '+entry.record.state.draft);
  if(entry.ui.evidence!==null){
   const page=reading.pages[entry.ui.evidence];
   lines.push(`근거로 고른 대목: ${page.title} (${page.kind.replace(/제작진\s*/g,'')})`,page.text);
  }
  const marked=princeEvidenceLine(entry.ui.evidenceMark);
  if(marked)lines.push(`${marked.label}에서 짚은 말: “${marked.text}”`);
  if(thoughtChanges[entry.ui.thoughtChange])lines.push('읽고 난 내 생각: '+thoughtChanges[entry.ui.thoughtChange]);
  lines.push('내가 남긴 생각: '+(entry.ui.reflection || '아직 남기지 않았어요.'));
  return lines.join('\n\n');
 })].join('\n\n────────────────────\n\n');
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'})),link=node('a');
 link.href=url;link.download='행복한-왕자-내-글.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function recordTools(entry){
 const box=node('section',null,'record-tools');box.dataset.recordTools='';
 box.append(node('p','이 기기에 저장돼요. 같은 기기를 쓰는 다른 사람도 이 기록을 열 수 있어요.'));
 const actions=node('div',null,'actions');
 actions.append(control(entry?'이 체험 글 내려받기':'모든 체험 글 내려받기',()=>downloadRecords(pending || store.snapshot(),entry?.record.id),'download-records'),control('세 밤 기록 모두 지우기',confirmDelete,'delete-records'));
 box.append(actions);return box;
}
function renderEmpty(){
 stage.classList.remove('scene-stage');
 stage.replaceChildren(node('h1','이 기기에 남은 세 밤 기록이 없어요.'),control('처음부터 새 체험',startNew,'new'));
 delete stage.dataset.phase;
}
function startNew(){
 const next=store.snapshot();
 if(!recordsCleared){const record=createPrincePrototype();next.activeId=record.id;next.attempts.push(previewEntry(record,entryOptions));}
 if(save(next))recordsDialog.close();
}
function confirmDelete(){
 const dialog=node('dialog');dialog.id='delete-prince-records';dialog.setAttribute('aria-labelledby','delete-prince-title');
 const heading=node('h2','세 밤 기록을 이 기기에서 모두 지울까요?');heading.id='delete-prince-title';
 const message=node('p','이 기기에 남긴 왕자의 세 밤 대사와 생각을 모두 지워요. 지우면 되돌릴 수 없어요. 다른 인물의 기록은 그대로 남아요.');
 try {
  const previous=JSON.parse(localStorage.getItem('iyagi-experience-records-v1'));
  if(Array.isArray(previous?.records)&&previous.records.some(r=>r?.work==='happy-prince-v1'&&r.role==='prince-statue'))message.append(document.createTextNode(' 예전에 한 왕자 체험은 전체 기록에서 따로 지울 수 있어요.'));
 } catch {}
 const status=node('p');status.setAttribute('role','status');
 const actions=node('div',null,'actions'),cancel=control('취소',()=>dialog.close(),'cancel-delete');cancel.autofocus=true;
 actions.append(cancel,control('모든 세 밤 기록 지우기',()=>{
  const result=store.clear();
  if(!result.ok){status.textContent=result.reason==='conflict'?'다른 탭에서 기록이 바뀌었어요. 취소를 눌러 돌아간 뒤, 글을 내려받고 새로 열어 주세요.':'지우지 못했어요. 기록은 그대로 있어요. 다시 시도해 주세요.';return;}
  pending=null;recordsCleared=true;notice.textContent='세 밤 기록을 이 기기에서 지웠어요.';
  document.querySelector('.top').after(notice);document.querySelector('#records').disabled=false;
  recordsDialog.close();dialog.close();renderEmpty();stage.querySelector('button').focus();
 },'confirm-delete'));
 dialog.append(heading,message,status,actions);document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
}
function showRecords(){
 const list=document.querySelector('#records-list');list.replaceChildren();
 if(recordsCleared)list.append(node('p','남아 있는 세 밤 기록이 없어요.'));
 else {
  store.snapshot().attempts.forEach((entry,index)=>{
   list.append(control(`${index+1}번째 체험 · ${entry.ui.entryReading && !entry.ui.entryReading.entered?'체험 전 원작 읽는 중':entry.ui.completed?'생각 남김':entry.record.state.phase==='reading'?'작품 읽는 중':`${entry.record.state.night}번째 밤`}`,()=>{const next=store.snapshot();next.activeId=entry.record.id;if(save(next))recordsDialog.close();},'record-'+index));
  });
  list.append(recordTools());
 }
 list.append(control('처음부터 새 체험',startNew,'new'));recordsDialog.showModal();
}
document.querySelector('#records').onclick=showRecords;
document.querySelector('#synopsis').onclick=event=>openSynopsis('happy-prince-v1',event.currentTarget);
async function initialize(){
try {
 const embedded=document.querySelector('#prince-content');
 [manuscript,reading]=embedded ? JSON.parse(embedded.textContent) : await Promise.all(['./dialogue-draft.json','./reading-pages.json'].map(async url=>{const response=await fetch(url);if(!response.ok)throw Error('원고 파일을 읽지 못했습니다.');return response.json();}));
 const isNew = localStorage.getItem(storageKey) === null;
 store=createPreviewStore(localStorage,storageKey,entryOptions);
 const fresh=document.body.dataset.production==='true' && new URLSearchParams(location.search).has('new');
 if(fresh && !isNew){const next=store.snapshot(),record=createPrincePrototype();next.activeId=record.id;next.attempts.push(previewEntry(record,entryOptions));if(save(next))history.replaceState(null,'',location.pathname+location.hash);}
 else if(isNew && location.hash==='#records'){recordsCleared=true;renderEmpty();}
 else if(isNew){if(save(store.snapshot()) && fresh)history.replaceState(null,'',location.pathname+location.hash);}else render();
 if(location.hash==='#records' && !pending)document.querySelector('#records').click();
}catch(error){notice.textContent=error.message;document.querySelector('#records').disabled=true;}

}
if(document.body.dataset.production==='true'){
 const page=node('div',null,'prince-page');
 page.append(document.querySelector('.top'),notice,stage);document.body.prepend(page);
}
mountPrinceReadingSettings();
initialize();
window.addEventListener('beforeunload',event=>{if(pending){event.preventDefault();event.returnValue='';}});
