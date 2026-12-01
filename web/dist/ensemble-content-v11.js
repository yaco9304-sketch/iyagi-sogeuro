import { revisedWorks } from './ensemble-content-v10.js';

// ensemble-v11: every path reaches the last scene (branch_design.md §3.4).
// Hong Gildong first: the night in the guarded room no longer ends the story.
export const continuedWorks = structuredClone(revisedWorks);

const choice = (node, id) => node.choices.find(item => item.id === id);
// A later call wins: variants are matched from the front.
const variant = (node, when, text) => {
 node.variants = [{when,text}, ...(node.variants ?? [])];
};
const fallbackVariant = (node, when, text) => {
 node.variants = [...(node.variants ?? []), {when,text}];
};

{
 const work = continuedWorks['honggildong-v3'], n = work.nodes;
 const homeTitle = '집 안에서 맞은 날들';

 const stay = choice(n['shelter-choice'], 'stay');
 stay.next = 'morning';
 delete stay.set.outcome;

 n.morning = {
  scene: 2,
  actor: 1,
  requires: {sheltered: true},
  text: `날이 밝자 길동이 지내던 방에서 특재와 관상녀가 쓰러져 있는 것이 발견되었다. 인형이 내 앞에 와서 숨기지 못하고 말했다. 초난이 자객을 사서 길동을 없애려 했다는 것이다.

밤새 사람을 세워 길동을 지킨 것은 잘한 일이었다. 그러나 집 안에서 두 사람이 죽었고, 그 일을 꾸민 사람도 이 집에 있다. 길동은 아직 내 곁의 방에 있다. 무엇부터 할까?`,
  choices: [
   {id: 'expel', label: '초난을 집에서 내보내기', next: 'morning-gildong', set: {morningAct: 'expel'}},
   {id: 'hide', label: '그 밤 일을 밖에 알리지 말라고 집안사람들에게 이르기', next: 'morning-gildong', set: {morningAct: 'hide'}},
   {id: 'hear', label: '길동을 불러 그 밤 일을 처음부터 다시 듣기', next: 'morning-gildong', set: {morningAct: 'heard'}},
  ],
  partner: {fallback: 'expel', after: {}},
  readingQuestions: {
   expel: '원작에서 홍 판서는 초난이 꾸민 일을 알고 어떻게 했나요? 그때 길동은 어디에 있었나요?',
   hide: '원작에서 홍 판서가 집안사람들에게 당부한 말은 무엇인가요? 그 당부는 누구를 지키려는 것이었을까요?',
   hear: '원작에서 홍 판서는 그 밤의 일을 누구에게서 알게 되었나요?',
  },
 };

 n['morning-gildong'] = {
  scene: 2,
  actor: 0,
  requires: {sheltered: true},
  text: `아침에 아버지가 초난을 집에서 내보내셨다는 말을 들었다. 밤새 문 앞을 지킨 사람도 이제 물러갔다. 오늘 밤에는 칼을 든 사람이 찾아오지 않을 것이다.

그런데 아버지는 아버지라 불러도 된다는 말씀은 하지 않으셨다. 형도 나를 동생이라 부르지 않는다. 두 사람이 내 손에 죽은 일도 사라지지 않았다. 위험이 하나 걷힌 이 집에서 나는 어떻게 할까?`,
  variants: [
   {when: {morningAct: 'hide'}, text: `아침에 아버지는 집안사람들에게 그 밤 일을 밖에 내지 말라고 이르셨다. 두 사람의 일은 조용히 덮였다. 초난은 아직 이 집에 있다.

지난밤에는 아버지가 나를 지켜 주셨다. 그래도 일이 덮이는 것을 보니, 이 집이 먼저 지키려는 것이 무엇인지 알 것 같다. 나는 여전히 아버지를 아버지라 부르지 못한다. 이 집에서 나는 어떻게 할까?`},
   {when: {morningAct: 'heard'}, text: `아침에 아버지가 나를 불러 그 밤 일을 처음부터 다시 물으셨다. 나는 특재가 한 말과 내가 한 일을 숨기지 않고 말했다. 아버지는 끝까지 들으셨다.

내 말을 들어 주시는 아버지가 고마웠다. 그래도 이 집에서 내 자리는 그대로다. 아버지를 아버지라, 형을 형이라 부르지 못하는 날이 내일도 이어질 것이다. 이 집에서 나는 어떻게 할까?`},
  ],
  choices: [
   {id: 'leave-status', label: '이 집에서 받는 대우가 그대로라 떠나겠다고 말하기', next: 'permission', set: {leaveReason: 'status'}},
   {id: 'leave-deaths', label: '두 사람의 죽음을 지고 이 집에 머물 수 없다고 말하기', next: 'permission', set: {leaveReason: 'deaths'}},
   {id: 'stay-again', label: '아버지 곁에 더 머물겠다고 말하기', next: 'household', set: {stayedAgain: true}},
  ],
  partner: {fallback: 'leave-status', after: {'morning/hear': 'stay-again'}},
  readingQuestions: {
   'leave-status': '원작의 길동은 돌문 안의 무리에게 집을 떠난 까닭을 무엇이라고 말하나요?',
   'leave-deaths': '원작에서 길동은 두 사람을 죽인 뒤 무엇을 깨닫고 칼을 던지나요?',
   'stay-again': '원작에서 홍 판서는 길동을 산정에 머물게 한 뒤 어떻게 대했나요? 그때 길동은 어떤 마음이었나요?',
  },
 };

 const fatherPermission = '나는 이제 나를 아버지라, 인형을 형이라 부르라고 했다. 부를 말을 허락하는 일은 내 손에 있다. 문 밖에서 겪을 일까지 내가 막아 줄 수는 없다. 길동에게 어떤 말을 더 남길까?';
 const morningMemories = [
  ['expel', '아침에는 초난을 내보냈다. 나는 이제 길동이 이 집에 남을 수도 있다고 여겼다.', '아침에 아버지가 초난을 내보내셨다는 말을 들었다.'],
  ['hide', '아침에는 그 밤 일을 밖에 알리지 말라고 일렀다. 초난은 아직 집에 있다.', '아침에 아버지는 그 밤 일을 밖에 내지 말라고 이르셨다. 초난은 아직 집에 있다.'],
  ['heard', '아침에는 길동을 불러 그 밤에 있었던 일을 처음부터 들었다.', '아침에 아버지는 내가 그 밤에 겪은 일을 끝까지 들어 주셨다.'],
 ];
 const departureReasons = [
  ['status', '이 집에서 받는 대우는 그대로라며 떠나겠다고 한다.', '지켜 주신 일은 고맙다. 그래도 이 집에서 어머니와 내가 받는 대우는 하룻밤으로 바뀌지 않는다.'],
  ['deaths', '두 사람의 죽음을 지고 이 집에 머물 수 없다며 떠나겠다고 한다.', '아버지는 나를 지켜 주셨다. 그래도 그 밤 두 사람이 내 손에 죽은 일은 내가 지고 가야 한다.'],
 ];
 for (const [morningAct, fatherMemory, gildongMemory] of morningMemories) {
  for (const [leaveReason, fatherReason, gildongReason] of departureReasons) {
   const when = {sheltered: true, morningAct, leaveReason};
   variant(n.permission, when, `하룻밤 길동을 내 곁에 두고 지켰다. ${fatherMemory} 길동은 ${fatherReason}

${fatherPermission}`);
   variant(n.farewell, when, `아버지는 하룻밤 사람을 세워 나를 지켜 주셨다. ${gildongMemory} 내가 떠나겠다고 하자 이제 아버지와 형을 그렇게 불러도 좋다고 하셨다.

${gildongReason} 어머니께도 인사를 드린 뒤 문을 나서려고 한다.`);
  }
 }

 const [denOpening, denArrival, , denDecision] = n.den.text.split('\n\n');
 const denTail = `${denArrival} 그들이 시험 삼아 가리킨 천 근짜리 돌을 내가 들어 보이자, 나를 우두머리로 삼았다.

${denDecision}`;
 n.den.text = `${denOpening}\n\n${denTail}`;
 variant(n.den, {sheltered: true}, `아침 해가 뜬 뒤에 집을 나섰다. 아버지가 하룻밤 지켜 주신 방을 뒤로 하고 나왔지만, 어디에 가서 살겠다고 정해 놓은 길은 없었다. 사람이 사는 곳을 찾으려고 산 안쪽으로 갈수록 지붕은 보이지 않고 산과 바위가 겹쳐 보였다. 이 길에 누군가 있을까 싶던 때 커다란 돌문을 만났다.

${denTail}`);
 variant(n.den, {stayedAgain: true}, `산정에서 여러 날을 보낸 뒤 집을 나섰다. 아버지가 지켜 주신 방도, 날마다 나를 살피던 눈길도 뒤에 두었다. 어디에 가서 살겠다고 정해 놓은 길은 없었다. 산 안쪽으로 갈수록 지붕은 보이지 않고 산과 바위가 겹쳐 보였다. 그러다 커다란 돌문을 만났다.

${denTail}`);

 const rumorBase = n['father-rumor'].text.split('\n\n')[1];
 fallbackVariant(n['father-rumor'], {stayedAgain: true}, `길동이 산정에서 지내다 끝내 집을 나선 지 여러 달이 흘렀다. 날마다 사람을 시켜 살폈던 방은 비어 있다. 곁에 두고 지켜보는 것만으로는 아이를 이 집에 붙들 수 없었다.

${rumorBase}`);
 fallbackVariant(n['father-rumor'], {sheltered: true}, `길동이 문을 나서고 여러 달이 흘렀다. 그 밤 사람을 세워 길동을 지켰던 방은 비어 있다. 하룻밤은 지켜 줄 수 있었지만, 아이가 이 집에 머물 까닭까지 만들어 주지는 못했다.

${rumorBase}`);

 // Staying again: an independent last scene inside the house.
 n.household = {
  scene: 3,
  actor: 1,
  title: homeTitle,
  requires: {stayedAgain: true},
  text: `길동은 집에 남겠다고 했다. 나는 길동을 산정에 머물게 하고 하는 일마다 살폈다. 그 밤 같은 일이 다시 일어나지 않게 하려는 것이었다. 그러나 길동을 대하는 집안사람들의 눈길은 그 밤 전과 다르지 않았다. 부인과 인형도 길동 앞에서 말을 아꼈다.

그런데 길동이 병서와 천문 지리를 밤늦도록 읽는다는 말을 들었다. 재주가 많은 아이다. 그 재주가 어디로 향할지 걱정이 된다. 집에 남은 아들에게 무엇을 해 줄까?`,
  choices: [
   {id: 'allow', label: '이제 아버지와 형을 그렇게 불러도 된다고 허락하기', next: 'household-gildong', set: {kinshipAllowed: true, homeFather: 'allow'}},
   {id: 'watch', label: '지금처럼 곁에 두고 지켜보기', next: 'household-gildong', set: {homeFather: 'watch'}},
   {id: 'talk', label: '공부하는 까닭을 직접 묻기', next: 'household-gildong', set: {homeFather: 'talk'}},
  ],
  partner: {fallback: 'watch', after: {'morning/hear': 'talk'}},
  readingQuestions: {
   allow: '원작에서 홍 판서가 호부호형을 허락한 때는 언제인가요? 그때 길동은 무엇을 하려던 참이었나요?',
   watch: '원작에서 홍 판서가 길동을 산정에 머물게 하고 살핀 까닭은 무엇이었나요?',
   talk: '원작의 홍 판서는 길동이 공부한다는 것을 알고 무엇을 걱정했나요?',
  },
 };

 n['household-gildong'] = {
  scene: 3,
  actor: 0,
  title: homeTitle,
  requires: {stayedAgain: true},
  text: `나는 산정에서 지낸다. 아버지가 보낸 사람이 내가 무엇을 하는지 살핀다. 그 밤처럼 칼을 든 사람은 오지 않지만, 내가 어디로 가고 무엇을 하는지 모두 아버지께 전해진다.

할 일이 없어 병서와 천문 지리를 읽는다. 책을 덮으면 아버지를 아버지라 부르지 못하는 날이 또 지나간다. 이 집에서 나는 무엇을 할까?`,
  variants: [
   {when: {homeFather: 'allow'}, text: `아버지가 이제 아버지와 형을 그렇게 불러도 된다고 하셨다. 오래 기다린 말이다. 처음으로 형을 형이라 불렀을 때 형은 잠시 머뭇거렸다.

집안의 대우가 한꺼번에 바뀌지는 않았다. 어머니와 나를 보는 집안사람들의 눈길도 그대로다. 그래도 부를 이름 하나는 생겼다. 이 집에서 나는 무엇을 할까?`},
   {when: {homeFather: 'talk'}, text: `아버지가 내 방에 오셔서 왜 병서를 읽느냐고 물으셨다. 나는 집 안에서는 쓸 곳이 없는 재주라도 갈고 싶다고 말씀드렸다. 아버지는 한참 아무 말씀이 없으셨다.

아버지는 내 말을 들으셨지만 내가 이 집에서 할 수 있는 일이 늘어난 것은 아니다. 이 집에서 나는 무엇을 할까?`},
  ],
  choices: [
   {id: 'mother', label: '어머니 곁을 지키며 집에 남기', next: 'household-evening', set: {homeEnd: 'mother'}},
   {id: 'study', label: '집에 남아 공부를 이어 가기', next: 'household-evening', set: {homeEnd: 'study'}},
   {id: 'leave-late', label: '끝내 집을 나서기로 하기', next: 'den', set: {leftHome: true, leaveReason: 'late'}},
  ],
  partner: {fallback: 'study', after: {'household/allow': 'mother'}},
  readingQuestions: {
   mother: '원작에서 어머니 춘낭은 떠나는 길동에게 무엇을 바랐나요?',
   study: '원작에서 길동이 산정에서 공부한 것은 무엇이고, 그 재주는 뒤에 어디에 쓰였나요?',
   'leave-late': '원작의 길동은 집을 나선 뒤 처음 무엇을 만났나요?',
  },
 };

 // The father has the last word at home, as the original father worries about the son's talent (1152~1154).
 n['household-evening'] = {
  scene: 3,
  actor: 1,
  title: homeTitle,
  requires: {stayedAgain: true},
  text: `몇 달이 지났다. 길동은 아침이면 어머니 방에 문안을 드리고, 낮에는 산정에서 지낸다. 그 밤 뒤로 칼을 든 사람은 다시 오지 않았다. 초난의 일도 집 밖으로 새어 나가지 않았다.

그런데 길동이 읽는 책은 날로 늘어난다. 병서와 천문 지리를 익힌 아이가 이 집 안에서 그 재주를 어디에 쓸 수 있을까. 벼슬길도 서자에게는 열려 있지 않다. 재주가 많은 아이가 큰 뜻을 품으면 언젠가 관상녀가 한 말처럼 될까 걱정이 된다. 저녁에 길동을 마주하면 무슨 말을 할까?`,
  variants: [
   {when: {homeEnd: 'mother'}, text: `몇 달이 지났다. 길동은 어머니 곁을 떠나지 않는다. 아침저녁으로 어머니 방에 들러 문안을 드리고, 어머니가 무엇을 걱정하시는지 먼저 묻는다고 한다. 그 밤 뒤로 칼을 든 사람은 다시 오지 않았다.

그래도 길동이 밤늦게까지 책을 읽는다는 말은 계속 들려온다. 병서와 천문 지리를 익힌 아이가 이 집 안에서 그 재주를 어디에 쓸 수 있을까. 벼슬길도 서자에게는 열려 있지 않다. 재주가 많은 아이가 큰 뜻을 품으면 언젠가 관상녀가 한 말처럼 될까 걱정이 된다. 저녁에 길동을 마주하면 무슨 말을 할까?`},
  ],
  choices: [
   {id: 'value', label: '네 재주를 아낀다고 말해 주기', next: 'end', set: {homeWord: 'value', outcome: '홍 판서는 길동의 재주를 아낀다고 말했다. 길동은 고개를 숙였지만, 그 재주를 쓸 자리는 여전히 집 밖에 있었다.'}},
   {id: 'warn', label: '재주를 함부로 드러내지 말라고 이르기', next: 'end', set: {homeWord: 'warn', outcome: '홍 판서는 재주를 함부로 드러내지 말라고 일렀다. 길동은 대답했지만, 그날 밤에도 책을 덮지 않았다.'}},
   {id: 'silent', label: '아무 말 없이 지켜보기', next: 'end', set: {homeWord: 'silent', outcome: '홍 판서는 아무 말 없이 길동을 지켜보았다. 두 사람 사이에는 하지 못한 말이 그대로 남았다.'}},
  ],
  partner: {fallback: 'warn', after: {'household/allow': 'value', 'household/talk': 'value'}},
  readingQuestions: {
   value: '원작에서 홍 판서는 길동이 공부한다는 것을 알고 기뻐했나요, 근심했나요? 그 까닭은 무엇이었나요?',
   warn: '원작에서 홍 판서가 길동의 재주를 두고 크게 근심하며 한 말은 무엇인가요?',
   silent: '원작의 달밤 대목에서 길동이 아버지께 하고 싶었던 말은 무엇이었나요?',
  },
 };

 const homeBasis = '경판 30장본 원전 전사 1152행 “공이 길동을 산정에 머물게 하고 일동일정을 엄숙히 살피니”, “육도삼략과 천문지리를 공부하더니”, 1246행 “좌랑이 감히 은휘치 못하여 초난의 실사를 고한대, 공이 … 초난을 내치고 그 시체를 없이하며”';
 const homeInterpretive = '원작의 길동은 그 밤 집을 떠난다. 아버지의 보호를 받은 뒤 집에 남기로 한 때를 가정했다. 서자라는 처지와 집안의 대우는 원작대로 남는다.';
 const shelteredIndex = work.endings.findIndex(item => item.id === 'sheltered');
 work.endings.splice(shelteredIndex, 1,
  {id: 'home-mother', when: {homeEnd: 'mother'}, title: '어머니 곁에 남은 길동',
   text: `길동은 집에 남았다. 아침저녁으로 어머니 방에 들러 문안을 드렸다. 그 밤 뒤로 칼을 든 사람은 다시 오지 않았다.

그러나 길동이 이 집에서 서자라는 사실은 그대로였다. 그가 가진 재주는 집 안에서 쓰일 곳이 없었다. 어머니는 아들이 곁에 있어 안심했지만, 아들이 무엇을 참고 있는지도 알았다.`,
   basis: {source: homeBasis, interpretive: homeInterpretive}},
  {id: 'home-study', when: {homeEnd: 'study'}, title: '산정에서 갈고 닦은 재주',
   text: `길동은 산정에서 병서와 천문 지리를 읽으며 지냈다. 아버지가 보낸 사람은 여전히 그가 무엇을 하는지 살폈다.

길동의 재주는 날로 늘었지만 그 재주를 펼칠 자리는 이 집에 없었다. 아버지는 아들의 재주를 아끼면서도 걱정했다. 그 재주가 언젠가 어디로 향할지는 아무도 알 수 없었다.`,
   basis: {source: homeBasis, interpretive: homeInterpretive}},
 );

 const nameFact = work.keyFacts[0];
 nameFact.cases.push({when: {stayedAgain: true}, text: '집에 남아 홍 판서 댁에서 길동으로 불린다'});
 const fatherFact = work.keyFacts[2];
 const at = fatherFact.cases.findIndex(item => item.when.sheltered);
 fatherFact.cases.splice(at, 0,
  {when: {stayedAgain: true, leftHome: true}, text: '산정에서 지내던 길동이 끝내 집을 나섰다'},
  {when: {homeWord: 'value'}, text: '집에 남은 길동에게 재주를 아낀다고 말했다'},
  {when: {homeWord: 'warn'}, text: '집에 남은 길동에게 재주를 드러내지 말라고 일렀다'},
  {when: {homeWord: 'silent'}, text: '집에 남은 길동을 말없이 지켜본다'},
  {when: {homeFather: 'allow'}, text: '집에 남은 길동에게 아버지와 형을 그렇게 부르라고 허락했다'},
  {when: {homeFather: 'watch'}, text: '길동을 산정에 머물게 하고 하는 일을 살핀다'},
  {when: {homeFather: 'talk'}, text: '길동에게 공부하는 까닭을 물었다'},
  {when: {sheltered: true, leftHome: true}, text: '하룻밤 지켜 준 뒤 떠나는 길동에게 호칭을 허락했다'},
  {when: {morningAct: 'expel'}, text: '초난을 집에서 내보냈다'},
  {when: {morningAct: 'hide'}, text: '그 밤 일을 밖에 내지 말라고 일렀다'},
  {when: {morningAct: 'heard'}, text: '그 밤 일을 길동에게서 처음부터 다시 들었다'},
 );
}

