// Dialogue for the role-play. Source passages and recorded choice labels keep their original wording.
const rubyOffer = '오늘 밤은 제가 루비를 전할게요.';
const writerBrief = '작가에게 보석을 전했어요.';
const writerDetail = '책상에 보석을 놓았어요. 작가는 누군가 자기 글을 좋아해서 보낸 줄 알더군요.';
const goldBrief = '금박을 거리의 사람들에게 나눠 주었어요.';
const goldDetail = '아이들이 이제 빵이 있다고 했어요. 거리에서 웃으며 뛰어놀았어요.';
const matchBrief = '소녀에게 보석을 건넸어요. 이제 저는 왕자님 곁에 있을게요.';
const matchDetail = '소녀가 보석을 보더니 “참 예쁜 유리 조각이네!” 하고 웃었어요. 그러고는 집으로 달려갔어요.';

const dialogue = {
  'ruby-request': { request: '제비야, 내 칼자루의 루비를 저 집에 전해 주겠니?', ask: '제비야, 어디로 가는 길이니?', scope: '제비야, 잠깐 멈출 수 있니? 어디까지 도와줄 수 있겠니?' },
  travel: { tell: '따뜻한 이집트로 가는 길이에요.', ask: '왕자님, 저를 왜 부르셨어요?' },
  'ruby-again': { request: '하룻밤만 머물러 주겠니? 저 집에 이 루비를 전해 주렴.' },
  'ruby-answer': { accept: rubyOffer, question: '그 집에 무슨 일이 있었나요?', decline: '왕자님, 저는 이집트로 가야 해요.', limit: '루비는 전할게요. 그 뒤엔 떠나도 될까요?' },
  'ruby-explain': { explain: '아이가 아픈데 어머니는 바느질을 하고 계셔. 나 대신 루비를 전해 주겠니?', withdraw: '내 부탁은 거두마. 네 길을 가렴.' },
  'ruby-reanswer': { accept: rubyOffer, decline: '그렇군요. 하지만 저는 오늘 떠나야 해요.' },
  'ruby-deliver': { return: '왕자님, 돌아왔어요. 제가 이 일을 맡기는 어려워요.' },
  'ruby-report': { report: '어머니는 잠들어 계셨어요. 루비는 그 집에 놓고 왔어요.', brief: '루비를 전하고 왔어요.' },
  'eye-request': { request: '내 눈에 박힌 보석 하나를 저 젊은 작가에게 전해 주겠니?', 'ask-travel': '제비야, 너도 떠날 때가 되었지? 네 이야기를 들려주렴.' },
  'eye-answer': { object: '왕자님, 눈에 박힌 보석을 어떻게 떼어요?', leave: '이번엔 여행을 계속할래요.', 'ask-purpose': '왕자님, 왜 눈의 보석까지 내주려 하세요?' },
  'eye-reply': { ask: '저 작가가 추위에 떨고 있어. 내 눈의 보석을 가져다주렴.' },
  'eye-final': { decline: '아무래도 왕자님의 눈에서는 보석을 뗄 수 없어요.' },
  'last-request': { request: '내게 남은 눈의 보석을 저 성냥팔이 소녀에게 전해 주렴.' },
  'last-answer': { decline: '남은 눈의 보석만은 떼지 않을래요.' },
  city: { tell: '다리 밑에 아이들이 서로 몸을 붙이고 있어요. 큰집 문 앞에는 구걸하는 사람들도 있었어요.' },
  gold: { request: '내 몸의 금박을 떼어 거리의 사람들에게 나눠 주렴.', ask: '제비야, 아직 날 수 있겠니?', 'report-back': '내 금박을 나눠 주렴. 돌아와서 네가 본 것도 들려주겠니?' },
  capacity: { able: '왕자님, 아직 날 수 있어요.', tired: '날개가 무거워요. 지금은 좀 쉬어야겠어요.' },
  'gold-request': { request: '그럼 내 금박을 떼어 사람들에게 나눠 주겠니?' },
  'gold-answer': { rest: '왕자님, 지금은 여기서 쉴래요.' },
  'ruby-scope': { 'accept-scope': '이번엔 루비만 전해 주렴. 더 머물지는 그 뒤에 이야기하자.', withdraw: '그렇구나. 이번 부탁은 거두마.' },
  'ruby-scope-answer': { accept: '그럼 이번 루비는 제가 전할게요.', decline: '루비를 전하는 일도 지금은 어려워요.' },
  'ruby-decline-reply': { release: '알겠다. 네 여행을 계속하렴.', 'ask-scope': '그러면 어디까지 도와줄 수 있겠니?' },
  'ruby-alternative': { 'one-delivery': '루비만 전하고, 그다음 일은 나중에 정하면 어때요?', leave: '이번에는 맡기 어려워요. 이제 떠날게요.' },
  'ruby-next-plan': { leave: '루비를 전했으니 이제 제 여행을 계속할게요.', ask: '떠나기 전에 제게 하실 말씀이 있나요?' },
  'ruby-next-reply': { thanks: '전해 줘서 고맙구나. 이제 너는 어떻게 하고 싶니?', wish: '조금 더 곁에 있어 주면 좋겠구나. 네 마음은 어떠니?' },
  'ruby-travel-choice': { stay: '오늘 밤도 곁에 있을게요.' },
  'eye-capacity': { hear: '조금 더 머물 수 있어요. 무슨 부탁인가요?', leave: '더는 머물기 어려워요. 이제 떠날게요.' },
  'writer-look': { detail: writerDetail, brief: writerBrief },
  'writer-return': { detail: writerDetail, brief: writerBrief },
  'writer-prince-reply': { heard: '작가에게 잘 전해 주었구나. 고맙다.', travel: '제비야, 네 여행은 어떻게 할 생각이니?' },
  'eye-travel-choice': { stay: '하룻밤 더 곁에 있을게요.', leave: '이번 일은 마쳤으니 이제 떠날게요.' },
  'gold-observe': { detail: goldDetail, brief: goldBrief },
  'gold-return': { detail: goldDetail, brief: goldBrief },
  'gold-reply': { heard: '그랬구나. 금박이 닿은 곳도 있고 아직 손이 닿지 않은 곳도 있겠지.', ask: '제비야, 네 눈으로 본 모습을 들려주겠니?' },
  'gold-question': { observe: goldDetail, limit: '제가 보고 들은 건 여기까지예요. 그 사람들 마음까지는 모르겠어요.' },
  'match-look': { detail: matchDetail, brief: matchBrief },
  'match-return': { detail: matchDetail, brief: matchBrief },
  'match-prince-reply': { 'urge-leave': '제비야, 이제는 이집트로 떠나렴.', grateful: '그 아이가 웃었다니 기쁘구나. 내 곁에 있어 줘서 고맙다.' },
};

