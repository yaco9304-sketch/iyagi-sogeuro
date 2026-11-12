import { getEpisode, roleFor } from './episode-registry.js';
let info = null, busy = false, error = '', draftCode = '', draftName = '', draftGroup = '';
export function classEntry({ title, feedback, escape, locked = false }) {
  const sharedCode = location.hash.match(/^#class:(\d{6})$/)?.[1];
  if (sharedCode && info && sharedCode !== info.code) info = null;
  const code = sharedCode || draftCode;
  const episode = info && getEpisode(info.episode);
  const roleName = info && roleFor(info.episode, info.role).name;
  const particle = roleName && (roleName.charCodeAt(roleName.length - 1) - 0xAC00) % 28 ? '이' : '가';
  return `${title('함께 읽는 수업', info ? episode.title : '수업 코드를 적어요')}${feedback}${error ? `<p role="alert">${escape(error)}</p>` : ''}
  ${info ? `<p>${escape(roleName)}${particle} 되어 읽어요.</p><form id="class-join" class="room-form"><label for="class-name">별명</label><input id="class-name" name="nickname" maxlength="12" required autocomplete="off" value="${escape(draftName)}"><label for="class-group">우리 모둠</label><select id="class-group" name="group" required><option value="">모둠 번호 선택</option>${info.groups.map(g => `<option value="${g.number}" ${g.open ? '' : 'disabled'} ${String(g.number) === draftGroup ? 'selected' : ''}>${g.number}모둠 · ${g.count}/4${g.open ? '' : ' · 참가 마감'}</option>`).join('')}</select><button class="story-button primary" ${busy || locked ? 'disabled' : ''}>참가</button></form>` : `<form id="class-code" class="room-form"><label for="class-code-input">수업 코드</label><input id="class-code-input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" value="${escape(code)}" required autocomplete="off"><button class="story-button primary" ${busy || locked ? 'disabled' : ''}>수업 찾기</button></form>`}
  <nav class="class-entry-footer">${info ? '<button type="button" class="story-button quiet" data-action="class-code-change">다른 수업 코드 입력</button>' : ''}<a href="#group">친구끼리 방 만들기·참가</a><a href="classroom.html">선생님 · 수업 열기</a></nav>`;
}
export function resetClassEntry() { info = null; error = ''; draftCode = ''; }
export async function handleClassSubmit(form, room, render, entered) {
  if (busy || room.busy || room.pending || room.session) return;
  const data = new FormData(form), route = location.hash;
  busy = true; error = '';
  try {
    if (form.id === 'class-code') {
      draftCode = String(data.get('code')); render();
      const value = await room.request(`/api/classes/${draftCode}/info`);
      if (location.hash === route) info = value;
    } else if (form.id === 'class-join' && info) {
      draftName = String(data.get('nickname')); draftGroup = String(data.get('group'));
      if (await room.enter('class', String(data.get('nickname')), info.code, null, undefined, Number(data.get('group')), info.activityVersion, info.writingVersion, info.rosterVersion)) { if (location.hash === route) entered(); }
    }
  } catch (e) { error = e.status ? e.message : '수업에 연결하지 못했어요. 다시 해 주세요.'; }
  finally { busy = false; if (location.hash === route) render(); }
}
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#class')) { info = null; error = ''; } });
