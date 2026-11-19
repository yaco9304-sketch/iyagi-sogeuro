// Classes opened with this form require a marked line, its meaning, and the student's thought.
export const reflectionForm = 'evidence-v1';
// Why a student chose an action at a key scene. Recorded for reflection, never scored.
export const choiceLenses = { character: '이 인물이라면 이렇게 할 것 같아서', self: '내가 하고 싶어서', both: '둘 다' };
// Short button text for the same choices; the question beside them supplies the rest.
export const choiceLensButtons = { character: '이 인물이라면', self: '내가 하고 싶어서', both: '둘 다' };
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

// Reading prompts are presentation support; changing them must not invalidate saved manuscripts.
const expressionQuestions = {
  'role-turtle-court': '왕 앞에서 반박하던 자라가 육지에서는 “나를 위해”라고 해요. 두 말에서 무엇을 지키려는 것 같나요?',
  'role-turtle-shore': '자라는 토끼의 웃음을 고맙다는 뜻으로 알아들어요. 뒤에 이어지는 토끼의 말과는 어떻게 다른가요?',
  'role-king-proof': '토끼는 “분명합니다”라고 하는데 용왕은 증거를 되물어요. 두 말에서 서로를 어떻게 대하는 것 같나요?',
  'honggildong-name': '“아버지를 아버지라” 되풀이하는 말에서 길동의 어떤 마음이 느껴지나요?',
  'honggildong-father': '가엾어하는 마음과 꾸짖는 말 사이에서 아버지는 어떻게 보이나요?',
  'honggildong-mother': '떠나려는 길동에게 어머니가 한 말은 어떻게 들리나요?',
  'role-father-moon': '가엾어하면서도 “내 앞에 나오지 못할 것이다”라고 꾸짖어요. 두 모습을 함께 보면 아버지는 어떻게 보이나요?',
  'role-mother-leaving': '“마음을 태우느냐”라는 말은 길동에게 어떻게 들렸을까요?',
  'brother-family-first': '눈물을 흘리면서도 “집안을 지키기 위함”이라고 하는 부인과 형의 말은 어떻게 들리나요?',
  'prince-feet': '거듭되는 “제비야”와 “하룻밤”에서 두 인물의 어떤 마음이 느껴지나요?',
  'prince-useful': '“더는 쓸모가 없군”이라던 동상의 납 심장과 죽은 제비가 귀한 것으로 뽑힌 까닭을 어디에서 찾을 수 있나요?',
  'prince-seamstress-sleep': '“게으르다”는 말과 잠든 어머니의 모습을 함께 읽으면 어떤 느낌인가요?',
  'swallow-another-night': '“한밤 더” 머무는 제비의 거절과 왕자의 명령을 함께 읽으면 어떤 생각이 드나요?',
  'mayor-shabby-statue': '시장의 말을 따라 하던 시의원들은 왜 “내 동상”을 두고 다툴까요?',
  'shirt-hesitation': '“만년 샤쓰”라는 말을 들었을 때와 셔츠가 없는 까닭을 들었을 때, 웃음과 표정은 어떻게 달라지나요?',
  'shirt-concern': '“둘을 포개 입을 것을”이라는 어머니의 말은 창남이에게 어떻게 들렸을까요?',
  'role-shirt-mother': '한 벌뿐인 줄 모르고 한 “둘을 포개 입을 것을”이라는 말은 어떻게 들리나요?',
  'friend-shirt-laughter': '아이들의 웃음이 멎는 앞뒤에서 창남이를 바라보는 눈은 어떻게 달라지나요?',
  'role-teacher-shirt': '“벗어랏” 하던 선생님이 “용감한 사람”이라고 말해요. 무엇을 듣고 말투가 달라졌나요?',
  'emperor-fear': '속으로는 “아무것도 보이지 않잖아!” 하면서 겉으로는 칭찬해요. 그 차이에서 어떤 걱정이 보이나요?',
  'role-emperor-loom': '속으로는 두려워하면서 “아주 아름답구나!”라고 해요. 말과 속생각을 함께 읽으면 임금은 어떻게 보이나요?',
  'child-procession-voice': '아이의 한마디 뒤에도 없는 옷자락을 드는 모습은 어떻게 보이나요?',
  'role-parent-voice': '아이의 말이 속삭임에서 외침으로 번지는 모습은 어떻게 느껴지나요?',
};

export function literaryReadingQuestion(work, attempt, passage) {
  // Keep the source focus stable; the adjacent comparison shows the student's actual path.
  if (expressionQuestions[passage.passage]) return expressionQuestions[passage.passage];
  const support = readingSupport(work, attempt, passage);
  return support && attempt.state.history.length ? support.question || passage.question : passage.question;
}

