import { actionWorks } from './ensemble-content-v3.js';

export const responseWorks = structuredClone(actionWorks);

const prince = responseWorks['happy-prince-v1'];
for (const node of ['ruby-request', 'ruby-again']) {
 const withdraw = prince.nodes[node].choices.find(choice => choice.id === 'withdraw');
 withdraw.next = 'ruby-no-request';
 withdraw.observedLabel = '왕자의 칼자루에 루비가 그대로 있다';
 withdraw.set = node === 'ruby-again' ? {talkedBeforeRest:true} : {};
}
prince.nodes['ruby-no-request'] = {
 scene: 0,
 actor: 1,
 text: '차가운 바람이 분다. 왕자의 칼자루에 붉은 보석이 보인다.\n\n친구들은 먼저 이집트로 떠났다. 지금 날개를 펴서 뒤따를 수도 있고, 여기서 날개를 접고 잠깐 쉴 수도 있다. 나는 어느 쪽으로 움직일지 생각한다.',
 variants: [{
  when:{talkedBeforeRest:true},
  text:'왕자와 말을 나누었다. 왕자 곁에서 멀리 늘어선 지붕들이 보인다.\n\n나는 이집트에서 기다릴 친구들을 생각한다. 지금 길을 떠날까, 바람을 피해 이곳에서 잠시 쉬어 갈까?'
 }],
 choices: [
  {id:'leave',label:'왕자에게 인사하고 여행을 계속하기',next:'end',set:{outcome:'제비는 왕자에게 인사하고 지붕 너머로 날아갔다. 루비는 왕자의 칼자루에 남았다.'}},
  {id:'rest',label:'왕자 곁에서 날개를 접고 잠시 쉬기',next:'end',set:{outcome:'제비는 왕자의 발치에 앉아 날개를 접었다. 루비는 왕자의 칼자루에 남았다.'}}
 ]
};

const shirt = responseWorks['everlasting-shirt-v1'];
shirt.nodes['teacher-understands'].choices.find(choice => choice.id === 'listen').set = {invitedMore:true};
shirt.nodes['mother-sight'].variants = [{
 when:{invitedMore:true},
 text:'선생님이 어머니 이야기를 더 하고 싶은지 물으셨다. 어머니는 내가 여덟 살 때부터 앞을 보지 못하신다. 내가 그 사정을 말하기 전까지 선생님은 모르신다. 지금 말씀드릴지, 여기까지 이야기할지 정한다.'
}];
shirt.nodes['teacher-rethink'].variants = [{
 when:{invitedMore:true},
 text:'창남이 어머니가 앞을 보지 못하신다고 말했다. 나는 방금 그 사실을 들었다. 이제 어머니에게 셔츠가 더 있다고 한 말이 처음과 다르게 들린다. 창남에게 어떻게 답할까?'
}];