{
 const work = continuedWorks['everlasting-shirt-v1'], n = work.nodes;
 const disclosure = n['final-disclosure'];
 for (const item of disclosure.choices) {
  item.next = 'classroom-reply';
  delete item.set.outcome;
  item.set.lastDisclosure = item.id;
 }
 for (const id of ['revise', 'thanks']) {
  const item = choice(n.last, id);
  item.next = 'classroom-practice';
  item.set = {classroomReply: id};
 }
 variant(n.last, {known: 0}, `창남이는 집에서 있었던 일을 지금 말하지 않았다. 내 눈에 들어온 것은 해진 바지와 짚신이다. 왜 그런 차림으로 왔는지는 알 수 없다. 내가 아이에게 무슨 사정이 있을 거라고 대신 말하면, 아이는 그 말부터 바로잡아야 할지도 모른다.

앞줄에 있던 아이 몇은 창남이 쪽으로 몸을 돌리고 있다. 한 아이는 하다 만 체조 동작에서 팔을 내린다. 창남이 앞에 서 있는 사람이 나여서 아이들도 내 말을 기다리는 모양이다. 잠시 손을 들어 앞줄부터 나를 보게 한다.

어제는 입고 있던 옷부터 살폈다. 지금은 저 차림으로 어디까지 움직일 수 있을지 아이에게 직접 물을 수 있다. 내 짐작이 앞섰다고 말할까, 아이 말을 들었다고 짧게 답하고 다음 말을 기다릴까?`);

 const teacherNext = '반 아이들이 내 다음 말을 기다린다. 창남이가 들려준 이야기를 다시 꺼내지 않고도 함께 체조할 수 있다. 창남이에게 어떻게 말할까?';
 const teacherReactions = [
  ['fire', '마을에 불이 났다는 말을 이제 들었다. 짚신부터 보았을 때는 그 아이가 어떤 일을 지나 이 자리까지 왔는지 몰랐다.'],
  ['neighbors', '창남이가 이웃에 옷을 나누었다고 했다. 해진 바지만 볼 때는 그 아이가 옷을 누구에게 건넸는지 짐작할 수 없었다.'],
  ['mother', '창남이는 자기 셔츠를 어머니께 드렸다고 했다. 어제 셔츠 없이 앞섶을 여미고 서 있던 모습이 떠오른다.'],
  ['mother-sight', '창남이가 어머니는 앞을 보지 못하신다고 말했다. 셔츠를 입었는지만 살피던 내 눈길이 떠오른다. 잠시 아무 말도 나오지 않는다.'],
  ['later', '창남이가 나중에 따로 이야기하고 싶다고 했다. 그때 아이가 먼저 말을 꺼내면 그 말을 들으면 된다.'],
 ];
 n['classroom-reply'] = {
  scene: 2,
  actor: 1,
  text: `창남이는 지금 말한 데까지만 이야기하겠다고 했다. 나는 아이가 멈춘 자리에서 더 묻지 않았다.\n\n${teacherNext}`,
  variants: teacherReactions.map(([lastDisclosure, reaction]) => ({when: {lastDisclosure}, text: `${reaction}\n\n${teacherNext}`})),
  choices: [
   {id: 'invite', label: '겉옷을 입은 채 같이 체조하자고 말하기', next: 'classroom-practice', set: {classroomReply: 'invite'}},
   {id: 'start', label: '옷차림 이야기는 여기까지 하고 체조를 시작하자고 말하기', next: 'classroom-practice', set: {classroomReply: 'start'}},
  ],
  partner: {fallback: 'invite', after: {'final-disclosure/stop': 'start', 'final-disclosure/later': 'start'}},
  readingQuestions: {
   invite: '원작에서 선생님은 셔츠가 없다는 말을 듣고 창남이가 어떻게 체조할 수 있게 해 주었나요?',
   start: '원작에서 선생님이 창남이에게 말을 건넬 때 아이들의 웃음은 어떻게 달라졌나요?',
  },
 };

 const pupilNext = '팔을 한번 들어 보니 움직일 수 있다. 아이들이 첫 동작을 기다리고 있다. 나는 어디에서 체조를 시작할까?';
 const practiceOpenings = {
  start: '선생님은 옷차림 이야기는 여기까지 하자고 하셨다. 그리고 겉옷은 그대로 입어도 된다며 아이들 쪽으로 돌아서셨다.',
  revise: '선생님은 내 사정을 다 알지도 못하면서 차림부터 보았다고 하셨다. 그리고 겉옷을 입은 채 무리하지 말고 같이 체조하자고 하셨다.',
  thanks: '선생님은 내가 한 말을 잘 들었다고 짧게 답하셨다. 더 묻지 않고 기다리시다가, 겉옷을 입은 채 체조해도 된다고 하셨다.',
 };
 n['classroom-practice'] = {
  scene: 2,
  actor: 0,
  text: `선생님은 내게 겉옷을 입은 채 같이 체조하자고 하셨다. 더 설명하라고 하시지는 않았다.\n\n${pupilNext}`,
  variants: Object.entries(practiceOpenings).map(([classroomReply, opening]) => ({when: {classroomReply}, text: `${opening}\n\n${pupilNext}`})),
  choices: [
   {id: 'line', label: '친구들 사이로 돌아가 함께 첫 동작을 하기', next: 'end', set: {outcome: '창남이가 돌아오자 옆에 있던 아이가 한 걸음 비켜 자리를 내주었다. 창남이도 반 아이들과 함께 팔을 들었다.'}},
   {id: 'place', label: '지금 서 있는 자리에서 첫 동작을 하기', next: 'end', set: {outcome: '선생님은 그 자리에서 시작해도 좋다고 고개를 끄덕였다. 창남이는 겉옷을 입은 채 아이들과 같은 구령에 맞춰 팔을 들었다.'}},
  ],
  partner: {fallback: 'line', after: {}},
  readingQuestions: {
   line: '원작에서 선생님이 창남이에게 겉옷을 입고 체조해도 된다고 한 말을 찾아보세요. 그 말을 들은 친구들은 창남이를 어떻게 보았을까요?',
   place: '원작에서 선생님은 창남이의 차림을 처음 보았을 때와 셔츠가 없다는 말을 들은 뒤에 어떻게 다르게 대했나요?',
  },
 };
 for (const classroomReply of ['revise', 'thanks']) {
  variant(n['classroom-practice'], {known: 0, classroomReply}, `${practiceOpenings[classroomReply]}

앞줄 아이가 선생님 쪽으로 몸을 돌리고, 내 옆에 서던 아이는 고개를 든다. 아직 내 차림을 보는 아이도 있다. 집 이야기를 한마디도 하지 않았으니 아이들은 내가 왜 이렇게 입었는지 모른다. 선생님은 옷 이야기를 더 묻지 않으시고 내가 설 자리를 가리켜 주셨다.

겉옷 단추를 다시 잠근다. 짚신 끈은 단단히 묶여 있다. ${pupilNext}`);
 }

 const kept = work.endings.find(item => item.id === 'kept');
 kept.basis.interpretive = '원작에서는 첫날 창남이에게 웃옷을 입고 체조하도록 허락한다(1130~1141행). 다음 날에는 집안 사정을 듣고 반이 조용해진다(1235~1239행). 체험에서는 자세히 말하지 않아도 선생님이 함께 체조할 방법을 마련하는 상황을 가정했다.';
}

