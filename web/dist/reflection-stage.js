import { syncSaveStatus } from './experience-records.js';
import { reflectionWritingHint } from './reading-support.js';
import { readingRoute } from './work-reading-route.js';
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
  const header = element('header', 'reflection-dialog-header');
  header.append(heading, close);
  node.append(header);
  return node;
}
function reference(panel, title, decorate) {
  const section = element('details', 'reflection-reference');
  section.open = window.matchMedia('(min-width: 851px)').matches;
  section.append(element('summary', '', title));
  const copy = panel.cloneNode(true);
  copy.querySelectorAll('button, input, textarea, select, dialog, nav, form').forEach(node => node.remove());
  const blocks = [...copy.querySelectorAll('[data-source-block]')].map(node => ({ node, block: Number(node.dataset.sourceBlock) }));
  for (const node of [copy, ...copy.querySelectorAll('*')]) {
    for (const attribute of [...node.attributes]) {
      if (attribute.name !== 'class') node.removeAttribute(attribute.name);
    }
  }
  copy.className = 'reflection-reference-text';
  decorate?.(blocks);
  section.append(copy);
  return section;
}
export function mountReflectionStage(container, owner) {
  const sheet = container.querySelector('.palace-reflection');
  const writing = sheet?.querySelector('.experience-finish');
  const field = writing?.querySelector('textarea');
  if (!sheet || !field) {
    owner.cleanupReflection?.();
    owner.cleanupReflection = null;
    return;
  }
  if (sheet.dataset.reflectionMounted) return;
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
  const heading = element('h1', 'reflection-heading', question.textContent);
  heading.id = 'chapter-title'; heading.tabIndex = -1;
  const writeDialog = dialog('작품을 보며 내 생각 쓰기', 'reflection-question');
  writeDialog.dataset.reflectionWriting = '';
  const focusedHeading = document.activeElement === question;
  question.replaceWith(heading);
  if (focusedHeading) heading.focus({ preventScroll: true });
  const writeLabel = label || element('label', '', '내 느낌과 그 까닭 · 말로 이야기해도 좋아요.');
  writeLabel.htmlFor = field.id;
  const columns = element('div', 'reflection-writing-columns');
  const references = element('aside', 'reflection-references');
  references.setAttribute('aria-label', '글을 쓸 때 참고할 대목');
  const editor = element('section', 'reflection-editor');
  const writingQuestion = element('p', 'reflection-writing-question', question.textContent);
  writingQuestion.id = 'reflection-writing-focus';
  const writingHint = element('p', 'reflection-mark-help', reflectionWritingHint(Boolean(sheet.querySelector('.first-reading-memory'))));
  writingHint.id = 'reflection-writing-hint';
  field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), writingQuestion.id, writingHint.id].filter(Boolean).join(' '));
  editor.append(writingQuestion, writingHint);
  const sourceMarkEnabled = support && typeof owner.markSourceLine === 'function';
  let updateMarkedLine;
  let thoughtSection;
  if (sourceMarkEnabled) {
    const prompt = element('p', 'reflection-evidence-prompt', '어느 말 때문에 그렇게 생각했나요?');
    const selected = element('div', 'reflection-selected-line');
    selected.setAttribute('role', 'status');
    const clear = button('clear-source-mark', '표시 지우기');
    const update = () => {
      const marked = owner.selectedReadingMark();
      selected.replaceChildren(marked
        ? element('p', '', `${owner.markNotice ? owner.markNotice + ' ' : ''}${marked.label} · ${marked.text}`)
        : element('p', '', '작품 대목에서 ‘이 말 짚기’를 눌러 보세요.'));
      owner.syncReadingMarkControls(support);
      clear.hidden = !marked;
      references.querySelectorAll('[data-source-mark]').forEach(control => {
        const pressed = marked?.page === Number(control.dataset.markPage) && marked?.block === Number(control.dataset.markBlock);
        control.setAttribute('aria-pressed', String(pressed));
        control.textContent = pressed ? '짚은 말' : '이 말 짚기';
      });
    };
    updateMarkedLine = update;
    clear.addEventListener('click', () => {
      owner.markSourceLine(null); update(); syncSaveStatus(sheet, owner.store); field.focus();
    });
    const findSource = button('find-source', '작품 대목 펼쳐 짚기');
    findSource.addEventListener('click', () => {
      const source = references.querySelector('.reflection-reference');
      source.open = true;
      source.querySelector('[data-source-mark]')?.focus();
    });
    editor.append(prompt, findSource, element('p', 'reflection-mark-help', '표시는 한 곳만 남겨요. 다른 말을 짚으면 바뀌어요.'), selected, clear);
    support.querySelector(':scope > [data-marked-line]')?.remove();
    const choices = support.querySelector(':scope > details > fieldset');
    if (choices) {
      thoughtSection = element('section', 'reflection-thought-change');
      choices.querySelector('legend').textContent = owner.reflectionLegend();
      thoughtSection.append(choices);
      support.querySelector(':scope > details')?.remove();
    }
    support.querySelector('[data-character="reading-support"], [data-palace="reading-support"]').textContent = '체험의 말·읽기 도움';
    update();
  } else if (support) editor.append(support);
  // Rabbit's reading support predates the shared wrapper. Keep its live controls and listeners.
  if (!support) [...sheet.children].filter(node => node.matches('[data-palace="reading-support"], [data-rabbit-reading-support], [data-marked-line]')).forEach(node => editor.append(node));
  editor.append(writeLabel, writing);
  if (thoughtSection) writing.insertBefore(thoughtSection, writing.querySelector('[data-record-action="finish-activity"]'));
  columns.append(references, editor);
  writeDialog.append(columns);
  const resources = dialog('다른 대목과 내 기록', 'reflection-resources-title');
  resources.dataset.reflectionResources = '';
  if (topics) resources.append(topics);
  if (sourceMarkEnabled) resources.append(support);
  if (tools) resources.append(tools);
  resources.insertAdjacentHTML('beforeend', readingRoute(owner.work?.episode || 'palace-draft-v4'));
  const footer = element('nav', 'reflection-footer'); footer.setAttribute('aria-label', '읽은 뒤 할 일');
  const more = button('resources', '다른 대목·다시 해 보기'); more.setAttribute('aria-haspopup', 'dialog');
  const next = button('next', '내 말과 비교하기');
  const write = button('write', field.value.trim() ? '쓰던 생각 이어 쓰기' : '내 생각 남기기'); write.setAttribute('aria-haspopup', 'dialog');
  footer.append(more, next, write); sheet.append(footer, writeDialog, resources);
  const retryComparison = tools?.querySelector('.palace-retry-comparison');
  if (retryComparison) {
    const compare = button('retry-comparison', '바꾼 선택 비교하기');
    compare.setAttribute('aria-haspopup', 'dialog');
    const retryDialog = dialog('같은 상황에서 바꾼 선택', 'reflection-retry-title');
    retryDialog.dataset.reflectionRetry = '';
    const originalParent = retryComparison.parentNode, originalNext = retryComparison.nextSibling;
    let wasOpen = false;
    compare.addEventListener('click', () => {
      wasOpen = retryComparison.open;
      retryComparison.open = true;
      retryDialog.append(retryComparison);
      retryDialog.showModal();
    });
    retryDialog.addEventListener('close', () => {
      retryComparison.open = wasOpen;
      originalParent.insertBefore(retryComparison, originalNext);
    });
    footer.insertBefore(compare, next);
    sheet.append(retryDialog);
  }
  const stacked = window.matchMedia('(max-width: 850px)');
  const syncColumns = () => {
    const before = stacked.matches ? null : editor;
    if (references.nextElementSibling === before) return;
    const focused = references.contains(document.activeElement) ? document.activeElement : null;
    if (typeof columns.moveBefore === 'function') columns.moveBefore(references, before);
    else {
      columns.insertBefore(references, before);
      focused?.focus({ preventScroll: true });
    }
  };
  syncColumns();
  stacked.addEventListener('change', syncColumns);
  const wide = window.matchMedia('(min-width: 1080px)');
  const sync = () => {
    const sourceOnly = !wide.matches && workspace.querySelector('[data-comparison-current]').dataset.comparisonCurrent === 'source';
    next.hidden = !sourceOnly; write.hidden = sourceOnly;
  };
  const observer = new MutationObserver(sync);
  observer.observe(workspace.querySelector('[data-comparison-current]'), { attributes: true, attributeFilter: ['data-comparison-current'] });
  wide.addEventListener('change', sync);
  owner.cleanupReflection?.();
  owner.cleanupReflection = () => { observer.disconnect(); wide.removeEventListener('change', sync); stacked.removeEventListener('change', syncColumns); };
  next.addEventListener('click', () => { workspace.querySelector('[data-comparison-pane="experience"]').click(); workspace.querySelector('[data-comparison-panel="experience"]').focus({ preventScroll: true }); });
  const openWriting = () => {
    const sourcePanel = workspace.querySelector('[data-comparison-panel="source"]');
    const source = reference(sourcePanel, '지금 읽은 작품 대목', sourceMarkEnabled ? blocks => {
      blocks.forEach(({ node, block }) => {
        node.id = `reflection-source-block-${block}`;
        const pick = button('mark-source-line', '이 말 짚기');
        pick.dataset.sourceMark = '';
        pick.dataset.markPage = String(owner.sourcePage);
        pick.dataset.markBlock = String(block);
        pick.setAttribute('aria-describedby', node.id);
        pick.addEventListener('click', () => {
          if (!owner.markSourceLine({ page: Number(pick.dataset.markPage), block })) return;
          updateMarkedLine(); syncSaveStatus(sheet, owner.store);
        });
        node.after(pick);
      });
    } : undefined);
    if (memory.sourceOpen !== undefined) source.open = memory.sourceOpen;
    source.addEventListener('toggle', () => { if (source.isConnected) memory.sourceOpen = source.open; });
    const turns = element('nav', 'reflection-reference-turns');
    turns.setAttribute('aria-label', '쓰면서 원작 쪽 넘기기');
    sourcePanel.querySelectorAll('[data-character="source-prev"], [data-character="source-next"], [data-palace="source-prev"], [data-palace="source-next"]').forEach(original => {
      const action = original.dataset.character || original.dataset.palace;
      const turn = button(action, original.textContent);
      turn.disabled = original.disabled;
      turn.addEventListener('click', () => {
        memory.sourceOpen = true;
        memory.referenceTurn = action;
        original.click();
      });
      turns.append(turn);
    });
    if (turns.childElementCount) source.append(turns);
    references.replaceChildren(source, reference(workspace.querySelector('[data-comparison-panel="experience"]'), '내 체험에서 한 말'));
    const firstThought = sheet.querySelector('.first-reading-memory');
    if (firstThought) references.prepend(firstThought.cloneNode(true));
    updateMarkedLine?.();
    memory.writing = true;
    writeDialog.showModal();
    if (memory.referenceTurn) {
      const turn = turns.querySelector(`[data-reflection="${memory.referenceTurn}"]:not(:disabled)`) || turns.querySelector('button:not(:disabled)');
      turn?.focus();
      memory.referenceTurn = null;
    }
  };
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
