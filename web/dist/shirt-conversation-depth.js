import { shirtOrigins, shirtReading, shirtMotherReading } from './representative-readings.js';

const invented = text => ({ speaker: 'teacher', text, origin: shirtOrigins.invented });
const adapted = (speaker, text, location) => ({ speaker, text, origin: { kind: 'adapted', scene: '체조 시간의 창남과 선생님', location: `만년 셔츠3절 · ${location}`, note: '해당 대목을 현대 표기로 옮겨 가상 대화에 놓았어요.' } });

export function createChangnamConversationV3(previous) {
  const work = structuredClone(previous);
  work.version = 'changnam-conversation-v3';
  work.sourceExplanation = '원작 첫날 체조 시간에서 출발해요. 만년 샤쓰라는 말 뒤에 선생님이 되묻고 호통치는 흐름을 남겼어요. 셔츠가 없다고 먼저 밝히거나 공개를 미루는 길은 가상이에요. 원작의 화재·어머니 이야기는 다음 날 나오지만, 내가 먼저 말하는 갈래에서는 공개 시점이 달라져요. 그림은 웃옷을 입은 모습을 유지해요.';
  const choice = id => Object.values(work.nodes).flatMap(node => node.choices).find(item => item.id === id);
  Object.assign(choice('s-joke'), {
    speech: '선생님, 만년 샤쓰도 좋습니까?',
    reply: adapted('teacher', '무엇? 만년 샤쓰? 그게 무어냐?', '“무엇? 만년 셔츠?”'), next: 'joke',
  });
  Object.assign(choice('s-private'), {
    reply: invented('따로? 지금은 체조 시간이다. 할 말이 있거든 여기서 해라.'), next: 'not-yet', sets: { scope: 'class' }, listeners: ['teacher', 'classmates'],
  });
  Object.assign(choice('s-public'), { sets: { scope: 'class', noShirtKnown: true } });
  work.nodes.joke = {
    title: '선생님이 만년 샤쓰가 무엇인지 묻는다.', observation: '옷깃을 잡은 손을 놓지 못한다. 선생님은 내 대답을 기다린다.', question: '무엇이라고 답할까?',
    choices: [
      { id: 's-bare-meaning', label: '맨몸을 뜻한다고 말하기', speech: '매, 매, 맨몸 말씀입니다.',
        reply: adapted('teacher', '벗어라!', '“매, 매, 맨몸 말씀입니다” 다음 호령'), next: 'ordered', sets: { joked: true }, listeners: ['teacher', 'classmates'] },
      { id: 's-joke-truth', label: '셔츠가 없다는 뜻을 바로 밝히기', speech: '안에 입을 셔츠가 없어서 그렇게 말했습니다.',
        reply: invented('셔츠가 없다고? 정말 입을 셔츠가 없는 것이냐?'), next: 'public', sets: { noShirtKnown: true }, listeners: ['teacher', 'classmates'] },
      { id: 's-joke-private', label: '여기서는 말하기 어렵다고 하기', speech: '친구들 앞에서는 말하기 어렵습니다. 따로 말씀드리고 싶습니다.',
        reply: invented('지금은 체조 시간이다. 웃옷을 못 벗는 까닭부터 말해라.'), next: 'not-yet', listeners: ['teacher', 'classmates'] },
    ],
  };
  const reveal = (id, label, speech) => ({ id, label, speech, sets: { noShirtKnown: true, scope: 'class' },
    reply: invented('정말 셔츠가 없니? 웃옷은 그대로 입고 있어라.'), next: 'public', listeners: ['teacher', 'classmates'] });
  work.nodes.ordered = {
    title: '호령이 들린다.', observation: '선생님이 내 앞으로 다가온다. 웃옷 안에는 셔츠가 없다.', question: '지금 어떻게 말할까?',
    choices: [
      reveal('s-no-shirt', '입을 셔츠가 없다고 밝히기', '없어서 못 입었습니다. 웃옷을 입고 하게 해 주십시오.'),
      { id: 's-hold-coat', label: '웃옷을 여민 채 다시 부탁하기', speech: '웃옷은 벗지 않겠습니다. 지금 모두에게 말하기는 어렵습니다.',
        reply: invented('다른 아이들은 벗고 있는데 너만 그러는 까닭이 무엇이냐?'), next: 'not-yet', listeners: ['teacher', 'classmates'] },
    ],
  };
  work.nodes['not-yet'] = {
    title: '말하지 않은 까닭이 남아 있다.', observation: '선생님은 체조를 시작하려 한다. 아직 내 셔츠 사정은 듣지 못했다.', question: '어디까지 말할까?',
    choices: [
      reveal('s-short-truth', '셔츠가 없다는 것만 말하기', '셔츠가 없어서 그렇습니다. 집안 이야기는 지금 하기 어렵습니다.'),
      { id: 's-wait-alone', label: '수업 뒤에 말하겠다는 뜻을 지키기', speech: '지금은 말씀드리기 어렵습니다. 수업 뒤에 기다리겠습니다.',
        reply: invented('그러면 옆에서 기다려라. 수업 뒤에 다시 묻겠다.'), next: 'unresolved', sets: { scope: 'unspoken' }, listeners: ['teacher', 'classmates'] },
    ],
  };
  work.nodes.public.observation = '선생님이 셔츠가 없다는 내 말을 들었다. 친구들도 우리 쪽을 보고 있다. 화재와 어머니 이야기는 아직 하지 않았다.';
  work.endings.unresolved = { title: '옆에서 체조를 바라본다.', text: '웃옷을 여민 채 기다린다. 선생님은 아직 까닭을 모르고, 나는 친구들과 떨어져 서 있다. 수업 뒤의 말은 남아 있다.' };
  // These older routes granted a private conversation before any information was disclosed.
  delete work.nodes.private;
  delete work.nodes.permission;
  work.readings = [structuredClone(shirtReading), ...structuredClone(previous.readings.slice(1))];
  work.readings[0].actions = work.readings[0].momentPriority = ['s-bare-meaning', 's-joke-truth', 's-short-truth', 's-wait-alone', 's-no-shirt', 's-joke', 's-public', 's-private'];
  work.readings[0].comparePages = { 's-bare-meaning': 1, 's-joke-truth': 2, 's-short-truth': 2, 's-no-shirt': 2, 's-wait-alone': 0 };
  return work;
}

