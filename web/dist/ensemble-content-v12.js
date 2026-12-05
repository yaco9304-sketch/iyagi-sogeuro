import { continuedWorks } from './ensemble-content-v11.js';

export const springWorks = {...continuedWorks};
const episode = 'happy-prince-v1';
const work = springWorks[episode] = structuredClone(continuedWorks[episode]);
const n = work.nodes;

const offeredHelp = [
 {target: 'ruby-deliver', direction: '어머니의 창', recipient: '어머니의 집에', set: {acceptedRuby: true, pausedRuby: true}},
 {target: 'eye-final', direction: '작가의 다락방', recipient: '작가에게', set: {pausedEye: true}},
 {target: 'last-answer', direction: '광장', recipient: '성냥팔이 소녀에게', set: {pausedLast: true}},
];

// An invitation to go is heard before the swallow decides to leave.
for (const [id, release] of [
 ['ruby-decline-reply', 'release'], ['ruby-next-night', 'let-go'],
 ['eye-next-night', 'let-go'], ['last-next-night', 'let-go'],
]) {
 const node = n[id], choice = node.choices.find(item => item.id === release);
 const help = offeredHelp[node.scene], replyId = `volunteer-reply-${node.scene}`;
 choice.next = `farewell-${node.scene}`;
 delete choice.set.hasDeparted;
 n[choice.next] ??= {
  scene: node.scene,
  actor: 1,
  title: '제비의 작별',
  text: `왕자님은 내 앞을 막지 않으셨다. 지붕 너머로 친구들이 떠난 방향이 보인다. 바람은 아직 남쪽으로 날아갈 수 있을 만큼 잔잔하다.

왕자님이 아까까지 바라보던 곳도 마음에 걸린다. 내가 먼저 남겠다고 말하면 아직 함께 살펴볼 시간이 있다. 지금 인사하고 떠날지, 한 번 더 곁에 있겠다고 할지 내가 정할 수 있다.`,
  choices: [
   {id: 'leave', label: '왕자에게 인사하고 남쪽으로 날아가기', next: 'egypt', set: {hasDeparted: true}},
   {id: 'stay', label: '하룻밤 더 남아 도움이 필요한 곳을 함께 보겠다고 말하기', next: replyId, set: {volunteerScene: node.scene}},
  ],
  partner: {fallback: 'leave', after: {}},
  readingQuestions: {
   leave: '원작에서 이집트로 가라는 말은 누가 했고, 제비는 어떻게 답했나요?',
   stay: '원작의 제비는 왕자에게 하룻밤만 머물겠다고 한 뒤, 언제 늘 곁에 있겠다고 말했나요?',
  },
 };
 n[replyId] ??= {
  scene: node.scene,
  actor: 0,
  title: '제비가 더 머문 밤',
  text: `떠나도 좋다고 했는데 제비가 다시 내 곁에 앉았다. 이번에는 제비가 먼저 한 말이었다. 나는 ${help.direction} 쪽을 바라보았다. 아직 ${help.recipient} 내 보석을 전할 수 있다.

제비가 남는 동안 내가 본 것을 먼저 알려 줄 수도 있다. 제비가 떠날 때는 다시 붙잡지 않겠다는 말도 남기고 싶다. 무엇을 먼저 말할까?`,
  choices: [
   {id: 'explain', label: '보석을 전하고 싶은 곳을 알려 주기', next: help.target, set: {...help.set, volunteerReply: 'explain'}},
   {id: 'thank', label: '먼저 남아 준 일을 고마워하고 부탁하기', next: help.target, set: {...help.set, volunteerReply: 'thank'}},
  ],
  partner: {fallback: 'explain', after: {}},
  readingQuestions: {
   explain: '원작에서 왕자는 제비에게 부탁하며 어디를 보라고 했나요?',
   thank: '제비가 하룻밤 더 머물 때 원작의 왕자는 무엇을 부탁했나요?',
  },
 };
}
// After the swallow offers to stay, the prince names what he gives and what it costs him.
// Source: Wilde, Gutenberg 902 transcription — ruby 608~614, sapphire 743~764, last eye 805~824.
// In the original the swallow also offers "one night longer" before hearing that the jewel is an eye.
const volunteerScenes = [
 {
  explain: '내가 남겠다고 하자 왕자님은 어머니의 창 쪽을 가리키셨다. 어머니는 궁전 무도회에 입을 옷에 꽃을 수놓고 있고, 구석 침대의 아이는 열에 들떠 오렌지를 달라고 운다고 하셨다. 어머니가 줄 수 있는 것은 강물뿐이라고 하셨다.',
  thank: '내가 하룻밤 더 곁에 있겠다고 하자 왕자님은 먼저 고맙다고 하셨다. 그리고 칼자루의 루비를 어머니의 집에 전해 달라고 하셨다. 그 집 아이가 열에 들떠 앓고 있다고 하셨다.',
  body: `루비를 가져가려면 칼자루에서 붉은 돌을 떼어 내야 한다. 그러면 칼자루에는 빈자리가 남는다. 그래도 왕자님은 그 빈자리보다 아이의 열을 먼저 말씀하셨다.

발이 받침대에 붙어 있는 왕자님은 여기서 기다릴 수밖에 없다.

나일 강가의 친구들은 오늘도 나를 기다릴 것이다. 그래도 하룻밤 더 남겠다고 말한 것은 나다. 이제 루비를 물고 그 창을 찾아 지붕 위를 가로지를 차례다.`,
 },
 {
  explain: '내가 남겠다고 하자 왕자님은 작가의 다락방 쪽을 가리키셨다. 젊은 작가가 극장 감독에게 보낼 글을 끝내야 하는데, 난로에 불이 없어 더 쓸 수 없고 배고픔에 쓰러질 듯하다고 하셨다.',
  thank: '내가 하룻밤 더 곁에 있겠다고 하자 왕자님은 먼저 고맙다고 하셨다. 그리고 다락방의 젊은 작가에게 보석을 전해 달라고 하셨다. 추위와 배고픔 때문에 글을 끝내지 못하고 있다고 하셨다.',
  body: `나는 루비를 하나 더 가져가면 되느냐고 여쭈었다. 왕자님은 이제 루비가 없다고 하셨다. 남은 것은 두 눈뿐이고, 그 눈은 천 년 전 인도에서 가져온 사파이어라고 하셨다.

한쪽 눈을 떼어 작가에게 가져가면, 작가가 그것을 팔아 먹을 것과 땔감을 사고 글을 끝낼 수 있다고 하셨다.

“왕자님, 저는 그렇게 못 해요.” 말하는 사이에 눈물이 났다. 왕자님은 시킨 대로 해 달라고 다시 말씀하셨다. 남겠다고 먼저 말한 것은 나였다. 이제 왕자님의 한쪽 눈을 떼어 다락방으로 가져가야 한다.`,
 },
 {
  explain: '내가 남겠다고 하자 왕자님은 광장 쪽으로 얼굴을 돌리셨다. 성냥팔이 소녀가 성냥을 도랑에 떨어뜨려 다 못 쓰게 되었다고 하셨다. 돈을 가져가지 못하면 아버지에게 맞을 것이고, 신발도 양말도 없이 맨머리로 울고 있다고 하셨다.',
  thank: '내가 하룻밤 더 곁에 있겠다고 하자 왕자님은 먼저 고맙다고 하셨다. 그리고 광장의 성냥팔이 소녀에게 보석을 전해 달라고 하셨다. 돈을 가져가지 못하면 그 아이가 아버지에게 맞는다고 하셨다.',
  body: `왕자님에게 남은 보석은 한쪽 눈의 사파이어뿐이다. 그 눈을 떼어 소녀에게 주라고 하셨다.

“하룻밤은 더 있을게요. 하지만 왕자님 눈은 못 떼어요. 그러면 왕자님은 아무것도 못 보시잖아요.”

왕자님은 시킨 대로 해 달라고 하셨다. 이 눈을 떼면 왕자님이 아는 도시는 내 날개 소리와 내가 전하는 말뿐이 된다. 남겠다고 말한 것은 나다. 이제 남은 눈을 떼어 광장으로 내려가야 한다.`,
 },
];
for (const [volunteerScene, help] of offeredHelp.entries()) {
 const node = n[help.target], scene = volunteerScenes[volunteerScene];
 node.variants ??= [];
 for (const volunteerReply of ['thank', 'explain']) node.variants.unshift({
  when: {volunteerScene, volunteerReply},
  text: `${scene[volunteerReply]}\n\n${scene.body}`,
 });
}

