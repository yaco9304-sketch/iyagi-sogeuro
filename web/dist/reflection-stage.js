// Presentation state belongs to this attempt/topic; the literary record remains unchanged.
const positions = new WeakMap();
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
function button(action, text) {
  const node = element('button', 'story-button', text);
  node.type = 'button'; node.dataset.reflection = action;
  return node;
}
function dialog(title, id) {
  const node = element('dialog', 'reflection-dialog');
  node.setAttribute('aria-labelledby', id);
  const heading = element('h2', '', title);
  heading.id = id; heading.tabIndex = -1; heading.autofocus = true;
  const close = element('form', 'reflection-dialog-close'); close.method = 'dialog';
  close.append(element('button', 'story-button', '읽기로 돌아가기'));
  node.append(heading, close);
  return node;
}
export function mountReflectionStage(container, owner) {
  const sheet = container.querySelector('.palace-reflection');
  const writing = sheet?.querySelector('.experience-finish');
  const field = writing?.querySelector('textarea');
  if (!sheet || !field || sheet.dataset.reflectionMounted) return;
  sheet.dataset.reflectionMounted = 'true'; sheet.classList.add('reflection-stage');
  const key = `${owner.attempt.id}:${owner.topic}`;
  let memory = positions.get(owner);
  if (memory?.key !== key) { memory = { key, writing: false, resources: false }; positions.set(owner, memory); }
  const question = sheet.querySelector(':scope > h1');
  const workspace = sheet.querySelector('.palace-compare-workspace');
  const topics = sheet.querySelector('.palace-topics');
  const tools = sheet.querySelector('.palace-reflection-tools');
  const support = sheet.querySelector('.palace-reading-support');
  const label = sheet.querySelector(`label[for="${field.id}"]`);
  const heading = element('h1', 'reflection-heading', '작품과 내 말');
  heading.id = 'chapter-title'; heading.tabIndex = -1;
  const writeDialog = dialog(question.textContent, 'reflection-question');
  writeDialog.dataset.reflectionWriting = '';
  const focusedHeading = document.activeElement === question;
  question.replaceWith(heading);
  if (focusedHeading) heading.focus({ preventScroll: true });
  const writeLabel = label || element('label', '', '내 느낌과 그 까닭 · 말로 이야기해도 좋아요.');
  writeLabel.htmlFor = field.id;
  writeDialog.append(writeLabel, writing);
  if (support) writeDialog.append(support);
  // Rabbit's reading support predates the shared wrapper. Keep its live controls and listeners.
  if (!support) [...sheet.children].filter(node => node.matches('[data-palace="reading-support"], [data-rabbit-reading-support], [data-marked-line]')).forEach(node => writeDialog.append(node));
  const resources = dialog('다른 대목과 내 기록', 'reflection-resources-title');
  resources.dataset.reflectionResources = '';
  if (topics) resources.append(topics);
  if (tools) resources.append(tools);
  const footer = element('nav', 'reflection-footer'); footer.setAttribute('aria-label', '읽은 뒤 할 일');
  const more = button('resources', '다른 대목·다시 해 보기'); more.setAttribute('aria-haspopup', 'dialog');
  const next = button('next', '내 말과 견주기');
  const write = button('write', field.value.trim() ? '쓰던 생각 이어 쓰기' : '내 생각 남기기'); write.setAttribute('aria-haspopup', 'dialog');
  footer.append(more, next, write); sheet.append(footer, writeDialog, resources);
  const wide = window.matchMedia('(min-width: 1100px) and (min-height: 850px)');
  const sync = () => {
    const sourceOnly = !wide.matches && workspace.querySelector('[data-comparison-current]').dataset.comparisonCurrent === 'source';
    next.hidden = !sourceOnly; write.hidden = sourceOnly;
  };
  const observer = new MutationObserver(sync);
  observer.observe(workspace.querySelector('[data-comparison-current]'), { attributes: true, attributeFilter: ['data-comparison-current'] });
  wide.addEventListener('change', sync);
  owner.cleanupReflection?.();
  owner.cleanupReflection = () => { observer.disconnect(); wide.removeEventListener('change', sync); };
  next.addEventListener('click', () => { workspace.querySelector('[data-comparison-pane="experience"]').click(); workspace.querySelector('[data-comparison-panel="experience"]').focus({ preventScroll: true }); });
  const openWriting = () => { memory.writing = true; writeDialog.showModal(); };
  write.addEventListener('click', openWriting);
  more.addEventListener('click', () => { memory.resources = true; resources.showModal(); });
  writeDialog.addEventListener('close', () => { memory.writing = false; });
  resources.addEventListener('close', () => { memory.resources = false; });
  resources.addEventListener('click', event => {
    if (event.target.closest('[data-character="topic"], [data-palace="topic"]')) memory.resources = false;
  });
  field.addEventListener('input', () => { write.textContent = field.value.trim() ? '쓰던 생각 이어 쓰기' : '내 생각 남기기'; });
  sync();
  if (memory.writing) { write.hidden = false; next.hidden = true; write.focus({ preventScroll: true }); openWriting(); }
  else if (memory.resources) { more.focus({ preventScroll: true }); resources.showModal(); }
}