export function createTeacherPerspectiveV2(previous) {
  const work = structuredClone(previous);
  work.version = 'teacher-perspective-v2';
  work.title = '웃옷을 벗지 않는 아이';
  work.opening = ['체조 시간이다. 모두 웃옷을 벗었는데 창남이만 그대로 서 있다.', '나는 체조를 지시했다. 창남이가 왜 웃옷을 벗지 않는지는 아직 듣지 못했다.'];
  work.sourceExplanation = '원작에서 선생님이 셔츠 사정을 알기 전부터 체험해요. 내가 먼저 묻거나 기다리는 길과 그 뒤 대답은 가상이에요. 만년 샤쓰를 되묻는 말과 셔츠가 없다는 대답은 원작에서 옮겼어요. 화재·어머니 사정은 이 체조 시간에 알려 주지 않아요.';
  work.nodes.start = {
    title: '창남이가 고개를 숙인다.', observation: '창남이는 웃옷을 입은 채 얼굴이 빨개졌다. 다른 학생들이 기다린다.', question: '어떤 말을 건넬까?',
    choices: [
      { id: 'st-command', label: '웃옷을 벗으라고 다시 지시하기', speech: '한창남, 왜 웃옷을 안 벗나?',
        reply: adapted('changnam', '선생님, 만년 샤쓰도 좋습니까?', '창남이의 첫 대답'), next: 'meaning' },
      { id: 'st-ask-first', label: '벗기 어려운 까닭부터 묻기', speech: '창남아, 웃옷을 벗기 어려운 까닭이 있니?',
        reply: { speaker: 'changnam', text: '안에 입은 셔츠가 없습니다.', origin: shirtOrigins.invented }, next: 'known', sets: { noShirtKnown: true } },
      { id: 'st-time-first', label: '지금은 입고 있다가 나중에 말하게 하기', speech: '지금은 입고 있어라. 수업 뒤에 왜 그런지 이야기하자.',
        reply: { speaker: 'changnam', text: '수업 뒤에 말씀드리겠습니다.', origin: shirtOrigins.invented }, next: 'unknown', sets: { privateOffered: true } },
    ],
  };
  work.nodes.meaning = {
    title: '처음 듣는 셔츠 이름이다.', observation: '창남이가 만년 샤쓰라고 말했다. 나는 그 뜻을 아직 모른다.', question: '이 말을 듣고 무엇을 물을까?',
    choices: [
      { id: 'st-meaning', label: '만년 샤쓰의 뜻을 묻기', speech: '무엇? 만년 샤쓰가 무어냐?', reply: adapted('changnam', '매, 매, 맨몸 말씀입니다.', '만년 셔츠의 뜻을 밝히는 대답'), next: 'bare' },
      { id: 'st-insist', label: '말 대신 지시를 따르라고 하기', speech: '우스운 소리 말고 웃옷을 벗어라.',
        reply: { speaker: 'changnam', text: '안에 입은 셔츠가 없습니다. 웃옷을 입고 하겠습니다.', origin: shirtOrigins.invented }, next: 'known', sets: { noShirtKnown: true } },
    ],
  };
  work.nodes.bare = {
    title: '맨몸이라는 말을 듣는다.', observation: '창남이의 웃옷이 여며져 있다. 셔츠를 왜 입지 않았는지는 아직 모른다.', question: '어떻게 되물을까?',
    choices: [
      { id: 'st-why-shirt', label: '셔츠를 입지 않은 까닭 묻기', speech: '왜 셔츠를 안 입었니?', reply: adapted('changnam', '없어서 못 입었습니다.', '셔츠가 없는 까닭'), next: 'known', sets: { noShirtKnown: true } },
      { id: 'st-pause', label: '지금은 더 묻지 않고 웃옷을 입게 하기', speech: '웃옷은 그대로 입어라. 지금은 더 묻지 않겠다.',
        reply: { speaker: 'changnam', text: '웃옷을 입고 서 있겠습니다.', origin: shirtOrigins.invented }, next: 'unknown' },
    ],
  };
  work.nodes.known = { ...structuredClone(previous.nodes.start), line: undefined };
  work.nodes.known.title = '입을 셔츠가 없다는 대답이다.';
  work.nodes.known.observation = '창남이에게 셔츠가 없다는 것을 알았다. 아이들이 우리 쪽을 보고 있다. 집안에서 무슨 일이 있었는지는 아직 모른다.';
  work.endings.unknown = { title: '묻지 않은 까닭', text: '창남이는 웃옷을 입고 체조할 수 있다. 왜 벗지 못했는지는 더 듣지 않았다. 내가 아는 것과 짐작한 것을 나누어 생각해 본다.' };
  work.readings[0].actions = work.readings[0].momentPriority = ['st-praise', 'st-private', 'st-stop', 'st-why-shirt', 'st-ask-first', 'st-time-first', 'st-meaning', 'st-command', 'st-insist', 'st-pause'];
  return work;
}