// Emperor: delaying the procession or naming the empty loom no longer ends the story.
{
 const work = continuedWorks['emperor-clothes-v1'], n = work.nodes;
 const exposedTitle = '빈 베틀이 드러난 뒤';
 const paragraphs = text => text.split('\n\n');

 // Every path passes the loom, so the first choice can record that nothing was delayed yet.
 for (const item of n.loom.choices) item.set = {...item.set, delayed: false};
 const delays = [['king', 'delay'], ['after-question', 'delay'], ['inspection', 'delay'], ['king-verification', 'hold'], ['king-plan-response', 'hold'], ['king-pressure', 'hold'], ['inspection-decision', 'delay']];
 for (const [node, id] of delays) {
  const item = choice(n[node], id);
  item.next = 'weavers-press';
  item.when = {...item.when, delayed: false};
  item.set = {delayed: true};
 }

 n['weavers-press'] = {
  scene: 1,
  actor: 0,
  requires: {delayed: true},
  text: `임금이 준비를 미루라고 한 지 며칠이 지났다. 그사이 직공들은 비단과 금실을 더 달라고 했다. 받은 것이 베틀 위로 올라가는 것을 나는 보지 못했다. 베틀에는 여전히 실 한 올 없는데, 두 사람은 밤늦도록 빈 틀 앞에서 손을 움직인다.

도시에서는 사람마다 그 고운 옷감 이야기를 한다. 행진할 날도 정해졌다는 말이 돌아, 길가 창마다 그날을 기다리는 사람이 있다. 임금에게 이 일을 아뢰러 가야 한다. 무엇을 먼저 말씀드릴까?`,
  variants: [
   {when: {inspect: true}, text: `임금이 베틀 앞에 다녀온 뒤에도 준비를 멈추라고 한 지 며칠이 지났다. 그사이 직공들은 비단과 금실을 더 달라고 했다. 받은 것이 베틀 위로 올라가는 것을 나는 보지 못했다. 두 사람은 밤늦도록 빈 틀 앞에서 손을 움직인다.

도시에서는 사람마다 그 고운 옷감 이야기를 한다. 행진할 날도 정해졌다는 말이 돌아, 길가 창마다 그날을 기다리는 사람이 있다. 임금에게 이 일을 아뢰러 가야 한다. 무엇을 먼저 말씀드릴까?`},
  ],
  choices: [
   {id: 'demand', label: '직공들이 금과 비단을 더 달라고 한다고 아뢰기', next: 'king-deadline', set: {pressReport: 'demand'}},
   {id: 'empty', label: '받은 금과 비단이 베틀에 오르지 않았다고 아뢰기', next: 'king-deadline', set: {pressReport: 'empty'}},
   {id: 'town', label: '행진 날을 기다리는 도시의 이야기를 아뢰기', next: 'king-deadline', set: {pressReport: 'town'}},
  ],
  partner: {fallback: 'town', after: {'report/truth': 'empty', 'loom-notes/empty': 'empty', 'report/praise': 'demand'}},
  readingQuestions: {
   demand: '원작에서 직공들은 금과 비단을 더 받아 어디에 넣었나요?',
   empty: '원작에서 베틀 위에는 실이 몇 올이나 올라갔나요? 그 문장을 찾아보세요.',
   town: '원작에서 도시 사람들은 그 옷감을 두고 무엇을 이야기했나요? 옷감을 직접 본 사람이 있었을까요?',
  },
 };

 const deadlineChoice = `이제 미룰 날이 없다. 직공들은 행진 전날 밤까지 옷을 다 짓겠다고 한다. 결정하지 않은 채 그날을 맞으면 나는 거울 앞에 서서 직공들이 건네는 옷을 입게 될 것이다. 베틀 앞에 가서 이번에는 결정할까, 더 묻지 않고 행진 날을 맞을까?`;
 n['king-deadline'] = {
  scene: 1,
  actor: 1,
  requires: {delayed: true},
  text: `준비를 미루라고 한 뒤로 며칠이 지났다. 신하가 다시 와서 도시의 이야기를 아뢴다. 사람들은 벌써 행진 날을 기다린다고 한다. 내가 미룬다고 해서 직공들이 멈추지는 않았다.

${deadlineChoice}`,
  variants: [
   {when: {pressReport: 'demand'}, text: `준비를 미루라고 한 뒤로 며칠이 지났다. 신하가 다시 와서 직공들이 금과 비단을 더 달라고 한다고 아뢴다. 내가 미룬다고 해서 직공들이 멈추지는 않았다. 도시 사람들은 벌써 행진 날을 기다린다.

${deadlineChoice}`},
   {when: {pressReport: 'empty'}, text: `준비를 미루라고 한 뒤로 며칠이 지났다. 신하가 다시 와서 받은 금과 비단이 베틀 위에 오르지 않았다고 아뢴다. 그런데도 직공들은 쉬지 않고 빈 틀 앞에서 손을 움직인다고 한다. 도시 사람들은 벌써 행진 날을 기다린다.

${deadlineChoice}`},
  ],
  choices: [
   {id: 'inspect', label: '베틀 앞에 가서 이번에는 결정하기', next: 'inspection', set: {inspect: true}},
   {id: 'march', label: '더 묻지 않고 행진 날을 맞기', next: 'public', set: {procession: true, publicClaim: 'unseen', marched: {add: 1}}},
  ],
  partner: {fallback: 'inspect', after: {'weavers-press/town': 'march'}},
  readingQuestions: {
   inspect: '원작의 임금은 베틀 앞에서 아무것도 보지 못하고 속으로 무슨 생각을 했나요? 겉으로는 무엇이라고 말했나요?',
   march: '원작에서 행진 전날 밤 직공들은 무엇을 했나요? 그 모습을 본 사람들은 무엇이라 여겼을까요?',
  },
 };

 // A decision to march without announcing a verdict doesn't erase an earlier visit to the loom.
 const marchedWithoutVerdict = {publicClaim: 'unseen'};
 const sawLoomBeforeMarch = {...marchedWithoutVerdict, inspect: true};
 const [publicStart, , publicEnd] = paragraphs(n.public.text);
 const gettingDressed = '전날 밤 직공들은 촛불을 여럿 켜 놓고 옷을 짓는 시늉을 했다. 아침에 그들은 팔을 들어 바지와 윗옷과 망토를 건네는 척했고, 임금은 거울 앞에서 몸을 돌렸다. 행진이 시작되자 길가와 창가에 있던 사람들이 옷 이야기를 한다. 나는 임금 곁에서 발을 맞춘다. 어디에서도 본 적 없는 무늬라는 칭찬이 이어지다가, 그 사이를 가르고 아이 목소리가 들린다. “임금님은 아무것도 안 입었어!”';
 variant(n.public, marchedWithoutVerdict, `${publicStart}

임금은 베틀을 직접 보지 않은 채 행진 날을 맞았다. ${gettingDressed}

${publicEnd}`);
 variant(n.public, sawLoomBeforeMarch, `${publicStart}

임금은 베틀 앞에 다녀왔다. 거기서 무엇을 보았는지는 우리에게 말하지 않았다. ${gettingDressed}

${publicEnd}`);
 const kingHearsEnd = paragraphs(n['king-hears'].text)[1];
 variant(n['king-hears'], marchedWithoutVerdict, `행진 중에 신하가 다가와 거리에서 무슨 말이 들리는지 전했다. 나는 베틀을 직접 보러 가지 않았다. 거울 앞에서 옷을 입는 시늉을 할 때에도 내 눈에는 아무것도 보이지 않았다. 이제 사람들은 내가 차마 입에 올리지 못한 말을 소리 내어 하고 있다.

${kingHearsEnd}`);
 variant(n['king-hears'], sawLoomBeforeMarch, `행진 중에 신하가 다가와 거리에서 무슨 말이 들리는지 전했다. 며칠 전 내 눈으로 확인한 빈 베틀이 떠올랐다. 그때 아무 말도 하지 않고 결정을 미뤘다. 이제는 아이가 내가 본 것과 닮은 말을 사람들 앞에서 하고 있다.

${kingHearsEnd}`);
 const lastEnd = paragraphs(n.last.text)[1];
 const lastCorrected = paragraphs(n.last.variants.find(item => item.when.corrected).text)[1];
 const lastKept = paragraphs(n.last.variants.find(item => item.when.kept).text)[1];
 const ministerResponses = [
  [{}, '사람들 사이에서 아이가 처음 꺼낸 말이 커졌다. 신하의 목소리도 옆에서 들린다.', lastEnd],
  [{kept: true}, '신하는 말없이 내 곁을 걷는다. 사람들 사이에서는 아이가 처음 꺼낸 말이 자꾸 커진다.', lastKept],
  [{corrected: true}, '신하가 자기 보고를 고치겠다고 했다. 아이의 말도 앞쪽에서 뒤쪽으로 번진다.', lastCorrected],
 ];
 for (const [when, opening, decision] of ministerResponses) {
  variant(n.last, {...marchedWithoutVerdict, ...when}, `${opening} 나는 베틀을 보러 가지 않았다. 옷이 보이지 않아도 거울 앞에서 입는 시늉을 하고 이 길에 나섰다.

${decision}`);
  variant(n.last, {...sawLoomBeforeMarch, ...when}, `${opening} 나는 베틀이 비어 있는 것을 보고도 그 자리에서 말하지 않았다. 이제 내가 미루어 둔 말을 거리의 사람들이 먼저 하고 있다.

${decision}`);
 }

 // Naming the empty loom: an independent last scene instead of the procession.
 for (const id of ['confirm', 'own']) {
  const item = choice(n['truth-response'], id);
  item.next = 'exposed-weavers';
  delete item.set.outcome;
 }
 const exposedWeaversEnd = '궁 밖에서는 아직 행진 날을 기다리는 사람이 많다. 베틀이 비어 있었다는 것을 아는 사람은 그 방에 있던 몇 사람뿐이다. 임금께 무엇을 먼저 아뢸까?';
 n['exposed-weavers'] = {
  scene: 2,
  actor: 0,
  title: exposedTitle,
  requires: {publicClaim: 'empty'},
  text: `임금과 내가 빈 베틀을 말한 다음 날이다. 직공들은 물러서지 않았다. 옷감은 분명히 있고, 보이지 않는 사람은 그 자리에 맞지 않는 사람이라는 말을 되풀이한다. 그동안 받아 간 비단과 금이 어디에 있는지는 말하지 않는다.

${exposedWeaversEnd}`,
  variants: [
   {when: {praisedOnce: true}, text: `임금과 내가 빈 베틀을 말한 다음 날이다. 직공들은 물러서지 않았다. 옷감은 분명히 있고, 보이지 않는 사람은 그 자리에 맞지 않는 사람이라는 말을 되풀이한다. 그동안 받아 간 비단과 금이 어디에 있는지는 말하지 않는다.

나는 처음에 그 옷감을 아름답다고 보고했다. 그 말도 아직 궁 안에 남아 있다. ${exposedWeaversEnd}`},
  ],
  choices: [
   {id: 'recover', label: '직공들이 받아 간 금과 비단을 내놓게 하자고 아뢰기', next: 'exposed-king', set: {afterTruth: 'recover'}},
   {id: 'tell-town', label: '기다리는 사람들에게 옷감이 없었다고 알리자고 아뢰기', next: 'exposed-king', set: {afterTruth: 'town'}},
   {id: 'own-report', label: '내가 처음 한 칭찬부터 바로잡겠다고 아뢰기', when: {praisedOnce: true}, next: 'exposed-king', set: {afterTruth: 'own'}},
  ],
  partner: {fallback: 'tell-town', after: {'truth-response/own': 'own-report'}},
  readingQuestions: {
   recover: '원작에서 직공들이 받은 금과 비단은 어디로 갔나요?',
   'tell-town': '원작에서 길가의 사람들은 처음에 왜 옷이 보이지 않는다고 말하지 못했나요?',
   'own-report': '원작의 첫 신하는 빈 베틀 앞에서 속으로 무슨 생각을 하고 겉으로 무슨 말을 했나요?',
  },
 };

 const exposedKingEnd = '문밖에는 행진을 기다리던 사람들이 있다. 새 옷을 보여 주려고 정했던 날이다. 나는 이 날을 어떻게 마칠까?';
 const exposedKingStart = '빈 베틀을 말한 뒤 하룻밤이 지났다. 직공들은 아직도 옷감이 있다고 우긴다. 그 말을 믿는다면 나는 내 자리에 맞지 않는 임금이 된다. 그러나 내 눈으로 본 것은 빈 틀이었다.';
 n['exposed-king'] = {
  scene: 2,
  actor: 1,
  title: exposedTitle,
  requires: {publicClaim: 'empty'},
  text: `${exposedKingStart}

신하는 기다리는 사람들에게 옷감이 없었다고 알리자고 했다. ${exposedKingEnd}`,
  variants: [
   {when: {afterTruth: 'recover'}, text: `${exposedKingStart}

신하는 직공들이 받아 간 금과 비단을 내놓게 하자고 했다. ${exposedKingEnd}`},
   {when: {afterTruth: 'own'}, text: `${exposedKingStart}

신하는 자기가 처음 한 칭찬부터 바로잡겠다고 했다. 그 칭찬을 듣고 나도 이 일을 서둘렀다. ${exposedKingEnd}`},
  ],
  choices: [
   {id: 'speak', label: '늘 입던 옷을 입고 나가 사람들에게 직접 밝히기', next: 'end', set: {exposedEnd: 'spoke', outcome: '임금은 늘 입던 옷을 입고 사람들 앞에 나가 새 옷은 없었다고 말했다.'}},
   {id: 'quiet', label: '행진을 거두고 궁 안에서 일을 마무리하기', next: 'end', set: {exposedEnd: 'quiet', outcome: '임금은 행진을 거두었다. 빈 베틀의 일은 궁 안에서 마무리되었다.'}},
   {id: 'seize', label: '직공들을 붙잡으라고 명하기', next: 'end', set: {exposedEnd: 'seize', outcome: '임금은 두 직공을 붙잡으라고 명했다.'}},
  ],
  partner: {fallback: 'speak', after: {'exposed-weavers/recover': 'seize'}},
  readingQuestions: {
   speak: '원작의 임금은 사람들의 말이 옳다고 느끼면서도 무엇을 했나요? 내 장면의 임금과 견주어 보세요.',
   quiet: '원작에서 임금이 행진을 끝까지 해야 한다고 생각한 까닭은 무엇일까요?',
   seize: '원작에는 직공들이 벌을 받는 장면이 있나요? 원작이 직공들의 뒷이야기를 말하지 않은 까닭을 생각해 보세요.',
  },
 };

 const exposedBasis = 'Keiserens nye Klæder 덴마크어 전사 1004행 직공들의 주장(자리에 맞지 않거나 어리석으면 보이지 않음), 1008·1024행 금과 비단을 제 자루와 주머니에 넣음, 1038행 임금이 빈 베틀 앞에서 칭찬함, 1062행 “이제 행진을 끝까지 해야 한다”';
 const exposedInterpretive = '원작의 임금은 빈 베틀 앞에서 칭찬하고 행진한다. 임금과 신하가 빈 베틀을 공개로 인정한 뒤를 가정했다. 직공들이 주장을 굽히지 않는 것은 원작의 주장을 이었다.';
 work.endings = work.endings.filter(item => item.id !== 'unsaid' && item.id !== 'minister-word');
 work.endings.unshift(
  {id: 'spoke-plainly', when: {exposedEnd: 'spoke'}, title: '사람들 앞에서 밝힌 임금',
   text: `임금은 늘 입던 옷을 입고 사람들 앞에 섰다. 새 옷은 없었다고, 자기 눈에도 베틀은 비어 있었다고 말했다. 웅성거림이 길가를 따라 번졌다.

누군가는 웃었고 누군가는 고개를 끄덕였다. 처음에 옷감을 칭찬한 말들은 사라지지 않았지만, 그날 거리에서 마지막으로 들린 말은 임금이 직접 한 말이었다.`,
   basis: {source: exposedBasis, interpretive: exposedInterpretive}},
  {id: 'quiet-close', when: {exposedEnd: 'quiet'}, title: '조용히 거둔 행진',
   text: `행진은 열리지 않았다. 궁 밖의 사람들은 새 옷을 보지 못한 채 흩어졌고, 왜 행진이 없어졌는지는 저마다 다르게 짐작했다.

궁 안에서는 임금과 신하가 빈 베틀을 알았다. 그러나 그 사실은 궁 문 밖으로 나가지 않았다. 사람들 사이에는 끝내 보지 못한 고운 옷감 이야기만 남았다.`,
   basis: {source: exposedBasis, interpretive: exposedInterpretive}},
  {id: 'weavers-seized', when: {exposedEnd: 'seize'}, title: '붙잡힌 두 직공',
   text: `임금의 명으로 두 직공이 붙잡혔다. 그들은 끝까지 옷감이 있다고 말했다. 그들의 자루에서는 그동안 받아 간 비단과 금실이 나왔다.

직공들의 거짓은 드러났다. 그러나 그 옷감을 아름답다고 말했던 사람들이 왜 그렇게 말했는지는 아무도 묻지 않았다. 임금도 신하도 그 물음 앞에서는 말이 없었다.`,
   basis: {source: exposedBasis, interpretive: exposedInterpretive}},
 );

 const [reportFact, kingFact, streetFact] = work.keyFacts;
 reportFact.cases.unshift(
  {when: {afterTruth: 'own'}, text: '처음 한 칭찬부터 바로잡겠다고 아뢰었다'},
  {when: {afterTruth: 'recover'}, text: '직공들이 받아 간 금과 비단을 내놓게 하자고 아뢰었다'},
  {when: {afterTruth: 'town'}, text: '기다리는 사람들에게 옷감이 없었다고 알리자고 아뢰었다'},
 );
 const reportAt = reportFact.cases.findIndex(item => item.when.report);
 reportFact.cases.splice(reportAt, 0,
  {when: {pressReport: 'empty'}, text: '받은 금과 비단이 베틀에 오르지 않았다고 아뢰었다'},
  {when: {pressReport: 'demand'}, text: '직공들이 금과 비단을 더 달라고 한다고 아뢰었다'},
  {when: {pressReport: 'town'}, text: '행진을 기다리는 도시의 이야기를 아뢰었다'},
 );
 kingFact.cases.unshift(
  {when: {exposedEnd: 'spoke'}, text: '늘 입던 옷을 입고 사람들 앞에서 빈 베틀을 밝혔다'},
  {when: {exposedEnd: 'quiet'}, text: '행진을 거두고 궁 안에서 일을 마무리했다'},
  {when: {exposedEnd: 'seize'}, text: '직공들을 붙잡으라고 명했다'},
 );
 kingFact.cases.push(
  {when: sawLoomBeforeMarch, text: '베틀 앞에 다녀온 뒤, 무엇을 보았는지 밝히지 않고 행진했다'},
  {when: marchedWithoutVerdict, text: '베틀을 보지 않은 채 옷을 입는 시늉을 하고 행진했다'},
 );
 streetFact.cases.push(
  {when: {exposedEnd: 'spoke'}, text: '임금이 직접 새 옷은 없었다고 말했다'},
  {when: {exposedEnd: 'quiet'}, text: '행진이 열리지 않아 사람들이 흩어졌다'},
  {when: {exposedEnd: 'seize'}, text: '직공들이 붙잡혔다는 말이 돈다'},
  {when: {delayed: true}, text: '사람들이 새 옷감 이야기를 하며 행진 날을 기다린다'},
 );
}

