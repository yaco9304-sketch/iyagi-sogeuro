import {mountMusicSettings} from '../dist/music-controller.js';
export function mountPrinceReadingSettings(){
 if(document.body.dataset.production!=='true')return;
 const key='iyagi-reading-settings',root=document.documentElement;
 const defaults={scale:100,motion:'system',spacing:'comfortable',contrast:'paper'};
 let settings={...defaults},stored={};
 try{stored=JSON.parse(localStorage.getItem(key))||{};}catch{}
 if(!stored||typeof stored!=='object'||Array.isArray(stored))stored={};
 if(Number.isInteger(stored.scale)&&stored.scale>=100&&stored.scale<=125&&stored.scale%5===0)settings.scale=stored.scale;
 for(const [name,values] of Object.entries({motion:['system','reduce'],spacing:['comfortable','wide'],contrast:['paper','contrast']}))if(values.includes(stored[name]))settings[name]=stored[name];
 const launcher=document.createElement('button');launcher.type='button';launcher.className='reading-settings';launcher.setAttribute('aria-label','설정');launcher.setAttribute('aria-haspopup','dialog');
 launcher.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 3-.8 2.7-2 .9-2.6-.6-1.5 2.6L4 10.7v2.5l-1.9 2.1 1.5 2.6 2.6-.6 2 .9L9 21h3l.8-2.8 2-.9 2.6.6 1.5-2.6-1.9-2.1v-2.5l1.9-2.1-1.5-2.6-2.6.6-2-.9L12 3Z" transform="translate(1 0)"/><circle cx="12" cy="12" r="3"/></svg>';
 const dialog=document.createElement('dialog');dialog.id='prince-reading-settings';dialog.setAttribute('aria-labelledby','prince-settings-title');launcher.setAttribute('aria-controls',dialog.id);
 dialog.innerHTML='<header><h2 id="prince-settings-title">편안하게 읽기</h2><form method="dialog"><button>닫기</button></form></header><label>글자 크기 <output id="prince-scale"></output><input name="scale" type="range" autofocus min="100" max="125" step="5"></label><label>줄 간격 <select name="spacing"><option value="comfortable">기본</option><option value="wide">넓게</option></select></label><label>화면 바탕 <select name="contrast"><option value="paper">종이</option><option value="contrast">높은 대비</option></select></label><label>움직임 <select name="motion"><option value="system">기기 설정에 따르기</option><option value="reduce">줄이기</option></select></label><p role="status" data-reading-status></p><section aria-labelledby="prince-sound-title"><h3 id="prince-sound-title">배경 음악</h3><button id="music-toggle" type="button" disabled>음악 켜기</button><p id="music-status" role="status"></p><label for="music-volume">음량 <output id="music-volume-output" for="music-volume">30%</output></label><input id="music-volume" type="range" min="0" max="100" step="1" disabled><p id="music-save-notice" role="status"></p><details><summary>음악 출처</summary><p id="music-credit"></p></details></section><button type="button" id="prince-reset-settings">기본값으로</button>';
 document.body.append(launcher,dialog);launcher.onclick=()=>dialog.showModal();
 document.body.dataset.bgmContext='solo';
 document.body.dataset.bgmWork='happy-prince-v1';
 const music=mountMusicSettings({assetBase:new URL('../',location.href)});
 function apply(){
  root.style.setProperty('--read-scale',settings.scale/100);
  for(const name of ['motion','spacing','contrast'])root.dataset[name]=settings[name];
  for(const [name,value] of Object.entries(settings))dialog.querySelector(`[name=${name}]`).value=value;
  dialog.querySelector('#prince-scale').textContent=settings.scale+'%';
 }
 function persist(){
  try{localStorage.setItem(key,JSON.stringify({...stored,...settings}));dialog.querySelector('[data-reading-status]').textContent='';}
  catch{dialog.querySelector('[data-reading-status]').textContent='지금 선택한 설정은 이 화면을 이용하는 동안 적용돼요.';}
 }
 dialog.querySelector('#prince-reset-settings').onclick=()=>{settings={...defaults};apply();persist();music.reset();};
 dialog.addEventListener('input',event=>{
  if(!Object.hasOwn(settings,event.target.name))return;
  settings[event.target.name]=event.target.name==='scale'?Number(event.target.value):event.target.value;apply();
  persist();
 });
 apply();
}
