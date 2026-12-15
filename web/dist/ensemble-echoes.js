import { responsiveWorks } from './ensemble-responses.js';
import { illustratedTurns } from './ensemble-picture-scenes.js';
import { echoEdition } from './ensemble-picture-editions.js';

// The first line can be read as soon as the action is committed. A more specific
// line requires the *observed* reply, never a predicted answer or a pupil's draft.
const rabbit = {
 'evidence-report': {
  both:'용왕이 자라에게 물었다. “그럼 네가 직접 확인한 건 어디까지냐?”',
  quote:'용왕이 몸을 기울였다. “그건 토끼의 말이구나.”'
 },
 shore: {
  reveal:{ now:'간을 찾으러 다시 산에 갈 까닭이 사라졌다. 자라의 등 너머로 파도가 밀려왔다.',
   'plea/plead':'간을 찾으러 갈 길이 막혔다. 자라가 이번엔 빈손으로 돌아갈 제 처지를 꺼냈다.' },
  hear:{ now:'토끼가 뛰어가려던 발을 멈췄다. 이번에는 자라가 돌아갈 길이 걱정됐다.',
   'plea/plead':'토끼가 물은 건 바다 건너의 일이었다. 자라는 빈손으로 용왕 앞에 설 걱정을 털어놓았다.' }
 },
 'shore-report': {
  'heard-quiet':'파도에 묻힐 뻔한 토끼의 한마디가 자라를 따라 바다를 건넌다.',
  'heard-call':'자라는 용왕 앞에서 토끼가 외친 말을 그대로 되풀이할 참이다.',
  saw:'자라는 토끼의 말을 옮기지 않기로 했다. 용왕께는 물가에서 본 모습만 전할 참이다.'
 }
};
const family = {
 reply: {
  reason:{ now:'아버지가 돌아서기 전에 길동의 목소리가 한 번 더 닿았다. 아버지와 형을 꼭 그렇게 불러 보고 싶다는 말이었다.',
   solo:'아버지가 나를 돌아보셨다. “다른 집 아이들처럼 나를 부르고 싶다는 게냐?”' },
  question:'길동이 걸음을 멈추고 아버지 쪽으로 고개를 들었다. 아버지가 무엇을 걱정하는지는 아직 모른다.',
  leave:{ now:'길동이 뒤로 물러섰다. 뜰에는 돌을 밟는 발소리만 났다.',
   solo:'문턱을 넘을 때 뒤에서 “길동아.” 하는 소리가 났다. 돌아보니 아버지가 고개를 숙이고 계셨다.' }
 },
 'gildong-rule-answer': {
  difference:'형과 날마다 마주치고도 형이라 부를 수 없는 일. 아버지는 그제야 길동이 겪는 하루를 들으셨다.',
  separate:'아버지의 걱정을 듣고도 여전히 아버지라 부르고 싶다는 말이 문을 나서기 전에 닿았다.',
  finish:'아버지의 말로 그날 밤 이야기가 끝났다. 길동은 대답 대신 고개를 숙였다.'
 },
 parting: {
  regret:{ now:'떠나서도 곁에서 모시지 못한 일이 마음에 남을 거라고 길동이 아버지께 털어놓았다.',
   'permission/heart':'길동이 곁에서 모시지도 못하고 떠난다며 말끝을 흐렸다. 아버지도 한참 만에 입을 여셨다.' },
  ask:{ now:'문을 나서려던 길동이 돌아섰다. 아버지의 마지막 한마디를 기다린다.',
   'permission/heart':'마지막으로 해 주실 말씀을 여쭙자 아버지가 길동을 가까이 부르셨다. 아들을 떠나보내는 마음을 이제야 들려주셨다.' }
 },
 'gildong-mother-decision': {
  explain:'어머니가 붙드신 까닭을 들은 뒤에도 문밖을 향한 길동의 뜻은 어머니께 그대로 전해졌다.',
  uncertain:'어머니가 기다리실 날을 정해 드리지 못했다. 길동은 돌아올 날짜를 세던 손가락을 접었다.'
 },
 farewell: {
  thanks:'길동이 처음으로 소리 내어 아버지를 불렀다. 대문 밖에 서자 그제야 그 소리가 제 귀에 또렷했다.',
  worry:'길동은 집을 나서며 자꾸 뒤를 돌아봤다. 걱정을 남기고 나온 집이 점점 작아졌다.',
  wish:'길동은 다시 이 길을 밟아 집으로 돌아오는 날을 그리며 첫발을 뗐다.'
 },
 'mother-heard': {
  'ask-rule':{ now:'어머니가 뜰에서 못다 한 대답을 물었다. 길동 앞에 그날의 대화가 다시 펼쳐졌다.',
   'gildong-mother-answer/threat':'법도 이야기를 하다 보니, 뜰에서는 다 듣지 못한 집 안의 위협이 어머니 귀에 들어왔다.' },
  hear:{ now:'어머니는 아버지의 말보다 그 말을 듣던 아들의 얼굴을 오래 들여다보셨다.',
   'gildong-mother-answer/threat':'어머니가 마음을 묻자 길동은 무섭던 일을 꺼냈다. 아이가 왜 떠나려 했는지 조금 보였다.' }
 },
 household: {
  watch:{ now:'아버지는 산정 쪽을 바라보다 돌아섰다. 아들이 책을 펴는 까닭은 물어보지 못했다.',
   'household-gildong/study':'산정의 등불은 밤마다 켜졌다. 아버지는 길동이 무슨 생각으로 읽는지 여전히 짐작할 뿐이다.' },
  talk:{ now:'산정에 앉은 아들 앞에 아버지가 자리를 잡았다. 두 사람 사이에 길동이 읽던 책이 펴져 있다.',
   'household-gildong/study':'아버지가 공부할 까닭을 묻던 자리에서, 길동은 오늘도 책장을 넘긴다.' }
 },
 'father-rumor': {
  wait:'북문에 붙은 이름을 본 아버지는 집에서 소식을 기다렸다. 그 이름을 조정에 알리지는 않았다.',
  report:'아버지가 조정에 알린 것은 이름이 같다는 사실이었다. 길동이 어디 있는지는 아직 몰랐다.'
 }
};
const prince = {
 'ruby-prince-message': {
  'ask-child':{ now:'왕자가 귀를 기울였다. 아이 대신 그 목소리를 들려줄 수 있는 건 방금 돌아온 제비다.',
   'ruby-next-plan/stay':'제비가 흉내 낸 아이의 목소리가 왕자의 귓가에 맴돌았다. “시원하다.”' },
  'send-thanks':{ now:'제비가 앉은 발치까지 왕자의 목소리가 내려왔다. 먼 길을 다녀온 제비에게 건넨 인사였다.',
   'ruby-next-plan/stay':'고맙다는 인사를 들은 제비가 하루 더 머물기로 했다. 왕자는 오늘 밤에도 제비와 함께다.' }
 },
 gold: {
  request:{ now:'왕자가 제비에게 몸을 덮은 금박을 떼어 달라고 했다. 그 금을 나눠 주러 갈 수 있는 건 날개가 있는 제비다.',
   'gold-answer/give':'왕자의 몸에서 금박이 한 장씩 떨어졌다. 얼굴을 스치던 날갯소리가 거리 쪽으로 멀어졌다.' },
  'report-back':{ now:'왕자는 거리에서 들은 소식도 부탁했다. 제비가 돌아와야 그곳 이야기를 들을 수 있다.',
   'gold-answer/give':'왕자는 금박을 떼어 간 제비가 돌아올 때 들려줄 거리 이야기에 귀를 기울였다.' }
 },
 egypt: {
  forget:'제비가 따뜻한 강물에 부리를 담갔다. 이번에는 친구들에게 북쪽 도시 이야기를 꺼내지 않았다.',
  wonder:'물결 위에 반짝이는 빛을 보니 왕자의 보석이 떠올랐다. 그 뒤로 어떻게 됐을까?'
 },
 'ruby-report': {
  report:{ now:'왕자는 루비를 놓고 올 때 어머니가 잠들어 있었다는 것까지 알게 됐다.',
   solo:'왕자님이 작은 소리로 되물으셨다. “어머니는 잠이 드셨다고? 아침에 눈을 뜨면 루비를 보시겠구나.”' },
  brief:{ now:'왕자가 들은 건 루비가 도착했다는 소식뿐이다. 그 방의 풍경은 제비만 기억한다.',
   solo:'왕자님이 내 쪽으로 고개를 숙이셨다. “루비는 잘 닿았구나. 작은 방 안은 어땠니?”' }
 },
 'eye-answer': {
  object:{ now:'제비의 부리가 왕자의 눈앞에서 멎었다. 사파이어는 아직 제자리에 있다.',
   'eye-reply/ask':'왕자가 다시 부탁했지만 제비의 부리는 아직 닫혀 있다. 보석을 떼면 한쪽 눈을 잃게 된다.' },
  'ask-purpose':{ now:'제비가 고개를 갸웃했다. 왕자의 눈까지 내줘야 할 만큼 그 방이 추울까?',
   'eye-reply/ask':'왕자의 설명을 듣자 제비는 불 꺼진 다락방에서 글을 쓰지 못하는 작가를 떠올렸다.' }
 }
};
const school = {
 teacher: {
  listen:{ now:'선생님이 체조 줄에서 몇 발짝 물러섰다. 둘이서 조용히 이야기할 틈이 생겼다.',
   'today/invite-line':'선생님이 줄에서 물러선 뒤 창남이가 입을 열었다. 아이들에게 꼭 전해 달라는 한마디였다.' },
  question:{ now:'선생님은 다른 아이들에게 어디까지 말해도 될지 창남이의 대답을 기다렸다.',
   'today/invite-line':'창남이가 딱 한마디를 골라 주었다. 선생님이 친구들에게 전할 수 있는 말은 거기까지다.' }
 },
 'teacher-follow': {
  acknowledge:{ now:'선생님이 체조 줄을 가리켰다. 창남이가 돌아가 동작을 이어 갈 자리가 보였다.',
   'today/invite-line':'이제 체조 줄에 설 수 있다. 창남이는 함께하고 싶다는 말이 친구들 귀에도 닿기를 바랐다.' },
  listen:{ now:'선생님은 줄로 돌아가려다 걸음을 멈췄다. 창남이가 더 이야기할 시간이 생겼다.',
   'today/invite-line':'선생님이 걸음을 멈추자, 창남이는 친구들에게 전하고 싶은 한마디를 덧붙였다.' }
 },
 'teacher-private': {
  'keep-jacket':'창남이는 겉옷을 벗지 않고도 친구들 사이에 설 수 있게 됐다.',
  time:'두 사람의 이야기는 여기서 잠시 멎었다. 다음에 언제 말을 꺼낼지는 창남이에게 달렸다.'
 },
 'teacher-boundary': {
  respect:'선생님은 다음 물음을 삼켰다. 창남이는 여기까지 말한 까닭을 덧붙일 필요가 없었다.',
  later:'창남이가 나중에라도 선생님을 따로 찾아가 말할 수 있게 됐다.'
 },
 last: {
  revise:'선생님이 처음엔 미처 몰랐던 일을 털어놓았다. 이번에는 창남이가 선생님의 이야기를 들었다.',
  thanks:'선생님은 창남이에게 고개를 끄덕였다. 다음 말을 재촉하는 사람은 없었다.'
 },
 'classroom-reply':{
  invite:'친구들 사이에 창남이가 겉옷을 입은 채 설 자리가 생겼다.',
  start:'선생님의 구령이 울렸다. 옷차림 이야기가 멎고 체조할 차례가 왔다.'
 }
};
const emperor = {
 question: {
  admit:'신하는 이번엔 옷감을 보지 못했다고 밝혔다. 임금도 이제 신하의 눈에 무엇이 안 보였는지 안다.',
  separate:'직공들이 옷감을 두고 한 말과 신하가 제 눈으로 본 일이 따로 임금의 귀에 들어갔다.'
 },
 'weavers-press': {
  demand:'직공들의 새 부탁이 임금 앞에까지 왔다. 이번에도 금과 비단을 내주어야 할까?',
  empty:'임금은 벌써 내준 금과 비단이 베틀에 오르지도 않았다는 소식을 들었다.'
 },
 'truth-response': {
  confirm:'빈 베틀을 보았다고 밝힌 사람이 둘이 됐다. 임금 곁에 신하가 나란히 섰다.',
  own:'신하가 처음에 왜 그렇게 아뢰었는지 털어놓았다. 임금의 눈길이 베틀에서 신하에게로 옮겨 갔다.'
 },
 'minister-public': {
  separate:'임금에게 두 이야기가 닿았다. 신하의 눈에는 천이 보이지 않았고, 거리에서는 사람들의 말이 들렸다.',
  correct:'신하가 베틀 앞에서 한 말을 다시 꺼냈다. 임금은 이제 그날의 칭찬을 그대로 믿을 수 있을까?'
 },
 last: {
  continue:{ now:'행렬이 아이의 목소리를 뒤로하고 나아갔다. 옷자락을 받쳐 든 손은 여전히 허공에 떠 있다.',
   'minister-procession/correct':'임금이 계속 걷자 신하가 먼저 입을 열었다. 베틀 앞에서 겪은 일을 꺼냈다.' },
  ask:{ now:'임금은 걸음을 늦추지 않고 물었다. 길가가 소란해 신하 쪽으로 귀를 기울였다.',
   'minister-procession/correct':'임금이 무얼 보았느냐고 묻자 신하가 가까이 다가왔다. 걸음을 맞추며 베틀 이야기를 꺼냈다.' }
 }
};
const byBook = {
 'palace-draft-v4':rabbit, 'honggildong-v3':family, 'happy-prince-v1':prince,
 'everlasting-shirt-v1':school, 'emperor-clothes-v1':emperor
};