// Every crossing to Egypt follows an action by the swallow.
for (const node of Object.values(n)) for (const choice of node.choices) {
 if (choice.next === 'egypt') choice.next = 'departure-witness';
}
n['departure-witness'] = {
 scene: 3,
 actor: 0,
 title: '제비가 떠난 자리',
 requires: {hasDeparted: true},
 text: `제비가 날개를 폈다. 처음에는 지붕 위에 검은 점이 보였고, 곧 처마 너머로 사라졌다. 벌써 저 먼 나라에 닿았을 리는 없다. 그곳까지 날아갈 힘이 남았으면 좋겠다.

아래 거리에서는 오늘도 사람들이 집으로 돌아간다. 조금 전까지 발치에 있던 제비는 이제 그 길을 함께 보지 못한다. 나는 오늘 밤 무엇을 기억해 둘까?`,
 variants: [{when: {eyesGiven: 2}, text: `발치에서 날개를 펴는 소리가 들렸다. 잠시 뒤 그 소리도 멀어졌다. 어느 지붕을 넘었는지는 알 수 없다. 머지않아 따뜻한 곳에 닿기를 바란다.

발아래서는 사람들의 걸음이 아직 들린다. 조금 전까지 제비가 도시에서 본 것을 내게 전해 주었다. 이제 이곳에 남은 나는 무엇을 기억해 둘까?`}],
 private: true,
 choices: [
  {id: 'city', label: '떠나기 전 이 도시에 남은 사람들을 기억해 두기', next: 'egypt', set: {partingFocus: 'city'}},
  {id: 'bird', label: '제비가 남쪽으로 가려던 까닭을 기억해 두기', next: 'egypt', set: {partingFocus: 'bird'}},
 ],
 partner: {fallback: 'bird', after: {}},
 readingQuestions: {
  city: '원작에서 높은 기둥 위의 왕자는 어떤 사람들을 눈여겨보았나요?',
  bird: '원작에서 제비가 왕자에게 이집트 이야기를 꺼낸 때는 언제인가요?',
 },
};

