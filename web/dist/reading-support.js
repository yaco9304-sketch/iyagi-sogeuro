export const thoughtChanges = { same: '생각이 그대로예요', clearer: '생각은 같고, 까닭이 더 분명해졌어요', changed: '생각이 달라졌어요' };
export const discussionChanges = { same: '처음 생각 그대로예요', clearer: '생각은 같고, 까닭이 더 분명해졌어요', changed: '생각을 바꾸었어요' };

export function markedPassageLine(passage, mark) {
  if (!mark || !Number.isInteger(mark.page) || !Number.isInteger(mark.block)) return null;
  const block = passage.pages?.[mark.page]?.[mark.block];
  if (!block || !['speech', 'narration'].includes(block.kind)) return null;
  return { page: mark.page, block: mark.block, text: block.speaker ? `${block.speaker}: ${block.text}` : block.text };
}

export function markedConversationLine(work, attempt, mark) {
  if (!Number.isInteger(mark?.turn) || mark.turn < 0 || !['said', 'heard'].includes(mark.part)) return null;
  const item = attempt.state.history[mark.turn];
  if (!item) return null;
  return { turn: mark.turn, part: mark.part, text: mark.part === 'said' ? `나: ${item.speech}` : `${work.speakers[item.speaker]}: ${item.response}` };
}

export function readingMark(work, attempt, passage, mark) {
  return mark?.turn === undefined ? markedPassageLine(passage, mark) : markedConversationLine(work, attempt, mark);
}

