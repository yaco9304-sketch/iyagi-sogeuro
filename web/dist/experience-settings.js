// Shares the existing reading preferences across the book and connected-story screens.
export function mountExperienceSettings() {
 const root=document.documentElement, defaults={scale:100,motion:'system',spacing:'comfortable',contrast:'paper'};
 let settings={...defaults};
 try {const stored=JSON.parse(localStorage.getItem('iyagi-reading-settings'));if(stored){
  if(Number.isInteger(stored.scale)&&stored.scale>=100&&stored.scale<=125&&stored.scale%5===0)settings.scale=stored.scale;
  for(const [key,values]of Object.entries({motion:['system','reduce'],spacing:['comfortable','wide'],contrast:['paper','contrast']}))if(values.includes(stored[key]))settings[key]=stored[key];
 }}catch{}
 const launch=document.createElement('button');launch.type='button';launch.className='experience-settings-launcher';launch.setAttribute('aria-label','설정');launch.setAttribute('aria-haspopup','dialog');
 launch.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="9" cy="18" r="2" fill="currentColor"/></svg>';
 const dialog=document.createElement('dialog');dialog.className='experience-settings';dialog.setAttribute('aria-labelledby','experience-settings-title');
 dialog.innerHTML='<h2 id="experience-settings-title">읽기 설정</h2><form method="dialog"><label for="experience-text-size">글자 크기</label><select id="experience-text-size" name="scale">'+[100,105,110,115,120,125].map(n=>`<option value="${n}">${n}%</option>`).join('')+'</select><label for="experience-spacing">줄 간격</label><select id="experience-spacing" name="spacing"><option value="comfortable">기본</option><option value="wide">넓게</option></select><label for="experience-contrast">읽기 바탕</label><select id="experience-contrast" name="contrast"><option value="paper">종이</option><option value="contrast">고대비</option></select><label for="experience-motion">움직임</label><select id="experience-motion" name="motion"><option value="system">기기 설정에 맞추기</option><option value="reduce">줄이기</option></select><p role="status" data-settings-status></p><button>닫고 계속하기</button></form>';
 function apply(){root.style.setProperty('--read-scale',settings.scale/100);root.dataset.spacing=settings.spacing;root.dataset.contrast=settings.contrast;root.dataset.motion=settings.motion;for(const el of dialog.querySelectorAll('select'))el.value=settings[el.name];}
 apply();dialog.addEventListener('change',e=>{if(!(e.target instanceof HTMLSelectElement))return;settings[e.target.name]=e.target.name==='scale'?Number(e.target.value):e.target.value;apply();try{localStorage.setItem('iyagi-reading-settings',JSON.stringify(settings));}catch{dialog.querySelector('[data-settings-status]').textContent='설정은 이 화면에만 적용해요.';}});
 launch.addEventListener('click',()=>dialog.showModal());document.body.append(launch,dialog);
}
