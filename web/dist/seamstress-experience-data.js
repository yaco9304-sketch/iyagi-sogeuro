// This edition belongs to the mother. The original episode and its four-scene rooms stay unchanged.
const invented = { kind: 'new', note: '잠들지 않은 어머니와 제비가 만났다면 어떨지 새로 만든 대화예요. 원작에서 어머니가 한 말은 아니에요.' };
const say = text => ({ speaker: 'swallow', text, origin: invented });
const n = text => ({ kind: 'narration', text });
const s = (speaker, text) => ({ kind: 'speech', speaker, text });

// Fresh translation of the acquired 1910 English edition: the palace balcony on the way (“He passed by the palace”
// to “so lazy”), then, after the river and the Ghetto are left out, “At last he came” to “delicious slumber”.
export const seamstressReading = {
  id: 'prince-seamstress-sleep', passage: 'prince-seamstress-sleep', title: '궁전의 말, 잠든 어머니',
  readingLabel: '제작진 현대어 옮김',
  context: '원작에서 제비는 루비를 물고 가는 길에 궁전을 지나요. 집에 도착했을 때 어머니는 이미 잠들어 있어요. 내가 제비와 말을 나눈 체험과는 다른 장면이에요.',
  location: 'The Happy Prince, 첫 심부름 중 “He passed by the palace”부터 “so lazy”까지, 강과 거리를 지나는 두 문장을 줄이고 “At last he came to the poor house”부터 “a delicious slumber”까지',
  time: '원작의 첫날 밤 · 제비의 첫 심부름', comparePage: 1,
  pages: [
    [n('제비는 궁전 곁을 지나며 춤추는 소리를 들었다. 아름다운 아가씨가 연인과 함께 발코니로 나왔다.'), s('연인', '별들이 정말 멋지구나! 사랑의 힘도 정말 멋지지!'), s('아가씨', '궁중 무도회 때까지 내 드레스가 다 되면 좋겠어. 시계꽃을 수놓으라고 맡겼는데, 재봉사들은 정말 게으르다니까.')],
    [n('마침내 제비가 가난한 집에 도착해 안을 들여다보았다. 아이는 열이 나서 침대에서 뒤척이고 있었고, 어머니는 몹시 지쳐 잠들어 있었다. 제비는 안으로 폴짝 들어가 커다란 루비를 어머니의 골무 옆 탁자에 놓았다.')],
    [n('제비는 침대 둘레를 살며시 날며 날개로 아이의 이마에 바람을 보내 주었다.'), s('아이', '참 시원해. 나는 나아지고 있나 봐.'), n('그러고는 달콤한 잠에 빠져들었다.')],
  ],
  question: '잠든 어머니의 모습과 체험에서 내가 한 말을 함께 읽으니 어떤 생각이 드나요?',
  actions: ['pm-fruit', 'pm-fan', 'pm-ask', 'pm-pause', 'pm-message', 'pm-work'],
  help: '원작에서 어머니는 제비와 대화하지 않아요. 지쳐 잠든 모습은 서술자가 알려 주고, 궁전의 아가씨는 재봉사들이 게으르다고 말해요. 원작에서는 누구의 말을 들을 수 있고, 내 체험에서는 어머니의 자리에서 무엇을 말했나요? 아이가 ‘나아지고 있나 봐’라고 한 말로 알 수 있는 것과 아직 알 수 없는 것은 무엇일까요?',
};
seamstressReading.reading = seamstressReading.pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n');

