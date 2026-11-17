const panes = ['source', 'experience', 'friends'];
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function comparisonView(source, experience, selected = 'source', { friends = '', sourceNote = '', experienceNote = '' } = {}) {
  const available = friends ? panes : panes.slice(0, 2);
  const pane = available.includes(selected) ? selected : 'source';
  const labels = { source: '작품에서', experience: '내 체험에서', friends: '친구의 체험' };
  const notes = { source: sourceNote, experience: experienceNote };
  const content = { source, experience, friends };
  return `<div class="palace-compare-workspace"><nav class="palace-compare-switch" aria-label="비교할 자료">${available.map(id => `<button type="button" class="story-button quiet" data-comparison-pane="${id}" aria-pressed="${pane === id}">${labels[id]}${notes[id] ? `<small>${escape(notes[id])}</small>` : ''}</button>`).join('')}</nav><div class="palace-compare-grid" data-comparison-current="${pane}">${available.map(id => `<div data-comparison-panel="${id}" role="region" aria-label="${labels[id]} 읽기" tabindex="0">${content[id]}</div>`).join('')}</div></div>`;
}