// The key on the outside is the action that the other character actually took.
// Only a public, contiguous exchange can change that action's performance.
const partnerLines = {
 'palace-draft-v4': {
  'answer/escort': {
   'evidence-report/both':'그럼 자라와 함께 뭍으로 보내 주십시오. 제가 직접 보여 드리지요.',
   'evidence-report/quote':'예, 제가 한 말입니다. 자라와 함께 뭍에 다녀오게 해 주십시오.'
  },
  'plea/plead': {
   'shore/reveal':'뭐요? 그럼 간이 줄곧 몸속에 있었단 말이오? 난 어찌 돌아가오?',
   'shore/hear':'용왕께서 내 등부터 보실 거요. 토끼는 어디 있느냐고 하시면 뭐라 하오?'
  }
 },
 'honggildong-v3': {
  'permission/heart': {
   'parting/regret':'네가 곁에 없으면 이 뜰이 얼마나 허전할까. 나도 벌써 네 발소리가 그립구나.',
   'parting/ask':'마지막으로 해 줄 말이라… 길동아, 네가 떠나고 나면 무척 그립겠구나.'
  },
  'gildong-mother-answer/threat': {
   'mother-heard/ask-rule':'법도는 알지만 제 방에서조차 마음 놓고 잘 수 없다고 말씀드리고 싶었어요.',
   'mother-heard/hear':'무서웠어요, 어머니. 이 집에서 누가 저를 해치면 어쩌나 싶어서요.'
  },
  'household-gildong/study': {
   'household/watch':{speech:false,text:'아버지가 돌아서신 뒤에도 길동은 홀로 등불 아래서 책을 읽었다.'},
   'household/talk':{speech:false,text:'아버지가 물으시자 길동은 읽던 책에서 한 줄을 짚어 보였다.'}
  }
 },
 'happy-prince-v1': {
  'ruby-next-plan/stay': {
   'ruby-prince-message/ask-child':'“시원하다!” 꼭 이런 목소리였어요. 오늘 밤도 왕자님 곁에 있을게요.',
   'ruby-prince-message/send-thanks':'저도 기뻐요, 왕자님. 오늘 밤은 여기서 더 쉬었다 갈래요.'
  },
  'eye-reply/ask': {
   'eye-answer/object':'그래, 내 눈이야. 그래도 제비야, 저 작가에게 이 보석을 가져다주렴.',
   'eye-answer/ask-purpose':'저 작가는 손이 곱아 글을 못 쓴단다. 보석을 팔아 불을 피울 수 있게 해 주렴.'
  },
  'gold-observe/detail': {
   'gold/request':'금박을 나눠 주고 오는데, 아이들이 빵이 생겼다며 웃고 뛰어놀았어요.',
   'gold/report-back':'거리에서 무슨 소리를 들었게요? “이제 빵이 있어!” 아이들이 웃으며 뛰어갔어요.'
  }
 },
 'everlasting-shirt-v1': {
  'today/invite-line': {
   'teacher/listen':'선생님, 저도 같이 체조하고 싶다고 친구들에게 전해 주세요.',
   'teacher/question':'같이 체조하고 싶다는 말만요. 그것만 전해 주세요.',
   'teacher-follow/acknowledge':'저도 할 수 있어요. 같이 체조하고 싶다고 전해 주세요.',
   'teacher-follow/listen':'한 가지만 더요. 저도 함께 체조하고 싶다고 전해 주세요.'
  },
  'today/keep-between': {
   'teacher-private/keep-jacket':'그럼 이대로 줄에 설게요. 다른 얘긴 선생님만 아셨으면 좋겠어요.',
   'teacher-private/time':'오늘은 여기까지만 할래요. 선생님, 우리 둘만 알기로 해요.'
  }
 },
 'emperor-clothes-v1': {
  'minister-procession/correct': {
   'last/continue':'폐하, 잠깐만요. 제 눈에도 옷감은 보이지 않았습니다.',
   'last/ask':'제가 본 건 빈 베틀뿐이옵니다. 옷감은 보지 못했습니다.'
  }
 }
};