// Tokki: a delayed departure or an unkept promise brings the court back once, and the story goes on.
{
 const work = continuedWorks['palace-draft-v4'], n = work.nodes;
 const heldTitle = '용궁에 붙들린 토끼';
 const courtSource = '『토생전』 필사본 스캔 PDF 29쪽 3~6열 신하들 “그놈의 말이 다 간사하오니 배를 가르고 보사이다”, 33쪽 7~10열 자가사리 “토끼는 수궁에 머무르게 하자”, 34쪽 1~3열 용왕이 신하를 물리치고 토끼를 내보냄';

 for (const item of n.claim.choices) item.set = {...item.set, delayed: false};
 const delays = [['alone', 'wait', 'turtle'], ['escort', 'delay', 'turtle'], ['turtle-condition', 'hold', 'turtle'], ['travel-condition', 'wait', 'rabbit'], ['refusal', 'relay', 'refused']];
 for (const [node, id, who] of delays) {
  const item = choice(n[node], id);
  item.next = 'court-presses';
  item.when = {...item.when, delayed: false};
  item.set = {delayed: true, delayedAt: who};
 }

 const courtEnd = `신하들 사이에서 “그놈의 말이 다 간사하니 배를 가르고 보자”는 소리가 커진다. 칼을 든 군졸들이 용왕의 눈치를 본다. 용왕은 아직 손을 들지 않았지만, 이번에 내 입에서 나오는 말이 마지막일지도 모른다. 무엇이라고 말할까?`;
 n['court-presses'] = {
  scene: 1,
  actor: 0,
  requires: {delayed: true},
  text: `육지로 가는 일이 미뤄지자 용궁 안의 공기가 달라졌다. 용왕은 기침을 하며 자리에서 몸을 일으켰다. 약을 구하러 가는 길이 멈춘 사이 병은 기다려 주지 않는다.

${courtEnd}`,
  variants: [
   {when: {delayedAt: 'turtle'}, text: `자라가 출발을 미루자 용궁 안의 공기가 달라졌다. 용왕은 기침을 하며 자리에서 몸을 일으켰다. 약을 구하러 가는 길이 멈춘 사이 병은 기다려 주지 않는다.

${courtEnd}`},
   {when: {delayedAt: 'rabbit'}, text: `내가 조건을 더 정하자며 문 앞에서 멈추자 용궁 안의 공기가 달라졌다. 용왕은 기침을 하며 자리에서 몸을 일으켰다. 약을 구하러 가는 길이 멈춘 사이 병은 기다려 주지 않는다.

${courtEnd}`},
   {when: {delayedAt: 'refused'}, text: `자라가 용왕께 내가 아무것도 약속하지 않았다고 아뢰었다. 용왕의 얼굴이 굳었다. 간을 내놓지 않겠다는 짐승을 왜 살려 두느냐는 눈길이 내게 모인다.

${courtEnd}`},
  ],
  choices: [
   {id: 'swear', label: '간을 육지에 두었다고 다시 장담하며 다녀오게 해 달라고 청하기', next: 'turtle-resolve', set: {liverClaim: true, doubt: {add: -1}, courtAnswer: 'swear', road: 1}},
   {id: 'go-with', label: '자라와 함께라면 지금 바로 떠나겠다고 말하기', when: {liverClaim: true}, next: 'turtle-resolve', set: {courtAnswer: 'go', road: 1}},
   {id: 'hold-out', label: '간을 가르는 일만은 안 된다며 버티기', when: {liverClaim: true}, next: 'palace-kept', set: {courtAnswer: 'hold', doubt: {add: 1}}},
  ],
  partner: {fallback: 'swear', after: {'escort/delay': 'go-with', 'turtle-condition/hold': 'go-with', 'travel-condition/wait': 'hold-out'}},
  readingQuestions: {
   swear: '원작에서 토끼는 배를 가르자는 신하들 앞에서 무엇을 증거로 들어 장담했나요?',
   'go-with': '원작에서 토끼는 누구와 함께 육지에 가겠다고 청했나요? 용왕은 그 말을 듣고 어떻게 했나요?',
   'hold-out': '원작에서 자가사리는 토끼를 어떻게 하자고 했나요? 용왕은 그 말을 받아들였나요?',
  },
 };

 const resolveEnd = '이번에는 미룰 수 없다. 토끼가 내 등에 오르기 전에, 돌아올 때의 일을 어디까지 말해 둘까?';
 n['turtle-resolve'] = {
  scene: 1,
  actor: 1,
  requires: {delayed: true, liverClaim: true},
  text: `토끼가 다시 말하자 용왕이 손을 들어 신하들을 물렸다. “토끼와 함께 육지에 다녀오너라. 다시는 늦추지 마라.” 신하들은 물러섰지만, 토끼를 바라보는 눈길은 그대로다.

${resolveEnd}`,
  variants: [
   {when: {delayedAt: 'turtle'}, text: `토끼가 다시 말하자 용왕이 손을 들어 신하들을 물렸다. “토끼와 함께 육지에 다녀오너라. 다시는 늦추지 마라.” 내가 출발을 미룬 사이 토끼는 칼끝 앞에 서야 했다.

${resolveEnd}`},
  ],
  choices: [
   {id: 'scope', label: '돌아왔을 때의 일은 약속할 수 없다고 밝히고 함께 가기', next: 'shore', set: {onLand: true, conditionNotice: 'limited', road: 2}},
   {id: 'mission', label: '받은 명만 다시 전하고 함께 가기', next: 'shore', set: {onLand: true, conditionNotice: 'mission', road: 2}},
  ],
  partner: {fallback: 'mission', after: {'court-presses/swear': 'scope', 'travel-condition/ask-safety': 'scope'}},
  readingQuestions: {
   scope: '원작에서 자라는 토끼를 등에 태우고 떠날 때 무엇을 약속했나요?',
   mission: '원작에서 용왕은 떠나는 자라와 토끼에게 무엇을 당부했나요?',
  },
 };

 // Holding out: the court keeps the rabbit, as 자가사리 proposes, and the last scene stays in the palace.
 n['palace-kept'] = {
  scene: 2,
  actor: 1,
  title: heldTitle,
  requires: {courtAnswer: 'hold'},
  text: `토끼는 간을 가르는 일만은 안 된다고 버텼다. 그때 자가사리가 나서서 아뢰었다. 토끼는 수궁에 머물게 하고, 간을 둔 곳을 아는 이가 가서 찾아오면 된다는 것이다. 용왕은 그 말을 받아들였다.

이제 토끼는 용궁에 남고, 바다를 건널 수 있는 나는 혼자 육지로 가라는 명을 받았다. 토끼는 간을 바위 밑에 두었다고 했다. 그러나 나는 그 바위를 본 적이 없다. 떠나기 전에 무엇을 할까?`,
  choices: [
   {id: 'ask-place', label: '떠나기 전에 토끼에게 간을 둔 곳을 자세히 묻기', next: 'palace-rabbit', set: {palaceTurtle: 'ask'}},
   {id: 'plead-king', label: '토끼와 함께 가야 찾을 수 있다고 용왕께 아뢰기', next: 'palace-rabbit', set: {palaceTurtle: 'plead'}},
   {id: 'go-alone', label: '명대로 혼자 육지로 떠나기', next: 'palace-rabbit', set: {palaceTurtle: 'alone'}},
  ],
  partner: {fallback: 'ask-place', after: {'alone/wait': 'go-alone', 'turtle-condition/hold': 'plead-king'}},
  readingQuestions: {
   'ask-place': '원작에서 토끼는 간을 어디에 두었다고 말했나요? 그 말을 확인할 수 있는 사람이 있었나요?',
   'plead-king': '원작에서 토끼와 자라가 함께 육지로 가게 된 까닭은 무엇이었나요?',
   'go-alone': '원작에서 자라가 혼자 육지에 갔다면 간을 찾을 수 있었을까요? 원작의 토끼가 물가에서 한 말을 근거로 생각해 보세요.',
  },
 };

 const rabbitEnd = '나는 용궁의 방 안에 앉아 있다. 문밖에는 군졸이 서 있고, 바다는 머리 위에 있다. 간이 내 몸 안에 있다는 것은 나만 안다. 이곳에서 나는 무엇을 할까?';
 n['palace-rabbit'] = {
  scene: 2,
  actor: 0,
  title: heldTitle,
  requires: {courtAnswer: 'hold'},
  text: `자라는 용왕의 명대로 혼자 육지로 떠났다. 자라가 바위 밑을 아무리 뒤져도 간은 나오지 않을 것이다. 빈손으로 돌아오는 날, 신하들은 다시 칼을 들 것이다.

${rabbitEnd}`,
  variants: [
   {when: {palaceTurtle: 'ask'}, text: `자라가 떠나기 전에 간을 둔 곳을 자세히 물었다. 나는 바위의 생김새와 물가에서 몇 걸음인지까지 말해야 했다. 말을 할수록 그 바위가 정말 있는 것처럼 들렸지만, 자라가 그곳에서 찾을 것은 없다.

${rabbitEnd}`},
   {when: {palaceTurtle: 'plead'}, text: `자라는 나와 함께 가야 간을 찾을 수 있다고 용왕께 아뢰었다. 용왕은 생각해 보겠다고만 하고 신하들의 말을 더 들었다. 자라가 내 편을 들어 준 것인지, 간을 찾으려는 것인지는 알 수 없다.

${rabbitEnd}`},
  ],
  choices: [
   {id: 'wait', label: '자라가 돌아올 때까지 조용히 기다리기', next: 'end', set: {palaceEnd: 'wait', outcome: '토끼는 용궁의 방에서 자라가 돌아오기를 기다렸다. 자라가 빈손으로 돌아올 날이 다가왔다.'}},
   {id: 'bargain', label: '용왕께 다시 함께 보내 달라고 청하기', next: 'end', set: {palaceEnd: 'bargain', outcome: '토끼는 용왕께 자라와 함께 보내 달라고 다시 청했다. 용왕의 대답은 아직 내려지지 않았다.'}},
   {id: 'befriend', label: '문을 지키는 군졸에게 말을 걸어 바깥 소식을 묻기', next: 'end', set: {palaceEnd: 'befriend', outcome: '토끼는 문을 지키는 군졸에게 말을 걸어 바다 위의 소식을 물었다.'}},
  ],
  partner: {fallback: 'bargain', after: {'palace-kept/go-alone': 'wait'}},
  readingQuestions: {
   wait: '원작의 토끼는 용궁에서 살아 나가기 위해 몇 번이나 말을 바꾸었나요? 그때마다 무엇을 근거로 들었나요?',
   bargain: '원작에서 용왕이 토끼를 육지로 보내기로 마음먹은 것은 어떤 말을 듣고 나서인가요?',
   befriend: '원작에서 토끼는 용궁에서 어떤 대접을 받았나요? 그 대접은 토끼의 처지를 바꾸었나요?',
  },
 };

 const palaceInterpretive = '원작에서 자가사리의 말은 받아들여지지 않고 토끼는 자라와 함께 육지로 간다. 용왕이 자가사리의 말을 따른 때를 가정했다. 간이 토끼 몸 안에 있다는 사실은 원작 그대로다.';
 work.endings = work.endings.filter(item => !['held', 'palace', 'harbor'].includes(item.id));
 work.endings.unshift(
  {id: 'held-waiting', when: {palaceEnd: 'wait'}, title: '돌아올 자라를 기다리는 토끼',
   text: `토끼는 용궁에 남아 자라를 기다렸다. 자라는 토끼가 말한 바위를 찾아 육지를 헤매고 있을 것이다. 그 바위 밑에 간이 없다는 것은 토끼만 알았다.

자라가 돌아오는 날이 토끼에게는 가장 무서운 날이 될 것이다. 그래도 토끼는 아직 살아 있었다. 장담 한마디로 번 시간이 아직 남아 있었다.`,
   basis: {source: courtSource, interpretive: palaceInterpretive}},
  {id: 'held-bargain', when: {palaceEnd: 'bargain'}, title: '다시 바닷길을 청한 토끼',
   text: `토끼는 용왕 앞에 다시 나가 자라와 함께 보내 달라고 청했다. 자기가 가야 간을 찾을 수 있다는 말이었다. 신하들은 또 속임수라고 했다.

용왕은 바로 답하지 않았다. 병든 왕에게 필요한 것은 간이었고, 토끼에게 필요한 것은 바닷길이었다. 두 소원은 같은 길을 가리켰지만 서로 다른 끝을 바라보고 있었다.`,
   basis: {source: courtSource, interpretive: palaceInterpretive}},
  {id: 'held-listening', when: {palaceEnd: 'befriend'}, title: '문지기에게 바다 위를 묻는 토끼',
   text: `토끼는 문을 지키는 군졸에게 바다 위 소식을 물었다. 군졸은 처음에는 대답하지 않다가, 자라가 육지에 닿았다는 말을 조금 흘렸다.

토끼는 그 한마디로 시간이 얼마나 남았는지 가늠했다. 용궁의 문은 여전히 닫혀 있었다. 그래도 토끼는 바깥에서 들려오는 말에 귀를 기울이고 있었다.`,
   basis: {source: courtSource, interpretive: palaceInterpretive}},
 );

 const [rabbitFact, turtleFact, standingFact] = work.keyFacts;
 rabbitFact.cases.unshift(
  {when: {palaceEnd: 'bargain'}, text: '용왕께 자라와 함께 보내 달라고 다시 청했다'},
  {when: {courtAnswer: 'hold'}, text: '간을 가르는 일만은 안 된다고 버텼다'},
 );
 turtleFact.cases.unshift(
  {when: {palaceTurtle: 'plead'}, text: '토끼와 함께 가야 간을 찾을 수 있다고 아뢰었다'},
  {when: {palaceTurtle: 'ask'}, text: '혼자 떠나기 전에 간을 둔 곳을 토끼에게 물었다'},
  {when: {palaceTurtle: 'alone'}, text: '명대로 혼자 육지로 떠났다'},
 );
 standingFact.cases.unshift({when: {courtAnswer: 'hold'}, text: '토끼를 용궁에 두고 혼자 간을 찾아오라는 명을 받았다'});
 standingFact.cases.push({when: {delayed: true}, text: '출발이 미뤄진 사이 신하들이 배를 가르자고 나섰다'});
 n.shore.partner.after['turtle-resolve/scope'] = 'remind-limit';
}

