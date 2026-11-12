import { perspectiveReadings } from './role-paths.js';
const escape = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

export function openPerspectiveReading(episode, role, trigger) {
  const readings = perspectiveReadings(episode.id, role.id);
  if (!readings.length) return;
  const pages = readings.flatMap(r => r.pages.map((blocks, page) => ({r,blocks,page})));
  let index = 0;
  const parentDialog = trigger?.closest('dialog:modal');
  const dialog = document.createElement('dialog');
  dialog.className = 'perspective-reader';
  dialog.setAttribute('aria-labelledby','perspective-title');
  function render() {
    const {r,blocks,page} = pages[index];
    dialog.innerHTML = `<header><p>${escape(episode.title)} · 원작 읽기</p><button type="button" data-perspective="close" aria-label="관점 읽기 닫기">닫기</button></header><h2 id="perspective-title" tabindex="-1">${escape(r.title)}</h2><p class="perspective-time">${escape(r.time || "작품 속 대목")}</p><p class="perspective-context">${escape(r.context)}</p><article aria-label="원작 대목">${blocks.map(b=>`<p>${b.speaker?`<strong>${escape(b.speaker)}</strong> `:''}${escape(b.text)}</p>`).join('')}</article><p class="perspective-question">${escape(r.question)}</p><footer><p>${escape(r.readingLabel || '제작진 현대어 옮김')} · ${page+1}/${r.pages.length}쪽</p><nav aria-label="원작 쪽 이동"><button type="button" data-perspective="prev" ${index===0?'disabled':''}>← 앞쪽</button><button type="button" data-perspective="next" ${index===pages.length-1?'disabled':''}>다음 쪽 →</button></nav></footer><details><summary>원작 위치</summary><p>${escape(r.location)}</p></details>`;
  }
  dialog.addEventListener('click', event => {
    const action=event.target.closest('[data-perspective]')?.dataset.perspective;
    if(action==='close')dialog.close();
    if(action==='prev'||action==='next'){
      index=Math.max(0,Math.min(pages.length-1,index+(action==='next'?1:-1)));render();
      dialog.querySelector('#perspective-title').focus();dialog.scrollTop=0;
    }
  });
  dialog.addEventListener('close',()=>{dialog.remove();if(parentDialog?.isConnected && !parentDialog.open)parentDialog.showModal();if(trigger?.isConnected)trigger.focus();},{once:true});
  parentDialog?.close();
  document.body.append(dialog);render();dialog.showModal();dialog.querySelector('#perspective-title').focus();
}
