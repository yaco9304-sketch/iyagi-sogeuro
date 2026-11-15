import { perspectiveReadings } from './role-paths.js';
const escape = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const savedPages = new Map();

export function openPerspectiveReading(episode, role, trigger) {
  const readings = perspectiveReadings(episode.id, role.id);
  if (!readings.length) return;
  const pages = readings.flatMap(r => r.pages.map((blocks, page) => ({r,blocks,page})));
  const key = `${episode.id}:${role.id}`;
  let index = Math.max(0, Math.min(pages.length - 1, savedPages.get(key) ?? 0));
  const parentDialog = trigger?.closest('dialog:modal');
  const dialog = document.createElement('dialog');
  dialog.className = 'perspective-reader';
  dialog.setAttribute('aria-labelledby','perspective-title');
  function render() {
    savedPages.set(key, index);
    const {r,blocks,page} = pages[index];
    const hasSummary = blocks.some(block => block.text.startsWith('줄거리 요약:'));
    const time = hasSummary ? (r.time || '원작에서').replace('해당 장면 발췌', '해당 장면') + ' · 줄거리 요약 포함' : r.time || '작품 속 대목';
    const label = (r.readingLabel || '제작진 현대어 옮김') + (hasSummary ? ' + 줄거리 요약' : '');
    dialog.innerHTML = `<header><p>${escape(episode.title)} · 원작 읽기</p><button type="button" data-perspective="close" aria-label="관점 읽기 닫기">닫기</button></header><h2 id="perspective-title" tabindex="-1">${escape(r.title)}</h2><p class="perspective-time">${escape(time)}</p><p class="perspective-context">${escape(r.context)}</p><article aria-label="원작 대목">${blocks.map(b=>`<p>${b.speaker?`<strong>${escape(b.speaker)}</strong> `:''}${escape(b.text)}</p>`).join('')}</article><p class="perspective-question">${escape(r.question)}</p><footer><p>${escape(label)} · ${page+1}/${r.pages.length}쪽</p><nav aria-label="원작 쪽 이동"><button type="button" data-perspective="prev" ${index===0?'disabled':''}>← 앞쪽</button><button type="button" data-perspective="next" ${index===pages.length-1?'disabled':''}>다음 쪽 →</button></nav></footer><details><summary>원작 위치</summary><p>${escape(r.location)}</p></details>`;
  }
  dialog.addEventListener('click', event => {
    const action=event.target.closest('[data-perspective]')?.dataset.perspective;
    if(action==='close')dialog.close();
    if(action==='prev'||action==='next'){
      index=Math.max(0,Math.min(pages.length-1,index+(action==='next'?1:-1)));render();
      dialog.querySelector('#perspective-title').focus();dialog.scrollTop=0;
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not(:disabled), summary')]
      .filter(control => control.getClientRects().length > 0);
    const position = controls.indexOf(document.activeElement);
    const atBoundary = event.shiftKey ? position <= 0 : position === controls.length - 1;
    if (controls.length && (position === -1 || atBoundary)) {
      event.preventDefault();
      controls[event.shiftKey ? controls.length - 1 : 0].focus();
    }
  });
  dialog.addEventListener('close',()=>{dialog.remove();if(parentDialog?.isConnected && !parentDialog.open)parentDialog.showModal();if(trigger?.isConnected)trigger.focus();},{once:true});
  parentDialog?.close();
  document.body.append(dialog);render();dialog.showModal();dialog.querySelector('#perspective-title').focus();
}