export function soloResponse(episode, edition, event, events) {
 if (edition!==echoEdition || event.private || event.speech) return;
 const reply=event.node+'/'+event.action;
 const lines=partnerLines[episode]?.[reply];
 if (!lines) return;
 let cue=events.find(e=>e.id===event.id-1);
 // The swallow first gives away the gold, then returns to report what happened.
 if (reply==='gold-observe/detail') {
  if (cue?.node!=='gold-answer' || cue.action!=='give' || cue.private || cue.actor!==event.actor) return;
  cue=events.find(e=>e.id===event.id-2);
 }
 if (!cue || cue.private || cue.actor===event.actor) return;
 const line=lines[cue.node+'/'+cue.action];
 return typeof line==='string' ? {speech:true,text:line} : line;
}

// A later passage belongs to the person remembering it, not to a fixed seat.
// Families change roles on the same device. Never infer this memory from another role's flags.
const memories = {
 'palace-draft-v4':{
  plea:{
   'evidence-report/both':'용궁에서 나는 간을 보지 못했다고 아뢰었다. 뭍에 발을 디딘 지금도 내 두 눈으로 본 건 토끼 한 마리뿐이다.',
   'evidence-report/quote':'용왕께 토끼에게서 들은 말이라고 아뢰던 때가 생각난다. 이번에도 토끼의 말 한마디를 안고 바다를 건너게 될까?'
  }
 },
 'honggildong-v3':{
  farewell:{
   'reply/reason':'달밤에 아버지를 붙들고 한 번 더 말씀드린 그 소원이다. 막상 부르려니 자꾸 목이 멘다.',
   'reply/leave':'그날은 말없이 물러서면서도 몇 번이나 뒤를 돌아봤다. 오늘은 문을 나서기 전에 꼭 한 번 불러 보고 싶다.',
   'reply/question':'그날 밤에는 아버지께 무슨 걱정이 있으시냐고 여쭈었다. 오늘은 그 물음보다 먼저 입 밖에 내고 싶은 말이 있다.',
   'gildong-rule-answer/difference':'형과 마주쳐도 부를 수 없다고 아버지께 말씀드리던 밤이 떠올랐다. 이제 형을 만나면 부를 수 있다.',
   'gildong-rule-answer/separate':'아버지의 걱정을 듣고도 마음이 달라지지 않았다고 말씀드린 적이 있다. 그때 품었던 말이 혀끝까지 올라왔다.',
   'gildong-rule-answer/finish':'그날은 아버지 말씀을 듣고 고개만 숙였다. 이번에도 고개를 숙이면 언제 또 부를 수 있을까?'
  }
 },
 'happy-prince-v1':{
  'eye-answer':{
   'ruby-report/report':'어제는 잠든 어머니 곁에 루비를 놓은 일을 왕자님께 들려드렸다. 오늘 밤 다락방에 다녀오면 무엇을 들려드리게 될까?',
   'ruby-report/brief':'어젯밤에 나는 루비를 전했다는 말만 했다. 내가 본 방 안의 모습은 왕자님께 들려드리지 않았다.'
  },
  'spring-answer':{
   'egypt/forget':'강물에 부리를 담그고 북쪽을 잊어 보려던 그날, 봄에 여기까지 다시 날아오게 될 줄 알았을까?',
   'egypt/wonder':'나일강 물결이 반짝일 때마다 왕자님의 보석이 생각났다. 이제는 그동안 무슨 일이 있었는지 직접 여쭐 수 있다.'
  }
 },
 'everlasting-shirt-v1':{
  tomorrow:{
   'teacher/listen':'어제는 창남이와 둘이서 이야기할 틈을 냈다. 오늘도 둘이서 이야기할 자리를 먼저 찾아볼까?',
   'teacher/question':'어제는 창남이에게 어디까지 말해도 되는지 물었다. 오늘 새로 보이는 모습도 아이가 먼저 말하고 싶을까?',
   'teacher-follow/acknowledge':'어제 창남이가 겉옷을 입고 해낸 동작이 떠올랐다. 줄에 선 아이들을 보니 오늘도 함께 팔을 뻗을 자리가 있다.',
   'teacher-follow/listen':'어제는 줄로 돌아가려다 멈춰 서서 아이의 말을 더 들었다. 오늘은 창남이가 먼저 말을 걸어올까?',
   'teacher-private/keep-jacket':'어제는 겉옷을 그대로 입고 체조해도 된다고 일러 주었다. 오늘은 신발이 달라졌다. 무슨 일이 있었던 걸까?',
   'teacher-private/time':'어제 창남이에게 말하고 싶을 때 들려 달라고 했다. 궁금한 게 생겼다고 그 약속을 잊을 뻔했다.'
  }
 },
 'emperor-clothes-v1':{
  public:{
   'question/admit':'나는 임금께 옷감이 보이지 않는다고 분명히 아뢰었다. 그런데 거리에는 어쩌다 내가 옷감을 봤다는 말이 도는 걸까?',
   'question/separate':'무늬 이야기는 직공에게 들었을 뿐이라고 임금께 아뢰었다. 그 대목이 길가 사람들에게도 전해졌을까?',
   'minister-plan/together':'임금께 함께 베틀을 보자고 청한 일이 떠올랐다. 그때 내 눈에는 무엇이 보였던가?',
   'minister-plan/hold':'나는 임금께 준비를 미루자고 청했다. 어느새 길가에 사람들이 빽빽이 들어찼다.',
   'weavers-press/demand':'직공들이 금과 비단을 더 달란다고 아뢴 적이 있다. 그렇게 가져간 비단은 다 어디로 갔을까?',
   'weavers-press/empty':'받아 간 비단을 베틀에 올리지도 않았다고 아뢰던 때가 떠올랐다. 그 비단은 지금 어디에 있을까?'
  }
 }
};

