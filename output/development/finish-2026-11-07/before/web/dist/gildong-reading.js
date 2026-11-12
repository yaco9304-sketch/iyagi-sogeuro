const pages = [
  [
    { kind: 'narration', text: '길동이 두 번 절하고 말했다.' },
    { kind: 'speech', speaker: '길동', text: '소인이 평생 서러운 것은, 대감의 기운을 받아 당당한 사내로 태어났고 부모님이 낳고 길러 주신 은혜도 깊은데, 아버지를 아버지라 부르지 못하고 형을 형이라 부르지 못하는 것입니다. 어찌 사람이라 하겠습니까?' },
    { kind: 'narration', text: '길동이 눈물을 흘려 옷을 적셨다.' },
  ],
  [
    { kind: 'narration', text: '아버지는 그 말을 듣고 길동이 가엾었다. 하지만 그 뜻을 위로해 주면 마음이 제멋대로 될까 걱정하여 크게 꾸짖었다.' },
    { kind: 'speech', speaker: '아버지', text: '재상 집안에 종에게서 태어난 사람이 너뿐만이 아니거늘, 어찌 이처럼 제멋대로 구느냐. 앞으로 다시 이런 말을 하면 내 앞에 나오지 못할 것이다.' },
  ],
  [
    { kind: 'narration', text: '길동은 감히 한마디도 하지 못하고 땅에 엎드려 눈물만 흘렸다.' },
    { kind: 'narration', text: '아버지가 물러가라고 하자, 길동은 자기 방으로 돌아와 슬픔을 그치지 못했다.' },
  ],
];

export const gildongReading = {
  passage: 'honggildong-name', title: '달밤에 나눈 말',
  readingLabel: '제작진 현대어 옮김',
  context: '달밤에 길동이 자기에게는 사람의 귀함이 없다고 하자, 아버지는 뜻을 짐작하고도 일부러 나무랐어요.',
  location: '30장 경판본 앞부분, “길동이 재배 고왈”부터 “슬허하믈 마지 아이하더라”까지',
  sourceLines: '보관 전사본1094~1102행',
  time: '원작의 달밤 · 아버지와 길동',
  pages, comparePage: 1,
  reading: pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n'),
  question: '길동의 말과 아버지의 대답이 어떻게 다가오나요?',
  actions: ['g-name', 'g-chance', 'g-hard', 'g-why', 'g-hear', 'g-sorrow', 'g-quiet'],
  momentPriority: ['g-name', 'g-sorrow', 'g-why', 'g-hear', 'g-chance', 'g-hard', 'g-quiet'],
  help: '대감은 벼슬 높은 어른을, 소인은 자기를 낮추어 부르는 말이에요. 종은 남의 집에 매여 일하던 사람이에요. 아버지의 말에는 옛 신분 차별이 담겨 있어요. 인물의 말이니 옳다고 받아들일 필요는 없어요. “아버지를 아버지라”의 되풀이, 길동이 쓴 호칭, 눈물로 옷을 적시는 행동 가운데 마음에 남는 것을 짚어 보세요. 가엾게 여기고 걱정한 마음은 작품이 밝힌 것이에요. 가상 대답을 듣고 한 내 짐작과 나누어 보세요. 내 체험과 다르게 느껴져도 좋아요.',
};

export const gildongSourceNote = '원전의 저작권 만료 표기를 확인했어요. 현대 번역본은 쓰지 않았어요. 달밤 대목은 제작진이 원전에서 새로 옮겼고, 요약과 풀이도 제작진이 썼어요.';

// scene is the student-facing place; location keeps the transcript line for the audit documents.
export const gildongOrigins = {
  question: { kind: 'adapted', scene: '원작의 달밤, 아버지가 밤늦도록 자지 않는 까닭을 묻는 말', location: '보관 전사본1084행, 아버지가 밤늦도록 잠들지 않는 까닭을 물음', note: '원작의 질문을 짧게 바꾸었어요.' },
  rebuke: { kind: 'adapted', scene: '원작의 달밤, 아버지가 신분을 내세워 꾸짖는 말', location: '보관 전사본1100행, 아버지가 신분을 내세워 꾸짖는 말', note: '원작 대사를 짧게 바꾸어 이 선택의 대답으로 놓았어요.' },
  sorrow: { kind: 'adapted', scene: '원작의 달밤, 아버지의 꾸짖음과 물러가라는 말', location: '보관 전사본1100~1102행, 아버지의 꾸짖음과 물러가라는 명령', note: '원작의 두 반응을 짧게 바꾸어 이 선택 뒤에 놓았어요.' },
  mother: { kind: 'adapted', scene: '원작의 다른 날, 떠나겠다는 말을 들은 어머니의 말', location: '보관 전사본1110행, 다른 날 떠나겠다는 말을 들은 어머니의 대사', note: '원작에서는 떠난다는 말을 들은 뒤예요. 여기서는 같은 밤 마음을 나누는 대화로 바꾸었어요.' },
  leaving: { kind: 'adapted', scene: '원작의 다른 날, 떠나겠다는 말에 크게 놀라는 어머니', location: '보관 전사본1108~1110행, 다른 날 떠나겠다는 말에 크게 놀라는 어머니', note: '원작에서는 길동이 떠나겠다고 말한 뒤예요. 여기서는 집 밖의 길을 묻는 말에 걱정하는 대답으로 바꾸었어요.' },
  invented: { kind: 'new', note: '이 선택에 답하도록 새로 만든 대화예요.' },
};

export const sourceRelationLabels = {
  modern: '원작 대사·서술의 현대어 옮김',
  adapted: '원작 사건을 바탕으로 한 각색',
  new: '원작에 없는 새 전개',
};