// Silent choices are narrated only in the exchange or if the film cannot play.
const actions = {
  'ruby-request/withdraw': '루비는 왕자의 칼자루에 그대로 있다.',
  'ruby-again/withdraw': '루비는 왕자의 칼자루에 그대로 있다.',
  'ruby-deliver/deliver': '제비가 루비를 물고 어머니의 집으로 날아간다.',
  'ruby-observe/fan': '제비가 아픈 아이 곁에서 날갯짓으로 바람을 일으킨다.',
  'ruby-observe/watch': '제비가 아이를 잠시 살펴본 뒤 돌아선다.',
  'eye-request/stop': '푸른 보석은 왕자의 눈에 그대로 남는다.',
  'eye-answer/deliver': '제비가 보석을 물고 작가의 방으로 날아간다.',
  'eye-reply/withdraw': '왕자는 눈의 보석을 그대로 둔다.',
  'eye-final/deliver': '제비가 작가에게 보석을 전한다.',
  'last-request/keep': '왕자의 남은 눈에 보석이 그대로 있다.',
  'last-answer/deliver': '제비가 소녀에게 보석을 전하고 왕자 곁으로 돌아온다.',
  'city/stay': '제비는 거리 이야기를 꺼내지 않고 왕자 곁에 머문다.',
  'gold/stop': '왕자는 더 부탁하지 않는다.',
  'gold-request/rest': '왕자와 제비가 함께 쉰다.',
  'gold-answer/give': '제비가 왕자의 금박을 떼어 사람들에게 나누어 준다.',
  'ruby-next-plan/stay': '제비는 하룻밤 더 왕자 곁에 머문다.',
  'ruby-travel-choice/leave': '제비가 왕자를 뒤로하고 다시 길을 떠난다.',
  'writer-look/wait': '제비는 작가의 말을 마음에 담고 왕자에게 돌아간다.',
  'gold-observe/return': '제비는 거리에서 본 일을 되새기며 왕자에게 돌아간다.',
  'ruby-no-request/leave': '제비가 돌턱에서 날아올라 지붕 너머로 멀어진다.',
  'ruby-no-request/rest': '제비가 돌턱에 날개를 접고 앉는다.',
  'match-look/wait': '제비는 광장 이야기를 꺼내지 않고 왕자 곁으로 돌아간다.',
};

export function sceneLine(episode, event) {
  if (event.speech) return { speech: true, text: event.speech };
  if (episode === 'happy-prince-v1') {
    const line = dialogue[event.node]?.[event.action];
    if (line) return { speech: true, text: line };
    const action = actions[event.node + '/' + event.action];
    if (action) return { speech: false, text: action };
  }
  return { speech: false, text: event.label };
}