// Fallback is an authored action ID. A response can change when this character
// heard a prior action, or acted on a private observation of their own.
const partner = (fallback, after = {}) => ({fallback, after});
const replies = {
 'palace-draft-v4': {
  claim:partner('liver'),
  relay:partner('check', {'claim/ask':'question','need-answer/return':'question','need-answer/claim':'separate-evidence'}),
  clarify:partner('return', {'claim/liver':'claim'}),
  answer:partner('escort', {'claim/ask':'claim-now','clarify/return':'claim-now','need-answer/return':'claim-now','evidence-reply/limit':'claim-now','refusal/ask':'claim-now'}),
  alone:partner('accompany'),
  escort:partner('mission', {'answer/escort':'heard'}),
  shore:partner('reveal', {'turtle-condition/scope':'remind-limit'}),
  plea:partner('confirm', {'shore/reveal':'plead','shore/leave':'report','shore/hear':'plead'}),
  last:partner('leave', {'plea/confirm':'explain','plea/plead':'explain'}),
  refusal:partner('relay'),
  'need-explain':partner('distinguish'),
  'need-answer':partner('boundary', {'need-explain/distinguish':'return'}),
  'evidence-reply':partner('claim', {'claim/ask':'limit','need-answer/return':'limit'}),
  'evidence-report':partner('both', {'evidence-reply/claim':'quote'}),
  'travel-condition':partner('ask-safety', {'escort/mission':'confirm'}),
  'turtle-condition':partner('mission', {'travel-condition/ask-safety':'scope'}),
  'return-report':partner('full', {'plea/report':'result'}),
  'shore-goodbye':partner('boundary', {'return-report/full':'reason','return-report/result':'finish'})
 },
 'honggildong-v3': {
  moon:partner('wish'),
  father:partner('rule', {'moon/hurt':'comfort','moon/ask':'explain-fear'}),
  reply:partner('leave', {'father/comfort':'reason','father-listening/heard':'reason','father-listening/fear':'question'}),
  mother:partner('threat'),
  'mother-reply':partner('stay', {'mother/threat':'why','mother/ask':'where'}),
  parting:partner('tell', {'gildong-mother-decision/uncertain':'ask'}),
  permission:partner('safe', {'parting/regret':'heart','parting/ask':'heart'}),
  farewell:partner('thanks', {'permission/ask':'wish','permission/heart':'worry'}),
  outside:partner('read'),
  'gildong-example':partner('name', {'moon/hurt':'place'}),
  'father-listening':partner('limit', {'gildong-example/pause':'heard','gildong-example/place':'fear'}),
  'father-reason':partner('fear', {'reply/compare':'custom'}),
  'gildong-rule-answer':partner('separate', {'father-reason/custom':'difference'}),
  'gildong-mother-answer':partner('threat', {'mother/wish':'wish','mother/ask':'limit'}),
  'mother-detail':partner('return', {'gildong-mother-answer/threat':'stay','gildong-mother-answer/limit':'space','gildong-plan/threat':'stay','gildong-plan/unknown':'space'}),
  'gildong-mother-decision':partner('explain', {'mother-detail/stay':'sit','mother-detail/space':'uncertain'}),
  'mother-plan':partner('where'),
  'gildong-plan':partner('unknown', {'mother-plan/return':'wish'})
 },
 'happy-prince-v1': {
  'ruby-request':partner('request'),
  travel:partner('tell'),
  'ruby-again':partner('request'),
  'ruby-no-request':partner('rest', {'travel/tell':'leave'}),
  'ruby-answer':partner('question', {'travel/tell':'limit'}),
  'ruby-explain':partner('explain'),
  'ruby-reanswer':partner('accept'),
  'ruby-deliver':partner('deliver'),
  'ruby-observe':partner('fan'),
  'ruby-report':partner('report'),
  'eye-request':partner('request'),
  'eye-answer':partner('object', {'eye-capacity/hear':'ask-purpose'}),
  'eye-reply':partner('ask'),
  'eye-final':partner('deliver'),
  'last-request':partner('request'),
  'last-answer':partner('deliver'),
  city:partner('tell'),
  gold:partner('report-back'),
  capacity:partner('able'),
  'gold-request':partner('request'),
  'gold-answer':partner('give'),
  'ruby-scope':partner('accept-scope'),
  'ruby-scope-answer':partner('accept'),
  'ruby-decline-reply':partner('release'),
  'ruby-alternative':partner('one-delivery', {'ruby-decline-reply/ask-scope':'leave'}),
  'ruby-next-plan':partner('stay', {'ruby-scope/accept-scope':'leave','travel/tell':'ask'}),
  'ruby-next-reply':partner('thanks'),
  'ruby-travel-choice':partner('stay', {'ruby-next-reply/wish':'leave'}),
  'eye-capacity':partner('hear'),
  'writer-look':partner('detail'),
  'writer-return':partner('detail'),
  'writer-prince-reply':partner('travel', {'writer-look/detail':'heard','writer-return/detail':'heard'}),
  'eye-travel-choice':partner('stay', {'writer-prince-reply/travel':'leave'}),
  'gold-observe':partner('detail'),
  'gold-return':partner('detail'),
  'gold-reply':partner('heard', {'gold-observe/brief':'ask','gold-return/brief':'ask'}),
  'gold-question':partner('observe')
 },
 'everlasting-shirt-v1': {
  shoes:partner('quiet'),
  explain:partner('show-movement', {'shoes/greet':'fire','shoes/observe':'shoes'}),
  jacket:partner('private', {'explain/shoes':'tell','explain/show-movement':'propose','quiet-answer/shoes':'propose','quiet-answer/fire':'tell','quiet-answer/later':'ask','movement-answer/able':'propose','movement-answer/clothes':'tell'}),
  teacher:partner('listen', {'jacket/tell':'question','jacket/ask':'allow'}),
  today:partner('fire', {'teacher/defer':'wait','teacher/listen':'mother','teacher-private/time':'wait','teacher-private/keep-jacket':'mother','teacher-follow/acknowledge':'wait'}),
  tomorrow:partner('ask', {'today/fire':'remember','today/mother':'remember','today/wait':'space'}),
  'next-explain':partner('neighbors', {'tomorrow/remember':'separate','tomorrow/space':'limit'}),
  last:partner('revise', {'next-explain/limit':'thanks','shirt-remainder/limit':'thanks','teacher-boundary/respect':'thanks','teacher-boundary/later':'thanks'}),
  'quiet-question':partner('shoes'),
  'quiet-answer':partner('shoes', {'quiet-question/school':'fire'}),
  'teacher-movement':partner('ask'),
  'movement-answer':partner('clothes'),
  'participation-response':partner('allow'),
  'participation-step':partner('join', {'movement-answer/clothes':'difficulty'}),
  'teacher-follow':partner('acknowledge', {'participation-step/difficulty':'listen'}),
  'private-detail':partner('mother', {'participation-response/scope':'fire'}),
  'teacher-private':partner('keep-jacket', {'private-detail/later':'time'}),
  'neighbor-response':partner('remaining'),
  'shirt-remainder':partner('own'),
  'teacher-understands':partner('listen'),
  'mother-sight':partner('tell', {'teacher-understands/ask':'limit'}),
  'teacher-rethink':partner('revise', {'teacher-understands/listen':'hear'}),
  'teacher-boundary':partner('respect')
 },
 'emperor-clothes-v1': {
  loom:partner('separate-notes'),
  report:partner('uncertain', {'loom/look':'truth','loom/ask':'praise','loom-notes/empty':'truth','loom-notes/both':'compare'}),
  king:partner('question', {'report/truth':'inspect','report/praise':'ask-pressure'}),
  question:partner('separate', {'report/uncertain':'admit'}),
  'after-question':partner('inspect', {'question/repeat':'delay'}),
  inspection:partner('check', {'report/praise':'praise'}),
  'truth-response':partner('confirm', {'report/praise':'own'}),
  public:partner('tell', {'report/praise':'correct'}),
  last:partner('continue', {'public/correct':'pause','minister-public/correct':'pause','minister-public/separate':'pause'}),
  'loom-notes':partner('both'),
  'king-verification':partner('plan'),
  'minister-plan':partner('together', {'king-pressure/plan':'hold'}),
  'king-plan-response':partner('inspect', {'minister-plan/hold':'hold'}),
  'minister-pressure':partner('tell', {'report/uncertain':'fact'}),
  'king-pressure':partner('inspect', {'minister-pressure/fact':'plan'}),
  'inspection-check':partner('witness'),
  'minister-witness':partner('heard', {'report/truth':'empty'}),
  'inspection-decision':partner('admit', {'minister-witness/empty':'delay','inspection-check/decide':'praise'}),
  'king-hears':partner('ask'),
  'minister-public':partner('separate', {'report/praise':'correct'}),
  'minister-procession':partner('correct', {'public/keep':'continue'}),
  'king-final-word':partner('continue', {'minister-procession/correct':'pause'})
 }
};

