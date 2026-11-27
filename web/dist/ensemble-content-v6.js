import { meterWorks } from './ensemble-content-v5.js';

// ensemble-v6 deepens source-linked irony and perspective asymmetry while keeping
// ensemble-v1 through ensemble-v5 byte-for-byte intact for saved rooms and records.
// Sources cited below are line numbers of evidence/literature/phase37/happy-prince.txt
// (Oscar Wilde, The Happy Prince, Gutenberg 902).
export const deepWorks = structuredClone(meterWorks);

const partner = (fallback, after = {}) => ({ fallback, after });
const prince = deepWorks['happy-prince-v1'];

// 824~841행: in v5 `last-answer/deliver` jumped straight to scene 3 (`city`), skipping the
// square where the match-girl mistakes the Prince's last sapphire eye for “a lovely bit of glass”
// and runs home laughing, as well as the blind Prince urging the Swallow to leave for Egypt.
const deliverLast = prince.nodes['last-answer'].choices.find(choice => choice.id === 'deliver');
deliverLast.next = 'match-look';

Object.assign(prince.nodes, {
 'match-look': {
  scene: 2,
  actor: 1,
  private: true,
  text: '남은 눈의 사파이어를 물고 광장 아래로 내려왔다. 울고 있던 소녀의 손바닥에 푸른 보석을 살짝 놓아 주었다. 소녀는 보석인 줄도, 왕자가 두 눈을 모두 잃었다는 사실도 모른 채 “참 예쁜 유리 조각이네!” 하고 웃으며 집으로 달려갔다. 이제 앞을 볼 수 없는 왕자는 내 말을 들어야 이 광장의 일을 알 수 있다.',
  choices: [
   {id:'detail', label:'소녀가 “예쁜 유리 조각”이라며 웃고 달려간 일까지 전하기', next:'match-prince-reply', set:{matchReport:'detail'}, public:true},
   {id:'brief', label:'소녀에게 보석을 건넸고 이제 늘 곁에 있겠다고만 알리기', next:'match-prince-reply', set:{matchReport:'brief'}, public:true},
   {id:'wait', label:'광장에서 본 일을 마음에 두고 먼저 왕자 곁으로 돌아가기', next:'match-return', set:{}}
  ],
  readingQuestions: {
   detail: '제비는 소녀가 한 말까지 왕자에게 전했어요. 원작에서 소녀가 사파이어를 “유리 조각”이라 부르며 기뻐하는 모습과 왕자가 치른 대가는 어떻게 대비되나요?',
   brief: '제비는 전달을 마쳤다는 사실만 먼저 알렸어요. 원작에서 보석을 받은 소녀는 무엇이라 말하며 집으로 달려가나요?'
  },
  partner: partner('detail')
 },
 'match-return': {
  scene: 2,
  actor: 1,
  text: '왕자의 발치로 돌아왔다. 두 눈의 자리가 모두 비어 있는 왕자는 내가 돌아온 기척만 듣는다. 광장에서 소녀가 한 말은 아직 전하지 않았다. 어디까지 들려줄까?',
  choices: [
   {id:'detail', label:'소녀가 “예쁜 유리 조각”이라며 웃고 집으로 달려간 모습까지 들려주기', next:'match-prince-reply', set:{matchReport:'detail'}},
   {id:'brief', label:'보석을 무사히 건넸고 이제 늘 곁에 있겠다는 뜻만 전하기', next:'match-prince-reply', set:{matchReport:'brief'}}
  ],
  readingQuestions: {
   detail: '돌아온 제비는 소녀의 말까지 전했어요. 소녀가 모르는 사정을 독자와 제비만 알고 있을 때 그 웃음은 어떻게 느껴지나요?',
   brief: '제비는 보석을 건넸다는 말과 곁에 남겠다는 뜻을 전했어요. 원작에서 왕자는 남겠다는 제비에게 어떻게 답하나요?'
  },
  partner: partner('detail')
 },
 'match-prince-reply': {
  scene: 2,
  actor: 0,
  text: '제비가 광장에 다녀와 이제 늘 내 곁에 있겠다고 말한다. 나는 두 눈을 모두 내주어 앞을 볼 수 없지만, 겨울이 다가오는 이 도시에 제비를 오래 붙잡아 둘 수는 없다. 지금 제비에게 어떤 말을 건넬까?',
  variants: [{
   when: {matchReport:'detail'},
   text: '제비가 보석을 건네자 소녀가 “예쁜 유리 조각”이라며 웃으며 집으로 달려갔다고 전해 주었다. 소녀는 내 눈의 보석인 줄 모르지만, 울음을 그치고 집으로 돌아갔다. 이제 늘 내 곁에 있겠다는 제비에게 어떤 말을 건넬까?'
  }],
  choices: [
   {id:'urge-leave', label:'앞을 못 보게 되었어도 제비에게는 이집트로 떠나라고 말하기', next:'city', set:{urgedEgypt:true}},
   {id:'grateful', label:'소녀가 웃으며 돌아간 일을 떠올리며 곁에 남은 제비에게 고마움 전하기', next:'city', set:{thankedMatch:true}}
  ],
  readingQuestions: {
   'urge-leave': '왕자는 앞을 볼 수 없게 된 뒤에도 제비에게 떠나라고 말했어요. 원작에서 “너는 이집트로 떠나야 해”와 “늘 곁에 있을게요”가 부딪힐 때 두 인물의 마음은 어떻게 보이나요?',
   grateful: '왕자는 전해 들은 광장의 일을 떠올리며 고마움을 전했어요. 원작에서 눈을 잃은 왕자가 제비에게 먼저 건네는 말은 무엇인가요?'
  },
  partner: partner('urge-leave', {'match-look/brief':'grateful', 'match-return/brief':'grateful'})
 }
});