n.egypt.private = true;
n.egypt.text = `바다를 건너 이집트에 닿았다. 한낮에는 햇볕이 물 위를 따라 움직이고, 저녁이 되면 강 건너 야자나무의 그림자가 길어진다. 북쪽 도시보다 밤이 따뜻하다. 나는 거기서 만났던 왕자를 떠올리며 갈대 위에 내려앉았다.

내가 그 도시를 떠날 때 왕자의 칼자루에는 아직 루비가 있었다. 내가 떠난 뒤 그 보석이 어떻게 되었는지, 왕자가 보던 창에 무슨 일이 있었는지는 알 수 없다.

친구들이 날개를 접으며 어디서 겨울을 맞을 뻔했느냐고 묻는다. 나는 새로 본 강가를 먼저 이야기할 수도 있고, 잠시 만났던 왕자를 이야기할 수도 있다. 이곳에서 무엇을 할까?`;
n['prince-winter'].private = true;
n['prince-winter'].partner.after = {};
n['prince-winter'].variants.unshift({
 when: {partingFocus: 'bird', eyesGiven: 2},
 text: `기둥에 부딪치는 바람이 매서워졌다. 아이들이 손을 비비는 소리가 아래에서 들린다. 나는 그 아이들의 얼굴도, 지붕 너머로 떠난 제비의 모습도 볼 수 없다.

제비가 이집트에는 따뜻한 햇볕이 있다고 했던 것이 생각난다. 저 아이들은 추위를 어디서 피할까. 이제 내가 할 수 있는 것은 듣고 기다리는 일이다. 무엇에 귀를 기울일까?`,
});
const winterSeen = n['prince-winter'].text;
n['prince-winter'].variants.push({
 when: {partingFocus: 'bird', treasure: 4},
 text: winterSeen.replace('제비가 떠난 뒤 눈이 내렸다.', '제비가 따뜻한 곳을 찾아 가던 날을 기억한다. 그 뒤 이곳에는 눈이 내렸다.'),
});
n['prince-winter'].choices = n['prince-winter'].choices.flatMap(item => {
 if (item.id === 'listen') return [item];
 const beforeDeliveries = {...item, when: {treasure: {gte: 4}}, next: 'nile-memory'};
 const afterDeliveries = {...item, when: {treasure: {...item.when?.treasure, lte: 3}}};
 return [beforeDeliveries, afterDeliveries];
});

n['nile-memory'] = {
 scene: 3,
 actor: 1,
 title: '나일 강의 저녁',
 private: true,
 text: `해가 기울자 친구 한 마리가 물가 가까운 갈대에 내려앉았다. 같은 무리에서 뒤처진 제비가 저쪽 물가에서 날아온다. 내가 북쪽 도시를 떠나 이 강에 닿던 날이 떠오른다.

친구들이 봄에는 어느 길로 갈지 이야기를 시작한다. 그들과 같은 길이 편하다. 그래도 왕자가 있던 도시가 마음에 걸린다면, 계절이 바뀌기 전에 기억해 둘 것이 있다. 무엇을 해 둘까?`,
 variants: [{when: {egypt: 'tell'}, text: `왕자 이야기를 들은 친구가 물었다. “그 기둥은 돌아가는 길 어디쯤 있었어?” 친구가 갈대 사이에서 기다리는 동안, 내가 넘어왔던 지붕과 강을 떠올려 보았다.

새봄에 어느 길로 갈지 아직 정하지 않았다. 기다리는 사람이 있는지도 모른다. 그래도 친구에게 길을 알려 두면 봄에 다시 그 이야기를 할 수 있다. 무엇을 기억해 둘까?`}],
 choices: [
  {id: 'landmark', label: '친구에게 돌아갈 길의 지붕과 강을 알려 주기', next: 'winter-memory', set: {nileMemory: 'landmark'}},
  {id: 'companions', label: '친구들이 갈 길을 함께 살피기', next: 'winter-memory', set: {nileMemory: 'companions'}},
 ],
 partner: {fallback: 'companions', after: {'egypt/tell': 'landmark', 'egypt/wonder': 'landmark'}},
 readingQuestions: {
  landmark: '원작에서 제비는 이집트로 떠나면 다시 언제 오겠다고 말했나요?',
  companions: '원작에서 제비는 먼저 떠난 친구들이 어디에 있다고 말했나요?',
 },
};

