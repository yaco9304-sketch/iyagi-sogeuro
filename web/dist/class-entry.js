import { getEpisode, roleFor } from './episode-registry.js';
let info = null, busy = false, error = '', draftCode = '', draftName = '', draftGroup = '';
let recoveryRoom = '', recoveryCode = '';
export function classEntry({ title, feedback, escape, locked = false }) {
  if (location.hash === '#class-recover') return `${title('함께 읽는 수업', '내 자리로 돌아가요')}${feedback}${error ? `<p role="alert">${escape(error)}</p>` : ''}
    <p id="class-recovery-help">선생님께 방 코드와 복구코드를 받아 적어요. 복구코드는 받은 뒤 5분 안에 사용해요.</p>
    <form id="class-recover" class="room-form" method="post" aria-describedby="class-recovery-help">
      <label for="class-recovery-room">선생님이 알려 준 방 코드 · 6자리</label><input id="class-recovery-room" name="room" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off" value="${escape(recoveryRoom)}">
      <label for="class-recovery-code">복구코드 · 6자리</label><input id="class-recovery-code" name="recovery" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off" value="${escape(recoveryCode)}">
      <button type="submit" class="story-button primary" ${busy || locked ? 'disabled' : ''}>내 자리로 이어하기</button>
    </form><p class="small-note">다른 기기에서는 고른 행동과 제출한 글을 확인할 수 있어요. 이전 기기에만 쓴 초안은 옮겨지지 않아요.</p>
    <nav class="class-entry-footer"><a href="#class">처음 수업에 참가하기</a></nav><p class="class-entry-teacher"><a href="teacher.html">선생님 수업 관리</a></p>`;
  const sharedCode = location.hash.match(/^#class:(\d{6})$/)?.[1];
  if (sharedCode && info && sharedCode !== info.code) info = null;
  const code = sharedCode || draftCode;
  const episode = info && getEpisode(info.episode);
  const roleName = info && roleFor(info.episode, info.role).name;
  const particle = roleName && (roleName.charCodeAt(roleName.length - 1) - 0xAC00) % 28 ? '이' : '가';
  return `${title('함께 읽는 수업', info ? episode.title : '우리 수업에 들어가기')}${feedback}${error ? `<p role="alert">${escape(error)}</p>` : ''}
  ${info ? `<p>${info.activityVersion === 'ensemble-v1' ? '모둠 친구와 서로 다른 인물을 맡아요.' : `${escape(roleName)}${particle} 되어 읽어요.`}</p><form id="class-join" class="room-form"><label for="class-name">별명</label><input id="class-name" name="nickname" maxlength="12" required autocomplete="off" value="${escape(draftName)}"><label for="class-group">우리 모둠</label><select id="class-group" name="group" required><option value="">모둠 번호 선택</option>${info.groups.map(g => `<option value="${g.number}" ${g.open ? '' : 'disabled'} ${String(g.number) === draftGroup ? 'selected' : ''}>${g.number}모둠 · ${g.count}/4${g.open ? '' : ' · 참가 마감'}</option>`).join('')}</select><button class="story-button primary" ${busy || locked ? 'disabled' : ''}>참가</button></form>` : `<p class="class-entry-instruction">선생님이 알려 준 숫자 6자리를 입력해요.</p><form id="class-code" class="room-form"><label for="class-code-input">수업 코드</label><input id="class-code-input" name="code" placeholder="000000" aria-label="수업 코드 6자리" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" value="${escape(code)}" required autocomplete="off"><button class="story-button primary" ${busy || locked ? 'disabled' : ''}>수업 찾기 →</button></form>`}
  <nav class="class-entry-footer">${info ? '<button type="button" class="story-button quiet" data-action="class-code-change">다른 수업 코드 입력</button>' : ''}<a href="#class-recover">복구코드로 이어하기</a><a href="#group">친구끼리 방 만들기·참가</a></nav><p class="class-entry-teacher"><a href="teacher.html">선생님 수업 관리</a></p>`;
}
export function resetClassEntry() { info = null; error = ''; draftCode = ''; }
export async function handleClassSubmit(form, room, render, entered) {
  if (busy || room.busy || room.pending || room.session) return;
  const data = new FormData(form), route = location.hash;
  busy = true; error = '';
  try {
    if (form.id === 'class-recover') {
      recoveryRoom = String(data.get('room')); recoveryCode = String(data.get('recovery')); render();
      if (await room.recover(recoveryRoom, recoveryCode)) {
        recoveryRoom = ''; recoveryCode = '';
        if (location.hash === route) entered();
      }
    } else if (form.id === 'class-code') {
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
window.addEventListener('hashchange', () => {
  if (location.hash !== '#class-recover') { recoveryRoom = ''; recoveryCode = ''; }
  if (!location.hash.startsWith('#class')) { info = null; error = ''; }
});