export const seamstressWork = {
  episode: 'happy-prince-v1', role: 'prince-mother', roleName: '재봉사', version: 'seamstress-conversation-v1',
  title: '바늘을 놓지 못하는 밤', location: '아이가 누운 방', start: 'window', flexibleMeaning: true,
  textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  sourceNote: '보관한 1910년 영문판에서 새로 옮긴 발췌예요. 현대 출판사의 번역은 쓰지 않았어요. 원작에서 어머니는 잠들어 있어 제비와 대화하지 않아요.',
  sourceExplanation: '원작에서 지쳐 잠든 어머니가 깨어 제비를 만났다면 어떨지 상상한 가상 체험이에요. 어머니의 말, 제비의 대답과 이 장면의 끝맺음은 새로 만들었어요. 원작의 어머니가 실제로 한 말은 아니에요.',
  opening: ['여왕의 시녀가 궁중 무도회에 입을 비단 드레스에 시계꽃을 수놓고 있다. 곁의 아이는 열이 나서 오렌지를 찾지만, 집에는 강물밖에 없다.', '몸이 고단해도 손을 놓기 어렵다. 열린 창가에 붉은 보석을 문 제비가 내려앉았다.'],
  art: { src: 'assets/scenes/prince-listen-v1.webp', width: 1168, height: 658, alt: '바느질하는 내 자리에서 바라본 아픈 아이와 창가의 제비' },
  speakers: { swallow: '제비' },
  nodes: {
    window: {
      title: '바늘을 든 채 제비를 바라본다.', observation: '아이는 침대에서 뒤척인다. 창가의 제비가 보석을 내려놓고 말한다.',
      line: say('왕자님이 보내셨어요. 이 루비를 가져다드리라고 하셨어요.'), question: '지금 내 사정을 어떻게 전할까?',
      choices: [
        { id: 'pm-fruit', label: '아이가 찾는 먹을 것을 부탁하기', speech: '아이가 오렌지를 찾는데 사 줄 수가 없어요. 먹을 것을 구해 줄 수 있나요?',
          reply: say('먹을 것은 가져오지 못했어요. 대신 이 루비를 두고 갈게요.'), next: 'answer' },
        { id: 'pm-fan', label: '바느질하는 동안 아이 곁을 부탁하기', speech: '이 옷을 놓기가 어려워요. 잠깐 아이 곁에 있어 줄 수 있나요?',
          reply: say('잠깐은 곁에 있을 수 있어요. 하지만 왕자님께 돌아가야 해서 밤새 머물지는 못해요.'), next: 'answer' },
        { id: 'pm-ask', label: '누가 보석을 보냈는지 묻기', speech: '이렇게 큰 보석을 왜 우리에게 주시는 건가요?',
          reply: say('왕자님이 아이가 아픈 것을 보셨어요. 직접 올 수 없어서 제게 루비를 부탁하셨어요.'), next: 'answer' },
      ],
    },
    answer: {
      title: '바늘과 아이 사이에서 손이 멈춘다.', observation: '제비가 창가에 있다. 수놓던 옷과 아이가 번갈아 눈에 들어온다.', question: '제비가 돌아가기 전에 어떻게 할까?',
      choices: [
        { id: 'pm-pause', label: '바느질을 잠깐 멈추고 아이에게 가기', speech: '잠깐 손을 놓아야겠어요. 아이에게 가는 동안 시원한 바람을 보내 줄 수 있나요?',
          reply: say('아이 곁으로 갈게요. 날개로 이마에 바람을 보내 볼게요.'),
          after: { 'pm-fruit': say('먹을 것을 구해 오지는 못했지만, 지금은 아이에게 바람을 보내 줄 수 있어요.'), 'pm-fan': say('아까 부탁한 대로 곁에 있을게요. 날개로 아이의 이마에 바람을 보내 볼게요.') }, next: 'bedside' },
        { id: 'pm-message', label: '왕자에게 내 사정을 전해 달라고 하기', speech: '보석을 보내 주셔서 고맙다고 전해 주세요. 아이를 돌봐야 하는데 옷도 마쳐야 한다고요.',
          reply: say('왕자님께 그 말을 전할게요. 그다음에 어떻게 될지는 저도 약속할 수 없어요. 루비는 골무 옆에 놓고 갈게요.'),
          after: { 'pm-fruit': say('아이가 오렌지를 찾는데 사 줄 수 없었다는 말도 함께 전할게요. 루비는 골무 옆에 놓을게요.'), 'pm-fan': say('밤새 곁에 있어 주지 못해요. 옷을 마쳐야 하는 사정과 잠깐이라도 곁을 부탁한 말을 전할게요.') }, next: 'message' },
        { id: 'pm-work', label: '제비를 보내고 수놓던 옷을 마저 잇기', speech: '돌아가야 하는군요. 보석은 고맙게 받을게요. 저는 이 옷을 마저 지어야겠어요.',
          reply: say('루비를 골무 옆에 두었어요. 왕자님께 돌아갈게요.'),
          after: { 'pm-fan': say('잠깐 곁을 지켜 달라고 했지만, 이제 가야겠어요. 루비는 골무 옆에 놓았어요.') }, next: 'needle' },
      ],
    },
  },
  endings: {
    bedside: { title: '바늘을 놓고 아이 곁에 앉는다.', text: '덜 수놓은 옷이 탁자에 있다. 제비가 날개로 바람을 보내는 동안 나는 아이 곁에 앉아 이마를 짚는다.' },
    message: { title: '내 말을 싣고 제비가 날아간다.', text: '제비가 창문 밖으로 날아간다. 탁자 위 골무 옆에 붉은 보석이 놓여 있다. 나는 손에 든 바늘을 내려다본다.' },
    needle: { title: '실을 꿴 바늘을 다시 든다.', text: '제비가 떠난 창가가 조용해졌다. 나는 수놓던 꽃잎을 잇는다. 침대에서 아이가 뒤척이는 소리가 들린다.' },
  },
  readings: [seamstressReading],
};