const winterMemoryEnd = '며칠 뒤 바람이 누그러졌다. 낮이 조금씩 길어지자 기둥 아래에도 사람들이 오래 서 있다. 봄에 다시 이야기할 기회가 온다면 나는 무엇부터 말할까?';
n['winter-memory'] = {
 scene: 3,
 actor: 0,
 title: '눈이 그친 광장',
 private: true,
 text: `한동안 제비가 오던 쪽을 기다렸다. 왕좌에 살아 있을 때는 내가 사는 곳만 세상의 전부라고 알았다. 지금은 제비가 계절마다 다른 곳으로 가야 한다는 것도 생각한다.

${winterMemoryEnd}`,
 variants: [
  {when: {winter: 'watch'}, text: `내가 지켜보던 창 하나에 오늘은 불이 들어왔다. 건너편 문 앞에서는 사람들이 젖은 장작을 안으로 옮긴다. 어제와 같은 거리에서도 하루 사이에 달라진 것을 볼 수 있다.

${winterMemoryEnd}`},
  {when: {winter: 'listen'}, text: `나는 골목에서 들려오던 발걸음과 목소리를 기억해 둔다. 눈이 녹을 때쯤, 바람에 묻히던 아이의 웃음소리가 들려왔다. 그 소리가 누구의 것인지는 아직 모른다.

${winterMemoryEnd}`},
  {when: {winter: 'regret'}, text: `제비를 보내던 때 내가 했던 말을 되짚어 본다. 사람들을 돕고 싶어서 제비에게 청했고, 제비도 따뜻한 곳으로 가야 했다. 그날 그 작은 새는 자기 길을 골랐다.

${winterMemoryEnd}`},
 ],
 choices: [
  {id: 'remember-town', label: '이 도시에서 바뀐 일을 이야기해 두기로 하기', next: 'spring-choice', set: {winterMemory: 'town'}},
  {id: 'hear-journey', label: '제비가 겪은 겨울을 먼저 듣기로 하기', next: 'spring-choice', set: {winterMemory: 'journey'}},
 ],
 partner: {fallback: 'hear-journey', after: {'prince-winter/watch': 'remember-town', 'prince-winter/listen': 'remember-town'}},
 readingQuestions: {
  'remember-town': '원작에서 왕자는 도시를 보거나 들은 뒤 어떤 일을 하려 했나요?',
  'hear-journey': '원작에서 왕자가 이집트 이야기보다 먼저 듣고 싶다고 한 것은 무엇인가요?',
 },
};

n['spring-choice'].variants.unshift({
 when: {nileMemory: 'landmark'},
 text: `나일 강에 봄이 왔다. 친구가 지난번에 들었던 지붕과 강을 기억하고 있었다. “그 도시로 간다면 큰 강을 끼고 날면 되겠네.” 그 말 덕분에 길을 떠올릴 수 있었다. 왕자가 기다리고 있는지는 아직 모른다.

나는 그 도시로 가서 왕자를 찾아볼 수 있다. 친구들과 다른 강으로 가는 길도 열려 있다. 어디로 날아갈까?`,
});
n['spring-choice'].variants.unshift({
 when: {nileMemory: 'companions'},
 text: `봄이 오자 친구들이 함께 살펴 두었던 강가로 날아갈 채비를 한다. 그 무리에 들면 강 위에서 오래 혼자 날지 않아도 된다. 그런데 갈대가 바람에 흔들리는 소리를 듣자 작년 가을의 지붕들이 떠올랐다.

친구들에게 다른 길로 가겠다고 말할 수도 있다. 북쪽 도시를 찾아갈지, 친구들과 함께 날아갈지 정해야 한다.`,
});
n['spring-choice'].private = true;
n['spring-choice'].choices.find(item => item.id === 'return').public = true;
const travel = work.keyFacts[1];
travel.cases = travel.cases.filter(item => item.when.spring !== 'apart');

