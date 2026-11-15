import {experienceStorageKey,validExperienceRecord,safeLocalStorage} from './experience-records.js';
import {princeMemories} from './prince-three-nights/prince-records.js';

export function soloMemories(storage,episode) {
 const items=[];let unreadable=false;
 try {
  const raw=storage?.getItem(experienceStorageKey);
  if(raw){
   const data=JSON.parse(raw);
   if(data.version!==1||!Array.isArray(data.records))unreadable=true;
   else for(const [index,record] of data.records.entries()){
    if(!validExperienceRecord(record)){unreadable=true;continue;}
    if((record.work==='tokki-palace'?'palace-draft-v4':record.work)!==episode)continue;
    const s=record.snapshot;
    items.push({role:record.role,roleName:s.roleName,title:s.title,attempt:index+1,lines:s.lines,
     readings:s.readings.filter(r=>r.response.trim()||r.marked||r.thoughtChange||r.discussionChange||r.discussionReason)});
   }
  }
 }catch{unreadable=true;}
 if(episode==='happy-prince-v1'){
  const prince=princeMemories(storage);items.push(...prince.items);unreadable ||= prince.unreadable;
 }
 return {items,unreadable};
}
const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
export function mountSoloMemory(root,{episode,role,storage=safeLocalStorage(),signal}) {
 const sheet=root.querySelector('.palace-sheet');
 if(!sheet||sheet.querySelector('[data-solo-memory]'))return;
 const launch=el('button','혼자 한 체험 떠올리기');launch.type='button';launch.className='story-button quiet';
 launch.dataset.soloMemory='';launch.dataset.conversationExtra='';launch.setAttribute('aria-haspopup','dialog');sheet.append(launch);
 launch.addEventListener('click',()=>{
  const dialog=el('dialog');dialog.className='solo-thought-dialog';dialog.dataset.soloMemoryDialog='';
  const title=el('h2','혼자 한 체험 떠올리기');title.id='solo-memory-title';dialog.setAttribute('aria-labelledby',title.id);
  const closeForm=el('form');closeForm.method='dialog';const close=el('button','수업으로 돌아가기');close.autofocus=true;closeForm.append(close);
  const header=el('header');header.className='solo-memory-header';header.append(title,closeForm);
  dialog.append(header,el('p','같은 기기에 남은 같은 작품의 기록이에요. 내가 쓴 기록인지 확인해 주세요. 열어보는 것만으로 선생님이나 친구에게 보내지 않아요.'));
  const {items,unreadable}=soloMemories(storage,episode);
  if(unreadable)dialog.append(el('p','읽을 수 없는 기록은 제외했어요. 원래 기록은 바꾸지 않았어요.'));
  if(!items.length)dialog.append(el('p','이 기기에 같은 작품의 기록이 없어요. 지금 읽은 상황으로 이야기해도 괜찮아요.'));
  else {
   const label=el('label','떠올릴 체험');label.htmlFor='solo-memory-select';
   const select=el('select');select.id='solo-memory-select';select.name='memory';
   const blank=el('option','기록 고르기');blank.value='';select.append(blank);
   items.forEach((item,i)=>{const option=el('option',`${item.roleName} · ${item.title} · ${item.attempt}번째 기록`);option.value=String(i);select.append(option);});
   const content=el('section');content.dataset.soloMemoryContent='';
   select.addEventListener('change',()=>{
    content.replaceChildren();const item=items[select.value];if(!item)return;
    content.append(el('p',`${item.role===role?'같은 인물':'다른 인물'}의 체험이에요. 지금 수업과 장면·진행이 다를 수 있어요. 독자로서 떠올릴 기록이며, 지금 인물이 아는 사실과는 구분해요.`));
    const history=el('details');history.append(el('summary','내가 고른 말·행동과 돌아온 답 · 가상 체험'));
    for(const line of item.lines)history.append(el('p',`${line.label?line.label+' · ':''}${line.text}`));
    if(!item.lines.length)history.append(el('p','아직 선택한 말이나 행동이 없어요.'));
    content.append(history);
    for(const reading of item.readings){
     const block=el('details');block.append(el('summary',reading.title));
     if(reading.response)block.append(el('p','내가 쓴 생각 · '+reading.response));
     if(reading.marked)block.append(el('p','기록한 표시 · '+reading.marked));
     if(reading.thoughtBasis)block.append(el('p','생각을 비교한 선택 · '+reading.thoughtBasis));
     if(reading.thoughtChange)block.append(el('p','원작을 읽고 · '+reading.thoughtChange));
     if(reading.discussionReason)block.append(el('p','토의 뒤 판단한 까닭 · '+reading.discussionReason));
     if(reading.discussionChange)block.append(el('p','토의 뒤 · '+reading.discussionChange));
     if(reading.text){const source=el('details');source.append(el('summary','그때 생각을 남긴 대목'),el('p',reading.label),el('blockquote',reading.text));block.append(source);}
     content.append(block);
    }
    if(!item.readings.length)content.append(el('p','글이나 표시로 남긴 근거는 없어요. 고른 말의 까닭을 떠올려 보세요.'));
   });
   dialog.append(label,select,content);
  }
  const dispose=()=>{dialog.close();dialog.remove();};
  signal?.addEventListener('abort',dispose,{once:true});
  dialog.addEventListener('close',()=>{signal?.removeEventListener('abort',dispose);dialog.remove();if(launch.isConnected)launch.focus({preventScroll:true});},{once:true});
  sheet.append(dialog);dialog.showModal();
 },{signal});
}