export function rabbitReadingQuestion(topic) {
  if (topic.id === 'claim') return '토끼는 “분명합니다”라고 하는데 용왕은 증거를 되물어요. 두 말에서 서로를 어떻게 대하는 것 같나요?';
  if (topic.id === 'shore' && topic.text.includes('요술인 줄 몰랐더냐?')) return '자라는 토끼의 웃음을 고맙다는 뜻으로 알아들어요. “요술인 줄 몰랐더냐?”라는 말과는 어떻게 다른가요?';
  if (topic.id === 'doubt') return '용왕이 “교활하구나”라고 한 뒤에도 토끼는 말을 이어 가요. 두 인물의 처지를 생각하면 이 말은 어떻게 들리나요?';
  return displayReadingText(topic.question);
}

export function reflectionWritingHint(hasFirstThought) {
  return hasFirstThought
    ? '처음 생각과 견주어, 지금 생각의 까닭이 되는 말을 써 보세요. 생각이 그대로여도 괜찮아요.'
    : '작품에서 어떤 말이나 행동을 읽고 그렇게 생각했는지 함께 써 보세요.';
}

export function readingSupport(work, attempt, passage) {
  const actions = new Set(attempt.state.history.map(h => h.action));
  if (work.role === 'shirt-changnam' && passage.passage === 'shirt-hesitation') return {
    question: actions.has('s-bare-meaning') ? '내가 꺼낸 “만년 샤쓰”와 원작의 망설임을 함께 읽으면 어떤 느낌인가요?' : actions.has('s-wait-alone') ? '나는 까닭을 남겨 두었어요. 원작에서 창남이가 말한 뒤 무엇이 달라졌나요?' : '나는 셔츠 이야기를 어떻게 꺼냈나요? 원작의 말과 망설임을 함께 읽어 보세요.',
    character: '창남이는 셔츠를 어머니께 드렸다는 것을 알아요. 운동장의 다른 사람들에게는 아직 말하지 않았어요.',
    reader: '독자는 첫날 체조를 읽고, 다음 날 회상에서 화재와 어머니 이야기를 알게 돼요.',
  };
  if (work.role === 'shirt-teacher' && passage.passage === 'role-teacher-shirt') return {
    question: !['st-ask-first', 'st-insist', 'st-why-shirt'].some(id => actions.has(id)) ? '나는 창남이에게 어떤 말을 건넸나요? 원작의 선생님은 무엇을 듣고 말이 달라지나요?' : '내가 알게 된 사정과 원작 선생님의 말투 변화를 함께 보면 어떤 생각이 드나요?',
    character: '체조 시간의 선생님은 창남이가 말해 준 만큼만 알아요. 화재와 어머니 사정은 다음 날 듣게 돼요.',
    reader: '독자는 창남이의 빨개진 얼굴과 선생님의 눈물을 서술에서도 읽어요. 그 밖의 속마음은 짐작과 구별해요.',
  };
  if (work.role === 'emperor-minister' && passage.passage === 'emperor-fear') return {
    question: actions.has('e-follow') ? '나는 임금 앞에서 말을 바꾸었어요. 원작의 속생각과 칭찬은 어떻게 들리나요?' : actions.has('e-report-praise') ? '내가 전한 칭찬과 원작 신하의 속생각을 함께 읽으면 어떤 느낌인가요?' : actions.has('e-report-seen') ? '내가 보고한 말과 원작 신하가 숨긴 말을 함께 읽으면 어떤 생각이 드나요?' : '나는 직공에게 어떤 말을 건넸나요? 원작에서 신하가 본 것과 칭찬하는 말을 함께 읽어 보세요.',
    character: '신하는 옷감이 보이지 않아요. 직공의 설명은 듣지만 다른 사람의 속생각을 들을 수는 없어요.',
    reader: '독자는 빈 베틀이라는 서술과 신하·임금의 속생각을 읽어요. 옷감이 안 보이면 어리석다는 직공의 말이 사실인 것은 아니에요.',
  };
  if (['gildong', 'father'].includes(work.role) && ['honggildong-name', 'honggildong-father', 'role-father-moon'].includes(passage.passage)) return {
    question: work.role === 'father' ? passage.question : passage.passage === 'honggildong-father' ? '내 말에 돌아온 꾸중과, 원작이 밝힌 아버지의 마음은 어떻게 다른가요?' : actions.has('g-name') ? '내가 부른 아버지와 원작의 “아버지를 아버지라”는 어떻게 다르게 들리나요?' : actions.has('g-chance') ? '나는 기회를 달라고 했어요. 원작에서 길동이 부르고 싶었던 말에는 어떤 바람이 담겼나요?' : '나는 말하기 두렵다고 했어요. 원작 길동의 호소와 꾸중을 함께 읽으면 어떻게 들리나요?',
    character: '길동은 아버지가 실제로 한 말을 들어요. 아버지가 속으로 느낀 마음을 그대로 들은 것은 아니에요.',
    reader: '독자는 길동이 가엾었지만 달래면 버릇이 나빠질까 걱정했다는 서술도 읽어요. 그 마음과 꾸짖는 말을 함께 살펴봐요.',
  };
  if (work.role === 'prince-statue' && passage.passage === 'prince-feet') return {
    question: actions.has('p-let-go') ? '나는 제비를 보내 주었어요. 원작에서 거듭 부르는 왕자와 제비의 대답은 어떻게 들리나요?' : actions.has('p-ruby') || actions.has('p-night') || actions.has('p-send') ? '내 부탁과 원작 왕자의 거듭된 부름을 함께 읽으면, 제비의 “하룻밤”은 어떻게 들리나요?' : '나는 제비에게 무엇을 물었나요? 원작의 부탁과 제비가 떠날 사정을 함께 읽어 보세요.',
    character: '왕자는 작은 집의 사정을 보지만, 받침대에 붙어 있어 직접 갈 수 없어요. 제비에게서 이집트의 친구 이야기를 들어요.',
    reader: '독자는 왕자가 슬퍼 보여 제비가 안타까웠다는 서술도 읽어요. 제비의 대답과 그 서술을 함께 살펴봐요.',
  };
  if (work.role === 'prince-mother' && passage.passage === 'prince-seamstress-sleep') return {
    question: '나는 제비와 말을 나누었어요. 원작에서 잠들어 있는 어머니와 궁전 아가씨의 말을 함께 읽으니 어떤 느낌인가요?',
    character: '원작의 어머니는 몹시 지쳐 잠들어 있어요. 이 대목에는 어머니가 제비에게 하는 말이 없어요.',
    reader: '독자는 제비가 궁전에서 들은 “게으르다”는 말과 잠든 어머니의 사정을 함께 읽어요. 체험의 대화는 원작에 없는 상상이에요.',
  };
  if (work.role === 'emperor-king' && passage.passage === 'role-emperor-loom') return {
    question: actions.has('ek-agree') || actions.has('ek-go') ? '내가 한 말과 원작 임금의 칭찬을 함께 읽으면, 속으로 한 말은 어떻게 들리나요?' : '나는 옷을 정하기 전에 말을 건넸어요. 원작 임금의 속생각과 칭찬 사이에는 무엇이 있나요?',
    character: '임금은 아무것도 보지 못해요. 신하들이 칭찬하는 말은 듣지만, 신하들도 못 본다는 속사정은 듣지 못해요.',
    reader: '독자는 빈 베틀과 임금·신하들이 모두 못 보았다는 서술을 읽어요. 그들이 말하는 칭찬과 함께 살펴봐요.',
  };
  if (work.role === 'turtle' && ['role-turtle-court', 'role-turtle-shore'].includes(passage.passage)) return {
    question: passage.question,
    character: '자라는 토끼의 간을 직접 보지 못했어요. 육지에서는 토끼가 웃는 것을 수궁 구경을 잘했다는 인사로 여겨요.',
    reader: '독자는 자라가 목이 두 동강 날 것이라며 매달리는 말과, 토끼가 “요술”이라고 하는 말을 함께 읽어요. 내 체험이 이 결과를 만들었다는 뜻은 아니에요.',
  };
  if (work.role === 'king' && passage.passage === 'role-king-proof') return {
    question: '내가 확인하려던 것과, 내가 없던 육지에서 토끼가 한 말을 함께 읽으니 어떤 생각이 드나요?',
    character: '용왕은 토끼에게 증거를 물어요. 육지의 토끼·자라 대화에 용왕이 함께 있지는 않아요.',
    reader: '독자는 뒤에 육지에서 토끼가 “요술”이라고 하는 말도 읽어요. 용왕이 이때 그 말을 알았다고 보지는 않아요.',
  };
  return null;
}

