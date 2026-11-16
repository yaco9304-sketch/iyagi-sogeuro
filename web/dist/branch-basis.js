import { editorialText } from './editorial-copy.js';
import { gildongLinkedBasis, gildongLinkedBasisV2 } from './gildong-linked-basis-data.js';
import { contentDigest } from './content-digest.js';
import { gildongBranchBasis } from './gildong-branch-basis-data.js';
const escape = value => editorialText(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function branchBasisFor(work, attempt, basis = [gildongLinkedBasisV2,gildongLinkedBasis,gildongBranchBasis].find(b=>b.version===work.version) || gildongBranchBasis) {
  if (work.episode !== basis.episode || work.role !== basis.role || work.version !== basis.version) return null;
  if (contentDigest(work) !== basis.workDigest || attempt.version !== work.version) return { status: 'stale', entries: [] };
  const entries = [];
  for (const [index, item] of attempt.state.history.entries()) {
    const candidates = basis.entries.filter(entry => entry.node === item.node && entry.action === item.action);
    const previous = attempt.state.history.slice(0, index).reverse().find(prior => candidates.some(entry => entry.after === prior.action));
    const entry = candidates.find(candidate => candidate.after === (previous?.action || null));
    if (!entry || entry.snapshot.reply.text !== item.response || entry.snapshot.reply.speaker !== item.speaker) return { status: 'stale', entries: [] };
    entries.push(entry);
  }
  const ending = attempt.state.place === 'ended' ? basis.endings[attempt.state.end] : null;
  if (attempt.state.place === 'ended' && !ending) return { status: 'stale', entries: [] };
  return { status: 'draft-with-source-links', basis, entries, ending };
}

export function branchBasisMarkup(work, attempt) {
  const result = branchBasisFor(work, attempt);
  if (!result) return '';
  if (result.status === 'stale') return '<p data-branch-basis-stale>현재 원고와 제작 근거를 다시 대조하고 있어요.</p>';
  const { basis, entries, ending } = result;
  const paragraph = (label, value) => `<p><strong>${label}</strong> ${escape(value)}</p>`;
  const anchors = ids => ids.map(id => {
    const anchor = basis.anchors[id];
    return `<li>${escape(anchor.fact)}</li>`;
  }).join('');
  return `<details data-branch-basis><summary>갈래를 만든 근거 · 교사용 참고(문학 검수 전 초안)</summary><p>선생님과 어른이 확인하는 제작 기록이에요. 원작의 사실과 가정한 반응을 나누어 적었으며 아직 문학 검수 전인 초안이에요.</p><ol>${entries.map(entry => `<li data-branch-basis-id="${escape(entry.id)}">${paragraph('바꾼 행동', entry.change)}<ul>${anchors(entry.anchors)}</ul>${paragraph('반응을 구성한 이유', entry.reason)}${paragraph('유지한 조건', entry.preserve)}${paragraph('해석의 한계', entry.limit)}${paragraph('원작으로 돌아갈 질문', entry.question)}</li>`).join('')}</ol>${ending ? `<h3>이 만남의 마무리</h3>${paragraph('구성 이유', ending.reason)}${paragraph('한계', ending.limit)}` : ''}<h3>참고한 설계 원칙</h3><ul>${basis.principles.map(p => `<li><a href="${escape(p.url)}" target="_blank" rel="noopener noreferrer">${escape(p.label)}</a></li>`).join('')}</ul><p>교육 활동과 서사 구성에 참고한 자료예요. 개별 가상 반응이나 이 프로그램의 학습 효과가 입증되었다는 뜻은 아니에요.</p></details>`;
}
