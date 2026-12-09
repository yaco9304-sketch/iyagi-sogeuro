import { ensembleArtCatalog as art } from '../../dist/ensemble-art-catalog.js';
import { turnPlates as plates } from '../../dist/ensemble-turn-plates.js';
import type { WorkId } from '../contracts/common.js';
import type { Art } from '../contracts/ensemble.js';

export type Discovery = { touch: string; detail: string; action: string; image?: Pick<Art, 'src' | 'width' | 'height' | 'alt'> };
type Moment = { opening: string; targets: readonly [Discovery, Discovery] };

// Each detail belongs to the acting character at this node. Action IDs point to
// the existing story, so exploring can never unlock a choice the character lacks.
const scenes: Record<WorkId, Record<string, Moment>> = {
  'palace-draft-v4': {
    claim: {
      opening: '‘토끼의 간’이라고? 자라 등에 올라 바다를 건널 때는 한 번도 듣지 못한 말이다. 용왕이 내 대답을 기다린다.',
      targets: [
        { touch: '왕좌 쪽에 귀 기울이기', detail: '신하들 사이에서 딱 한마디가 또렷이 들린다. ‘토끼의 간.’ 용왕이 나를 바라본다.', action: 'liver', image: plates['tokki-king-ill-v1'] },
        { touch: '돌아갈 길 살피기', detail: '문까지는 뛸 수 있다. 그런데 문밖도 바다다. 나를 태워 온 자라가 바로 곁에 있다.', action: 'ask', image: plates['tokki-court-v1'] },
      ],
    },
    relay: {
      opening: '토끼의 말을 들었다. 이제 용왕 앞에 나설 차례다. 어디까지가 내가 직접 아는 일이지?',
      targets: [
        { touch: '토끼의 말 되짚기', detail: '토끼의 말은 내 귀로 들었다. 하지만 그 간이 어디 있는지 내 눈으로 본 적은 없다.', action: 'check', image: art.t01b },
        { touch: '용왕 쪽 바라보기', detail: '내가 왕 앞으로 나서자 신하들이 내 입을 바라본다. 지금 왕에게 전할 수 있는 건 토끼에게 들은 말이다.', action: 'quote', image: plates['turtle-court-pov-v1'] },
      ],
    },
    answer: {
      opening: '육지로 가려면 자라의 등이 필요하다. 그런데 돌아오겠다고 약속하면 그 말도 여기 남는다.',
      targets: [
        { touch: '자라의 등 바라보기', detail: '용궁으로 올 때도 저 등에 올라탔다. 자라와 함께라면 바닷길을 건널 수 있다.', action: 'escort', image: art['tokki-doorway'] },
        { touch: '내가 한 말 되짚기', detail: '육지에 가겠다는 말과 간을 가져오겠다는 약속은 다르다. 내 말이 어디까지 약속이 될까?', action: 'withdraw', image: plates['tokki-court-v1'] },
      ],
    },
    'court-presses': {
      opening: '용왕이 몸을 일으킨다. 군졸들의 손에는 칼이 들려 있다. 지금 입을 열어야 한다.',
      targets: [
        { touch: '자라 쪽 돌아보기', detail: '자라가 여기 있다. 육지로 함께 나서겠다고 하면 지금 이 자리를 벗어날 길이 생긴다.', action: 'go-with', image: plates['tokki-turtle-listens'] },
        { touch: '군졸들의 손 살피기', detail: '군졸들이 칼을 들었다. 그런데 모두 용왕의 손을 보고 있다. 아직 내 입을 열 틈이 있다.', action: 'hold-out', image: plates['tokki-king-ill-v1'] },
      ],
    },
  },
  'honggildong-v3': {
    moon: {
      opening: '달밤에 뜰을 걷다가 아버지와 마주쳤다. 입을 열면 늘 속으로만 불렀던 그 말이 나올 것 같다.',
      targets: [
        { touch: '뜰의 발소리 듣기', detail: '발소리가 가까워진다. 아버지다. 고개를 숙이고 나니, 어려서부터 삼키던 그 한마디가 다시 입가에 맴돈다.', action: 'wish', image: art.father },
        { touch: '읽던 글 떠올리기', detail: '책에서는 옛사람들이 제 뜻을 펼쳤다. 나는 한집에 사는 형조차 형이라 부르지 못한다.', action: 'hurt', image: plates['gildong-crow'] },
      ],
    },
    father: {
      opening: '뜰을 돌다가 걸음을 멈췄다. 길동이 고개를 숙이고 내게 먼저 말을 건다.',
      targets: [
        { touch: '길동 쪽으로 귀 기울이기', detail: '아이가 먼저 고개를 숙여 말을 꺼냈다. 내가 글공부는 어떠냐고 물을 때는 듣지 못했던 이야기다.', action: 'listen', image: art.gildong },
        { touch: '집안의 법도 돌아보기', detail: '길동을 가엾게 여기는 내 마음도, 이 집에서 호칭을 허락하지 않았던 일도 그대로다.', action: 'explain-fear', image: plates['gildong-brothers'] },
      ],
    },
    reply: {
      opening: '아버지가 아직 내 앞에 계신다. 오늘이 가기 전에 한마디 더 할 수 있다.',
      targets: [
        { touch: '아버지의 말 되새기기', detail: '내 말을 들으셨지만 걱정도 하신다. 돌아서시기 전에 그 걱정이 무엇인지 물을 수 있다.', action: 'question', image: art.father },
        { touch: '형을 떠올리기', detail: '같은 집에서 같은 아버지를 뵙는다. 그런데 형의 입에서 나오는 호칭과 내 입에서 나오는 호칭은 다르다.', action: 'compare', image: plates['gildong-brothers'] },
      ],
    },
    'shelter-choice': {
      opening: '아버지가 오늘 밤 지켜 줄 방을 내어 주셨다. 열린 문 앞에서 내 발이 멈춘다.',
      targets: [
        { touch: '내어 주신 방 바라보기', detail: '오늘 밤은 저 방을 지켜 줄 사람이 있다. 아침이면 아버지가 내 이야기를 더 들으시겠다고 했다.', action: 'stay', image: art['gildong-annex'] },
        { touch: '집 밖으로 눈 돌리기', detail: '하룻밤을 지켜 주신다는 말은 들었다. 내일부터 형을 형이라 불러도 된다는 말은 아직 듣지 못했다.', action: 'leave' },
      ],
    },
  },
  'happy-prince-v1': {
    'ruby-request': {
      opening: '창 너머 아이가 물을 마신다. 내 칼자루에는 루비가 있는데 발은 돌에 붙어 있다. 그때 제비 한 마리가 내려앉는다.',
      targets: [
        { touch: '열린 창 들여다보기', detail: '바늘에 찔린 손이 수를 놓다가 아이에게 물을 건넨다. 내 칼자루에는 붉은 루비가 있지만, 나는 한 발도 뗄 수 없다.', action: 'request', image: art['prince-night-roofs'] },
        { touch: '발치 내려다보기', detail: '내 발치에 제비 한 마리가 내려앉았다. 저 날개는 어디로 가던 길이었을까?', action: 'ask', image: plates['prince-swallow-pov-v1'] },
      ],
    },
    'ruby-answer': {
      opening: '왕자가 내게 말을 건넸다. 저 루비를 옮기려면 남쪽으로 가던 내 날개를 돌려야 한다.',
      targets: [
        { touch: '칼자루 가까이 가기', detail: '부리로 저 돌을 떼어 낼 수 있겠다. 도시 건너편까지 가려면 오늘 밤은 여기 머물러야 한다.', action: 'accept', image: art['ruby-before'] },
        { touch: '남쪽 바람 느끼기', detail: '여기 바람은 차다. 친구들이 기다리는 이집트로 가려던 내 길은 반대쪽이다.', action: 'decline', image: plates['prince-wind'] },
      ],
    },
    travel: {
      opening: '하룻밤 쉴 곳을 찾았는데, 돌기둥 위의 왕자가 내 여행길을 묻는다.',
      targets: [
        { touch: '남쪽 하늘 올려다보기', detail: '하루 종일 혼자 날아 여기까지 왔다. 이집트로 가는 내 여행은 아직 끝나지 않았다.', action: 'tell', image: plates['prince-wind'] },
        { touch: '왕자에게 귀 기울이기', detail: '잠깐 쉬어 갈 자리를 찾았는데 높은 기둥 위에서 왕자가 말을 걸어왔다. 무슨 일일까?', action: 'ask', image: plates['prince-pov-v2'] },
      ],
    },
    'ruby-deliver': {
      opening: '붉은 루비가 내 부리 앞에 있다. 지붕을 건너 저 창까지 가겠다고 내가 대답했다.',
      targets: [
        { touch: '루비 가까이 부리 대기', detail: '칼자루에 붉은 돌이 박혀 있다. 저 지붕들을 건너 열린 창까지 날아갈 수 있는 건 나다.', action: 'deliver', image: art['ruby-before'] },
        { touch: '날아갈 거리 가늠하기', detail: '지붕 너머 창까지는 한참이다. 아직 떠나기 전이니 왕자에게 돌아가 내 뜻을 말할 수도 있다.', action: 'return', image: art['prince-night-roofs'] },
      ],
    },
  },
  'everlasting-shirt-v1': {
    shoes: {
      opening: '체조를 시작하려는데 창남이 운동장에 들어온다. 고쳐 신은 구두가 먼저 눈에 들어온다.',
      targets: [
        { touch: '창남의 발걸음 살피기', detail: '창남이 고쳐 신은 구두로 운동장까지 걸어 들어온다. 어디가 불편한지는 아직 저 아이에게 듣지 못했다.', action: 'ask', image: plates['teacher-changnam-pov-v2'] },
        { touch: '운동장 둘러보기', detail: '체조를 하려고 반 아이들이 모여 있다. 여기서 묻는다면 옆에 선 아이들도 듣게 된다.', action: 'quiet', image: plates['shirt-class-v1'] },
      ],
    },
    explain: {
      opening: '운동장까지는 걸어왔다. 그런데 선생님의 눈길이 내가 고쳐 신은 구두에 머문다.',
      targets: [
        { touch: '내 구두 내려다보기', detail: '오는 길에 몇 번이나 멈춰 끈을 고쳐 맸다. 선생님이 보고 계신 이 구두로 여기까지 걸어왔다.', action: 'shoes', image: art['shirt-repaired-shoe'] },
        { touch: '친구들 쪽 살피기', detail: '친구들이 곁에 서 있다. 어디까지 여기서 말하고 싶은지는 내가 정할 수 있다.', action: 'private', image: plates['shirt-class-v1'] },
      ],
    },
    'quiet-question': {
      opening: '친구들의 줄에서 조금 떨어져 창남과 마주 섰다. 이제 내 물음은 이 아이에게만 들린다.',
      targets: [
        { touch: '고쳐 신은 구두 보기', detail: '창남과 따로 이야기할 틈이 생겼다. 이제는 친구들 앞에서 구두를 가리키지 않아도 된다.', action: 'shoes', image: plates['shirt-quiet-talk'] },
        { touch: '등굣길 떠올리기', detail: '내가 본 것은 운동장에 들어서는 순간부터다. 여기까지 어떤 길을 걸어왔을까?', action: 'school' },
      ],
    },
    'quiet-answer': {
      opening: '선생님이 친구들과 조금 떨어진 곳에서 기다려 주신다. 어디까지 말씀드릴까?',
      targets: [
        { touch: '내 발끝 내려다보기', detail: '먼 길에서 고쳐 신은 구두가 내 발에 있다. 지금은 선생님 한 분께 그 길 이야기를 할 수 있다.', action: 'shoes', image: art['shirt-repaired-shoe'] },
        { touch: '선생님 쪽 바라보기', detail: '선생님이 따로 기다려 주신다. 오늘 하기 어려운 이야기까지 지금 다 할 필요는 없다.', action: 'later', image: plates['shirt-quiet-talk'] },
      ],
    },
    tomorrow: {
      opening: '어제 구두를 신고 왔던 창남이 오늘은 짚신을 신고 들어온다. 아이들의 고개가 돌아간다.',
      targets: [
        { touch: '교문 쪽 발걸음 보기', detail: '어제는 고쳐 신은 구두였는데 오늘은 짚신 끝이 땅에 닿는다. 어젯밤 일을 나는 아직 모른다.', action: 'ask-invite' },
        { touch: '운동장의 눈길 따라가기', detail: '창남이 들어오자 아이들이 하나둘 돌아본다. 어디서 누구와 이야기할지 먼저 정할 수 있다.', action: 'space', image: plates['shirt-class-v1'] },
      ],
    },
  },
  'emperor-clothes-v1': {
    loom: {
      opening: '직공 두 사람이 열심히 손을 움직인다. 그런데 베틀 사이로 옷감이 한 올도 보이지 않는다. 임금께 무어라 아뢰지?',
      targets: [
        { touch: '베틀 틈 들여다보기', detail: '두 손이 부지런히 오간다. 눈을 가늘게 떠도 손과 베틀 틀 사이에 옷감은 보이지 않는다.', action: 'look', image: art.loom },
        { touch: '직공의 설명 듣기', detail: '한 사람은 이쪽의 선을, 다른 사람은 저쪽의 빛깔을 보라고 한다. 귀에는 들리는데 눈으로는 짚을 수가 없다.', action: 'ask', image: plates['emperor-weavers'] },
      ],
    },
    report: {
      opening: '베틀이 있는 방에서 돌아왔다. 임금은 내가 무엇을 보았는지 기다리신다.',
      targets: [
        { touch: '베틀 앞을 떠올리기', detail: '임금은 내가 보고 온 것을 기다리신다. 내가 들여다본 베틀에는 보이는 옷감이 없었다.', action: 'truth', image: art.loom },
        { touch: '직공의 말 되새기기', detail: '무늬와 빛깔은 분명 기억난다. 하지만 그건 내 눈으로 본 것이 아니라 그 방에서 들은 설명이다.', action: 'compare', image: plates['emperor-weavers'] },
      ],
    },
    king: {
      opening: '신하가 베틀방에서 돌아왔다. 옷을 주문한 나는 아직 그 베틀을 본 적이 없다.',
      targets: [
        { touch: '신하의 보고 되짚기', detail: '베틀이 있는 방에 다녀온 사람은 신하다. 그가 직접 본 것이 어디까지인지 다시 물어볼 수 있다.', action: 'question', image: art.minister },
        { touch: '직공들의 방 쪽 보기', detail: '나는 아직 저 방에 한 번도 가지 않았다. 지금 일어나면 내 눈으로 베틀을 볼 수 있다.', action: 'inspect' },
      ],
    },
    'king-verification': {
      opening: '신하의 눈에는 옷감이 보이지 않았다고 한다. 그렇다면 직공들이 말한 그 무늬는 뭘까?',
      targets: [
        { touch: '신하의 보고 되짚기', detail: '옷감은 보지 못했고 무늬는 들었다고 했다. 신하에게 어떻게 확인하면 좋을지 더 물을 수 있다.', action: 'plan', image: art.minister },
        { touch: '베틀로 가는 길 보기', detail: '신하와 직공의 말이 엇갈린다. 지금 내가 가면 어느 쪽 말에 기대지 않고 직접 볼 수 있다.', action: 'inspect' },
      ],
    },
    'king-deadline': {
      opening: '성안 사람들은 행진을 기다린다고 한다. 이번에는 베틀 쪽으로 갈지, 행진에 나설지 내가 정해야 한다.',
      targets: [
        { touch: '베틀 쪽 돌아보기', detail: '행진 날이 다가온다. 그 전에 베틀 앞에 서 볼 시간이 아직 남았다.', action: 'inspect' },
        { touch: '성안 소식 듣기', detail: '신하가 전하기를 사람들이 벌써 행진 날을 기다린다고 한다. 내가 미뤄 둔 그날이 코앞이다.', action: 'march', image: art.minister },
      ],
    },
  },
};

export function sceneDiscovery(episode: WorkId, node: string, choices: readonly { id: string }[]) {
  const moment = scenes[episode][node];
  if (!moment) return;
  const targets = moment.targets.filter(target => choices.some(choice => choice.id === target.action));
  if (targets.length) return { opening: moment.opening, targets };
}
