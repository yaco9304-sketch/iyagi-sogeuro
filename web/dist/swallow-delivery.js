const origin = (kind, location, note) => ({ kind, scene: '둘째 밤 · 작가에게 전하는 사파이어', location: `The Happy Prince · 보관 1910년 영문판 ${location}`, note });
const delivery = origin('adapted', '764~775행', '원작의 전달 행동과 작가의 말을 제비의 시점에서 짧게 옮겼어요.');
const pause = origin('new', '748~770행', '왕자가 움직이지 못하고 제비가 눈을 전한다는 조건을 유지했어요. 전달을 미루는 행동과 그 자리의 모습은 가상이에요.');
const seen = (text, source = delivery) => ({ speaker: 'observation', text, origin: source });

export function createSwallowDelivery(previous) {
  const work = structuredClone(previous);
  work.version = 'swallow-delivery-v2';
  work.hasActions = true;
  work.speakers.observation = '내가 보고 들은 것';
  work.speakers.writer = '작가';
  work.sourceExplanation = '루비를 전한 다음 밤에서 시작해요. 왕자의 부탁에 답한 뒤 사파이어를 전할지 직접 정해요. 보석을 가져다주는 행동과 작가의 말은 원작을 바탕으로 옮겼어요. 전달을 미루거나 떠나는 길은 가상이며, 그 뒤 작가나 왕자에게 무슨 일이 생겼는지는 정하지 않아요.';
  for (const choice of work.nodes.night.choices) choice.sets = { eyes: 2, carryingEye: false, deliveredEye: false };
  for (const choice of work.nodes.answer.choices) {
    if (['sw-agree', 'sw-refuse'].includes(choice.id)) choice.next = 'sapphire';
  }
  work.nodes.sapphire = {
    title: '내가 움직여야 보석이 닿는다.',
    observation: '왕자의 두 눈은 아직 푸르게 빛난다. 머물겠다고 말하는 것과 눈을 전하는 것은 다르다. 나는 받침대 곁에 있다.',
    question: '이제 어떻게 할까?',
    choices: [
      { id: 'sw-carry-eye', kind: 'action', label: '사파이어 하나를 물고 다락방으로 날아가기',
        speech: '왕자의 사파이어 눈 하나를 떼어 물고, 작가의 다락방으로 날아간다.',
        sets: { eyes: 1, carryingEye: true }, listeners: [], next: 'garret',
        reply: seen('지붕의 구멍으로 들어왔다. 작가는 손에 고개를 묻고 있다. 책상에는 종이와 시든 제비꽃이 있다. 내 날갯짓에 고개를 들지 않는다.') },
      { id: 'sw-wait-eye', kind: 'action', label: '눈을 가져가지 않고 곁에 머물기',
        speech: '눈에는 손대지 않고 왕자의 받침대 곁에 머문다.',
        sets: { eyes: 2, carryingEye: false, deliveredEye: false }, listeners: [], next: 'waiting-eye',
        reply: seen('왕자의 두 눈은 그대로다. 나는 사파이어를 가져가지 않았다.', pause) },
    ],
  };
  work.nodes.garret = {
    title: '보석은 아직 내게 있다.', location: '작가의 다락방',
    image: { src: 'assets/scenes/prince-writer-observation-v1.webp', width: 1672, height: 941,
      alt: '작가의 다락방으로 다가가며 바라본 밤의 지붕과 책상에 고개를 묻은 작가' },
    observation: '왕자에게는 눈 하나가 남아 있다. 나는 사파이어를 물고 있다. 작가는 아직 고개를 들지 않았다.',
    question: '사파이어를 어떻게 할까?',
    choices: [
      { id: 'sw-place-eye', kind: 'action', label: '시든 제비꽃 위에 사파이어 놓기',
        speech: '시든 제비꽃 위에 사파이어를 내려놓는다.',
        sets: { carryingEye: false, deliveredEye: true }, listeners: [], next: 'delivered',
        reply: { speaker: 'writer', text: '이제 내 작품을 알아주는 사람이 생겼구나. 나를 아주 좋아하는 사람이 보냈나 봐. 이제 희곡을 마칠 수 있겠어.', origin: delivery } },
      { id: 'sw-hold-eye', kind: 'action', label: '아직 내려놓지 않고 물고 있기',
        speech: '사파이어를 내려놓지 않고 그대로 물고 있는다.',
        sets: { carryingEye: true, deliveredEye: false }, listeners: [], next: 'holding',
        reply: seen('사파이어는 내 부리에 남아 있다. 책상 위에는 내가 놓은 보석이 없다.', pause) },
    ],
  };
  work.endings['waiting-eye'] = { title: '부탁에 답한 뒤, 곁에 남았다.', text: '왕자에게는 눈 둘이 남아 있다. 작가에게 보석은 전하지 않았다. 왕자는 받침대에서 움직일 수 없다.' };
  work.endings.delivered = { title: '보석을 본 작가의 말을 듣는다.', text: '작가는 보석을 보고 기뻐한다. 내가 들은 말에는 왕자도 제비도 나오지 않는다. 사파이어는 작가의 책상에 있고, 왕자에게는 눈 하나가 남았다.' };
  work.endings.holding = { title: '아직 전달하지 않은 보석', text: '왕자에게는 이미 눈 하나만 남았다. 하지만 보석은 아직 내게 있고 작가의 책상에는 없다. 이 뒤의 일은 아직 겪지 않았다.' };
  const reading = work.readings[0];
  reading.context = '둘째 밤의 부탁과 전달을 읽어요. 내가 실제로 전했는지, 원작에서만 읽은 일인지를 구별해 보세요.';
  reading.actions = [...reading.actions, 'sw-carry-eye', 'sw-wait-eye', 'sw-place-eye', 'sw-hold-eye'];
  reading.momentPriority = ['sw-place-eye', 'sw-hold-eye', 'sw-wait-eye', 'sw-carry-eye', ...reading.momentPriority];
  reading.comparePages = { 'sw-place-eye': 2, 'sw-hold-eye': 2, 'sw-carry-eye': 2, 'sw-wait-eye': 1 };
  reading.help = '부탁에 답한 말과 실제로 한 행동을 나누어 보세요. 작가가 보석을 보낸 이를 어떻게 짐작하는지, 왕자가 눈을 내준 일과 함께 읽으면 어떤 생각이 드나요? 전달하지 않은 길의 다음 사건은 원작과 같다고 단정하지 않아요.';
  return work;
}
