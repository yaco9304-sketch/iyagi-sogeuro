// New role editions; the shared episode scenes and older rooms remain unchanged.
const made = { kind: 'new', note: '원작의 인물과 상황을 바탕으로 새로 만든 가상 대화예요.' };
const adapted = (scene, location) => ({ kind: 'adapted', scene, location, note: '같은 판본의 말과 상황을 짧게 바꾸어 놓았어요.' });
const say = (speaker, text, origin = made) => ({ speaker, text, origin: { ...origin } });
const n = text => ({ kind: 'narration', text });
const s = (speaker, text) => ({ kind: 'speech', speaker, text });
const reading = value => ({ readingLabel: '제작진 현대어 옮김', time: '원작에서 · 해당 장면 발췌', ...value,
  reading: value.pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n') });
const childFinal = ['ch-say', 'ch-compare', 'ch-listen'];
const swallowFinal = ['sw-agree', 'sw-refuse', 'sw-leave'];

export const childGroundedWork = {
  episode: 'emperor-clothes-v1', role: 'emperor-child', roleName: '아이', version: 'child-grounded-conversation-v1',
  title: '행렬 곁에서 본 것', location: '행렬이 지나가는 거리', start: 'street', flexibleMeaning: true,
  textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  sourceNote: '보관한 덴마크어 전사본에서 새로 옮긴 대목이에요. 원작은 저작재산권이 만료되었고, 위키문헌 부가 편집과 이를 바탕으로 옮긴 대목은 CC BY-SA 4.0이에요.',
  sourceExplanation: '원작에서는 아이의 한마디를 아버지가 받아 전해요. 여기서는 그 거리에 선 내가 아버지에게 어떤 말을 할지 새로 꾸몄어요. 아버지의 추가 대답과 갈래의 끝은 원작 그대로가 아니에요.',
  opening: ['아버지 곁에서 임금님의 행렬을 보고 있다. 사람들은 새 옷이 멋지다고 말한다.', '그런데 내 눈에는 임금님의 맨 어깨와 등이 보인다. 내가 본 것과 사람들의 말이 다르다.'],
  art: { src: 'assets/scenes/child-procession-pov-v1.webp', width: 1672, height: 941, alt: '아이인 내 눈높이로 몸을 숙여 듣는 아버지와 저 멀리 계속 가는 행렬' },
  speakers: { father: '아버지', crowd: '곁의 사람들' },
  nodes: {
    street: {
      title: '칭찬하는 소리 사이에 내가 서 있다.', observation: '아버지의 옷소매가 바로 옆에 있다. 사람들은 행렬 쪽을 본다.',
      line: say('crowd', '임금님의 새 옷은 정말 멋져!', adapted('거리 사람들의 칭찬', '보관 덴마크어 전사 1058행')),
      question: '아버지께 어떤 말을 꺼낼까?',
      choices: [
        { id: 'ch-see', label: '내 눈에 보이는 것을 말하기', gist: '내가 본 것 전하기', speech: '아버지, 임금님은 아무것도 안 입은 것 같아요.',
          reply: say('father', '세상에, 이 아이의 말을 들어 보시오.', adapted('아이의 말을 받아 전하는 아버지', '보관 덴마크어 전사 1060행')), next: 'answer' },
        { id: 'ch-ask', label: '사람들이 무엇을 보는지 묻기', gist: '칭찬의 까닭 묻기', speech: '사람들은 어떤 옷을 보고 멋지다고 하는 걸까요?',
          reply: say('father', '저마다 새 옷이 멋지다고 하는구나. 너는 무엇을 보았느냐?'), next: 'answer' },
        { id: 'ch-watch', label: '조금 더 보고 말하겠다고 하기', gist: '내 눈으로 더 살피기', speech: '아버지, 저 행렬을 조금만 더 보고 말할게요.',
          reply: say('father', '그래. 사람들 틈에 밀리지 않게 이쪽에서 보거라.'), next: 'answer' },
      ],
    },
    answer: {
      title: '아버지가 내 쪽으로 몸을 숙인다.', observation: '아버지의 얼굴을 올려다본다. 행렬은 계속 앞으로 간다.', question: '이제 어떤 말을 할까?',
      choices: [
        { id: 'ch-say', label: '내가 본 것을 분명히 말하기', gist: '내 관찰을 말하기', speech: '제 눈에는 옷이 보이지 않아요. 사람들 말과 달라서 이상해요.',
          reply: say('father', '이 아이가 자기 눈으로 본 것을 말하는군요. 들어 보시오.'), next: 'voice',
          after: { 'ch-see': say('father', '방금 한 말을 다시 하는구나. 옆 사람도 네 말을 듣고 돌아보는구나.') } },
        { id: 'ch-compare', label: '아버지는 무엇을 보셨는지 묻기', gist: '서로 본 것 견주기', speech: '아버지는 어떤 옷을 보셨어요? 제가 본 것과 같은지 알고 싶어요.',
          reply: say('father', '다들 멋지다고들 하는데……. 네가 무엇을 보고 그렇게 물었는지 더 말해 보거라.'), next: 'question',
          after: { 'ch-watch': say('father', '행렬을 더 보더니 내게 묻는구나. 네 눈에는 무엇이 보였느냐?') } },
        { id: 'ch-listen', label: '주변에서는 무슨 말을 하는지 들어 보기', gist: '다른 사람들의 말 듣기', speech: '저쪽 사람들이 무슨 말을 하는지 잠깐 들어 볼래요.',
          reply: say('father', '사람들 틈으로 너무 들어가지는 말거라. 여기서도 들을 수 있단다.'), next: 'whispers',
          after: { 'ch-see': say('father', '옆 사람이 네 말을 뒤쪽 사람에게 전하는 것 같구나. 무슨 말인지 들어 보겠느냐?') } },
      ],
    },
  },
  endings: {
    voice: { title: '옆 사람이 뒤쪽으로 고개를 돌린다.', text: '내 말을 들은 사람이 뒤쪽 사람에게 무언가 속삭인다. 누가 어디까지 들었는지는 알 수 없다. 임금님의 행렬은 계속 간다.' },
    question: { title: '내 물음이 아버지 앞에 남는다.', text: '아버지는 내가 본 것을 다시 물었다. 나는 칭찬하는 소리와 내 눈에 보이는 것을 나란히 떠올린다. 행렬은 우리 앞을 지나간다.' },
    whispers: { title: '행렬 옆에서 다른 목소리를 듣는다.', text: '곁의 사람들 사이로 작은 말소리가 오간다. 칭찬하는 소리도 여전히 들린다. 내가 듣지 못한 사람들의 마음까지 알 수는 없다.' },
  },
  readings: [reading({
    id: 'child-procession-voice', passage: 'child-procession-voice', title: '아이의 말 뒤에도 계속되는 행렬',
    context: '원작의 아이는 행렬을 보다가 말해요. 다음 쪽은 아버지가 받아 전하는 말과 사람들의 행동, 마지막 쪽은 임금의 뒤 반응이에요.',
    location: 'Keiserens nye Klæder · 보관 덴마크어 전사 1058~1062행', comparePage: 1,
    pages: [
      [n('임금이 행렬에 나서자 거리와 창가의 사람들은 새 옷과 옷자락이 훌륭하다고 말했다. 아무것도 보이지 않는다는 것을 드러내려는 사람은 없었다.'), s('아이', '그런데 아무것도 안 입었잖아요.')],
      [s('아버지', '세상에, 저 순진한 아이의 목소리를 들어 보시오.'), n('한 사람이 다른 사람에게 아이가 한 말을 속삭여 전했다.')],
      [n('마침내 온 군중이 임금이 아무것도 입지 않았다고 소리쳤다. 임금은 그들의 말이 맞는 듯해 움찔했지만 생각했다.'), s('임금의 속생각', '이제는 행진을 끝까지 해야 해.'), n('시종들은 있지도 않은 옷자락을 계속 들고 갔다.')],
    ],
    question: '아이의 말, 아버지와 사람들의 반응을 내가 나눈 말과 함께 읽으면 어떤 생각이 드나요?',
    help: '원작은 아버지가 옷을 보았는지나 속마음을 밝히지 않아요. 작품이 보여 주는 말과 행동에서 생각해 보세요. 군중이 외친 뒤에도 행렬이 계속되는 마지막 장면도 함께 읽어 보세요.',
    actions: childFinal, momentPriority: childFinal,
  })],
};

export const swallowGroundedWork = {
  episode: 'happy-prince-v1', role: 'prince-swallow', roleName: '제비', version: 'swallow-grounded-conversation-v1',
  title: '한밤 더 머물러 달라는 부탁', location: '달이 뜬 도시 · 왕자의 받침대 곁', start: 'night', flexibleMeaning: true,
  textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  sourceNote: '보관한 1910년 영문판에서 새로 옮긴 대목이에요. 현대 출판사의 번역은 쓰지 않았어요.',
  sourceExplanation: '루비를 전해 준 다음 밤, 제비는 이집트로 떠나려 해요. 왕자가 다시 부탁하는 원작 상황에서 내가 어떻게 답할지 새로 만든 대화예요. 이 체험은 눈을 가져다주기 전의 대화에서 끝나요. 뒤의 원작 사건은 따로 읽어요.',
  opening: ['어젯밤 왕자의 루비를 아픈 아이의 집에 전해 주었다. 오늘은 이집트로 떠나려 한다.', '달이 뜨자 인사를 하러 왕자 곁에 왔다. 차가운 바람이 날개 사이로 들어온다. 왕자의 두 눈은 아직 푸르게 빛난다.'],
  art: { src: 'assets/scenes/prince-depart-v1.webp', width: 1168, height: 658, alt: '제비인 내 앞에서 두 푸른 눈으로 도시를 바라보는 왕자 동상' },
  speakers: { prince: '왕자' },
  nodes: {
    night: {
      title: '떠나려는데 왕자가 나를 부른다.', observation: '나는 받침대 가까이에 앉아 있다. 남쪽으로 떠날 시간이 마음에 걸린다.',
      line: say('prince', '제비야, 작은 제비야. 나와 한밤 더 머물러 주지 않겠니?', adapted('다음 밤의 부탁', '보관 1910년 영문판 715~718행')),
      question: '왕자에게 어떻게 답할까?',
      choices: [
        { id: 'sw-time', label: '남쪽으로 가야 한다고 말하기', gist: '떠나야 할 사정 전하기', speech: '이집트에서 친구들이 저를 기다려요. 저는 떠나야 해요.',
          reply: say('prince', '다락방의 젊은 작가가 춥고 배고파 글을 쓰지 못해. 이제 루비는 없으니, 사파이어로 된 내 눈 하나를 그에게 가져다주렴.', adapted('작가의 사정과 눈을 보내 달라는 부탁', '보관 1910년 영문판 731~755행')), next: 'answer' },
        { id: 'sw-task', label: '이번에는 어떤 부탁인지 묻기', gist: '부탁의 내용 확인하기', speech: '이번에는 누구에게 무엇을 전해 드리면 되나요?',
          reply: say('prince', '다락방의 젊은 작가에게 먹을 것과 땔감이 필요해. 루비는 없지만 내 눈은 사파이어란다. 하나를 가져다주렴.', adapted('작가에게 사파이어를 보내 달라는 부탁', '보관 1910년 영문판 731~755행')), next: 'answer' },
        { id: 'sw-cold', label: '나도 추워졌다고 말하기', gist: '내 몸의 형편 알리기', speech: '저도 날개가 차가워요. 따뜻한 곳으로 가야 해요.',
          reply: say('prince', '저 다락방의 작가도 불 없이 추위에 떨고 있어. 사파이어로 된 내 눈 하나를 가져다주렴. 그걸 팔면 먹을 것과 땔감을 살 수 있단다.', adapted('작가의 추위와 눈을 보내 달라는 부탁', '보관 1910년 영문판 731~755행')), next: 'answer' },
      ],
    },
    answer: {
      title: '왕자가 자기 눈을 이야기한다.', observation: '왕자는 받침대에서 움직이지 못한다. 나는 왕자의 얼굴과 도시를 번갈아 본다.',
      question: '이 부탁에는 어떤 말을 할까?',
      choices: [
        { id: 'sw-agree', label: '한밤 더 머물겠다고 말하기', gist: '이번 부탁에 응하겠다고 하기', speech: '한밤 더 머물며 도와드릴게요. 하지만 왕자님의 눈을 뽑는 일은 마음이 아파요.',
          reply: say('prince', '그 눈으로 그는 먹을 것과 땔감을 구할 수 있을 거야. 제비야, 그에게 전해 주렴.'), next: 'staying',
          after: { 'sw-cold': say('prince', '네가 춥다고 한 말은 들었어. 하지만 저 작가를 위해 내 눈을 전해 주렴.') } },
        { id: 'sw-refuse', label: '왕자의 눈은 뽑을 수 없다고 말하기', gist: '부탁을 그대로 하기 어렵다고 말하기', speech: '왕자님, 그 일은 할 수 없어요. 눈을 뽑아 드릴 수는 없어요.',
          reply: say('prince', '제비야, 작은 제비야. 내가 명한 대로 해 주렴.', adapted('주저하는 제비에게 거듭 명하는 왕자', '보관 1910년 영문판 758~765행')), next: 'hesitating' },
        { id: 'sw-leave', label: '부탁을 듣고도 떠날 뜻을 다시 전하기', gist: '지금 떠나겠다는 뜻 유지하기', speech: '그분의 사정은 들었어요. 그래도 저는 오늘 남쪽으로 떠나야 해요.',
          reply: say('prince', '내 발은 받침대에 붙어 있어. 내가 직접 그에게 갈 수는 없단다. 제비야, 한밤 더 있어 주렴.'), next: 'leaving',
          after: { 'sw-time': say('prince', '친구들이 기다린다고 했지. 그래도 나는 이 받침대에서 저 작가에게 갈 수가 없구나. 한밤 더 있어 주렴.') } },
      ],
    },
  },
  endings: {
    staying: { title: '왕자의 눈 앞에서 잠깐 머뭇거린다.', text: '머물겠다고 답했지만 내 몸의 추위가 사라진 것은 아니다. 왕자는 눈을 전해 달라고 했다. 나는 왕자의 눈 가까이 다가간다.' },
    hesitating: { title: '내 대답 뒤에도 부탁이 남는다.', text: '할 수 없다고 말했지만 왕자는 부탁을 거두지 않았다. 눈물이 맺힌 채 왕자를 본다. 내가 따뜻한 곳으로 가야 하는 사정과 작가의 추위가 함께 남는다.' },
    leaving: { title: '날개를 펴고 받침대를 떠난다.', text: '나는 떠날 뜻을 다시 말하고 날개를 편다. 받침대를 떠나는 내 뒤에서 왕자는 한밤 더 있어 달라고 한다. 부탁을 대신 맡겠다는 이는 곁에 없다.' },
  },
  readings: [reading({
    id: 'swallow-another-night', passage: 'swallow-another-night', title: '반복되는 한밤과 제비의 망설임',
    context: '루비를 전한 다음 밤의 대목이에요. 뒤쪽에서는 제비가 눈을 가져다준 다음에 일어난 원작 사건을 읽어요. 내 체험의 결말을 미리 정해 둔 것이 아니에요.',
    location: 'The Happy Prince · 보관 1910년 영문판 702~779행', comparePage: 1,
    pages: [
      [n('제비는 오늘 밤 이집트로 간다며 기뻐했다. 달이 뜨자 왕자에게 돌아와 이제 출발하려 한다고 말했다.'), s('왕자', '제비야, 작은 제비야. 한밤 더 나와 머물러 주지 않겠니?'), n('왕자는 춥고 배고파 글을 쓰지 못하는 다락방의 젊은 작가 이야기를 했다.')],
      [s('제비', '한밤 더 기다려 드릴게요. 그에게 루비를 하나 더 가져다줄까요?'), s('왕자', '이제 내게는 루비가 없구나. 내 눈은 사파이어란다. 하나를 뽑아 그에게 가져다주렴. 그걸 팔면 먹을 것과 땔감을 사고 희곡을 마칠 수 있을 거야.'), s('제비', '왕자님, 그 일은 할 수 없어요.'), n('제비는 울기 시작했다.'), s('왕자', '제비야, 작은 제비야. 내가 명한 대로 하렴.')],
      [n('제비는 왕자의 눈을 뽑아 작가의 다락방으로 날아갔다. 지붕의 구멍으로 들어갔다. 고개를 손에 묻고 있던 작가는 날갯짓 소리를 듣지 못했다. 고개를 들자 시든 제비꽃 위에 사파이어가 놓여 있었다.'), s('작가', '이제 내 작품을 알아주는 사람이 생겼구나. 나를 아주 좋아하는 사람이 보냈나 봐. 이제 희곡을 마칠 수 있겠어.')],
    ],
    question: '한밤을 더 부탁하는 왕자와 망설이는 제비의 말을, 내가 나눈 대화와 함께 읽으면 어떤 생각이 드나요?',
    help: '제비는 처음부터 망설임 없이 돕지 않아요. 왕자는 움직일 수 없고 제비는 추위와 떠날 사정이 있어요. “할 수 없어요”와 “명한 대로”가 어떻게 들리는지 살펴보세요. 뒤쪽 원작 사건을 내 선택으로 만든 결과라고 여기지는 말아요.',
    actions: swallowFinal, momentPriority: swallowFinal,
  })],
};

export const sharedRoleGroundedWorks = [childGroundedWork, swallowGroundedWork];