export function readingSupport(work, attempt, passage) {
  const actions = new Set(attempt.state.history.map(h => h.action));
  if (work.role === 'shirt-changnam' && passage.passage === 'shirt-hesitation') return {
    question: actions.has('s-bare-meaning') ? '내가 꺼낸 “만년 샤쓰”와 원작의 망설임을 함께 읽으면 어떤 느낌인가요?' : actions.has('s-wait-alone') ? '나는 까닭을 남겨 두었어요. 원작에서 창남이가 말한 뒤 무엇이 달라졌나요?' : '나는 셔츠 이야기를 어떻게 꺼냈나요? 원작의 말과 망설임을 함께 읽어 보세요.',
    character: '창남이는 셔츠를 어머니께 드렸다는 것을 알아요. 운동장의 다른 사람들에게는 아직 말하지 않았어요.',
    reader: '독자는 첫날 체조를 읽고, 다음 날 회상에서 화재와 어머니 이야기를 알게 돼요.',
  };
  if (work.role === 'shirt-teacher') return {
    question: !['st-ask-first', 'st-insist', 'st-why-shirt'].some(id => actions.has(id)) ? '나는 창남이에게 어떤 말을 건넸나요? 원작의 선생님은 무엇을 듣고 말이 달라지나요?' : '내가 알게 된 사정과 원작 선생님의 말투 변화를 함께 보면 어떤 생각이 드나요?',
    character: '체조 시간의 선생님은 창남이가 말해 준 만큼만 알아요. 화재와 어머니 사정은 다음 날 듣게 돼요.',
    reader: '독자는 창남이의 빨개진 얼굴과 선생님의 눈물을 서술에서도 읽어요. 그 밖의 속마음은 짐작과 구별해요.',
  };
  if (work.role === 'emperor-minister' && passage.passage === 'emperor-fear') return {
    question: actions.has('e-follow') ? '나는 임금 앞에서 말을 바꾸었어요. 원작의 속생각과 칭찬은 어떻게 들리나요?' : actions.has('e-report-praise') ? '내가 전한 칭찬과 원작 신하의 속생각을 함께 읽으면 어떤 느낌인가요?' : actions.has('e-report-seen') ? '내가 보고한 말과 원작 신하가 숨긴 말을 함께 읽으면 어떤 생각이 드나요?' : '나는 직공에게 어떤 말을 건넸나요? 원작에서 신하가 본 것과 칭찬하는 말을 함께 읽어 보세요.',
    character: '신하는 옷감이 보이지 않아요. 직공의 설명은 듣지만 다른 사람의 속생각을 들을 수는 없어요.',
    reader: '독자는 빈 베틀이라는 서술과 신하·임금의 속생각을 읽어요. 인물의 두려움이 사실이라는 뜻은 아니에요.',
  };
  if (['gildong', 'father'].includes(work.role) && ['honggildong-name', 'honggildong-father', 'role-father-moon'].includes(passage.passage)) return {
    question: work.role === 'father' ? passage.question : actions.has('g-name') ? '나는 “아버지”라고 불렀어요. 원작의 꾸짖는 말과 속마음을 함께 읽으면 어떤 느낌인가요?' : '나는 마음이나 바람을 먼저 전했어요. 원작 길동이 부르고 싶었던 말은 어떻게 들리나요?',
    character: '길동은 아버지가 실제로 한 말을 들어요. 아버지가 속으로 느낀 마음을 그대로 들은 것은 아니에요.',
    reader: '독자는 길동이 가엾었지만 달래면 버릇이 나빠질까 걱정했다는 서술도 읽어요. 그 마음과 꾸짖는 말을 함께 살펴봐요.',
  };
  if (work.role === 'prince-statue' && passage.passage === 'prince-feet') return {
    question: actions.has('p-let-go') ? '나는 제비를 보내 주었어요. 원작에서 거듭 부르는 왕자와 제비의 대답은 어떻게 들리나요?' : actions.has('p-ruby') || actions.has('p-night') || actions.has('p-send') ? '내 부탁과 원작 왕자의 거듭된 부름을 함께 읽으면, 제비의 “하룻밤”은 어떻게 들리나요?' : '나는 제비에게 무엇을 물었나요? 원작의 부탁과 제비가 떠날 사정을 함께 읽어 보세요.',
    character: '왕자는 작은 집의 사정을 보지만, 받침대에 붙어 있어 직접 갈 수 없어요. 제비에게서 이집트의 친구 이야기를 들어요.',
    reader: '독자는 왕자가 슬퍼 보여 제비가 안타까웠다는 서술도 읽어요. 제비의 대답과 그 서술을 함께 살펴봐요.',
  };
  if (work.role === 'prince-mother') return {
    question: '나는 제비와 말을 나누었어요. 원작에서 잠들어 있는 어머니와 궁전 아가씨의 말을 함께 읽으니 어떤 느낌인가요?',
    character: '원작의 어머니는 몹시 지쳐 잠들어 있어요. 이 대목에는 어머니가 제비에게 하는 말이 없어요.',
    reader: '독자는 제비가 궁전에서 들은 “게으르다”는 말과 잠든 어머니의 사정을 함께 읽어요. 체험의 대화는 원작에 없는 상상이에요.',
  };
  if (work.role === 'emperor-king') return {
    question: actions.has('ek-agree') || actions.has('ek-go') ? '내가 한 말과 원작 임금의 칭찬을 함께 읽으면, 속으로 한 말은 어떻게 들리나요?' : '나는 옷을 정하기 전에 말을 건넸어요. 원작 임금의 속생각과 칭찬 사이에는 무엇이 있나요?',
    character: '임금은 아무것도 보지 못해요. 신하들이 칭찬하는 말은 듣지만, 신하들도 못 본다는 속사정은 듣지 못해요.',
    reader: '독자는 빈 베틀과 임금·신하들이 모두 못 보았다는 서술을 읽어요. 그들이 말하는 칭찬과 함께 살펴봐요.',
  };
  if (work.role === 'turtle') return {
    question: passage.question,
    character: '자라는 토끼의 간을 직접 보지 못했어요. 육지에서는 토끼가 웃는 것을 수궁 구경을 잘했다는 인사로 여겨요.',
    reader: '독자는 자라가 목이 두 동강 날 것이라며 매달리는 말과, 토끼가 “요술”이라고 하는 말을 함께 읽어요. 내 체험이 이 결과를 만들었다는 뜻은 아니에요.',
  };
  if (work.role === 'king') return {
    question: '내가 확인하려던 것과, 내가 없던 육지에서 토끼가 한 말을 함께 읽으니 어떤 생각이 드나요?',
    character: '용왕은 토끼에게 증거를 물어요. 육지의 토끼·자라 대화에 용왕이 함께 있지는 않아요.',
    reader: '독자는 뒤에 육지에서 토끼가 “요술”이라고 하는 말도 읽어요. 용왕이 이때 그 말을 알았다고 보지는 않아요.',
  };
  return null;
}
