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
export function bindComparison(container, owner, signal) {
  const viewport = window.visualViewport;
  const fitWriting = () => {
    if (!container.querySelector('.palace-reflection')) return;
    container.style.setProperty('--comparison-viewport-height', `${viewport?.height ?? window.innerHeight}px`);
    const field = container.querySelector('.palace-reflection textarea');
    if (field && document.activeElement === field) field.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  fitWriting();
  (viewport || window).addEventListener('resize', fitWriting, { signal });
  // Wide windows show the work beside the chosen experience (see tokki-experience.css). The pressed state
  // then names both visible columns, and the work's button does not hide the experience beside it.
  const wide = window.matchMedia('(min-width: 1080px)');
  const syncPressed = () => {
    const grid = container.querySelector('.palace-compare-grid[data-comparison-current]');
    if (!grid) return;
    const current = grid.dataset.comparisonCurrent, side = wide.matches && current === 'source' ? 'experience' : current;
    grid.dataset.comparisonWide = String(wide.matches);
    grid.parentElement.querySelectorAll('.palace-compare-switch [data-comparison-pane]').forEach(button => {
      const id = button.dataset.comparisonPane;
      button.setAttribute('aria-pressed', String(id === side || (wide.matches && id === 'source')));
    });
  };
  syncPressed();
  wide.addEventListener('change', syncPressed, { signal });
  container.addEventListener('click', event => {
    const control = event.target.closest('[data-comparison-pane]');
    if (!control || !panes.includes(control.dataset.comparisonPane)) return;
    const grid = control.closest('.palace-reflection')?.querySelector('[data-comparison-current]');
    if (!grid) return;
    if (wide.matches && control.dataset.comparisonPane === 'source') return;
    owner.comparisonPane = control.dataset.comparisonPane;
    grid.dataset.comparisonCurrent = owner.comparisonPane;
    syncPressed();
  }, {signal});
}

export function reflectionSelection(container, id) {
  const field = container.querySelector(`#${id}`);
  return field ? { start: field.selectionStart, end: field.selectionEnd } : null;
}
export function returnToReflection(container, id, selection) {
  const field = container.querySelector(`#${id}`);
  if (!field) return;
  const dialog = field.closest('dialog');
  if (dialog && !dialog.open) {
    const launch = container.querySelector('[data-reflection="write"]');
    if (launch) launch.click(); else dialog.showModal();
  }
  field.focus({ preventScroll: true });
  field.setSelectionRange(Math.min(selection?.start ?? field.value.length, field.value.length), Math.min(selection?.end ?? field.value.length, field.value.length));
  field.scrollIntoView({ block: 'center', inline: 'nearest' });
}