const questions = {
 "palace-draft-v4": {
  "claim": {
   "liver": "원작의 토끼는 간을 두고 왔다는 말에 무슨 표현을 붙여 용왕을 설득하나요?",
   "ask": "네 장면에서는 돌아갈 길을 먼저 물었어요. 원작의 토끼는 돌아가기 위해 어떤 말을 꺼내나요?",
   "stop": "네 장면에서는 간을 내줄 수 없다고 했어요. 원작의 토끼가 용왕 앞에서 내세우는 말은 어떻게 다른가요?",
   "ask-need": "네 장면에서는 간이 필요한 까닭을 물었어요. 원작에서 증거를 묻는 사람은 누구이고, 무엇을 확인하려 하나요?"
  },
  "relay": {
   "question": "네 장면에서 자라는 토끼에게 어떻게 답할지 물었어요. 원작에서는 용왕이 어떤 말로 토끼의 주장을 확인하려 하나요?",
   "check": "자라는 토끼에게 들은 말을 확인하지 못했다고 알렸어요. 원작에서 용왕은 토끼의 말을 듣고 무엇을 되묻나요?",
   "separate-evidence": "들은 말과 본 것을 나누어 물었던 장면을 떠올려 보세요. 원작에서 용왕이 요구하는 증거는 무엇인가요?"
  },
  "answer": {
   "escort": "네 장면에서 토끼는 자라와 함께 가겠다고 했어요. 원작에서 용궁 밖으로 나올 기회를 얻기 위해 토끼가 내세운 말은 무엇인가요?",
   "alone": "네 장면에서 토끼는 혼자 나가게 해 달라고 했어요. 원작의 토끼는 무엇을 내세워 용왕을 설득하나요?",
   "withdraw": "네 장면에서 토끼는 간을 가져오겠다고 약속하지 않았어요. 원작에서 토끼가 증거가 분명하다고 말하면 용왕은 뭐라고 묻나요?"
  },
  "alone": {
   "wait": "자라는 토끼를 혼자 보내지 않고 기다렸어요. 원작에서 용왕은 토끼의 말을 듣고 무엇을 확인하려 하나요?"
  },
  "escort": {
   "delay": "자라는 출발을 미뤘어요. 원작에서 용왕은 토끼가 정말 간을 두고 왔는지 어떤 말로 확인하려 하나요?"
  },
  "shore": {
   "reveal": "네 장면에서 토끼는 간을 몸 밖에 둘 수 없다고 했어요. 원작에서는 그 말을 하기 전에 토끼가 어떻게 웃나요? 그 웃음은 어떻게 들리나요?",
   "leave": "네 장면에서는 돌아가지 않겠다고 했어요. 원작의 토끼는 자라에게 속았던 일을 어떻게 말하나요?",
   "remind-limit": "체험에서 두 사람은 출발 전에 약속의 범위를 따졌어요. 원작의 자라는 육지에서 간을 달라고 할 때 누구의 처지를 내세우나요?"
  },
  "plea": {
   "plead": "자라가 빈손으로 갈 일을 걱정했어요. 원작의 자라가 자기 목을 말하는 대목에서 그 부탁은 어떻게 들리나요?",
   "report": "네 장면에서 자라는 돌아가 보고하겠다고 했어요. 원작에서 자라가 토끼에게 하는 마지막 부탁은 무엇인가요?"
  },
  "last": {
   "explain": "네 장면의 토끼는 목숨을 지키려 했다고 설명했어요. 원작에서 토끼는 그 일을 어떤 말투로 전하나요?",
   "leave": "토끼는 돌아가지 않겠다고 뜻을 밝혔어요. 원작에서는 토끼가 용궁에서 벗어난 기분을 무엇으로 드러내나요?"
  },
  "refusal": {
   "relay": "자라는 토끼가 약속하지 않았다는 사실을 전했어요. 원작에서 토끼와 용왕은 간에 대해 각각 어떻게 말하나요?"
  },
  "need-explain": {
   "distinguish": "체험의 자라는 왕에게 들은 말과 확인하지 못한 점을 나누어 말했어요. 원작에서 왕이 토끼에게 요구한 증거는 무엇인가요?",
   "mission": "자라는 용왕에게 받은 명령부터 전했어요. 원작에서 간에 대해 확신하는 듯 말한 토끼에게 왕은 무엇을 더 묻나요?"
  },
  "need-answer": {
   "boundary": "토끼는 자기 몸을 내줄 수 없다고 했어요. 원작에서는 토끼가 간에 대해 어떤 말로 자신을 지키나요?"
  },
  "evidence-reply": {
   "refuse": "체험에서 토끼는 간을 내주는 일에는 동의하지 않는다고 했어요. 원작 토끼는 자기 몸을 지키려고 어떤 주장을 하나요?"
  },
  "travel-condition": {
   "ask-safety": "네 장면에서는 돌아왔을 때 몸이 안전한지 물었어요. 원작의 토끼는 그 자리에서 무엇이 분명하다고 장담하나요?",
   "wait": "네 장면에서는 용궁을 떠나기 전에 멈췄어요. 원작에서는 어떤 말이 육지로 갈 기회를 만드나요?"
  },
  "turtle-condition": {
   "hold": "자라는 약속할 수 없어 출발을 미뤘어요. 원작에서는 토끼의 어떤 말이 간을 가지러 갈 수 있다는 생각을 하게 하나요?"
  },
  "return-report": {
   "full": "네 장면의 자라는 토끼의 까닭도 전하겠다고 했어요. 원작에서 자라가 토끼의 웃음을 처음에는 어떻게 받아들였나요?",
   "result": "네 장면에서 자라는 간을 못 구한 일을 먼저 전하려 했어요. 원작에서 자라의 부탁에 자기 처지가 드러나는 말은 어디인가요?",
   "confirm": "네 장면에서 자라는 돌아가서 전할 토끼의 뜻을 되물었어요. 원작에서 자라가 토끼의 웃음을 처음에 어떻게 받아들였는지 읽어 보세요."
  },
  "shore-goodbye": {
   "boundary": "토끼는 돌아갈 약속이 없었다고 말했어요. 원작 토끼의 마지막 말에서 용궁 일이 어떻게 기억되고 있나요?",
   "reason": "체험에서는 자라가 토끼의 까닭도 들었어요. 원작 토끼의 말을 읽으면 자라가 미처 몰랐던 것은 무엇인가요?",
   "finish": "토끼는 자라가 전할 말을 들은 뒤 헤어졌어요. 원작에서 토끼가 자라에게 마지막으로 남기는 말은 어떤 말투인가요?"
  }
 },
 "honggildong-v3": {
  "moon": {
   "wish": "원작에서 길동은 어떤 호칭을 거듭 말하나요? 그 말이 거듭되면 길동의 바람이 어떻게 들리나요?",
   "hurt": "원작에서 길동은 은혜를 말한 뒤 무엇이 서럽다고 하나요? 두 말이 붙어 있으니 어떤 느낌이 드나요?",
   "ask-rule": "네 장면에서 길동은 호칭을 막는 까닭을 직접 물었어요. 원작의 아버지는 어떤 말로 길동을 꾸짖나요?"
  },
  "father": {
   "listen": "네 장면의 아버지는 더 듣기로 했어요. 원작에서 아버지가 꾸짖은 뒤 길동은 어떻게 반응하나요?",
   "comfort": "네 장면에서는 가엾은 마음을 말했어요. 원작에서 그 마음을 알고 있는 사람과 꾸지람을 듣는 길동은 무엇을 다르게 알까요?",
   "rule": "원작에서 아버지는 같은 집안에 어떤 사람이 더 있다고 말하나요? 그 말은 길동에게 어떻게 들렸을까요?"
  },
  "mother-reply": {
   "stay": "네 장면에서는 어머니가 곁에 남기를 바랐어요. 원작에서 어머니가 자기 마음이 탄다고 말할 때 그 뜻은 어떻게 들리나요?",
   "where": "네 장면의 어머니는 갈 곳을 물었어요. 이 대목의 원작에서 어머니는 먼저 무엇을 걱정하며 말하나요?"
  },
  "permission": {
   "safe": "네 장면에서 아버지는 무사하기를 당부했어요. 원작에서 그 당부보다 먼저 아버지가 허락한 일은 무엇인가요?",
   "ask": "아버지는 행선지를 물었어요. 원작에서 아버지가 붙잡지 못하고 하는 당부는 어떤 마음을 들려주나요?",
   "heart": "네 장면에서 아버지는 헤어지는 마음을 말했어요. 원작에서 호칭을 허락하고 무사하기를 비는 두 말은 어떻게 다르게 들리나요?"
  },
  "farewell": {
   "thanks": "길동은 허락에 고마움을 전하고 떠났어요. 원작에서 고마움을 전하는 말과 집을 나서는 행동을 함께 보면 어떤 생각이 드나요?",
   "worry": "네 장면의 길동은 떠나면서 남은 염려를 말했어요. 원작에서는 길동이 자기 마음에 무엇이 남지 않았다고 말하나요?",
   "wish": "네 장면의 길동은 다시 만나고 싶다고 했어요. 원작의 작별에서 다시 만나길 바라는 말은 누가 어떻게 하나요?"
  }
 },
 "happy-prince-v1": {
  "ruby-request": {
   "request": "왕자는 루비를 전해 달라고 했어요. 원작의 부탁에서 왕자가 스스로 갈 수 없는 까닭을 어떻게 말하나요?",
   "withdraw": "네 장면에서 왕자는 루비를 옮기는 일을 맡기지 않았어요. 원작에서는 제비를 되풀이해 부르며 무엇을 부탁하나요? 그 말은 어떻게 들리나요?",
   "ask": "네 장면에서 왕자는 제비가 어디로 가는지 먼저 물었어요. 원작에서 제비가 이집트 이야기를 꺼내는 때는 언제인가요?",
   "scope": "네 장면에서 왕자는 제비가 맡을 수 있는 범위를 물었어요. 원작에서 왕자는 무엇을 얼마나 부탁하나요?"
  },
  "travel": {
   "tell": "제비는 자기 여행을 먼저 이야기했어요. 원작에서 이집트 이야기를 먼저 꺼내는 것은 어느 부탁을 들은 뒤인가요?",
   "ask": "체험에서 제비는 왕자가 부른 까닭을 물었어요. 원작에서는 왕자가 어떤 사정을 먼저 들려주나요?"
  },
  "ruby-again": {
   "request": "체험에서는 여행 이야기를 들은 왕자가 루비 이야기를 꺼냈어요. 원작의 왕자는 이집트 이야기를 듣고 어떤 말로 다시 부탁하나요?",
   "withdraw": "네 장면에서 왕자는 이야기를 나눈 뒤에도 루비를 옮기는 일을 맡기지 않았어요. 원작에서 왕자는 이집트 이야기를 듣고 제비에게 무엇을 부탁하나요?"
  },
  "ruby-answer": {
   "question": "네 장면에서 제비는 먼저 아이와 어머니의 사정을 물었어요. 원작에서 왕자가 들려주는 사정 중 어떤 말이 제비의 발을 붙잡았을까요?",
   "decline": "네 장면에서 제비는 여행을 계속하려고 했어요. 원작의 제비가 같은 여행 이야기를 한 뒤 어떤 대답을 바꾸는지 읽어 보세요.",
   "limit": "제비는 이번 전달까지만 맡으려 했어요. 원작의 제비가 “하룻밤”이라고 말할 때 어디까지 약속하나요?"
  },
  "ruby-explain": {
   "explain": "왕자는 자기가 본 사정을 설명하고 한 번 더 부탁했어요. 원작에서 거듭 제비를 부르는 말 사이에 어떤 사정을 덧붙이나요?"
  },
  "ruby-deliver": {
   "return": "네 장면의 제비는 맡겠다고 했다가 되돌아왔어요. 원작에서 제비는 심부름을 맡을 때 춥다는 말에 어떤 약속을 덧붙이나요?"
  },
  "eye-request": {
   "ask-travel": "체험에서는 왕자가 다음 부탁 전에 제비의 여행 사정을 물었어요. 원작에서 하룻밤 더 머무르겠다는 말을 먼저 하는 인물은 누구인가요?",
   "stop": "체험에서는 왕자가 한쪽 눈을 남겨 두었어요. 원작에서 왕자가 그 눈을 보내면 작가에게 어떤 도움이 될 거라고 말하나요?"
  },
  "eye-answer": {
   "object": "제비는 눈을 떼는 일에 반대했어요. 원작에서 그 거절은 어떤 말과 행동으로 드러나고, 왕자는 어떻게 답하나요?",
   "leave": "네 장면의 제비는 여행을 계속하겠다고 했어요. 원작에서 제비가 울면서도 작가의 방으로 날아가기까지 어떤 말이 오가나요?",
   "ask-purpose": "체험에서는 왜 눈을 보내려는지 제비가 물었어요. 원작에서 왕자의 말 중 눈의 보석이 필요한 까닭을 들려주는 곳은 어디인가요?"
  },
  "eye-final": {
   "decline": "네 장면에서 제비는 눈의 보석을 끝내 떼지 않았어요. 원작에서는 “그럴 수 없어요”라는 말 뒤에 어떤 일이 일어나나요?"
  },
  "last-request": {
   "keep": "네 장면에서는 남은 눈을 지켰어요. 원작에서는 왕자가 두 눈을 잃은 뒤 제비가 떠나라는 말에 어떻게 답하나요?"
  },
  "last-answer": {
   "deliver": "제비는 소녀에게 보석을 전하고 남았어요. 원작에서 제비가 남겠다는 말을 되풀이할 때 어떤 마음이 느껴지나요?",
   "decline": "네 장면에서 제비는 남은 눈을 떼지 않았어요. 원작에서는 왕자가 눈을 모두 잃은 뒤 제비가 무엇을 하겠다고 하나요?"
  },
  "city": {
   "tell": "제비는 직접 보고 들은 일을 왕자에게 말했어요. 원작에서 제비가 도시를 날 때 큰 집 안과 문밖은 어떻게 다르게 보이나요?",
   "stay": "제비는 길에서 본 일을 아직 말하지 않았어요. 원작에서 왕자는 제비의 보고를 들은 뒤 어떤 부탁을 하나요?"
  },
  "gold": {
   "ask": "체험의 왕자는 제비가 더 날 수 있는지 먼저 물었어요. 원작에서 왕자는 도시를 다녀온 제비에게 어떤 부탁을 하나요?",
   "stop": "체험에서 왕자는 새 부탁을 멈췄어요. 원작에서 왕자가 또 부탁하는 일과 그 까닭은 무엇인가요?"
  },
  "gold-request": {
   "rest": "네 장면에서 왕자는 금박을 부탁하지 않고 제비와 함께 머물렀어요. 원작에서 금박을 나눈 뒤 왕자의 모습은 어떻게 달라졌나요?"
  },
  "gold-answer": {
   "rest": "제비는 먼저 쉬겠다고 답했어요. 원작에서 제비가 금박을 옮긴 뒤 아이들이 외친 말은 무엇인가요?"
  },
  "ruby-scope": {
   "accept-scope": "체험에서 왕자는 한 번만 전달해 달라고 했어요. 원작에서 “하룻밤”이라는 말은 제비에게 어느 만큼을 부탁하는 말로 들리나요?",
   "withdraw": "체험에서 왕자는 제비에게 전달을 맡기지 않기로 했어요. 원작에서 제비가 춥다고 말하면서도 맡는 일은 무엇인가요?"
  },
  "ruby-decline-reply": {
   "ask-scope": "왕자는 제비가 거절한 뒤 다른 범위를 물었어요. 원작에서 다시 제비를 부르는 왕자의 말은 어떤 부탁으로 이어지나요?"
  },
  "ruby-alternative": {
   "one-delivery": "네 장면에서는 제비가 맡을 일을 먼저 정했어요. 원작에서는 어느 인물이 하룻밤만 머물러 달라는 말을 먼저 하나요?",
   "leave": "제비는 이번 전달을 맡지 않고 떠나겠다고 했어요. 원작의 제비는 추위와 여행을 생각하면서도 결국 어떻게 답하나요?"
  },
  "ruby-next-plan": {
   "ask": "네 장면에서 제비는 전달을 마친 뒤 왕자의 말을 더 들었어요. 원작의 왕자는 제비가 뜻밖에 따뜻하다고 한 말을 어떻게 받아들이나요?",
   "leave": "체험에서 제비는 전달을 마치고 떠나기로 했어요. 첫 심부름을 마친 원작의 제비는 추운데도 어떤 느낌을 말하나요?",
   "stay": "체험에서 제비는 하룻밤 더 머물기로 했어요. 첫 심부름을 마친 원작의 제비는 자기 몸이 어떻게 느껴진다고 말하나요?"
  },
  "ruby-travel-choice": {
   "leave": "네 장면에서는 첫 번째 전달 뒤에 제비가 여행을 계속했어요. 원작의 제비는 전달을 마친 뒤 왕자 곁에서 무엇을 하나요?"
  },
  "eye-capacity": {
   "leave": "체험에서는 제비가 더 머물기 어렵다고 말했어요. 원작에서 제비는 두 번째 부탁을 듣기 전에 얼마나 더 머문다고 하나요?"
  },
  "writer-look": {
   "detail": "제비는 작가가 한 말까지 전했어요. 원작에서 작가가 보석을 보고 내놓은 짐작과 독자가 아는 일은 어떻게 다른가요?",
   "brief": "제비는 보석이 전해졌다는 사실만 알렸어요. 원작에는 그 뒤 작가가 한 어떤 말이 나오나요?"
  },
  "writer-return": {
   "detail": "제비는 돌아와 직접 들은 작가의 말을 전했어요. 원작의 작가가 자기 글을 알아봐 주었다고 한 말에서 어떤 생각을 읽을 수 있나요?",
   "brief": "제비는 전달했다는 사실만 말했어요. 원작에서 작가는 보석을 발견하고 무엇을 할 수 있게 됐다고 하나요?"
  },
  "writer-prince-reply": {
   "travel": "왕자는 전달 소식을 듣고 제비의 여행을 다시 물었어요. 원작에서는 제비가 누구도 시키지 않았는데 한밤 더 남겠다고 말하는 대목을 찾아보세요.",
   "heard": "왕자는 제비에게 보고를 들었어요. 원작의 작가는 보석을 누가 왜 보냈다고 생각하고, 독자는 무엇을 알고 있나요?"
  },
  "gold-reply": {
   "heard": "체험에서 왕자는 제비에게 전달 소식을 들었어요. 원작에서 아이들이 외친 말과 시장이 동상을 보고 한 말은 어떻게 다르게 들리나요?",
   "ask": "네 장면의 왕자는 제비가 본 일을 더 물었어요. 원작에서 제비가 직접 볼 수 있었던 변화와 왕자가 보고를 통해 알 수 있는 일은 무엇인가요?"
  },
  "gold-question": {
   "limit": "제비는 보지 못한 마음까지 짐작하지 않기로 했어요. 원작에서 아이들이 어떻게 달라졌는지는 어떤 행동과 말로 나타나나요?"
  },
  "ruby-no-request": {
   "leave": "네 장면에서 제비는 보석을 옮기지 않고 여행을 계속했어요. 원작에서 왕자는 어떤 말로 제비를 한밤 더 붙잡나요?",
   "rest": "네 장면에서 제비는 자기 판단으로 잠시 쉬었어요. 원작에서 “하룻밤” 머물겠다는 대답에는 어떤 약속이 더해지나요?"
  }
 },
 "everlasting-shirt-v1": {
  "shoes": {
   "ask": "네 장면에서 선생님은 신발을 보고 까닭을 물었어요. 원작에서 친구들은 창남의 무엇을 보고 집안 사정을 짐작했나요?",
   "quiet": "네 장면에서 선생님은 따로 이야기할 시간을 주었어요. 원작에서 창남이 평소 남에게 말하지 않던 일은 무엇인가요?"
  },
  "jacket": {
   "tell": "네 장면에서 창남은 셔츠가 없다고 말했어요. 원작에서는 같은 사정을 어떤 말과 머뭇거림으로 전하나요?",
   "private": "체험에서는 창남이 따로 설명하고 싶다고 했어요. 원작의 창남이 친구들 앞에서 고개를 숙일 때 그 뒤의 농담은 어떻게 들리나요?",
   "propose": "네 장면에서 창남은 웃옷을 입고 참여할 방법을 제안했어요. 원작에서 선생님이 처음에 창남에게 하는 말은 어떤 대답을 기대하는 것 같나요?"
  },
  "teacher": {
   "allow": "네 장면의 선생님은 웃옷을 입고 참여하게 했어요. 원작에서 선생님이 웃옷을 벗지 않는 까닭을 묻자 창남은 어떤 모습을 보이나요?",
   "defer": "네 장면에서는 자세한 설명을 미뤘어요. 원작에서 창남이 “만년 샤쓰”를 꺼내기 전에 어떤 몸짓을 하나요?"
  },
  "next-explain": {
   "neighbors": "창남은 이웃에게 옷을 준 일을 말했어요. 원작에서 그 이야기를 듣고 교실이 조용해지는 대목을 읽으면 앞의 웃음은 어떻게 들리나요?",
   "mother": "네 장면의 창남은 어머니께 옷을 드린 일을 설명했어요. 원작에서 창남이 어머니에게 남긴 말은 어떤 사정을 가리고 있나요?",
   "limit": "체험에서 창남은 이야기할 범위를 스스로 골랐어요. 원작에서 이웃에게 옷을 나눈 일을 모두 들은 교실은 어땠나요?",
   "separate": "창남은 어머니께 한 말과 실제로 남은 옷을 나누어 설명했어요. 원작에서 어머니에게 남긴 말을 듣는 사람과 사건을 읽는 사람은 무엇을 다르게 알까요?"
  },
  "last": {
   "revise": "선생님은 처음에 사정을 다 알지 못했다고 말했어요. 원작의 선생님은 창남의 이야기를 듣고 무엇을 하나요? 그 행동은 어떤 말처럼 느껴지나요?",
   "thanks": "네 장면의 선생님은 듣고 기다리기로 했어요. 원작에서도 말 대신 고개를 숙이는 행동이 나와요. 그 조용한 행동에서 무엇을 느꼈나요?"
  },
  "neighbor-response": {
   "remaining": "네 장면에서 선생님은 창남에게 어떤 옷이 남았는지 물었어요. 원작에서 창남은 이웃에게 옷을 나누고 어떤 차림이 되었다고 하나요?"
  },
  "shirt-remainder": {
   "own": "창남은 자신이 입을 옷도 줄었다고 말했어요. 원작에서 창남이 내주었다고 하는 마지막 옷은 무엇인가요?",
   "mother": "창남은 어머니에게 셔츠가 더 있다고 했던 일을 설명했어요. 원작에서 어머니에게 실제로 남긴 말은 어떤 말인가요?",
   "limit": "창남은 이웃 이야기는 했지만 가족 이야기를 더 하지 않았어요. 원작에서 이웃 이야기를 다 듣고 난 교실을 어떻게 그렸나요?"
  },
  "teacher-understands": {
   "ask": "네 장면에서 선생님은 어머니가 창남의 차림을 보시면 알 거라고 생각했어요. 원작에서 어머니에게 옷이 더 있다고 한 말의 뜻을 독자는 어떻게 알 수 있나요?",
   "listen": "네 장면의 선생님은 어머니 이야기를 더 할지 창남에게 물었어요. 원작에서 창남이 어머니에게 자기 옷 이야기를 어떻게 하는지 읽어 보세요."
  },
  "mother-sight": {
   "tell": "창남은 어머니가 앞을 보지 못한다고 말했어요. 원작에서 그 사정을 알고 어머니에게 남긴 말을 다시 읽으면 어떻게 들리나요?",
   "limit": "창남은 가족 일까지 자세히 말하지 않기로 했어요. 원작에서 어머니에게 남긴 말에 창남이 말하지 않은 일은 무엇인가요?"
  }
 },
 "emperor-clothes-v1": {
  "report": {
   "truth": "네 장면에서 신하는 보이지 않는다고 보고했어요. 원작의 신하는 속으로 생각한 말과 어떤 다른 말을 입 밖에 냈나요?",
   "praise": "신하가 보지 못한 무늬를 칭찬했어요. 원작에서 그 말 바로 앞에 나온 신하의 속생각을 읽으면 칭찬이 어떻게 들리나요?",
   "uncertain": "신하는 잘 모르겠다고 보고했어요. 원작에서 신하가 확신하는 듯 말하기 전에 무엇을 두려워하나요?",
   "compare": "네 장면에서 신하는 본 것과 들은 설명을 나누어 말했어요. 원작에서는 그 두 가지가 보고에 어떻게 섞이나요?"
  },
  "king": {
   "question": "임금은 신하에게 직접 본 것인지 물었어요. 원작에서 신하는 자기가 본 것과 직공에게 들은 것을 어떻게 말하나요?",
   "delay": "네 장면에서 임금은 준비를 미뤘어요. 원작에서 임금은 옷감이 보이지 않을 때 겉으로 어떻게 말하나요?",
   "ask-pressure": "네 장면에서 임금은 보이지 않는다고 말하기 어려운 까닭을 물었어요. 원작에서 임금과 신하가 함께 두려워하는 것이 무엇인가요?"
  },
  "question": {
   "admit": "신하는 베틀에서 옷을 보지 못했다고 답했어요. 원작에서 신하는 보이지 않는다고 생각하면서 겉으로 무슨 말을 하나요?",
   "separate": "신하는 직접 본 것과 들은 무늬 설명을 구별했어요. 원작에서 그 설명을 자기 말처럼 되풀이하는 곳이 어디인가요?",
   "repeat": "신하는 앞서 한 칭찬을 되풀이했어요. 원작의 신하도 속으로 한 생각과 다른 말을 해요. 두 말을 어떻게 읽었나요?"
  },
  "inspection": {
   "admit": "임금은 보이지 않는다고 사람들 앞에서 밝혔어요. 원작에서 임금이 속으로 한 생각과 입 밖에 낸 말은 어떻게 다른가요?",
   "delay": "임금은 베틀 앞에서 준비를 멈췄어요. 원작에서 임금이 준비를 이어 갈 때 사람들 앞에서 어떤 말을 하나요?"
  },
  "truth-response": {
   "confirm": "신하는 자기가 보지 못한 사실을 공개했어요. 원작에서는 베틀 앞에서 신하가 속으로 한 생각과 입 밖으로 한 말이 어떻게 다르나요?",
   "own": "신하는 먼저 했던 보고를 설명했어요. 원작에서 신하의 보고를 들을 때 우리가 그의 속생각도 알면 어떤 느낌이 드나요?"
  },
  "public": {
   "tell": "신하가 아이의 말을 임금에게 전했어요. 원작에서 아이의 말은 어떻게 사람들 모두의 말이 되나요?",
   "correct": "체험에서 신하는 앞 보고를 바로잡기로 했어요. 원작에서 없던 옷자락을 들던 시종들은 사람들의 말을 들은 뒤 어떻게 하나요?"
  },
  "last": {
   "ask": "네 장면에서 임금은 신하에게 다시 물었어요. 원작에서 사람들의 말이 옳은 것 같다고 느낀 임금은 속으로 어떤 말을 하나요?",
   "pause": "네 장면에서는 임금이 행진을 멈췄어요. 원작에서는 사람들이 옳다고 생각한 임금이 속으로 무슨 말을 하나요?",
   "continue": "체험에서 임금은 사람들의 말을 듣고도 걸었어요. 원작에서는 임금의 속생각에 어떤 시종들의 행동이 이어지나요?"
  },
  "king-verification": {
   "plan": "네 장면의 임금은 확인할 방법을 신하에게 물었어요. 원작에서는 신하의 칭찬을 듣고 임금 자신이 속으로 어떤 생각을 했나요?",
   "hold": "네 장면에서는 준비를 미뤘어요. 원작의 임금은 옷감이 보이지 않을 때 무슨 말을 해서 준비를 이어 가나요?"
  },
  "minister-plan": {
   "together": "신하는 베틀을 함께 가서 살피자고 제안했어요. 원작에서는 임금이 베틀 앞에서 본 것을 속으로 어떻게 받아들였나요?",
   "hold": "신하는 옷감을 보지 못했으니 준비를 미루자고 했어요. 원작의 임금은 자기 눈에도 옷감이 보이지 않을 때 겉으로 뭐라고 하나요?"
  },
  "minister-pressure": {
   "tell": "신하는 지위를 의심받을까 두려웠다고 밝혔어요. 원작에서 속으로 그 두려움을 나타내는 말과 겉으로 한 말을 골라 보세요.",
   "fact": "신하는 두려움 대신 본 것과 들은 것을 말했어요. 원작에서 신하가 사람들에게 들려주는 것은 자기가 본 것인가요, 직공에게 들은 것인가요?"
  },
  "king-pressure": {
   "plan": "임금은 신하에게 들은 사실을 확인할 방법을 물었어요. 원작의 임금은 옷을 보고 들은 것 가운데 무엇을 사람들 앞에서 말하나요?"
  },
  "inspection-decision": {
   "admit": "임금은 보이지 않는다고 밝혔어요. 원작에서 임금이 속으로 한 말과 사람들 앞에서 한 말은 어떻게 다른가요?",
   "delay": "네 장면에서 임금은 확인되지 않은 옷감 때문에 준비를 멈췄어요. 원작에서는 임금이 어떤 말로 사람들을 안심시키나요?"
  },
  "king-hears": {
   "ask": "네 장면에서 임금은 신하에게 본 것과 들은 말을 나누어 물었어요. 원작에서 사람들의 말을 들은 임금은 속으로 무엇을 인정하나요?"
  },
  "minister-procession": {
   "correct": "네 장면에서 신하는 확인하지 못한 일을 다시 말했어요. 원작에서는 시종들이 무엇이 있는 것처럼 계속 행동하나요?",
   "continue": "네 장면의 신하는 계속 걸었어요. 원작에서 시종이 들고 가는 것이 실제로 없다는 말은 그 행진을 어떻게 보이게 하나요?"
  },
  "king-final-word": {
   "pause": "네 장면에서는 임금이 걸음을 멈췄어요. 원작에서는 무엇을 알고도 끝까지 걸으려 했나요?",
   "continue": "네 장면에서도 임금은 계속 걸었어요. 원작의 마지막 두 문장에서 임금이 생각하는 말과 시종이 하는 행동은 어떻게 이어지나요?"
  }
 }
};

for (const [episode, work] of Object.entries(responseWorks)) {
 for (const [node, turn] of Object.entries(work.nodes)) {
  turn.partner = replies[episode][node];
  if (questions[episode][node]) turn.readingQuestions = questions[episode][node];
 }
}