export function recalledLine(view, seat=view.seat, role=view.role) {
 if (view.edition!==echoEdition) return;
 const cues=memories[view.episode]?.[view.node];
 if (!cues) return;
 const event=view.events.findLast(e=>e.actor===seat && e.role===role && cues[e.node+'/'+e.action]);
 return event && cues[event.node+'/'+event.action];
}

/** @type {typeof responsiveWorks} */
export const echoWorks = Object.fromEntries(Object.entries(responsiveWorks)
 .map(([id,book])=>[id,{...book,echoes:byBook[id],partnerLines:partnerLines[id],memories:memories[id],illustratedTurns:illustratedTurns[id]}]));

// Keep compact captions separate from the v18 manuscript hashed for saved rooms.
const pageReplies = {
 ...family.reply,
 question:'길동이 걸음을 멈췄다. 아버지는 무엇이 걱정이실까?',
 leave:{ ...family.reply.leave, solo:'“길동아.” 돌아보니 아버지가 고개를 숙이고 계셨다.' }
};

// The next passage can be shared even when the reader has just chosen
// a different thought. These brief lines belong only to that reader.
const firstImpressions = {
 'palace-draft-v4': {
  clarify: { at:'answer',
   claim:'간을 두고 왔다고 다시 말했다. 이젠 그 간을 어떻게 가져올지까지 둘러대야 한다.',
   return:'육지로 보내 달라며 문 쪽을 바라봤다. 저 문을 나서도 바다를 건너야 한다.' }
 },
 'happy-prince-v1': {
  'prince-winter': { at:'winter-window',
   watch:'오가는 얼굴을 하나씩 눈에 담다가, 바느질하던 어머니의 집에 눈길이 멎었다.',
   hope:'눈이 내 발등에 쌓였다. 옆에 제비가 내려앉을 자리에도 하얗게 눈이 쌓였다.',
   regret:'내게는 아직 루비가 있다. 그날 한 번만 더 제비를 불러 보았더라면.' },
  'winter-window': { at:'winter-memory',
   watch:'어제까지 어둡던 창이 환해졌다. 날마다 그 창을 바라본 덕에 금세 알아보았다.',
   tell:'‘제비야, 저 작은 창이 보이니?’ 봄에 건넬 첫마디를 혼자 해 보았다.' }
 },
 'everlasting-shirt-v1': {
  'teacher-rethink': { at:'last',
   revise:'창남이의 옷차림만 보고 지레짐작했다고 내가 먼저 말했다.',
   hear:'말하기 어려웠겠다고 한 뒤, 다음 말은 창남이에게 맡겼다.' }
 }
};

/** @returns {string | undefined} */
export function choiceEcho(view, choice, solo = false) {
 if (view.edition!==echoEdition || !choice || choice.actor!==view.seat) return;
 const impression=firstImpressions[view.episode]?.[choice.node];
 if (impression && view.node===impression.at && choice.id===view.events.at(-1)?.id && impression[choice.action]) {
  return impression[choice.action];
 }
 const replies=view.episode==='honggildong-v3' && choice.node==='reply'
  ? pageReplies : byBook[view.episode]?.[choice.node];
 const effect=replies?.[choice.action];
 if (!effect || typeof effect==='string') return effect;
 if (solo && effect.solo) return effect.solo;
 const reply=!choice.private && view.events.find(e=>e.id===choice.id+1 && !e.private && e.actor!==choice.actor);
 return (reply && effect[reply.node+'/'+reply.action]) || effect.now;
}