const meeting = n['spring-meeting'];
const meetingStart = '봄볕에 기둥이 따뜻해질 무렵, 발치에서 날갯소리가 들렸다. “왕자님.” 떠날 때 들었던 제비의 목소리다.';
meeting.variants.unshift(
 {when: {winterMemory: 'town', eyesGiven: 2}, text: `${meetingStart}

나는 겨울에 들은 발걸음과 아이들의 소리를 떠올렸다. 얼굴을 볼 수 없어 모르는 일도 많다. 돌아온 제비에게 무슨 말을 할까?`},
 {when: {winterMemory: 'town', treasure: {gte: 2}}, text: `${meetingStart}

겨울 동안 내가 기억해 둔 창들을 제비에게도 알려 주고 싶었다. 한 창은 다시 밝아졌고, 다른 창은 여전히 어둡다. 나는 높은 곳에서 본 데까지만 안다. 제비에게 무엇을 먼저 말할까?`},
 {when: {winterMemory: 'journey'}, text: `${meetingStart}

겨울에 이 목소리가 다시 들리면 제비가 지낸 곳부터 물으려고 했다. 이제 나는 그 이야기를 직접 들을 수 있다. 제비에게 어떤 말을 건넬까?`},
);
meeting.partner.after = {'winter-memory/remember-town': 'ask-help', 'winter-memory/hear-journey': 'ask-news'};
for (const item of meeting.choices) {
 item.next = 'spring-answer';
 delete item.set.outcome;
}
n['spring-answer'] = {
 scene: 3,
 actor: 1,
 title: '다시 만난 봄',
 requires: {spring: 'return'},
 text: `왕자님은 돌아와 줘서 고맙다고 하셨다. 이 높은 곳에서 지낸 겨울을 나는 보지 못했다. 왕자님도 나일 강의 갈대가 언제 마르고 강물 위로 언제 친구들이 돌아왔는지 모르신다.

오늘은 두 사람이 모두 같은 기둥에 있다. 나는 무엇부터 나눌까?`,
 variants: [
  {when: {springEnd: 'news'}, text: `왕자님은 이집트에서 본 것이 궁금하다고 하셨다. 나일 강의 얕은 곳에 친구들이 모였던 저녁과, 멀리 있는 도시를 떠올렸던 밤이 내게 남아 있다.

그 이야기를 먼저 들려줄 수도 있고, 왕자님께 겨울 동안 여기에서 무엇을 겪었는지 물을 수도 있다. 왕자님 곁에 잠시 앉아 있을 수도 있다.`},
  {when: {springEnd: 'help'}, text: `왕자님은 도시에서 추위를 견딘 사람들에게 다시 자기 것을 전하고 싶다고 하셨다. 나는 아직 광장 가까이 내려가 보지 않았다. 겨울에 무슨 일이 있었는지 왕자님께 먼저 듣거나, 직접 살펴보고 돌아올 수 있다.

기둥 위에서 바로 할 수 있는 일이 있다. 왕자님께 어떤 답을 드릴까?`},
 ],
 choices: [
  {id: 'tell', label: '이집트에서 지낸 이야기를 먼저 들려주기', when: {springEnd: 'news'}, next: 'end', set: {outcome: '제비는 나일 강과 그곳에서 만난 친구들을 이야기했다. 왕자는 아직 본 적 없는 강가가 어떤 곳인지 한동안 물었다.'}},
  {id: 'look', label: '광장을 살펴보고 왕자에게 돌아와 이야기하기', when: {springEnd: 'help'}, next: 'end', set: {outcome: '제비는 광장을 돌아보고 기둥으로 돌아왔다. 열려 있는 문과 사람이 모인 곳부터 이야기했다. 왕자는 그 말에 귀를 기울였다.'}},
  {id: 'listen', label: '왕자가 혼자 보낸 겨울 이야기를 들어 보기', next: 'end', set: {outcome: '제비는 왕자에게 겨울에 여기서 겪은 일을 물었다. 왕자는 기둥 아래에서 기억에 남은 일부터 들려주었다.'}},
  {id: 'stay', label: '발치에 앉아 잠시 함께 있기', next: 'end', set: {outcome: '제비는 발치에서 날개를 접었다. 그날 저녁 왕자와 제비는 같은 기둥 위에서 함께 해가 지기를 기다렸다.'}},
 ],
 partner: {fallback: 'listen', after: {'spring-meeting/ask-news': 'tell', 'spring-meeting/ask-help': 'look', 'spring-meeting/thank': 'stay'}},
 readingQuestions: {
  tell: '원작의 제비는 왕자에게 이집트에서 본 무엇을 이야기했나요?',
  look: '원작에서 도시를 보고 온 제비는 왕자에게 어떤 사람들의 이야기를 했나요?',
  listen: '원작에서 왕자가 개인의 여행보다 더 듣고 싶어 한 이야기는 무엇이었나요?',
  stay: '원작에서 제비는 왕자 곁에 있겠다는 마음을 어떤 말로 전했나요?',
 },
};

