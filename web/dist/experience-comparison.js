const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const experienceComparisonRoute = '#experience-compare:';
const eligible = record => record && ['tokki-experience', 'character-experience'].includes(record.kind) && record.status === 'finished';
const comparisonWork = record => ['tokki-palace', 'palace-draft-v4'].includes(record.work) ? 'tokki' : record.work;

export function perspectivePartners(current, records) {
  if (!eligible(current)) return [];
  return records.filter(record => eligible(record) && record.id !== current.id && comparisonWork(record) === comparisonWork(current) && record.role !== current.role)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function experienceComparisonHref(id, partnerId = '') {
  return experienceComparisonRoute + [id, partnerId].map(encodeURIComponent).join('/');
}

export function experienceComparisonIds(hash) {
  if (!hash.startsWith(experienceComparisonRoute)) return [];
  try { return hash.slice(experienceComparisonRoute.length).split('/').slice(0, 2).map(decodeURIComponent); }
  catch { return []; }
}

const savedAt = record => {
  const date = new Date(record.updatedAt);
  return Number.isNaN(date.valueOf()) ? '저장 시점 없음' : date.toLocaleString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};
const recordHref = record => `#experience-record:${escape(record.id)}`;

export function perspectiveComparisonEntry(record) {
  return eligible(record) ? `<p class="record-perspective-entry"><a class="story-button secondary" href="${escape(experienceComparisonHref(record.id))}">다른 인물로 쓴 기록과 함께 읽기</a></p>` : '';
}

function column(record, index, currentScript) {
  const s = record.snapshot;
  const thoughts = s.readings.filter(r => r.response.trim() || r.marked || r.thoughtChange || r.discussionChange);
  return `<section class="record-perspective-column" aria-labelledby="perspective-role-${index}">
    <header><h2 id="perspective-role-${index}" tabindex="-1">${escape(s.roleName)}의 체험 기록</h2><p>장면 · ${escape(s.title)}</p></header>
    ${thoughts.length ? thoughts.map((r, readingIndex) => `<section class="record-perspective-thought"><div class="record-perspective-reading-heading"><h3>${escape(r.title)}</h3><p class="small-note">${escape(r.label)}</p></div>
      <p class="user-text record-perspective-response">${r.response.trim() ? `이 기록에 쓴 생각 · ${escape(r.response)}` : '이 대목에 글로 남긴 생각은 없어요.'}</p>
      ${r.marked ? `<p class="user-text">${record.kind === 'tokki-experience' ? '가상 체험에서 표시한 말' : '표시한 말'} · ${escape(r.marked)}</p>` : ''}
      ${r.thoughtBasis ? `<p>생각을 비교한 기준 · ${escape(r.thoughtBasis)}</p>` : ''}
      ${r.thoughtChange ? `<p>원작을 읽고 · ${escape(r.thoughtChange)}</p>` : ''}
      ${r.discussionChange ? `<p>토의 뒤 · ${escape(r.discussionChange)}</p>` : ''}
      <details data-perspective-detail="source-${index}-${readingIndex}"><summary>${r.label.includes('줄거리') ? '그때 읽은 원작 줄거리 펼치기' : '그때 읽은 원작 대목 펼치기'}</summary><blockquote class="user-text">${escape(r.text)}</blockquote></details></section>`).join('') : '<p>글이나 표시로 남긴 생각이 없어요.</p>'}
    <p class="small-note record-perspective-saved">마지막 저장 · ${escape(savedAt(record))}${currentScript ? '' : '<br>이전 원고 · 당시 문장으로 읽어요.'}</p>
    <details class="record-perspective-dialogue" data-perspective-detail="dialogue-${index}"><summary>${escape(s.roleName)}의 말과 대답 · 가상 체험</summary>${s.lines.length ? `<ol class="experience-transcript">${s.lines.map(line => `<li class="user-text">${line.label ? `<strong>${escape(line.label)}</strong> · ` : ''}${escape(line.text)}</li>`).join('')}</ol>` : '<p>남아 있는 대화가 없어요.</p>'}${s.ending ? `<p class="user-text">${escape(s.ending)}</p>` : ''}</details>
    <a class="story-button secondary" href="${recordHref(record)}">${escape(s.roleName)} 기록 전체 보기</a>
  </section>`;
}

export function experienceComparisonMarkup(records, ids, isCurrentScript = () => false) {
  const current = records.find(r => r.id === ids[0]);
  if (!eligible(current)) return '<h1 id="chapter-title" tabindex="-1">함께 읽을 기록이 없어요</h1><p>이 기록은 없거나 아직 활동을 마치지 않았어요.</p><a class="story-button" href="#records">기록 목록</a>';
  const partners = perspectivePartners(current, records);
  const partner = partners.find(r => r.id === ids[1]);
  const missing = ids[1] && !partner;
  return `<article class="record-perspectives"><header class="chapter-header"><p class="chapter-eyebrow">읽기 전용 · ${escape(current.snapshot.workTitle)}</p><h1 id="chapter-title" tabindex="-1">두 인물의 기록 함께 읽기</h1><p>각 기록의 장면을 먼저 확인해요. 서로 다른 때의 이야기일 수 있어요.</p></header>
    ${partners.length ? `${partner ? '<details class="record-perspective-picker" data-perspective-detail="picker"><summary>함께 읽을 기록 바꾸기</summary>' : ''}<form id="experience-comparison-picker" data-current="${escape(current.id)}"><label for="perspective-partner">${escape(current.snapshot.roleName)} 기록과 함께 읽을 기록</label><div class="record-perspective-controls"><select id="perspective-partner" name="partner" required><option value="">다른 인물의 기록 고르기</option>${partners.map(r => `<option value="${escape(r.id)}"${partner?.id === r.id ? ' selected' : ''}>${escape(r.snapshot.roleName)} · ${escape(r.snapshot.title)} · ${escape(savedAt(r))}</option>`).join('')}</select><button class="story-button primary" type="submit">함께 읽기</button></div></form>${partner ? '</details>' : ''}` : '<p>이 작품에서 다른 인물로 마친 기록이 아직 없어요.</p>'}
    ${missing ? '<p role="status">고른 기록을 함께 읽을 수 없어요. 남아 있는 기록에서 다시 골라 주세요.</p>' : ''}
    ${partner ? `<div class="record-perspective-guide"><p class="record-perspective-question">두 기록에서 인물을 바라보는 생각과 그 까닭은 어떻게 다른가요?</p><div class="record-perspective-jumps" role="group" aria-label="인물 기록으로 이동">${[current, partner].map((r, i) => `<button type="button" class="story-button secondary" data-action="perspective-jump" data-column="${i + 1}" aria-controls="perspective-role-${i + 1}">${escape(r.snapshot.roleName)}의 생각 보기</button>`).join('')}</div></div><div class="record-perspective-pair">${column(current, 1, isCurrentScript(current))}${column(partner, 2, isCurrentScript(partner))}</div>` : ''}
    <p class="small-note">이 기기에 남은 기록이에요. 같은 기기를 쓴 다른 사람의 기록일 수 있어요.</p><nav class="chapter-actions" aria-label="기록으로 돌아가기"><a class="story-button secondary" href="${recordHref(current)}">${escape(current.snapshot.roleName)} 기록으로</a><a class="story-button secondary" href="#records">기록 목록</a></nav>
  </article>`;
}