// Happy Prince: a held-back request comes back the next night once; a departed swallow's story goes on to spring.
{
 const work = continuedWorks['happy-prince-v1'], n = work.nodes;
 const source = 'Wilde, The Happy Prince · Gutenberg 902 전사';
 const departTitle = '이집트로 간 제비';
 const winterTitle = '제비가 떠난 겨울';

 for (const item of n['ruby-request'].choices) item.set = {...item.set, pausedRuby: false, pausedEye: false, pausedLast: false};
 const pause = (pairs, key, next) => {
  for (const [node, id] of pairs) {
   const item = choice(n[node], id);
   item.next = next;
   item.when = {...item.when, [key]: false};
   item.set = {[key]: true};
  }
 };
 pause([['ruby-explain', 'withdraw'], ['ruby-deliver', 'return'], ['ruby-scope', 'withdraw'], ['ruby-scope-answer', 'decline'], ['ruby-no-request', 'rest']], 'pausedRuby', 'ruby-next-night');
 pause([['eye-request', 'stop'], ['eye-reply', 'withdraw'], ['eye-final', 'decline']], 'pausedEye', 'eye-next-night');
 pause([['last-request', 'keep'], ['last-answer', 'decline']], 'pausedLast', 'last-next-night');

 const departures = [['ruby-reanswer', 'decline'], ['ruby-decline-reply', 'release'], ['ruby-alternative', 'leave'], ['ruby-next-plan', 'leave'], ['ruby-travel-choice', 'leave'], ['ruby-no-request', 'leave'], ['eye-answer', 'leave'], ['eye-capacity', 'leave'], ['eye-travel-choice', 'leave'], ['match-departure', 'leave']];
 for (const [node, id] of departures) {
  const item = choice(n[node], id);
  item.next = 'egypt';
  item.set = {...item.set, hasDeparted: true};
  delete item.set.outcome;
 }

 const againChoices = (next, label) => [
  {id: 'ask-again', label, next, set: {askedAgain: true}},
  {id: 'let-go', label: '제비를 붙잡지 않고 이집트로 보내 주기', next: 'egypt', set: {hasDeparted: true, letGo: true}},
 ];
 n['ruby-next-night'] = {
  scene: 0,
  actor: 0,
  title: '다음 밤, 다시 루비',
  requires: {pausedRuby: true},
  text: `하루가 지나고 다시 밤이 왔다. 제비는 아직 떠나지 않고 내 발치에 앉아 있다. 나는 어제 바라보던 그 창을 다시 본다. 어머니의 얼굴은 더 여위었고, 바늘에 찔린 붉은 손은 오늘도 새틴 옷 위를 오간다.

방 한구석 침대에서는 아이가 열에 들떠 오렌지를 달라고 한다. 어머니가 줄 수 있는 것은 강물뿐이다. 어제 내가 보내지 못한 루비는 아직 내 칼자루에 박혀 있다. 오늘 밤에는 무엇을 할까?`,
  choices: againChoices('ruby-next-answer', '오늘 밤 다시 루비를 전해 달라고 부탁하기'),
  partner: {fallback: 'ask-again', after: {}},
  readingQuestions: {
   'ask-again': '원작에서 왕자는 제비에게 몇 번이나 “하룻밤만 더”라고 부탁했나요? 그때마다 무엇을 보았나요?',
   'let-go': '원작의 왕자가 제비에게 이집트로 떠나라고 말한 것은 언제인가요? 그때 왕자에게 무엇이 남아 있었나요?',
  },
 };
 n['ruby-next-answer'] = {
  scene: 0,
  actor: 1,
  title: '다음 밤, 다시 루비',
  requires: {askedAgain: true, pausedRuby: true},
  text: `왕자가 다시 루비를 부탁한다. 어젯밤 나는 그 부탁을 들어주지 않았다. 그사이 친구들은 더 멀리 날아갔을 것이고, 밤바람은 어제보다 차다.

왕자가 바라보는 창에는 아직 불빛이 있다. 아이가 오렌지를 찾는 소리는 여기까지 들리지 않지만, 왕자의 얼굴을 보니 무엇을 보고 있는지 알 것 같다. 이번에는 어떻게 답할까?`,
  choices: [
   {id: 'accept', label: '이번에는 하룻밤 머물러 루비를 전하겠다고 답하기', next: 'ruby-deliver', set: {acceptedRuby: true}},
   {id: 'leave', label: '그래도 이집트로 떠나겠다고 답하기', next: 'egypt', set: {hasDeparted: true}},
  ],
  partner: {fallback: 'accept', after: {}},
  readingQuestions: {
   accept: '원작의 제비는 처음에 무엇 때문에 하룻밤 머물기로 했나요?',
   leave: '원작의 제비는 떠나고 싶다고 하면서도 왜 떠나지 못했나요?',
  },
 };

 n['eye-next-night'] = {
  scene: 1,
  actor: 0,
  title: '다음 밤, 다시 작가의 방',
  requires: {pausedEye: true},
  text: `다음 밤에도 다락방 창에는 불빛이 없다. 젊은 작가는 책상에 엎드려 있다. 극장 감독에게 보낼 글을 끝내야 하는데, 너무 추워서 더 쓸 수 없다. 난로에는 불이 없고, 배고픔에 그는 쓰러질 듯하다.

어젯밤 나는 내 눈을 내주지 않았다. 내게 남은 것은 두 눈의 사파이어뿐이다. 그 눈으로 이 도시를 볼 수 있지만, 보는 것만으로 작가의 방이 따뜻해지지는 않는다. 오늘 밤에는 무엇을 할까?`,
  choices: againChoices('eye-next-answer', '오늘 밤 한쪽 눈의 보석을 전해 달라고 부탁하기'),
  partner: {fallback: 'ask-again', after: {}},
  readingQuestions: {
   'ask-again': '원작에서 왕자는 작가의 방을 어떻게 설명했나요? 왕자는 왜 하필 눈의 보석을 보내려 했나요?',
   'let-go': '원작의 제비는 눈을 떼어 달라는 부탁에 처음에 어떻게 답했나요?',
  },
 };
 n['eye-next-answer'] = {
  scene: 1,
  actor: 1,
  title: '다음 밤, 다시 작가의 방',
  requires: {askedAgain: true, pausedEye: true},
  text: `왕자가 다시 눈의 보석을 부탁한다. 눈을 떼면 왕자는 도시를 반만 보게 된다. 어젯밤에는 그 일을 하지 않았다. 오늘 밤 작가의 방은 어제보다 더 어둡다고 왕자가 말한다.

내 날개는 아직 남쪽으로 갈 힘이 있다. 하지만 한 번 더 이 도시에 머물면, 그만큼 겨울에 가까워진다. 이번에는 어떻게 답할까?`,
  choices: [
   {id: 'deliver', label: '눈의 보석을 떼어 작가에게 전하기', next: 'writer-look', set: {eyesGiven: 1, treasure: {add: -1}}},
   {id: 'leave', label: '이번에는 이집트로 떠나겠다고 답하기', next: 'egypt', set: {hasDeparted: true}},
  ],
  partner: {fallback: 'deliver', after: {}},
  readingQuestions: {
   deliver: '원작에서 작가는 보석을 보고 누가 보냈다고 생각했나요?',
   leave: '원작의 제비가 “나는 할 수 없어요”라고 울면서도 결국 한 일은 무엇인가요?',
  },
 };

 n['last-next-night'] = {
  scene: 2,
  actor: 0,
  title: '다음 밤, 다시 광장',
  requires: {pausedLast: true},
  text: `다음 날 저녁에도 광장에는 성냥팔이 소녀가 서 있다. 어제 물웅덩이에 떨어뜨린 성냥은 다 젖었고, 오늘도 팔 것이 거의 없다. 돈을 가져가지 못하면 아버지가 때릴 것이다. 소녀는 신발도 양말도 없고, 작은 머리에는 아무것도 쓰지 않았다.

어젯밤 나는 남은 눈을 지켰다. 이 눈으로 아직 광장을 볼 수 있어서 소녀가 우는 모습도 본다. 오늘 밤에는 무엇을 할까?`,
  choices: againChoices('last-next-answer', '오늘 밤 남은 눈의 보석도 소녀에게 전해 달라고 부탁하기'),
  partner: {fallback: 'ask-again', after: {}},
  readingQuestions: {
   'ask-again': '원작에서 왕자는 남은 눈을 내주면 앞을 볼 수 없게 된다는 것을 알았나요? 그래도 부탁한 까닭은 무엇일까요?',
   'let-go': '원작에서 두 눈을 모두 잃은 왕자는 제비에게 무엇이라고 말했나요?',
  },
 };
 n['last-next-answer'] = {
  scene: 2,
  actor: 1,
  title: '다음 밤, 다시 광장',
  requires: {askedAgain: true, pausedLast: true},
  text: `왕자가 남은 눈의 보석을 다시 부탁한다. 이 보석까지 떼면 왕자는 아무것도 볼 수 없다. 어젯밤 나는 그렇게 하지 않았다. 광장의 소녀는 오늘도 맨발이다.

눈을 떼고 나면 왕자에게 도시를 보여 줄 것은 내 이야기뿐이다. 그렇게 되면 나는 쉽게 떠날 수 없을 것이다. 이번에는 어떻게 답할까?`,
  choices: [
   {id: 'deliver', label: '남은 눈의 보석을 떼어 소녀에게 건네기', next: 'match-look', set: {eyesGiven: 2, treasure: {add: -1}}},
   {id: 'leave', label: '이번에는 이집트로 떠나겠다고 답하기', next: 'egypt', set: {hasDeparted: true}},
  ],
  partner: {fallback: 'deliver', after: {}},
  readingQuestions: {
   deliver: '원작에서 소녀는 보석을 받고 무엇이라고 말하며 달려갔나요?',
   leave: '원작에서 왕자가 앞을 볼 수 없게 되자 제비는 무엇을 하기로 했나요?',
  },
 };

 // The departed swallow: Egypt, the prince's winter, and the spring the swallow once promised.
 const nile = '나일 강가에서는 친구들이 강 위를 날아다니며 커다란 연꽃과 이야기를 나눈다. 햇볕은 따뜻하고, 밤에는 위대한 왕의 무덤가에서 잠이 든다.';
 n.egypt = {
  scene: 3,
  actor: 1,
  title: departTitle,
  requires: {hasDeparted: true},
  text: `바다를 건너 이집트에 닿았다. ${nile} 북쪽 도시에서 맞던 찬바람은 이제 날개에 닿지 않는다.

그 도시를 떠날 때 왕자의 칼자루에는 루비가 그대로 박혀 있었다. 어머니의 창과 아이의 침대도 그대로였을 것이다. 친구들 사이에 앉아 있으니 그 일이 먼 꿈처럼 느껴진다. 이곳에서 나는 무엇을 할까?`,
  variants: [
   {when: {treasure: 3}, text: `바다를 건너 이집트에 닿았다. ${nile} 북쪽 도시에서 맞던 찬바람은 이제 날개에 닿지 않는다.

그 도시를 떠나기 전에 나는 왕자의 루비를 어머니의 집에 놓고 왔다. 왕자에게는 아직 두 눈의 사파이어가 있었다. 그 눈으로 왕자는 오늘 밤에도 누군가의 창을 보고 있을 것이다. 이곳에서 나는 무엇을 할까?`},
   {when: {treasure: 2}, text: `바다를 건너 이집트에 닿았다. ${nile} 북쪽 도시에서 맞던 찬바람은 이제 날개에 닿지 않는다.

떠나기 전에 나는 왕자의 한쪽 눈을 작가의 방에 놓고 왔다. 왕자는 이제 한쪽 눈으로만 도시를 본다. 그 눈에 무엇이 보일지 생각하면 따뜻한 햇볕 속에서도 마음이 편하지 않다. 이곳에서 나는 무엇을 할까?`},
   {when: {treasure: {lte: 1}}, text: `바다를 건너 이집트에 닿았다. ${nile} 북쪽 도시에서 맞던 찬바람은 이제 날개에 닿지 않는다.

떠나기 전에 나는 왕자의 마지막 눈을 광장의 소녀에게 건넸다. 왕자는 이제 아무것도 볼 수 없다. 내가 떠난 뒤로는 도시 이야기를 들려줄 이도 없다. 이곳에서 나는 무엇을 할까?`},
  ],
  choices: [
   {id: 'tell', label: '친구들에게 북쪽 도시의 왕자 이야기를 들려주기', next: 'prince-winter', set: {egypt: 'tell'}},
   {id: 'forget', label: '따뜻한 강가에서 지난 일을 잊으려 하기', next: 'prince-winter', set: {egypt: 'forget'}},
   {id: 'wonder', label: '왕자에게 남은 보석이 어떻게 되었을지 생각하기', next: 'prince-winter', set: {egypt: 'wonder'}},
  ],
  partner: {fallback: 'wonder', after: {'match-departure/leave': 'tell', 'ruby-decline-reply/release': 'forget'}},
  readingQuestions: {
   tell: '원작의 제비는 왕자에게 이집트를 어떻게 이야기했나요? 그 이야기에 나오는 것들을 찾아보세요.',
   forget: '원작에서 제비가 이집트로 떠나지 못한 까닭은 무엇이었나요?',
   wonder: '원작에서 제비가 떠나려 할 때 왕자에게 한 약속은 무엇인가요?',
  },
 };

 const winterEnd = '나는 기둥 위에서 움직일 수 없다. 내가 할 수 있는 것은 보고, 듣고, 기다리는 일뿐이다. 이 겨울에 나는 무엇을 할까?';
 n['prince-winter'] = {
  scene: 3,
  actor: 0,
  title: winterTitle,
  requires: {hasDeparted: true},
  text: `제비가 떠난 뒤 눈이 내렸다. 처마 밑에는 고드름이 매달리고, 거리의 아이들은 손을 호호 불며 지나간다. 나는 높은 기둥 위에서 그 모습을 본다. 내 몸의 금박은 여전히 반짝이고, 칼자루의 루비도 붉게 빛난다.

시장과 의원들이 기둥 아래를 지나며 나를 올려다본다. “풍향계처럼 아름답군.” 그들은 내 보석을 칭찬하지만, 내가 바라보는 창 안의 사람들은 보지 않는다. ${winterEnd}`,
  variants: [
   {when: {treasure: 3}, text: `제비가 떠난 뒤 눈이 내렸다. 처마 밑에는 고드름이 매달리고, 거리의 아이들은 손을 호호 불며 지나간다. 나는 두 눈의 사파이어로 그 모습을 본다. 칼자루의 루비는 이제 없다. 어머니의 집에서 그 루비가 무엇이 되었을지 가끔 생각한다.

시장과 의원들이 기둥 아래를 지나며 나를 올려다본다. 그들은 루비가 빠진 자리를 알아채지 못한다. 다락방의 작가도, 광장의 소녀도 그들의 눈에는 들어오지 않는다. ${winterEnd}`},
   {when: {treasure: 2}, text: `제비가 떠난 뒤 눈이 내렸다. 처마 밑에는 고드름이 매달리고, 거리의 아이들은 손을 호호 불며 지나간다. 나는 남은 한쪽 눈으로 그 모습을 본다. 반쪽만 보이는 도시에서도 추위에 떠는 사람들은 많다.

광장에서는 성냥팔이 소녀가 오늘도 맨발로 서 있다. 제비가 있다면 부탁할 수 있었을 것이다. ${winterEnd}`},
   {when: {treasure: {lte: 1}}, text: `제비가 떠난 뒤 눈이 내렸다는 것을 나는 바람 소리로 안다. 처마에서 고드름이 떨어지는 소리, 아이들이 손을 부는 소리가 들린다. 이제 나는 아무것도 볼 수 없다. 제비가 들려주던 도시 이야기도 끊겼다.

누군가 기둥 아래를 지나며 “눈이 없으니 볼품없군” 하고 말한다. 그 말에 대답할 수도 없다. ${winterEnd}`},
  ],
  choices: [
   {id: 'watch', label: '보이는 사람들을 하나하나 기억해 두기', when: {treasure: {gte: 2}}, next: 'spring-choice', set: {winter: 'watch'}},
   {id: 'listen', label: '도시의 소리에 귀를 기울이기', when: {treasure: {lte: 1}}, next: 'spring-choice', set: {winter: 'listen'}},
   {id: 'hope', label: '봄에 제비가 돌아오기를 기다리기', next: 'spring-choice', set: {winter: 'hope'}},
   {id: 'regret', label: '제비를 보낸 일과 붙잡지 못한 일을 돌아보기', next: 'spring-choice', set: {winter: 'regret'}},
  ],
  partner: {fallback: 'hope', after: {'egypt/forget': 'regret'}},
  readingQuestions: {
   watch: '원작에서 왕자는 높은 기둥 위에서 도시의 무엇을 보았다고 했나요? 살아 있을 때와 무엇이 달랐나요?',
   listen: '원작에서 눈이 먼 왕자는 도시의 일을 어떻게 알게 되었나요?',
   hope: '원작에서 제비는 다음 봄에 무엇을 가져오겠다고 약속했나요?',
   regret: '원작에서 왕자는 떠나려는 제비에게 왜 이집트로 가라고 했나요?',
  },
 };

 n['spring-choice'] = {
  scene: 3,
  actor: 1,
  title: departTitle,
  requires: {hasDeparted: true},
  text: `나일 강에 봄이 왔다. 친구들은 북쪽으로 날아갈 채비를 한다. 지난가을 그 도시를 떠날 때 들었던 왕자의 목소리가 떠오른다. 왕자는 지금도 그 기둥 위에 서 있을 것이다.

북쪽으로 가는 길은 여럿이다. 그 도시로 곧장 날아갈 수도 있고, 친구들을 따라 다른 강가로 갈 수도 있다. 어디로 날아갈까?`,
  variants: [
   {when: {egypt: 'tell'}, text: `나일 강에 봄이 왔다. 친구들은 북쪽으로 날아갈 채비를 한다. 겨울 내내 친구들에게 기둥 위의 왕자 이야기를 했다. 친구들은 그 왕자가 아직 거기 있느냐고 묻는다. 나도 모른다.

북쪽으로 가는 길은 여럿이다. 그 도시로 곧장 날아갈 수도 있고, 친구들을 따라 다른 강가로 갈 수도 있다. 어디로 날아갈까?`},
  ],
  choices: [
   {id: 'return', label: '그 도시로 날아가 왕자를 찾아가기', next: 'spring-meeting', set: {spring: 'return'}},
   {id: 'elsewhere', label: '친구들을 따라 다른 강가로 날아가기', next: 'spring-alone', set: {spring: 'apart'}},
  ],
  partner: {fallback: 'return', after: {'egypt/forget': 'elsewhere'}},
  readingQuestions: {
   return: '원작의 제비는 왕자 곁에 남기로 하면서 무엇을 포기했나요?',
   elsewhere: '원작에서 제비의 친구들은 언제 이집트로 떠났나요? 제비는 왜 함께 가지 않았나요?',
  },
 };

 n['spring-meeting'] = {
  scene: 3,
  actor: 0,
  title: winterTitle,
  requires: {spring: 'return'},
  text: `봄볕이 기둥을 데울 무렵, 발치에서 작은 날갯소리가 들렸다. 지난가을 떠났던 그 제비였다. 제비는 겨울 동안 이집트의 강과 연꽃 이야기를 품고 돌아왔다.

나는 겨울 내내 보았던 창들을 떠올린다. 그사이 몇몇 창은 불이 꺼졌고, 몇몇 창은 다시 불이 켜졌다. 돌아온 제비에게 무슨 말부터 할까?`,
  variants: [
   {when: {treasure: {lte: 1}}, text: `봄바람이 기둥을 스칠 무렵, 발치에서 작은 날갯소리가 들렸다. 지난가을 떠났던 그 제비였다. 나는 그 모습을 볼 수 없지만, 목소리만은 잊지 않았다.

겨울 동안 나는 도시의 소리만 들었다. 누가 아팠는지, 누가 웃었는지 알 수 없었다. 돌아온 제비에게 무슨 말부터 할까?`},
  ],
  choices: [
   {id: 'ask-news', label: '이집트에서 본 것을 들려 달라고 하기', next: 'end', set: {springEnd: 'news', outcome: '왕자는 돌아온 제비에게 이집트 이야기를 청했다. 제비는 나일 강과 연꽃 이야기를 들려주었다.'}},
   {id: 'ask-help', label: '다시 도시 사람들에게 내 것을 전해 달라고 부탁하기', next: 'end', set: {springEnd: 'help', outcome: '왕자는 돌아온 제비에게 다시 부탁했다. 제비는 이번에는 머뭇거리지 않았다.'}},
   {id: 'thank', label: '돌아와 준 것에 고마움을 전하기', next: 'end', set: {springEnd: 'thank', outcome: '왕자는 돌아와 준 제비에게 고마움을 전했다. 두 인물은 봄밤을 함께 보냈다.'}},
  ],
  partner: {fallback: 'thank', after: {'prince-winter/regret': 'ask-help', 'egypt/tell': 'ask-news'}},
  readingQuestions: {
   'ask-news': '원작의 제비가 들려준 이집트 이야기와 왕자가 들려 달라고 한 이야기는 어떻게 달랐나요?',
   'ask-help': '원작에서 왕자가 제비에게 마지막으로 부탁한 일은 무엇이었나요?',
   thank: '원작의 마지막 장면에서 제비와 왕자의 심장은 어떻게 되었나요? 내 이야기의 봄과 견주어 보세요.',
  },
 };

 n['spring-alone'] = {
  scene: 3,
  actor: 0,
  title: winterTitle,
  requires: {spring: 'apart'},
  text: `봄이 왔다. 처마 밑으로 제비들이 돌아와 집을 짓는다. 나는 그 가운데 내 발치에 앉던 작은 제비가 있는지 찾아본다. 날갯소리는 많지만, 내 이름을 부르는 목소리는 없다.

그 제비는 지금 어느 강가에서 봄을 맞고 있을 것이다. 나는 오늘도 기둥 위에서 도시를 본다. 이 봄에 나는 무엇을 할까?`,
  variants: [
   {when: {treasure: {lte: 1}}, text: `봄이 왔다는 것을 나는 바람의 냄새로 안다. 처마 밑으로 제비들이 돌아와 집을 짓는 소리가 들린다. 그 가운데 내 발치에 앉던 작은 제비의 목소리가 있는지 귀를 기울인다. 그 목소리는 들리지 않는다.

그 제비는 지금 어느 강가에서 봄을 맞고 있을 것이다. 나는 앞을 볼 수 없는 채로 기둥 위에 서 있다. 이 봄에 나는 무엇을 할까?`},
  ],
  choices: [
   {id: 'wait', label: '그래도 그 제비를 기다리기', next: 'end', set: {springEnd: 'wait', outcome: '왕자는 봄 내내 그 제비를 기다렸다.'}},
   {id: 'ask-other', label: '처마 밑의 다른 제비에게 말을 걸어 보기', next: 'end', set: {springEnd: 'other', outcome: '왕자는 처마 밑의 다른 제비에게 말을 걸었다. 그 제비는 잠시 멈추어 왕자의 이야기를 들었다.'}},
   {id: 'bless', label: '그 제비가 따뜻한 곳에서 잘 지내기를 바라기', next: 'end', set: {springEnd: 'bless', outcome: '왕자는 그 제비가 따뜻한 곳에서 잘 지내기를 빌었다.'}},
  ],
  partner: {fallback: 'bless', after: {'prince-winter/hope': 'wait'}},
  readingQuestions: {
   wait: '원작에서 왕자는 제비를 붙잡으면서 무엇을 미안해했나요?',
   'ask-other': '원작에서 왕자의 부탁을 들어준 것은 왜 그 제비 하나뿐이었을까요?',
   bless: '원작에서 왕자는 제비가 떠나기를 바랐나요, 머물기를 바랐나요? 두 마음이 함께 나오는 대목을 찾아보세요.',
  },
 };

 const springSource = `${source} 456행 의원 “풍향계처럼 아름답다”, 618·722·847행 제비가 말하는 이집트와 나일 강, 800~801행 “next spring I will bring you back two beautiful jewels”, 934~945행 시장과 의원들이 동상을 평가함`;
 const springInterpretive = '원작의 제비는 떠나지 않고 겨울에 왕자 곁에서 죽는다. 제비가 이집트로 떠난 때를 가정했다. 봄에 돌아오는 일은 원작에서 제비가 한 약속에서 가져왔다.';
 work.endings = work.endings.filter(item => !['departed-without-sight', 'kept', 'journey', 'third-night'].includes(item.id));
 work.endings.unshift(
  {id: 'spring-return', when: {spring: 'return'}, title: '봄에 돌아온 제비',
   text: `봄에 제비는 그 도시로 돌아왔다. 기둥 위의 왕자는 지난가을 그 자리에 그대로 서 있었다. 겨울 동안 왕자가 본 것과 제비가 본 것은 서로 달랐다.

둘은 다시 같은 기둥에서 밤을 보냈다. 제비가 떠나 있던 겨울에 도시에서 무슨 일이 있었는지는 왕자만 알았고, 나일 강의 봄빛은 제비만 알았다. 그 이야기를 나눌 시간이 이번에는 남아 있었다.`,
   basis: {source: springSource, interpretive: springInterpretive}},
  {id: 'spring-apart', when: {spring: 'apart'}, title: '다른 강가의 봄',
   text: `제비는 친구들을 따라 다른 강가에서 봄을 맞았다. 그 도시의 왕자는 봄이 와도 혼자 기둥 위에 서 있었다.

제비는 가끔 북쪽 도시의 기둥을 떠올렸다. 왕자는 처마 밑의 날갯소리마다 귀를 기울였다. 두 인물이 함께 보낸 밤은 짧았지만, 그 밤에 오간 말은 각자의 봄에 남아 있었다.`,
   basis: {source: springSource, interpretive: springInterpretive}},
 );

 const [, travelFact] = work.keyFacts;
 travelFact.cases.unshift(
  {when: {spring: 'return'}, text: '이집트에서 겨울을 나고 봄에 왕자 곁으로 돌아왔다'},
  {when: {spring: 'apart'}, text: '이집트에서 겨울을 나고 봄에 다른 강가로 날아갔다'},
 );
 travelFact.cases.splice(travelFact.cases.findIndex(item => item.when.hasDeparted) + 1, 0,
  {when: {askedAgain: true}, text: '하룻밤 미룬 부탁을 다음 밤 다시 들었다'},
 );
}