const returnEnding = work.endings.find(item => item.id === 'spring-return');
returnEnding.text = `봄에 제비는 북쪽 도시로 돌아왔다. 기둥 위의 왕자는 지난가을 그 자리에 그대로 서 있었다. 왕자는 제비의 목소리를 알아들었다.

서로 만나지 못한 겨울이 길었던 만큼 궁금한 일도 있었다. 그날 저녁 두 인물은 어떤 말을 먼저 건넬지 직접 정할 수 있었다.`;

const alone = n['spring-alone'];
const apartOpening = '봄이 오자 처마 밑에서 여러 제비의 목소리가 들렸다. 그 가운데 아는 목소리는 없다. 그 제비가 지금 어디 있는지는 모른다.';
alone.variants.unshift(
 {when: {winterMemory: 'town', eyesGiven: 2}, text: `${apartOpening}

겨울에 들은 아이들의 목소리를 제비에게 이야기해 주려 했다. 오늘은 처마 밑에 앉은 다른 새에게 물어볼 수도 있다. 나는 이 봄에 무엇을 할까?`},
 {when: {winterMemory: 'town', treasure: {gte: 2}}, text: `${apartOpening}

도시의 문과 창은 지난겨울과 달라졌다. 내가 기억해 둔 모습을 그 제비에게 전할 기회는 아직 오지 않았다. 이 광장에서 기다리거나, 들러 준 다른 새와 이야기를 시작할 수 있다. 나는 무엇을 할까?`},
 {when: {winterMemory: 'journey'}, text: `${apartOpening}

돌아오면 따뜻한 강에서는 어떤 겨울을 보냈는지 물어보려 했다. 그 말을 하지 못한 채 또 하루가 밝았다. 나는 더 기다릴지, 오늘 만난 새에게 이야기를 건넬지 정한다.`},
);


// The spring scenes are no longer titled as the winter after the swallow left.
n['spring-meeting'].title = '다시 만난 봄';
n['spring-alone'].title = '제비가 오지 않은 봄';

// Hong Gildong: the stone-gate scene names the band as thieves again (경판 30장본 1256행 "졔젹").
{
 const gildong = springWorks['honggildong-v3'] = structuredClone(continuedWorks['honggildong-v3']);
 const den = gildong.nodes.den;
 const before = '그들이 시험 삼아 가리킨 천 근짜리 돌을 내가 들어 보이자, 나를 우두머리로 삼았다.';
 const after = '그들은 이 산속에 모여 사는 도적 무리였다. 그들이 시험 삼아 가리킨 천 근짜리 돌을 내가 들어 보이자, 무리는 나를 우두머리로 삼았다.';
 for (const item of [den, ...(den.variants ?? [])]) {
  if (!item.text.includes(before)) throw Error('den text no longer names the test of the stone');
  item.text = item.text.replace(before, after);
 }
}

