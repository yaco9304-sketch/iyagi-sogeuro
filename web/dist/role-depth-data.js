import { roleWorks } from './role-experience-data.js';

const made = { kind: 'new', note: '앞서 고른 말에 이어지도록 새로 만든 가상 대화예요.' };
const say = (speaker, text) => ({ speaker, text, origin: { ...made } });
const edition = role => structuredClone(roleWorks.find(work => work.role === role));

const father = edition('father');
father.version = 'father-perspective-v2';
const fatherReplies = {
  'hf-hear': {
    'hf-listen': '제 말을 들어 주셔도, 아버지라 부르는 말까지 허락해 주실까요?',
    'hf-rule': '아까 법도를 넘는 말은 삼가라 하셨지요. 그 말씀을 넘지 않고 드릴 말씀이… 떠오르지 않습니다.',
    'hf-ask': '그 부름을 입 밖에 내고 싶었습니다. 지금은 말씀드려도 되는 것입니까?',
  },
  'hf-later': {
    'hf-listen': '배운 것을 펼칠 길도 여쭙고 싶지만, 오늘은 물러가겠습니다.',
    'hf-rule': '오늘은 물러가겠습니다. 다시 말씀드리려 해도 아까의 말씀이 마음에 걸립니다.',
    'hf-ask': '그 부름에 답을 듣지 못했지만, 오늘은 물러가겠습니다.',
  },
  'hf-end': {
    'hf-listen': '제 답답한 마음을 들어 주셨지만, 더 여쭙지 않고 물러가겠습니다.',
    'hf-rule': '삼가겠습니다. 물러가겠습니다.',
    'hf-ask': '아버지라 부르고 싶다는 말씀만 남기고 물러가겠습니다.',
  },
};
for (const choice of father.nodes.answer.choices) {
  choice.after = Object.fromEntries(Object.entries(fatherReplies[choice.id]).map(([first, text]) => [first, say('gildong', text)]));
}
father.endings.staying = {
  title: '나는 길동의 대답을 듣는다.',
  text: '조금 전 길동의 대답이 귀에 남는다. 나는 아직 그 부름을 허락하는 말은 하지 않았다.',
};
father.endings.later = {
  title: '길동이 물러간다.',
  text: '나는 길동이 떠난 자리를 바라본다. 길동의 마지막 대답이 귀에 남는다. 내가 한 말과 속에 남은 마음이 같았는지 돌아본다.',
};

// The situation line leads the reading; it should not tell the father's motive before the narrator does on page 2.
father.readings[0].context = '달밤에 길동이 아버지 앞에서 서러운 처지를 털어놓는 장면이에요.';

const emperor = edition('emperor-king');
emperor.version = 'emperor-perspective-v2';
// The praise and the delay are spoken in the room; the private question reaches only the courtier.
for (const choice of emperor.nodes.start.choices) {
  choice.listeners = choice.id === 'ek-private' ? ['courtier'] : ['courtier', 'weaver'];
}
const emperorReplies = {
  'ek-check': {
    'ek-delay': '폐하께서도 더 살피시겠다 하셨으니, 저도 섣불리 말씀드리지 않겠습니다.',
    'ek-agree': '폐하께서 아름답다 하시고 준비하라 하셨습니다. 저는… 행진 준비를 하겠습니다.',
    'ek-private': '고운 빛깔과 무늬라고 들었습니다. 제가 본 빛깔은… 말씀드리기 어렵습니다.',
  },
  'ek-go': {
    'ek-delay': '더 살피겠다 하시더니, 이제 준비하라 명하시는군요. 명을 받들겠습니다.',
    'ek-agree': '아름답다 하신 옷으로 행진을 준비하겠습니다.',
    'ek-private': '직공의 설명을 바탕으로 행진을 준비하겠습니다.',
  },
  'ek-wait': {
    'ek-delay': '더 살펴보시겠다 하셨지요. 큰 행진이 머지않았습니다만, 기다리라 하시면 기다리겠습니다.',
    'ek-agree': '이 옷으로 준비하라 하셨는데, 이제는 정하지 않으시는 겁니까?',
    'ek-private': '아직 정하지 않으셨다니요. 이 고운 빛깔과 무늬를 다시 한번 보시지요.',
  },
};
for (const choice of emperor.nodes.decide.choices) {
  choice.after = Object.fromEntries(Object.entries(emperorReplies[choice.id]).map(([first, text]) => [first, say(choice.reply.speaker, text)]));
}
emperor.nodes.decide.choices.find(choice => choice.id === 'ek-check').next = 'questioned';
emperor.endings.questioned = {
  title: '나는 베틀을 다시 본다.',
  text: '신하의 대답을 듣고 다시 보아도 내 눈에는 옷감이 보이지 않는다.',
};
emperor.endings.waiting = {
  title: '나는 옷을 정하지 않은 채 서 있다.',
  text: '직공은 내 결정을 기다린다. 나는 아직 옷감을 보지 못한다.',
};
emperor.endings.parade = {
  title: '나는 준비를 계속하라고 한다.',
  text: '신하가 행진 준비에 관한 내 말을 받는다. 아직 작업실에 있는 내 눈에는 옷감이 보이지 않는다.',
};

for (const work of [father, emperor]) {
  const first = work.nodes.start.choices.map(choice => choice.id);
  const later = Object.values(work.nodes).filter(node => node !== work.nodes.start).flatMap(node => node.choices.map(choice => choice.id));
  work.readings = work.readings.map(reading => ({ ...reading, actions: [...first, ...later], momentPriority: [...later, ...first] }));
}

export const roleDepthWorks = [father, emperor];
