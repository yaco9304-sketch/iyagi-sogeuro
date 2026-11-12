import { getEpisode } from './episode-registry.js';
import { additionalSceneArt } from './scene-art-assets.js';

const invented = { kind: 'new', note: '원작의 여러 학생을 바탕으로 새로 만든 한 친구와 창남이의 가상 대화예요.' };
const say = text => ({ speaker: 'changnam', text, origin: { ...invented } });
const narration = text => ({ kind: 'narration', text });
const speech = (speaker, text) => ({ kind: 'speech', speaker, text });
const firstIds = ['cf-joke', 'cf-cold', 'cf-wait'];
const laterIds = ['cf-name', 'cf-story', 'cf-stand'];
const pages = [
  [
    narration('창남이는 반에서 인기가 가장 좋은 쾌활한 소년이었다. 학생들은 시원스럽고 유쾌한 그를 ‘비행가’라고 불렀다. 걱정하는 동무에게 우스운 말을 잘 지어내고, 동무들이 곤란한 일을 만나면 좋은 의견도 잘 내놓았다.'),
    narration('줄거리 요약: 몹시 추운 날 체조 시간, 선생님이 웃옷을 벗으라고 했다. 창남이만 벗지 못하고 머뭇거렸다.'),
    speech('창남', '선생님, 만년 셔츠도 괜찮습니까?'),
    speech('선생님', '만년 셔츠가 뭐냐?'),
    speech('창남', '매, 매, 맨몸 말씀입니다.'),
  ],
  [
    narration('창남이가 웃옷을 벗었다. 셔츠도 적삼도 입지 않은 맨몸이었다. 선생님은 깜짝 놀라고 아이들은 깔깔 웃었다.'),
    speech('선생님', '왜 셔츠를 안 입었니?'),
    speech('창남', '없어서 못 입었습니다.'),
    narration('그때 선생님의 무섭던 눈에 눈물이 돌았다. 그리고 학생들의 웃음도 갑자기 사라졌다. 가난! 고생! 아아, 창남이네가 그렇게 몹시 가난했던가, 모두 생각했다.'),
  ],
  [
    narration('선생님이 눈물을 씻고 다정히 물었다.'),
    speech('선생님', '창남아! 정말 셔츠가 없니?'),
    speech('창남', '오늘하고 내일만 없습니다. 모레는 인천에서 형님이 올라와서 사 줍니다.'),
    narration('줄거리 요약: 선생님은 창남이에게 오늘은 웃옷을 입고 해도 된다고 하고, 학생들에게 창남이의 용기와 의기를 배우라고 했다. 그날부터 ‘비행가’라는 말은 없어지고 만년 셔츠라는 말이 온 학교에 퍼졌다.'),
    narration('그다음 날, 창남이가 교문 근처에 오자 온 학교 학생들이 크게 웃기 시작했다.'),
    narration('창남이는 양복 웃저고리에 얇고 해진 조선 겹바지를 입고, 맨발에 짚신을 신고 왔기 때문이었다.'),
    narration('그러나 창남이는 태평했다.'),
    speech('학생들', '고아원 학생 같아! 고아원이야.'),
  ],
  [
    narration('줄거리 요약: 동네에 큰불이 나자 창남이와 어머니는 입은 옷 한 벌씩만 남기고 이웃들에게 옷을 나눠 주었다. 창남이는 하나뿐인 셔츠와 양말을 두 벌씩 있다고 어머니께 거짓말하고 벗어 드렸다. 오늘 아침에도 춥지 않다고 어머니를 속였다며, 자기는 거짓말쟁이가 됐다고 고개를 숙였다.'),
    speech('창남', '저희 어머니는 제가 여덟 살 되던 해부터 앞을 보지 못하십니다.'),
    narration('체조 선생님의 얼굴에도 굵은 눈물이 흘렀다. 떠들썩하던 그 많은 학생들도 잠든 것처럼 조용해졌다. 여기저기서 조용히 훌쩍이는 소리만 들렸다.'),
  ],
];
export const shirtFriendReading = {
  id: 'friend-shirt-laughter', passage: 'friend-shirt-laughter', title: '창남이를 보며 웃는 아이들',
  pages, comparePage: 1, actions: [...firstIds, ...laterIds], momentPriority: [...laterIds, ...firstIds],
  context: '평소의 소개와 첫날 체조, 그다음 날의 웃음과 이야기를 들은 뒤를 네 쪽으로 나눴어요. 사이의 줄거리는 요약으로 표시했어요.',
  time: '원작에서 · 평소 소개, 첫날 체조와 그다음 날',
  location: '만년 셔츠 보관 전사본 1절 970–983행, 3절 1094–1128행, 3절 끝·4절 1130–1165·1186–1239행',
  question: '장면마다 달라지는 웃음과 침묵을 내가 창남이와 나눈 말과 함께 읽으면 어떻게 느껴지나요?',
  help: '쪽마다 시간을 구분해 보세요. 작품이 밝힌 말과 내가 짐작한 마음을 나누어 읽어요. 내 체험의 대답은 원작 친구의 대사가 아니라 새로 만든 반응이에요.',
  readingLabel: '제작진 현대어 옮김',
  reading: pages.flat().map(block => block.kind === 'speech' ? `${block.speaker}: “${block.text}”` : block.text).join('\n\n'),
};