// Early departures: the time apart is told with the places themselves, so a path that leaves
// on the first night is not a quick summary (branch_design.md §10).
// Source: Wilde, Gutenberg 902 transcription — Egypt 618~625, 722~731, 847~855; the city at night 653~655;
// winter 896~906. The scenes apart are invented; the places and sights come from the original.
{
 const blind = when => when.eyesGiven === 2 || (typeof when.treasure === 'object' && when.treasure.lte <= 1);
 const insertParagraph = (node, paragraph, {at = -1, only = () => true} = {}) => {
  for (const item of [node, ...(node.variants ?? [])]) {
   if (!only(item.when ?? {})) continue;
   const parts = item.text.split('\n\n');
   parts.splice(at < 0 ? parts.length + at : at, 0, paragraph);
   item.text = parts.join('\n\n');
  }
 };

 const witness = n['departure-witness'];
 witness.choices.find(item => item.id === 'city').label = '이 도시에 남은 사람들을 기억해 두기';
 insertParagraph(witness, '달이 뜨자 대성당 탑의 흰 대리석 천사들이 희게 빛난다. 궁전 쪽에서는 오늘 밤에도 춤추는 소리가 들린다. 살아 있을 때 나는 저 담 안에서 그 음악만 들었다.\n\n지금은 담 밖에서 등불도 없이 집으로 걷는 사람들이 함께 보인다. 제비가 있었다면 저 지붕들 사이를 대신 날아가 줄 수 있었을까. 처음부터 그럴 수 없는 새였을지도 모른다. 제비에게는 제비가 가야 할 길이 있다.', {only: when => !blind(when)});
 insertParagraph(witness, '궁전 쪽에서 오늘 밤에도 춤추는 소리가 들린다. 살아 있을 때 나는 저 담 안에서 그 음악만 들었다. 지금은 그 음악 사이로 골목을 걷는 발소리와 아이의 기침 소리도 들린다.\n\n제비가 곁에 있을 때는 그 소리가 어느 집에서 나는지 들을 수 있었다. 이제는 소리가 어디서 오는지 혼자 짐작해야 한다.', {only: blind});

 insertParagraph(n.egypt, '친구들은 낮에는 나일 강을 오르내리며 커다란 연꽃과 이야기를 나눈다. 밤이 되면 큰 왕의 무덤에 들어가 잠을 잔다. 그 왕은 노란 베에 싸인 채 색칠한 관 속에 누워 있다고 한다.\n\n내일은 다 함께 둘째 폭포까지 올라간다. 그곳 갈대숲에는 하마가 엎드려 있고, 커다란 화강암 왕좌에는 멤논 신이 앉아 밤새 별을 지킨다. 낮에는 초록 보석 같은 눈을 한 노란 사자들이 물을 마시러 강가로 내려온다. 추운 북쪽 도시에서 이야기로만 말하던 곳이 모두 눈앞에 있다.', {at: 1});

 const winter = n['prince-winter'];
 winter.variants.push({
  when: {partingFocus: 'city', treasure: 4},
  text: winter.text.replace('제비가 떠난 뒤 눈이 내렸다.', '제비가 떠나던 밤 기억해 둔 창들을 오늘도 하나씩 찾는다. 그 뒤 이곳에는 눈이 내렸다.'),
 });
 insertParagraph(winter, '눈이 그친 뒤에는 서리가 내렸다. 거리는 은으로 만든 것처럼 반짝인다. 사람들은 털옷을 입고 다니고, 빨간 모자를 쓴 사내아이들은 얼음 위에서 스케이트를 탄다.\n\n그런데 다리 밑에는 털옷 없이 서로 몸을 붙인 아이들이 있다. 빵집 문 앞에서는 참새들이 주인 몰래 부스러기를 쪼아 먹는다.\n\n살아 있을 때 나는 겨울을 궁전 난로 앞에서만 보냈다.', {only: when => !blind(when)});
 insertParagraph(winter, '눈이 그친 뒤에는 서리가 내렸다. 얼음 위를 지치는 스케이트 소리와 아이들의 웃음소리가 들린다. 털옷 스치는 소리를 내며 사람들이 바쁘게 지나간다.\n\n그러다 다리 쪽에서 배고프다고 말하는 작은 목소리가 들린다. 누가 무엇을 입고 있는지 나는 볼 수 없다. 다만 그 목소리가 밤마다 같은 자리에서 들린다는 것은 안다.', {only: blind});

 insertParagraph(n['nile-memory'], '강가에는 붉은 따오기들이 길게 줄지어 서서 부리로 금붕어를 잡는다. 사막에는 세상만큼 오래되었고 모든 것을 안다는 스핑크스가 있다. 낙타 곁을 천천히 걷는 상인들은 손에 호박 구슬을 쥐고 다닌다. 나는 날개가 지칠 때까지 그것들을 구경했다.\n\n그런데 신기한 것을 볼수록 이 이야기를 들려주고 싶은 얼굴이 하나 떠오른다. 높은 기둥 위에서 움직이지 못하는 그 얼굴이다.');

 // Only first-night departures reach this turn, so every jewel is still in place.
 insertParagraph(n['winter-memory'], '빵집 문 앞에는 오늘도 참새들이 모였다. 주인이 문을 열면 흩어졌다가 다시 내려앉는다.\n\n제비가 이 겨울에 남았다면 저렇게 부스러기를 주워 먹으며 날개를 퍼덕여 몸을 데웠을 것이다. 내 칼자루의 루비와 두 눈의 사파이어는 겨울 내내 그대로 빛났다. 그 빛은 아무도 따뜻하게 하지 못했다.');

 insertParagraph(n['spring-choice'], '강물이 불어나고 갈대에 새순이 돋았다. 친구들은 북쪽으로 날아갈 날을 세며 깃털을 고른다. 그 도시까지는 바다를 건너 여러 날을 날아야 한다.\n\n지난가을 나는 혼자 늦게 남쪽으로 떠났고, 그 길에서 왕자의 기둥에 내려앉았다. 이번에 그 도시로 간다면 그 길을 거꾸로 날아가야 한다.');

 insertParagraph(n['spring-meeting'], '제비는 한동안 숨을 고르며 발치에 앉아 있었다. 바다를 건너오느라 날개가 무거웠을 것이다. 광장에서는 겨울 동안 닫혀 있던 창이 하나씩 열리는 소리가 난다. 사람들이 외투 단추를 풀고 햇볕 쪽으로 나오는 발소리도 들린다.\n\n겨울 내내 이 목소리를 기다렸는지, 기다리지 않으려 애썼는지 나도 잘 모르겠다.');

 insertParagraph(n['spring-answer'], '기둥은 지난가을 그대로다. 받침대 아래 광장은 조금 달라졌다. 겨울을 난 사람들이 외투 단추를 풀고 햇볕 쪽으로 나온다.\n\n빵집 문 앞의 참새들은 나를 보고 낯선 손님이 왔다고 짹짹거린다. 나는 바다를 건너온 날개를 접고 왕자님 발치에 앉았다.');

 insertParagraph(n['spring-alone'], '광장에서는 겨울 동안 닫혀 있던 창이 하나씩 열리는 소리가 난다. 아이들이 마른 돌길 위를 뛰어다니는 소리도 들린다.\n\n그 제비가 남쪽으로 간 것은 처음부터 그 새가 가야 할 길이었다. 그래도 처마 밑에서 날갯소리가 날 때마다 나는 그쪽으로 마음을 기울인다.');

 const returned = work.endings.find(item => item.id === 'spring-return');
 returned.text = `봄에 제비는 북쪽 도시로 돌아왔다. 기둥 위의 왕자는 지난가을 그 자리에 그대로 서 있었다. 왕자는 제비의 목소리를 알아들었다.

둘은 서로가 보지 못한 겨울을 지나 같은 기둥 위에서 다시 만났다. 나일 강의 저녁과 눈 내린 광장은 이제 둘 사이에 나눌 이야기로 남았다.`;
}