const vocabularyEntries = [
  ['적삼', '옛날에 겉옷 안에 받쳐 입던 짧은 윗옷'],
  ['직공', '베틀에서 천(옷감)을 짜는 사람'],
];

// Presentation-layer normalization so frozen manuscript editions keep their digests intact.
export function displayReadingText(text) {
  if (typeof text !== 'string' || !text) return text || '';
  return text
    .replace('신하의 걱정이 사실이라는 뜻은 아니에요.', '옷감이 안 보이면 어리석다는 직공의 말이 사실인 것은 아니에요.')
    .replaceAll('이야기해 보자.', '이야기해 보아요.')
    .replaceAll('상상해 보자.', '상상해 보아요.')
    .replaceAll('견주어 봐.', '비교해 보아요.')
    .replaceAll('살펴봐.', '살펴보아요.')
    .replaceAll('놓아 봐.', '놓아 보아요.')
    .replaceAll('생각해 봐.', '생각해 보아요.')
    .replaceAll('골라 보자.', '골라 보아요.')
    .replaceAll('읽어 보자.', '읽어 보아요.')
    .replaceAll('건네 보자.', '건네 보아요.')
    .replaceAll('괜찮아.', '괜찮아요.')
    .replaceAll('말해도 좋아.', '말해도 좋아요.')
    .replaceAll('있어.', '있어요.')
    .replaceAll('느껴지니?', '느껴지나요?')
    .replaceAll('보이니?', '보이나요?')
    .replaceAll('떠올랐니?', '떠올랐나요?');
}

export function passageVocabulary(text) {
  const source = String(text || '');
  return vocabularyEntries
    .filter(([word]) => source.includes(word))
    .map(([word, meaning]) => ({ word, meaning }));
}
