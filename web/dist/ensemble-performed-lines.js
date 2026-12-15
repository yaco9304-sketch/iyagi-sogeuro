import { soloResponse } from './ensemble-echoes.js';
import { hasPictureScenes } from './ensemble-picture-editions.js';
import { sceneLine } from './prince-scene-lines.js';

// Words for the character played by the program. Student-authored speech takes precedence.
/** @type {Record<string, Record<string, Record<string, string>>>} */
const dialogue = {
  'palace-draft-v4': {
    claim: { liver: '제 간은 산에 두고 왔소.', ask: '자라 공, 내가 어떻게 육지로 돌아갈 수 있소?', stop: '내 간을 내줄 수는 없소.', 'ask-need': '자라 공, 어찌하여 내 간이 필요하오?' },
    relay: { quote: '용왕님, 방금 토끼가 한 말을 그대로 아뢰겠습니다.', check: '간이 있는지는 못 봤습니다.', question: '토끼 공, 용왕님께 뭐라고 답하시겠소?', 'separate-evidence': '토끼 공, 무엇을 직접 보았고 무엇을 전해 들었소?' },
    'turtle-condition': { scope: '육지까지는 데려다주겠소. 그 뒤의 일까지 약속할 수는 없소.', mission: '용왕께서 함께 다녀오라 하셨소. 내 등에 오르시오.', hold: '돌아온 뒤의 일까지는 약속 못 하오. 잠시 여기서 기다립시다.' },
    shore: { reveal: '간을 어찌 몸 밖에 두고 다니겠소?', leave: '나는 용궁으로 돌아가지 않겠소.', hear: '자라 공, 빈손으로 돌아가면 어찌 되오?', whisper: '나는 여기 남겠소.', call: '돌아가지 않겠소!' },
    plea: { plead: '토끼 공, 내 빈손을 좀 보시오. 용왕께 어찌 돌아가겠소?', confirm: '그럼 여기 남겠다는 말이오?', report: '그대에게 들은 대로 돌아가 아뢰겠소.' },
    last: { explain: '내 목숨을 지키려 그리 말했소.', leave: '나는 여기 남겠소.' },
    'return-report': { full: '간은 못 구했지만, 그대가 왜 그리 말했는지도 전하겠소.', result: '간을 구하지 못했다고 아뢰겠소.', confirm: '여기 남겠다는 뜻으로 아뢰면 되겠소?' },
    'shore-goodbye': { boundary: '용궁에 다시 가겠다고 약속한 적은 없소. 여기서 헤어집시다.', reason: '내가 왜 그랬는지도 전해 주시오.' },
  },
  'honggildong-v3': {
    moon: { wish: '저도 아버지를 아버지라 부르고 싶습니다.', hurt: '한집에 살면서도 아버지라 부를 수 없어 서럽습니다.', ask: '아버지께서는 저를 어떻게 여기십니까?', 'ask-rule': '저는 왜 아버지를 아버지라 부르지 못합니까?' },
    father: { listen: '무엇이 그리 서러웠느냐? 더 말해 보아라.', rule: '길동아, 이 집안의 법도가 그것을 허락하지 않는구나.', comfort: '미안하구나. 지금은 네가 바라는 대로 부르게 해 줄 수가 없구나.', 'explain-fear': '네가 그 말을 했다가 이 집에서 다칠까 봐 염려되는구나.' },
    'father-listening': { heard: '그 말을 품고 지냈구나. 더 들려주겠느냐?', limit: '네 마음은 들었다. 허나 내가 허락하지 못하는 일도 있구나.', fear: '길동아, 내게는 네가 다칠까 하는 걱정이 있다.' },
    'father-reason': { fear: '내가 네 편만 들어 주었다가 네가 집안 법도를 넘었다는 소리를 들을까 두렵구나.', custom: '네 어머니의 신분을 따지는 이 집안 법도가 네가 바라는 호칭을 막는구나.' },
    'mother-reply': { why: '길동아, 어찌하여 집을 떠나려 하느냐?', stay: '얘야, 조금만 더 내 곁에 있으면 안 되겠니?', where: '집을 나가면 어디로 가려 하느냐?', 'hear-plan': '네가 생각해 둔 일이 있다면 들려다오.' },
    'mother-heard': { 'ask-rule': '법도라는 말을 들었을 때, 너는 뭐라고 답하고 싶었니?', 'ask-fear': '아버지가 염려하신다는 말을 듣고 네 마음은 어땠느냐?', 'ask-sorry': '아버지가 미안하다고 하셨구나. 너는 그때 무슨 말을 삼켰니?', 'ask-wish': '아버지가 네 말을 더 듣고 싶어 하셨구나. 네 바람을 내게도 들려주겠니?', 'ask-spoken': '그 말씀을 너는 어떻게 들었니?', hear: '길동아, 그 말을 들을 때 네 마음은 어땠니?' },
  },
  'everlasting-shirt-v1': {
    shoes: { ask: '창남아, 신발은 어쩌다 그렇게 고쳐 신었니?', greet: '창남아, 먼 길을 왔구나.', quiet: '창남아, 체조를 시작하기 전에 우리 잠깐 따로 이야기하자.' },
    'quiet-question': { shoes: '그 신발로 오는 길에 발이 불편하지는 않았니?', school: '먼 길을 왔는데 수업에 함께하기 힘든 점이 있니?' },
    'quiet-answer': { shoes: '오다가 구두를 고쳐 신었어요. 그래서 여기까지 올 수 있었어요.', fire: '저희 마을에 불이 났어요.', later: '선생님, 그 이야기는 나중에 말씀드리고 싶어요.' },
    teacher: { allow: '그래. 겉옷을 입은 채로 같이 하렴.', listen: '창남아, 우리 둘이서 잠깐 이야기하자.', question: '창남아, 어디까지 이야기하고 싶니?', defer: '지금 이야기하지 않아도 된다. 말하고 싶을 때 들려다오.' },
    'teacher-private': { 'keep-jacket': '겉옷은 입고 있어도 된다.', time: '괜찮다. 네가 이야기하고 싶을 때 듣겠다.' },
    'teacher-understands': { ask: '창남아, 그 차림으로 집에 가면 어머니께서 알아보시지 않니?', listen: '어머니 이야기도 더 들려주고 싶니?', stop: '그래. 오늘은 여기까지만 이야기하자.' },
    last: { revise: '창남아, 처음에 내가 미처 몰랐구나.', ask: '더 들려주고 싶은 말이 있니?', thanks: '이야기해 줘서 고맙다, 창남아.' },
  },
  'emperor-clothes-v1': {
    loom: { ask: '직공들이여, 그 무늬가 어떤 모양이오?' },
    report: { truth: '폐하, 제 눈에는 옷감이 한 올도 보이지 않았습니다.', praise: '폐하, 직공들이 들려준 무늬 이야기가 참으로 훌륭합니다.', uncertain: '폐하, 아직 확실히 모르겠습니다. 다시 가서 보겠습니다.', compare: '무늬 설명은 들었사오나, 제 눈으로 본 옷감은 없습니다.' },
    king: { inspect: '내가 직접 가서 보겠다.', question: '그대가 직접 본 것이냐?', delay: '확실해질 때까지 행진 준비를 미루어라.', 'ask-pressure': '보이지 않는다는 말을 하기가 어째서 힘들었느냐?' },
    question: { admit: '폐하, 실은 제 눈에는 보이지 않았습니다.', repeat: '폐하, 직공들이 무늬가 훌륭하다고 했습니다.', separate: '직공들의 설명은 들었지만 옷감은 보지 못했습니다.' },
    'minister-witness': { empty: '폐하, 제가 본 것은 빈 베틀뿐입니다.', heard: '설명은 들었지만 옷감은 못 봤습니다.' },
    'king-hears': { ask: '그대가 본 것은 무엇이고, 길에서 들은 말은 무엇이냐?' },
  },
};

export function performedLine(episode, edition, event, program, events = []) {
  const answer = program && soloResponse(episode, edition, event, events);
  if (answer) return answer;
  const recorded = sceneLine(episode, event, edition);
  if (recorded.speech || !program || !hasPictureScenes(edition) || event.private) return recorded;
  if (episode === 'palace-draft-v4' && event.node === 'relay' && event.action === 'quote') {
    const claim = events.findLast(previous => previous.id < event.id && previous.node === 'claim' && !previous.private);
    if (claim?.speech) return {speech: true, text: '용왕님, 토끼는 ‘' + claim.speech + '’ 하고 말했습니다.'};
    if (claim?.action === 'ask') return {speech: true, text: '용왕님, 토끼가 육지로 돌아갈 길을 묻습니다.'};
    if (claim?.action === 'liver') return {speech: true, text: '용왕님, 토끼는 제 간을 산에 두고 왔다고 합니다.'};
  }
  const spoken = dialogue[episode]?.[event.node]?.[event.action];
  return spoken ? { speech: true, text: spoken } : recorded;
}