// First-night departures: the ruby stayed in the sword-hilt, so the prince sees that window again in winter.
// Source: the mother and the sick child, Gutenberg 902 transcription 604~611. What becomes of them here is invented.
{
 for (const item of n['nile-memory'].choices) item.next = 'winter-window';
 n['winter-window'] = {
  scene: 3,
  actor: 0,
  title: '겨울의 작은 창',
  private: true,
  requires: {treasure: 4},
  text: `겨울이 깊어지자 그 작은 집의 창이 다시 눈에 들어왔다. 지난가을 어머니가 바늘에 찔린 손으로 꽃을 수놓던 창이다. 이제 창틀에는 성에가 끼어 안이 잘 보이지 않는다.

가끔 어머니가 문을 열고 나와 강물을 길어 간다. 아이의 기침 소리는 여기까지 들리지 않는다. 아이가 나았는지, 더 아픈지 나는 모른다.

내 칼자루에는 루비가 그대로 있다. 그 루비를 옮겨 줄 날개는 지금 바다 건너에 있다. 그날 밤 제비에게 무엇을 물었고 무엇을 묻지 않았는지 떠오른다. 나는 이 창을 어떻게 기억해 둘까?`,
  choices: [
   {id: 'watch', label: '창에 불이 켜지는지 날마다 지켜보기', next: 'winter-memory', set: {windowWatch: 'watch'}},
   {id: 'tell', label: '제비가 돌아오면 이 창 이야기부터 하기로 하기', next: 'winter-memory', set: {windowWatch: 'tell'}},
  ],
  partner: {fallback: 'watch', after: {'prince-winter/hope': 'tell'}},
  readingQuestions: {
   watch: '원작에서 왕자가 처음 루비를 보내려 한 집에는 누가 있었나요? 그 사람들은 무엇이 필요했나요?',
   tell: '원작에서 왕자는 그 집 이야기를 제비에게 어떻게 꺼냈나요?',
  },
 };

 // Spring keeps what the prince decided about the window.
 const windowLines = {
  'spring-meeting': {
   watch: '겨울 내내 그 작은 집의 창을 지켜보았다. 창에는 며칠에 한 번 불이 켜졌다. 그 불빛이 무엇을 뜻하는지 제비에게 묻고 싶다.',
   tell: '제비가 돌아오면 그 작은 집의 창 이야기부터 하기로 했다. 내 칼자루에는 아직 루비가 있다.',
  },
  'spring-alone': {
   watch: '나는 오늘도 그 작은 집의 창을 본다. 저녁이면 창에 작은 불이 켜진다. 그 불빛이 무엇을 뜻하는지 물어볼 제비는 없다.',
   tell: '그 창 이야기를 들려줄 제비는 오지 않았다. 칼자루의 루비는 오늘도 그대로 빛난다.',
  },
 };
 for (const [id, lines] of Object.entries(windowLines)) {
  const node = n[id];
  const base = [...node.variants, {when: {}, text: node.text}];
  const added = Object.entries(lines).flatMap(([windowWatch, line]) => base.map(item => {
   const parts = item.text.split('\n\n');
   parts.splice(parts.length - 1, 0, line);
   return {when: {...item.when, windowWatch}, text: parts.join('\n\n')};
  }));
  node.variants = [...added, ...node.variants];
 }
}
