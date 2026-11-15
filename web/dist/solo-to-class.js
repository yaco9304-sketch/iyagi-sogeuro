import {experienceStorageKey,validExperienceRecord,safeLocalStorage} from './experience-records.js';
import {princeThoughts} from './prince-three-nights/prince-records.js';
const workKey = id => id === 'tokki-palace' ? 'palace-draft-v4' : id;
export function soloThoughts(storage,episode){
 const items=[];let unreadable=false;
 try{
  const raw=storage?.getItem(experienceStorageKey);
  if(raw){
   const data=JSON.parse(raw);
   if(data.version!==1||!Array.isArray(data.records))unreadable=true;
   else for(const [index,r] of data.records.entries()){
    if(!validExperienceRecord(r)){unreadable=true;continue;}
    if(workKey(r.work)!==episode)continue;
    for(const p of r.snapshot.readings)if(p.response.trim())items.push({label:p.title,text:p.response,role:r.role,roleName:r.snapshot.roleName,edition:r.script,attempt:index+1});
   }
  }
 }catch{unreadable=true;}
 if(episode==='happy-prince-v1'){
  const prince=princeThoughts(storage);items.push(...prince.items);unreadable ||= prince.unreadable;
 }
 return {items,unreadable};
}
export function appendSoloThought(current,item,text,limit){
 if(!text.trim())throw Error('가져올 생각을 골라 주세요.');
 const addition=`[혼자 하기에서 남긴 생각 · ${item.roleName} · ${item.label}]\n${text.trim()}`;
 const value=current.trim()?`${current}\n\n${addition}`:addition;
 if(value.length>limit)throw Error(`쓰던 글과 합쳐 ${limit}자 안에 들어가도록 가져올 부분을 줄여 주세요. 쓰던 글은 그대로예요.`);
 return value;
}
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
export function mountSoloThoughtPicker(root,{selector,episode,role,allowed,storage=safeLocalStorage()}){
 for(const field of root.querySelectorAll(selector)){
  if(field.parentElement.querySelector(`[data-solo-thought-for="${field.id}"]`))continue;
  const launch=el('button','혼자 할 때 쓴 생각 가져오기');launch.type='button';launch.className='story-button quiet';launch.dataset.soloThoughtFor=field.id;launch.setAttribute('aria-haspopup','dialog');
  field.after(launch);
  launch.addEventListener('click',()=>{
   const dialog=el('dialog');dialog.className='solo-thought-dialog';dialog.setAttribute('aria-labelledby','solo-thought-title');
   const title=el('h2','수업에서 이어 볼 내 생각');title.id='solo-thought-title';
   const description=el('p','이 기기에 남아 있는 같은 작품의 글이에요. 내가 쓴 기록인지 확인하고 하나만 골라 주세요. 가져온 뒤 제출할 때 선생님께 전해져요.');
   const closeForm=el('form');closeForm.method='dialog';const close=el('button','가져오지 않고 닫기');close.autofocus=true;closeForm.append(close);
   dialog.append(title,description,closeForm);
   let disk=storage;try{if(typeof storage==='function')disk=storage();}catch{disk={getItem(){throw Error('unavailable');}};}
   const {items,unreadable}=soloThoughts(disk,episode);
   if(unreadable)dialog.append(el('p','읽을 수 없는 기록은 제외했어요. 원래 기록은 바꾸지 않았어요.'));
   if(!items.length)dialog.append(el('p','이 기기에 같은 작품으로 남긴 생각이 없어요. 가져오지 않고 지금 생각을 써도 괜찮아요.'));
   else{
    const form=el('form'),label=el('label','가져올 기록');label.htmlFor='solo-thought-select';
    const select=el('select');select.id='solo-thought-select';select.name='thought';select.required=true;
    const blank=el('option','기록 고르기');blank.value='';select.append(blank);
    items.forEach((item,i)=>{const option=el('option',`${item.roleName} · ${item.label} · ${item.attempt}번째 기록`);option.value=String(i);select.append(option);});
    const context=el('p');context.className='small-note';context.dataset.soloThoughtContext='';
    const textLabel=el('label','가져올 부분 · 필요한 만큼 고쳐도 좋아요.');textLabel.htmlFor='solo-thought-text';
    const text=el('textarea');text.id='solo-thought-text';text.name='excerpt';text.rows=5;text.required=true;text.disabled=true;
    const consentLabel=el('label'),consent=el('input');consent.type='checkbox';consent.required=true;consent.name='myWriting';consentLabel.append(consent,document.createTextNode('내가 쓴 기록임을 확인했어요.'));
    const notice=el('p');notice.setAttribute('role','alert');
    const apply=el('button','쓰던 글 뒤에 가져오기');apply.type='submit';apply.disabled=true;
    form.append(label,select,context,textLabel,text,consentLabel,el('p','원래 혼자 하기 기록과 수업에서 쓰던 글은 지우지 않아요.'),notice,apply);dialog.append(form);
    select.addEventListener('change',()=>{const item=items[select.value];text.value=item?.text||'';text.disabled=!item;apply.disabled=!item;consent.checked=false;notice.textContent='';context.textContent=item?`${item.role===role?'같은 인물':'다른 인물'}로 쓴 생각이에요. 혼자 하기에서 읽은 장면의 기록이에요. 지금 수업과 장면·진행이 다를 수 있어요. 이 글은 원작 인용이 아니라 내가 쓴 생각이에요.`:'';});
    text.addEventListener('input',()=>{notice.textContent='';});
    form.addEventListener('submit',event=>{
     event.preventDefault();
     if(!field.isConnected||!allowed()){notice.textContent='수업 화면이 바뀌었어요. 닫고 현재 글 칸에서 다시 가져와 주세요.';return;}
     try{field.value=appendSoloThought(field.value,items[select.value],text.value,field.maxLength>0?field.maxLength:1000);field.dispatchEvent(new Event('input',{bubbles:true}));dialog.close();}
     catch(error){notice.textContent=error.message;}
    });
   }
   dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
  });
 }
}