export const shirtFriendWork = {
  episode: 'everlasting-shirt-v1', role: 'shirt-friend', roleName: '친구', version: 'shirt-friend-conversation-v1',
  start: 'beside', flexibleMeaning: true, title: '창남이 곁에 선 나', location: '체조를 다시 시작하기 전 · 운동장',
  opening: ['내 옆에서 아이들이 웃었다. 창남이가 셔츠가 없어서 못 입었다고 답하자 웃음이 멎었다. 창남이는 오늘하고 내일만 없고, 모레는 형님이 사 준다고 했다.', '선생님은 창남이의 용기를 배우라고 하고, 웃옷을 입고 체조해도 된다고 했다. 웃옷을 여민 창남이 곁에 내가 서 있다.'],
  sourceNote: `${getEpisode('everlasting-shirt-v1').source.rightsNote} ${getEpisode('everlasting-shirt-v1').source.license}`,
  sourceExplanation: '원작의 여러 학생을 바탕으로 새로 만든 한 친구의 자리예요. 원작에 이 친구의 이름이나 창남이와 둘이 나눈 말은 없어요. 내 체험의 창남이는 집 사정을 털어놓지 않아요. 원작에서 집 사정은 다음 날 선생님이 거듭 물은 뒤에야 반 앞에서 알려져요.',
  textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  art: { ...additionalSceneArt['everlasting-shirt-v1']['shirt-friend'], alt: '웃옷을 여미고 운동장에서 내 쪽을 보는 창남이, 뒤에서 기다리는 학생들' },
  speakers: { changnam: '창남' },
  nodes: {
    beside: {
      title: '웃옷을 입은 창남이가 내 쪽을 본다.', observation: '나는 창남이 곁에 서 있다. 다른 아이들의 말소리도 들린다.',
      line: say('나, 지금은 웃옷을 입고 체조해도 된대.'), question: '나는 창남이에게 뭐라고 말할까?',
      choices: [
        { id: 'cf-joke', label: '늘 하던 우스갯소리처럼 웃으며 묻기', speech: '만년 셔츠라니, 또 네가 지어낸 말이야?', reply: say('맨몸이니까 갈아입을 일은 없잖아. 그래도 오늘은 좀 춥다.'), next: 'answer' },
        { id: 'cf-cold', label: '셔츠가 없는 지금은 춥지 않은지 묻기', speech: '정말 셔츠가 없었구나. 지금은 춥지 않아?', reply: say('웃옷을 입으니 아까보다는 낫다. 셔츠가 없는 건 그대로지만.'), next: 'answer' },
        { id: 'cf-wait', label: '지금 말하지 않고 함께 있어도 되는지 묻기', speech: '지금 말하기 싫으면 말하지 않아도 돼. 같이 서 있을까?', reply: say('말하기 싫은 건 아닌데… 선생님이 용감하다고 하시니까 좀 쑥스럽다.'), next: 'answer' },
      ],
    },
    answer: {
      title: '창남이의 대답을 듣는다.', observation: '창남이의 대답과 조금 전 운동장에서 듣던 웃음이 함께 떠오른다.',
      question: '이 말을 듣고 어떻게 할까?',
      choices: [
        { id: 'cf-name', label: '만년 셔츠라고 불러도 되는지 묻기', speech: '나도 너를 만년 셔츠라고 불러도 돼?', reply: say('좋지! 내가 지은 이름이잖아. 만 년이나 간다니 든든하지?'),
          after: {
            'cf-joke': say('좋지! 내가 지은 이름이잖아. 만 년이나 간다니 든든하지?'),
            'cf-cold': say('아까는 춥지 않냐고 물었잖아. 나한테는 옷이 없는 날인데, 그 이름이 재미있어?'),
            'cf-wait': say('내가 먼저 꺼낸 말인데 뭘. 그래도 오늘은 그냥 창남이라고 불러 줘.'),
          }, next: 'name' },
        { id: 'cf-story', label: '셔츠가 없어진 까닭을 물어보기', speech: '셔츠는 어쩌다 없어진 거야?', reply: say('만년 셔츠는 원래 없어지지 않아. 없어진 건 그냥 보통 셔츠고. 그 얘기는 지금 말하고 싶지 않아.'),
          after: {
            'cf-joke': say('만년 셔츠는 원래 없어지지 않아. 없어진 건 그냥 보통 셔츠고. 그 얘기는 지금 말하고 싶지 않아.'),
            'cf-cold': say('선생님께 말한 대로야. 오늘하고 내일만 없어. 모레는 형님이 사 준대.'),
            'cf-wait': say('말하지 않아도 된다고 했잖아. 그 말대로 지금은 안 할래.'),
          }, next: 'story' },
        { id: 'cf-stand', label: '웃옷을 여미고 나란히 서자고 하기', speech: '선생님 말씀대로 웃옷을 여미고 같이 서자.', reply: say('방금은 웃더니, 이제는 같이 서 주는 거야? 웃옷부터 여며야겠다.'),
          after: {
            'cf-joke': say('방금은 웃더니, 이제는 같이 서 주는 거야? 웃옷부터 여며야겠다.'),
            'cf-cold': say('춥냐고 물었지? 이렇게 붙어 서면 셔츠 한 벌 값은 하겠다.'),
            'cf-wait': say('좋아. 말없이 서 있는 것도 괜찮네. 선생님 보신다, 앞을 보자.'),
          }, next: 'stand' },
      ],
    },
  },
  endings: {
    name: { title: '나는 창남이의 얼굴을 본다.', text: '나는 창남이 곁에 서 있다. 친구들의 말소리가 다시 들린다.' },
    story: { title: '나는 창남이 곁에 남는다.', text: '창남이 옆에서 잠깐 기다린다. 선생님이 줄을 살핀다.' },
    stand: { title: '창남이와 나란히 선다.', text: '창남이가 웃옷을 여미고 내 옆에 선다. 나도 앞을 향해 선다.' },
  },
  readings: [shirtFriendReading],
};