// Shirt: when Changnam keeps his story, the teacher still has one turn after the exercise (80% rule).
{
 const work = continuedWorks['everlasting-shirt-v1'], n = work.nodes;
 const practice = n['classroom-practice'];
 practice.choices = practice.choices.flatMap(item => [
  {...item, when: {...item.when, known: {gte: 1}}},
  {...structuredClone(item), when: {...item.when, known: {lte: 0}}, next: 'after-class', set: {practiceStart: item.id}},
 ]);
 const afterPractice = '체조가 끝나고 아이들은 교실로 들어간다. 창남이는 겉옷 단추를 잠근 채 맨 뒤에서 걸어간다. 짚신 바닥이 운동장 흙에 끌리는 소리가 들린다. 지금 내가 아는 것은 눈앞에서 본 모습과 아이가 직접 해 준 말까지다. 창남이가 교실에 들어가기 전에 나는 무엇을 할까?';
 n['after-class'] = {
  scene: 2,
  actor: 1,
  requires: {known: 0},
  text: `창남이가 줄로 돌아오자 옆 아이가 한 발짝 비켜 주었다. 둘은 같은 구령에 맞춰 팔을 들었다. 잠시 그쪽을 바라보던 아이들도 제 자리에서 동작을 이어 갔다.

${afterPractice}`,
  variants: [
   {when: {practiceStart: 'place'}, text: `창남이는 서 있던 자리에서 팔을 들었다. 나는 그 자리에서도 잘 보이도록 팔을 크게 펴서 다음 동작을 보였다. 창남이는 아이들과 같은 구령에 맞춰 움직였다.\n\n${afterPractice}`},
  ],
  choices: [
   {id: 'wait', label: '아무것도 묻지 않고 말할 때까지 기다리기로 하기', next: 'end', set: {afterClass: 'wait', outcome: '선생님은 창남이에게 아무것도 묻지 않았다. 창남이가 말하고 싶을 때 들을 수 있도록 기다리기로 했다.'}},
   {id: 'door', label: '언제든 교무실에 와도 된다고 짧게 말해 주기', next: 'end', set: {afterClass: 'door', outcome: '선생님은 창남이에게 언제든 교무실에 와도 된다고 말했다. 창남이는 고개를 꾸벅 숙이고 교실로 들어갔다.'}},
   {id: 'keep-quiet', label: '창남이의 차림을 다른 선생님들에게 말하지 않기로 하기', next: 'end', set: {afterClass: 'quiet', outcome: '선생님은 창남이의 차림을 다른 선생님들에게 말하지 않기로 했다. 그 이야기는 창남이가 직접 할 몫으로 남겨 두었다.'}},
  ],
  partner: {fallback: 'door', after: {'classroom-practice/place': 'wait'}},
  readingQuestions: {
   wait: '원작에서 반 아이들은 창남이의 집 사정을 얼마나 알고 있었나요? 그 까닭을 원작 문장에서 찾아보세요.',
   door: '원작의 선생님은 창남이의 사정을 어떻게 알게 되었나요? 선생님이 먼저 한 말은 무엇이었나요?',
   'keep-quiet': '원작에서 창남이가 어머니 이야기를 할 때 반 아이들은 어떻게 했나요? 그 장면에서 말하지 않은 사람들은 무엇을 느꼈을까요?',
  },
 };
}
