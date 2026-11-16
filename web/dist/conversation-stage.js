// Transient reading position never changes an attempt, edition, or saved student writing.
const positions = new WeakMap();
const sceneComposition = {
  'assets/scenes/gildong-father-pov-v2.webp': 'portrait-dialogue',
  'assets/scenes/gildong-mother-pov-v1.webp': 'portrait-dialogue',
  'assets/scenes/prince-depart-v1.webp': 'left',
  'assets/scenes/emperor-report-v1.webp': 'below-faces',
  'assets/scenes/emperor-check-v1.webp': 'below-faces',
};
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
function control(action, label) {
  const node = element('button', 'story-button', label);
  node.type = 'button'; node.dataset.conversation = action;
  return node;
}
export function mountConversationStage(container, owner) {
  const sheet = container.querySelector('.palace-sheet');
  const page = sheet?.dataset.characterPage || sheet?.dataset.palacePage;
  container.classList.toggle('conversation-experience', ['opening', 'play', 'ending'].includes(page));
  if (!['opening', 'play', 'ending'].includes(page) || sheet.dataset.conversationMounted) return;
  const opening = page === 'opening';
  const art = sheet.querySelector(opening ? '.palace-scene-spread > figure' : '.palace-performance > figure');
  if (!art) return;
  sheet.dataset.conversationMounted = 'true';
  const character = Boolean(sheet.dataset.characterPage);
  const reply = sheet.querySelector('.palace-dialogue');
  const own = sheet.querySelector('.palace-my-line');
  const tools = sheet.querySelector('.palace-tools');
  const role = owner.work?.roleName || '토끼';
  const key = `${owner.attempt.id}:${owner.attempt.state.revision}:${page}`;
  let memory = positions.get(owner);
  if (memory?.key !== key) {
    memory = { key, index: 0 };
    positions.set(owner, memory);
  }
  const frames = [];
  const add = node => { if (node?.textContent.trim()) frames.push(node); };
  const openingCopy = sheet.querySelector('.palace-scene-copy');
  if (opening) {
    const introduction = element('div', 'conversation-introduction');
    introduction.append(...[...openingCopy.children].filter(node => node.tagName === 'P'));
    add(introduction);
  } else {
    const observation = sheet.querySelector('#character-scene-observation');
    if (character && !owner.attempt.state.history.length) add(observation);
    add(sheet.querySelector('.character-transition'));
    [...(reply?.children || [])].filter(node => !node.classList.contains('character-response-cue')).forEach(add);
    if (character && owner.attempt.state.history.length) add(observation);
    add(art.querySelector('figcaption'));
  }
  const actionArea = element('section', 'conversation-actions');
  actionArea.setAttribute('aria-label', '내 차례');
  actionArea.append(element('p', 'conversation-turn', opening ? '이야기 속으로' : `내 차례 · 나, ${role}`));
  if (opening) {
    [...openingCopy.querySelectorAll('button')].forEach(node => actionArea.append(node));
  } else {
    [...sheet.querySelector('.palace-reply').children].filter(node => node !== reply && !(node.classList.contains('palace-write-note') && node.textContent.trim() === '고른 뜻에 따른 장면')).forEach(node => actionArea.append(node));
  }
  const form = actionArea.querySelector('form.palace-choices');
  const composer = actionArea.querySelector('.palace-composer');
  const fieldset = form?.querySelector('fieldset');
  const preview = form?.querySelector('.palace-speech');
  const answerActions = form?.querySelector('.palace-answer-actions');
  if (preview) preview.hidden = true;
  fieldset?.querySelectorAll('[data-choice-speech]').forEach(node => { node.textContent = node.dataset.choiceSpeech; });
  const meaningChoices = composer?.querySelector('.palace-choices');
  if (meaningChoices) {
    const details = element('details', 'conversation-meaning');
    details.append(element('summary', '', '내가 고른 뜻 정하기'));
    meaningChoices.before(details); details.append(meaningChoices);
  }
  const stage = element('div', 'conversation-stage');
  stage.dataset.composition = sceneComposition[art.querySelector('img')?.getAttribute('src')] || 'right';
  const separateChoices = art.querySelector('img')?.getAttribute('src') === 'assets/scenes/gildong-mother-pov-v1.webp';
  if (separateChoices) stage.dataset.choicePresentation = 'dialog';
  const backdrop = element('div', 'conversation-art'); backdrop.append(art);
  const currentNode = owner.work?.nodes?.[owner.attempt.state.node];
  const previousTurn = owner.attempt.state.history.at(-1);
  let previousArt;
  if (currentNode?.sceneChangeAfterReply && previousTurn && previousTurn.node !== owner.attempt.state.node && owner.image) {
    const previousNode = owner.work.nodes[previousTurn.node];
    const holder = document.createElement('div');
    holder.innerHTML = owner.image(previousNode.image || owner.work.art, 'play');
    previousArt = holder.firstElementChild;
  }

  const heading = sheet.querySelector('#chapter-title');
  const status = sheet.querySelector('.palace-status') || sheet.querySelector('.palace-kicker');
  const headingRow = element('header', 'conversation-heading');
  const headingText = element('div', 'conversation-title');
  if (status) headingText.append(status);
  if (heading) headingText.append(heading);
  headingRow.append(headingText);
  const other = element('section', 'conversation-other'); other.setAttribute('aria-label', '상대의 말');
  const speaker = owner.attempt.state.last?.speaker || owner.work?.nodes?.[owner.attempt.state.node]?.line?.speaker;
  const presentation = owner.work?.speakerPresentation?.[speaker];
  let speakerPortrait;
  if (presentation?.position === 'outside') {
    other.dataset.offscreen = 'true';
    speakerPortrait = element('img', 'conversation-speaker-portrait');
    speakerPortrait.src = presentation.src; speakerPortrait.alt = '';
    speakerPortrait.width = 52; speakerPortrait.height = 52;
  }
  const narration = element('section', 'conversation-narration'); narration.setAttribute('aria-label', '지금 내 앞의 상황');
  const mine = element('section', 'conversation-mine'); mine.setAttribute('aria-label', previousTurn?.kind === 'action' ? '내가 한 행동' : '내가 보낸 말');
  if (own) {
    const label = element('span', 'conversation-self-name', previousTurn?.kind === 'action' ? '내 행동' : `나 · ${role}`);
    const speech = element('p', 'palace-spoken', previousTurn?.speech || own.querySelector('.palace-spoken')?.textContent || '');
    mine.append(label, speech);
  }
  const next = control('next', '계속 읽기 →');
  const previous = control('previous', '← 앞의 말');
  const navigation = element('nav', 'conversation-navigation');
  navigation.setAttribute('aria-label', '대화 읽기'); navigation.append(next);
  headingRow.append(previous);
  const reading = element('div', 'conversation-reading'); reading.append(mine, other, narration);
  const lower = element('div', 'conversation-lower'); lower.append(reading, actionArea, navigation);
  stage.append(backdrop, headingRow, lower);
  // Keep save notices and native dialogs; original listeners remain on the sheet.
  const notices = [...sheet.children].filter(node => node.matches('[data-save-status], .experience-save-status, .experience-save-warning'));
  const extraTools = [...sheet.querySelectorAll('[data-conversation-extra]')];
  const dialogs = [...sheet.querySelectorAll('dialog')].filter(node => !tools?.contains(node));
  sheet.replaceChildren(...notices, stage, ...dialogs);
  const footer = element('nav', 'conversation-footer');
  footer.setAttribute('aria-label', '대화 다시 보기');
  headingRow.insertBefore(footer, previous);
  footer.prepend(previous); footer.append(...extraTools);
  let choiceLaunch, choiceDialog;
  if (separateChoices && form && !composer) {
    choiceLaunch = control('choose', '내 말 고르기');
    choiceLaunch.setAttribute('aria-haspopup', 'dialog');
    actionArea.before(choiceLaunch);
    choiceDialog = element('dialog', 'conversation-choice-dialog');
    choiceDialog.setAttribute('aria-label', '내 말 고르기');
    const close = control('close-choices', '장면으로 돌아가기');
    close.autofocus = true;
    choiceDialog.append(close, actionArea); sheet.append(choiceDialog);
    choiceLaunch.addEventListener('click', () => {
      memory.choicesOpen = true;
      choiceDialog.showModal();
    });
    close.addEventListener('click', () => choiceDialog.close());
    choiceDialog.addEventListener('close', () => {
      if (choiceDialog.isConnected) memory.choicesOpen = false;
    });
  }
  let ownLaunch;
  if (own) {
    const ownLabel = previousTurn?.kind === 'action' ? '방금 내가 한 행동' : '방금 내가 한 말';
    ownLaunch = control('own-line', `${ownLabel} 보기`);
    ownLaunch.setAttribute('aria-haspopup', 'dialog');
    const dialog = element('dialog', 'conversation-tools-dialog conversation-own-dialog');
    dialog.setAttribute('aria-label', ownLabel);
    const close = control('close-own', '닫기');
    dialog.append(close, ...[...mine.children].map(node => node.cloneNode(true)));
    sheet.append(dialog); footer.append(ownLaunch);
    ownLaunch.addEventListener('click', () => { dialog.showModal(); close.focus(); });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => ownLaunch.focus());
  }
  if (composer) {
    const dialog = element('dialog', 'conversation-writing-dialog');
    dialog.setAttribute('aria-label', '내 말로 고쳐 쓰기');
    dialog.append(actionArea); sheet.append(dialog);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      composer.querySelector('[data-character="cancel"], [data-palace="cancel-draft"]').click();
    });
    dialog.showModal();
  }
  if (tools) {
    const launch = control('tools', '장면·지난 대화'); launch.classList.add('conversation-tools-button');
    launch.setAttribute('aria-haspopup', 'dialog');
    const dialog = element('dialog', 'conversation-tools-dialog'); dialog.setAttribute('aria-label', '장면과 지난 대화');
    const close = control('close-tools', '닫기'); dialog.append(close, tools); footer.append(launch); sheet.append(dialog);
    launch.addEventListener('click', () => { dialog.showModal(); close.focus(); });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => launch.focus());
  }
  const lastIndex = Math.max(0, frames.length - 1);
  if (owner.selected || owner.editing) memory.index = lastIndex;
  memory.index = Math.min(memory.index, lastIndex);
  function draw(focus = false) {
    const choosing = memory.index === lastIndex;
    const current = frames[memory.index];
    const spoken = current?.classList.contains('palace-utterance') ? current : null;
    if (previousArt) {
      const frameArt = spoken ? previousArt : art;
      backdrop.replaceChildren(frameArt);
      stage.dataset.composition = sceneComposition[frameArt.querySelector('img')?.getAttribute('src')] || 'right';
    }

    other.replaceChildren(...(spoken ? [...(speakerPortrait ? [speakerPortrait] : []), spoken] : []));
    narration.replaceChildren(...(current && current !== spoken ? [current] : []));
    other.hidden = !spoken;
    narration.hidden = !current || current === spoken;
    mine.hidden = !own || (memory.index !== 0 && current !== spoken);
    if (ownLaunch) ownLaunch.hidden = !mine.hidden;
    actionArea.hidden = !choosing;
    if (choiceLaunch) choiceLaunch.hidden = !choosing;
    next.hidden = choosing;
    previous.hidden = memory.index === 0;
    navigation.hidden = next.hidden;
    if (fieldset) {
      fieldset.hidden = false;
      if (preview) preview.hidden = true;
      if (answerActions) answerActions.hidden = false;
    }
    stage.dataset.step = choosing ? 'act' : 'read'; stage.dataset.opening = String(opening);
    sheet.dataset.conversationEditing = String(Boolean(composer));
    if (focus) {
      const target = !mine.hidden ? mine : current || actionArea;
      target.tabIndex = -1; target.focus({ preventScroll: true });
    }
  }
  next.addEventListener('click', () => { memory.index = Math.min(lastIndex, memory.index + 1); draw(true); });
  previous.addEventListener('click', () => { memory.index = Math.max(0, memory.index - 1); draw(true); });
  // Native radio focus stays on the chosen sentence; choosing never sends it.
  sheet.addEventListener('change', event => {
    if (!['character-action', 'palace-action'].includes(event.target.name) || composer) return;
    draw();
  });
  draw(!composer);
  if (choiceDialog && memory.choicesOpen && memory.index === lastIndex) choiceDialog.showModal();
  if (composer) composer.querySelector('textarea')?.focus();
}
