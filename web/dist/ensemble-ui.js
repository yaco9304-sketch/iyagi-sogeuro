import { mountExperienceSettings } from './experience-settings.js';
import { prepareConnectedReading, firstReadingView, mountFirstReading } from './ensemble-entry-reading.js';
import { teacherDashboard } from './teacher-dashboard.js';
import { editorialText } from './editorial-copy.js';
import { ensembleVersion, ensembleWritingVersion, ensembleWorks, isEnsemble } from './ensemble-content.js';
import { createEnsembleWorld, ensembleWorldView, ensembleStep, ensembleChoices, validEnsembleWorld } from './ensemble-engine.js';
import { ensembleReadings } from './ensemble-readings.js';
import { roomClient as room } from './room-client.js';
import { newHostKey } from './friend-host-key.js';
const root=document.querySelector('#ensemble'), notice=document.querySelector('#notice'), error=document.querySelector('#error'), dialog=document.querySelector('#reading');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search), teacherMode=params.has('teacher') || document.body.hasAttribute('data-teacher'), soloId=params.get('solo');
const roles={'palace-draft-v4':'rabbit','honggildong-v3':'gildong','happy-prince-v1':'prince-statue','everlasting-shirt-v1':'shirt-changnam','emperor-clothes-v1':'emperor-minister'};
const portraits={'토끼':'rabbit.jpg','자라':'turtle.jpg','길동':'gildong.jpg','아버지':'father-scholar-v2.webp','어머니':'mother.jpg','왕자':'prince-statue-v1.webp','제비':'prince-swallow-v1.webp','창남':'shirt-changnam-v1.webp','선생님':'shirt-teacher-v1.webp','신하':'emperor-minister-v2.webp','임금':'emperor-king-v1.webp'};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const keep=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{localWarning='이 기기에 저장하지 못했어요. 이 탭을 열어 두고 글을 내려받아 주세요.';error.textContent=localWarning;return false;}};
const requestedSeat = /^[01]$/.test(params.get('seat') || '') ? Number(params.get('seat')) : null;
const oldSoloKey = `iyagi-ensemble-solo-v1:${soloId}`;
const soloKey = requestedSeat === null ? oldSoloKey : `${oldSoloKey}:seat${requestedSeat}`;
let localWarning='';
let solo=ensembleWorks[soloId]?read(soloKey,null):null;
if(solo && (!validEnsembleWorld(solo.world) || solo.world.episode!==soloId)){keep(`iyagi-ensemble-incompatible:${soloId}:${Date.now()}`,solo);localWarning='이 기기의 이전 체험을 읽지 못했어요. 기록은 남겨 두고 새 체험을 시작할 수 있어요.';solo=null;}
if (ensembleWorks[soloId] && requestedSeat !== null && !solo) {
 const previous = read(oldSoloKey, null);
 solo = previous && validEnsembleWorld(previous.world) && previous.world.episode === soloId && previous.world.members.indexOf('me') === requestedSeat
  ? previous : {id:crypto.randomUUID(),world:createEnsembleWorld(soloId, requestedSeat===0?['me','partner']:['partner','me'])};
 keep(soloKey, solo);
}
let entryReading = solo && (!solo.world.revision || solo.firstReading) ? prepareConnectedReading(solo,soloId,solo.world.members.indexOf('me')) : null;
if(entryReading)keep(soloKey,solo);
let teacher;try{teacher=JSON.parse(sessionStorage.getItem('iyagi-ensemble-teacher-v1'))||{};}catch{teacher={};}
let teacherState=null,teacherBusy=false,teacherWriting=null, teacherPoll=false, recovery=null;
let selected='',draft='',currentKey='',page=0,priorRender='',originalFinished=false,sourceScene=0;
const teacherSave=()=>{try{sessionStorage.setItem('iyagi-ensemble-teacher-v1',JSON.stringify(teacher));}catch{error.textContent='교사 복구 열쇠를 적어 두세요. 이 탭에서 정보를 보관하지 못했어요.';}};
function sessionView(){
 if(solo)return {...ensembleWorldView(solo.world,'me'),scenes:ensembleWorks[soloId].scenes,question:ensembleWorks[soloId].question,comparisons:solo.world.readers.includes('me')?[{pair:1,outcome:solo.world.facts.outcome,events:solo.world.events.filter(e=>!e.private)}]:null};
 return room.snapshot?.current;
}
function setDraftKey(v){
 const key=solo?`${solo.id}:${v.node}`:`${room.snapshot?.round}:${room.snapshot?.me}:${v?.node}`;
 if(key===currentKey)return;
 currentKey=key;const saved=read(`ensemble-draft:${key}`,{});selected=saved.selected||'';draft=saved.text||'';page=saved.page||0;originalFinished=Boolean(saved.originalFinished);sourceScene=saved.sourceScene||0;
}
function saveDraft(){keep(`ensemble-draft:${currentKey}`,{selected,text:draft,page,originalFinished,sourceScene});}
function downloadable(value,filename){const blob=new Blob([typeof value==='string'?value:JSON.stringify(value,null,2)],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function api(path,body,token=teacher.token){
 return room.request(path,{method:body?'POST':'GET',body,token});
}
async function teacherSend(path,body){
 if(teacherBusy)return;teacherBusy=true;error.textContent='';
 if(!teacher.pending)teacher.pending={path,body:{...body,requestId:crypto.randomUUID()}};
 teacherSave();render();
 try{const pending=teacher.pending,result=await api(pending.path,pending.body);
  if(result.token){teacher.code=result.snapshot.code;teacher.token=result.token;teacher.key=pending.body.teacherKey;}
  teacherState=result.snapshot||teacherState;recovery=result.recovery||null;
  if(result.deleted)teacherWriting={deleted:true,records:[]};
  teacher.pending=null;teacherSave();
 }catch(e){error.textContent=e.message;if([400,403,404,409].includes(e.status)){teacher.pending=null;teacherSave();}}finally{teacherBusy=false;render();}
}
async function pollTeacher(){
 if(!teacher.code||teacherPoll)return;teacherPoll=true;
 try{const data=await api(`/api/classes/${teacher.code}`);const changed=JSON.stringify(teacherState)!==JSON.stringify(data.snapshot);teacherState=data.snapshot;if(changed)render();}
 catch(e){error.textContent=e.message;}finally{teacherPoll=false;}
}
function formField(id,label,type='text',extra=''){return `<label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" ${extra}>`;}
function teacherView(){
 return teacherDashboard({works:ensembleWorks,teacher,snapshot:teacherState,busy:teacherBusy,writing:teacherWriting,recovery,studentBase:document.body.dataset.studentBase||''});
}

function entryView(){
 return `<p class="eyebrow">이야기를 함께 움직이기</p><h1>서로 다른 인물로 만나기</h1><form id="join" class="form-grid">${formField('code','수업 코드','text',`pattern="[0-9]{6}" inputmode="numeric" value="${esc(params.get('class')||'')}" required`)}${formField('group','모둠 번호','number','min="1" max="10" value="1" required')}${formField('nickname','별명','text','maxlength="12" autocomplete="nickname" required')}<button class="primary">참가하기</button></form><details><summary>복구코드로 이어하기</summary><form id="recover">${formField('room-code','모둠 방 코드','text','pattern="[0-9]{6}" required')}${formField('recovery-code','복구코드','text','required')}<button>이어하기</button></form></details><h2>혼자 연결 사건 체험하기</h2><div class="books">${Object.entries(ensembleWorks).map(([id,w])=>`<a href="ensemble.html?solo=${id}">${w.title}</a>`).join('')}</div>`;
}
function studentView(){
 if(entryReading && solo && !solo.firstReading.entered)return firstReadingView(entryReading,solo.firstReading);
 if(ensembleWorks[soloId]&&!solo)return `<p class="eyebrow">${ensembleWorks[soloId].title} · 연결 사건</p><h1>누가 되어 볼까요?</h1><p>내 선택으로 다음 사건을 이어 갑니다. 상대 인물은 정해진 반응으로 답합니다.</p><div class="actions">${ensembleWorks[soloId].roles.map((name,seat)=>`<button data-seat="${seat}">${name} 되어 보기</button>`).join('')}</div>`;
 if(!solo&&!room.session)return entryView();
 const s=room.snapshot;if(!solo&&!s)return '<h1>이야기에 연결하고 있어요</h1>';
 if(!solo&&!isEnsemble(s))return '<h1>다른 활동에 참가 중이에요</h1><a href="index.html#room">하던 활동으로 돌아가기</a>';
 if(!solo&&s.phase==='lobby')return `<p class="eyebrow">${ensembleWorks[s.episode].title} · ${s.group}모둠</p><h1>두 명씩 인물이 되어 만나요</h1><p>들어온 순서대로 첫 두 명과 다음 두 명이 짝을 이룹니다. 각 쌍에서 첫 학생은 ${ensembleWorks[s.episode].roles[0]}, 다음 학생은 ${ensembleWorks[s.episode].roles[1]}를 맡아요.</p><ul>${s.players.map((p,i)=>`<li>${esc(p.nickname)}${p.id===s.me?' · 나':''} · ${i<2?'첫째':'둘째'} 쌍 · ${p.ready?'준비됨':'준비 전'}</li>`).join('')}</ul><p class="small">전한 말은 상대와 선생님에게 보입니다. 마지막 감상은 제출할 때 선생님에게만 보냅니다. 30일 보관하며 선생님이 삭제할 수 있어요.</p><button class="primary" data-do="ready" ${room.busy?'disabled':''}>${s.players.find(p=>p.id===s.me)?.ready?'준비 취소':'준비됐어요'}</button><p>네 명 모두 준비하면 선생님이 시작해요.</p><button data-do="leave">대기실 나가기</button>`;
 if(!solo&&s.contentChanged)return '<h1>이 수업의 판본을 확인해 주세요</h1><p>기록을 바꾸지 않고 보관하고 있어요. 선생님에게 알려 주세요.</p>';
 const v=sessionView();if(!v)return '<h1>이 수업을 마쳤어요</h1><button data-do="forget">다른 수업으로</button>';
 setDraftKey(v);const id=solo?soloId:s.episode,work=ensembleWorks[id],blocked=!solo&&(s.paused||s.phase==='closed'||room.busy||!room.connected||room.pending);
 document.body.dataset.work=id;
 const head=`<div class="stage-head"><div><p class="eyebrow">${work.title} · ${solo?'혼자 연결 사건':`${s.group}모둠 ${v.world}쌍`} · 가상 체험</p><h1 id="stage-title" tabindex="-1">${esc(v.title)}</h1></div><p class="progress">${v.node==='end'?'체험 마침':`${v.scene+1} / ${work.scenes.length} 사건`} · 나, ${esc(v.role)}</p></div>${!solo&&s.phase==='closed'?'<p class="waiting">선생님이 수업을 마쳤어요. 지금까지의 기록을 읽거나 내려받을 수 있어요.</p>':''}`;
 const roleKey=`ensemble-role:${solo?solo.id:s.round}:${v.seat}`;
 const previousRole=read(roleKey,null);
 if(!previousRole)keep(roleKey,v.role);
 if(previousRole&&previousRole!==v.role&&v.node!=='end')return head+`<p class="eyebrow">시간과 인물이 달라졌어요</p><h2>지금부터 ${esc(v.role)}가 되어 만나요</h2><p class="prose">${v.role==='어머니'?'길동이 내 방을 찾아왔다. 나는 아이가 내 곁에 있기를 바란다.':'길동이 집을 떠나며 내게 하직하려 한다.'}</p><p>앞의 인물이 했던 행동은 그대로 남아요. 지금 맡은 인물이 들은 말에서 이어 가요.</p><button class="primary" data-do="confirm-role" data-key="${esc(roleKey)}" data-role="${esc(v.role)}">이 인물로 이어가기</button>`;

 if(v.node==='end')return head+`<p class="prose">${esc(v.text)}</p>${solo?.firstReading?.note?`<details id="initial-thought"><summary>체험 전 내 생각</summary><p class="student-text">${esc(solo.firstReading.note)}</p></details>`:''}<div class="footer-actions"><button id="open-reading" data-do="reading" class="primary">원작 이어 읽기</button>${originalFinished&&!v.read?`<button data-do="read" ${blocked?'disabled':''}>원작을 읽었어요</button>`:''}<button id="open-history" data-do="history">우리의 말 돌아보기</button></div>${v.read&&!v.comparisons?'<p class="waiting">다른 쌍도 원작을 읽으면 결과를 함께 비교해요.</p>':''}${v.comparisons?`<h2>${solo?'내 선택과 남은 일':'두 쌍의 선택과 결과'}</h2><div class="compare">${v.comparisons.map(p=>`<section><h3>${solo?'내 선택의 결과':p.pair+'쌍의 결과'}</h3><p>${esc(p.outcome)}</p><details><summary>선택한 행동 보기</summary>${p.events.map(e=>`<p>${esc(e.role)} · ${esc(e.label)}</p>`).join('')}</details></section>`).join('')}</div><p class="prose">${esc(v.question)}</p>${v.reflection?`<p>내가 제출한 생각</p><blockquote>${esc(v.reflection.text)}</blockquote><p class="small">${solo?'이 기기에 보관했어요.':'선생님에게 제출했어요. 상대에게는 보이지 않아요.'}</p>`:`<form id="reflection"><label for="source-scene">근거로 삼을 대목</label><select id="source-scene" name="sourceScene">${work.scenes.map((x,i)=>`<option value="${i}" ${sourceScene===i?'selected':''}>${x.title}</option>`).join('')}</select><label for="reflection-text">내 생각과 작품 속 근거</label><textarea id="reflection-text" maxlength="2000" required>${esc(draft)}</textarea><button class="primary" ${blocked?'disabled':''}>${solo?'내 생각 보관하기':'선생님에게 제출하기'}</button></form>`}`:''}<div class="footer-actions"><button data-do="download">내 기록 내려받기</button>${solo?'<button data-do="restart">새 시도로 다시 해 보기</button>':s.phase==='closed'?'<button data-do="forget">다른 수업으로</button>':''}</div>`;
 const last=[...v.events].reverse().find(e=>!e.private),image=portraits[v.role];
 const privateAction=v.choices.find(c=>c.id===selected)?.private || (!selected&&v.choices.some(c=>c.private));
 return head+`${!solo&&s.paused?'<p class="waiting">선생님이 잠시 멈췄어요.</p>':''}<div class="stage"><aside class="portrait">${image?`<img src="assets/portraits/${image}" alt="">`:''}<p>나, ${esc(v.role)}</p></aside><section>${last?`<div class="received ${last.actor===v.seat?'received-mine':''}"><p class="speech-name">${last.actor===v.seat?'나 · ':''}${esc(last.role)}</p><p class="prose">${esc(last.speech||last.label)}</p>${last.speech?`<details><summary>함께 전한 행동</summary><p>${esc(last.label)}</p></details>`:''}</div>`:''}<p class="prose">${esc(v.text)}</p>${v.myTurn?`<form id="act"><fieldset class="actions"><legend>어떻게 할까요?</legend>${v.choices.map(c=>`<label for="choice-${c.id}"><input id="choice-${c.id}" type="radio" name="action" value="${c.id}" ${selected===c.id?'checked':''} required ${blocked?'disabled':''}>${esc(c.label)}</label>`).join('')}</fieldset><details id="write-own"><summary>내 말로 덧붙이기</summary><label for="speech">상대에게 전할 말 · 선택</label><textarea id="speech" maxlength="500" aria-describedby="speech-hint">${esc(draft)}</textarea><p id="speech-hint" class="small">선택한 행동으로 이야기가 이어져요. ${solo?'내가 쓴 말은 내 기록에 남아요.':privateAction?'혼자 살핀 내용은 상대에게 보내지 않고 선생님과 내 기록에 남아요.':'내가 쓴 말은 같은 쌍의 상대와 선생님에게 보여요.'}</p></details><button class="primary" ${blocked?'disabled':''}>이 행동 전하기</button></form>`:solo?'<button class="primary" data-do="npc">상대의 행동 보기</button>':`<p class="waiting">${esc(s.players.find(p=>p.id===v.partner)?.nickname)} · ${esc(v.partnerRole)} 차례${s.players.find(p=>p.id===v.partner)?.connected===false?' — 연결이 끊겼어요. 선생님에게 복구코드를 부탁해요.':''}</p>`}<div class="footer-actions"><button id="open-history" data-do="history">지금까지 오간 말</button><button id="open-reading" data-do="reading">원작 찾아보기</button>${!solo&&s.phase==='closed'?'<button data-do="download">내 기록 내려받기</button><button data-do="forget">다른 수업으로</button>':''}</div></section></div>`;
}
function render(){
 const active=document.activeElement,focus=active?.id,selection=active?.tagName==='TEXTAREA'?[active.selectionStart,active.selectionEnd]:null,open=[...root.querySelectorAll('details[open]')].map(e=>e.id).filter(Boolean);
 const html=teacherMode?teacherView():studentView();
 const changed=html!==priorRender;
 if(changed){root.innerHTML=html;priorRender=html;open.forEach(id=>{const e=document.getElementById(id);if(e)e.open=true;});if(focus){const element=document.getElementById(focus);element?.focus({preventScroll:true});if(selection&&element?.setSelectionRange)element.setSelectionRange(...selection);}}
 if(changed && entryReading && solo && !solo.firstReading.entered)mountFirstReading(root,{firstReading:solo.firstReading,firstReadingConfig:()=>entryReading,persist:()=>keep(soloKey,solo)},render);
 if(!teacherMode){error.textContent=(soloId?'':room.error||room.storageWarning)||localWarning||'';let retry=document.querySelector('#retry-room');if(!soloId&&room.pending&&!room.busy&&!retry){retry=document.createElement('button');retry.id='retry-room';retry.textContent='같은 요청 다시 전하기';retry.onclick=()=>room.retry();error.after(retry);}else if(!room.pending)retry?.remove();}
 const v=sessionView(),message=teacherMode?'':v?`${v.title} · ${v.node==='end'?'체험 마침':v.myTurn?'내 차례':v.partnerRole+' 차례'}`:'';if(notice.textContent!==message)notice.textContent=message;
}
function showHistory(){document.querySelector('#reading-body').innerHTML=`<h2 id="reading-title">지금까지 오간 말</h2>${sessionView().events.map(x=>`<p><strong>${esc(x.role)}</strong> · ${esc(x.label)}${x.private?' · 내가 본 일':''}</p>${x.speech?`<p>${esc(x.speech)}</p>`:''}`).join('')||'<p>아직 전한 말이 없어요.</p>'}`;dialog.showModal();}
function showReading(){
 const id=solo?soloId:room.snapshot.episode,pages=ensembleReadings(id);page=Math.max(0,Math.min(page,pages.length-1));const p=pages[page];
 document.querySelector('#reading-body').innerHTML=`<p class="eyebrow">${esc(editorialText(p.label))} · ${page+1}/${pages.length}쪽</p><h2 id="reading-title">${esc(p.title)}</h2><p class="prose">${esc(editorialText(p.text))}</p><p class="small">${esc(editorialText(p.source))}</p><div class="footer-actions"><button data-page="-1" ${page===0?'disabled':''}>앞 대목</button><button data-page="1" ${page===pages.length-1?'disabled':''}>다음 대목</button></div>`;
 if(page===pages.length-1){originalFinished=true;saveDraft();}
 if(!dialog.open)dialog.showModal();
}
async function act(action,speech,sourceScene){
 const v=sessionView();
 if(solo){
  if(action==='read-original')solo.world.readers=['me'];
  else if(action==='reflect')solo.world.reflections.me={text:speech,scene:sourceScene};
  else solo.world=ensembleStep(solo.world,v.myTurn?v.seat:1-v.seat,action,speech);
  keep(soloKey,solo);render();
 }else await room.command('ensemble-action',{action,ensembleRevision:v.revision,...(speech===undefined?{}:{speech}),...(sourceScene===undefined?{}:{sourceScene})});
 document.querySelector('#stage-title')?.focus({preventScroll:false});
}
root.addEventListener('input',e=>{if(['speech','reflection-text'].includes(e.target.id)){draft=e.target.value;saveDraft();}if(e.target.id==='source-scene'){sourceScene=Number(e.target.value);saveDraft();}if(e.target.name==='action'){selected=e.target.value;saveDraft();render();}});
root.addEventListener('submit',async e=>{
 e.preventDefault();const data=new FormData(e.target);error.textContent='';
 try{
  if(e.target.id==='create'){const episode=data.get('episode');await teacherSend('/api/classes',{episode,role:roles[episode],groups:Number(data.get('groups')),activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,teacherKey:newHostKey()});}
  else if(e.target.id==='recover-teacher')await teacherSend(`/api/classes/${data.get('class-code')}/teacher`,{teacherKey:data.get('teacher-key')});
  else if(e.target.id==='join'){await room.enter('class',data.get('nickname'),data.get('code'),null,undefined,Number(data.get('group')),ensembleVersion,ensembleWritingVersion);}
  else if(e.target.id==='recover')await room.recover(data.get('room-code'),data.get('recovery-code'));
  else if(e.target.id==='act')await act(data.get('action'),draft.trim()||undefined);
  else if(e.target.id==='reflection')await act('reflect',draft,Number(data.get('sourceScene')));
 }catch(err){error.textContent=err.message;}
});
root.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 try{
  if(b.dataset.seat!==undefined){const seat=Number(b.dataset.seat);solo={id:crypto.randomUUID(),world:createEnsembleWorld(soloId,seat===0?['me','partner']:['partner','me'])};entryReading=prepareConnectedReading(solo,soloId,seat);keep(soloKey,solo);render();return;}
  if(b.dataset.command){if(b.dataset.command==='close'&&!confirm('진행 중인 활동도 마칩니다. 수업을 마칠까요?'))return;await teacherSend(`/api/classes/${teacher.code}/commands`,{type:b.dataset.command,...(b.dataset.group?{group:Number(b.dataset.group)}:{}),...(b.dataset.player?{player:b.dataset.player}:{})});return;}
  switch(b.dataset.do){
   case 'teacher-retry': await teacherSend();break;
   case 'teacher-refresh': await pollTeacher();break;
   case 'teacher-new':teacher={};teacherState=null;teacherWriting=null;recovery=null;teacherSave();render();break;
   case 'writing-load':teacherWriting=await api(`/api/classes/${teacher.code}/writing`);render();break;
   case 'writing-text':{const file=await api(`/api/classes/${teacher.code}/writing/text`);downloadable(file.text,file.filename);break;}
   case 'writing-download':downloadable(teacherWriting,`수업-${teacher.code}-글.json`);break;
   case 'writing-delete':if(confirm('서버에 모은 대사와 감상을 삭제할까요? 학생 기기의 초안은 남아요.'))await teacherSend(`/api/classes/${teacher.code}/writing/delete`,{});break;
   case 'confirm-role':keep(b.dataset.key,b.dataset.role);render();document.querySelector('#stage-title')?.focus();break;
   case 'ready':await room.command('ready',{ready:!room.snapshot.players.find(p=>p.id===room.snapshot.me).ready});break;
   case 'leave':if(await room.command('leave'))room.forget();break;
   case 'forget':room.forget();break;
   case 'reading':showReading();break;
   case 'read':await act('read-original');break;
   case 'npc':await act(ensembleChoices(solo.world)[0].id);break;
   case 'download':downloadable(solo||sessionView(),`${ensembleWorks[solo?soloId:room.snapshot.episode].title}-내기록.json`);break;
   case 'restart':{if(!keep(`iyagi-ensemble-archive:${solo.id}`,solo))break;const members=solo.world.members;solo={id:crypto.randomUUID(),world:createEnsembleWorld(soloId,members)};entryReading=prepareConnectedReading(solo,soloId,members.indexOf('me'));keep(soloKey,solo);currentKey='';render();break;}
   case 'history':showHistory();break;
  }
 }catch(err){error.textContent=err.message;}
});
dialog.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b){page+=Number(b.dataset.page);saveDraft();showReading();dialog.scrollTop=0;(document.querySelector('[data-page="1"]:not(:disabled)')||dialog.querySelector('form button'))?.focus();}});
dialog.addEventListener('close',()=>render());
if(!teacherMode){
 mountExperienceSettings();
 const launch=document.querySelector('#workspace-tools'), tools=document.querySelector('#workspace-tools-dialog');
 launch?.addEventListener('click',()=>{tools.querySelectorAll('[data-workspace-tool]').forEach(b=>b.disabled=!sessionView());tools.showModal();});
 tools?.addEventListener('click',e=>{const b=e.target.closest('[data-workspace-tool]');if(!b||b.disabled)return;if(b.dataset.workspaceTool==='history'){tools.close();showHistory();}else downloadable(solo||sessionView(),`${ensembleWorks[solo?soloId:room.snapshot.episode].title}-내기록.json`);});
}
if(teacherMode){document.body.classList.add('teacher-dashboard');pollTeacher();setInterval(pollTeacher,1500);}else if(!soloId){room.subscribe(render);room.start();}
render();
