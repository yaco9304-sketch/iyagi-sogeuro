import { settledReaction } from './choice-clips.js';
import { endingIllustration } from './ensemble-art.js';
import { echoEdition, hasResponsiveScenes } from './ensemble-picture-editions.js';
import { ensembleArtCatalog as art } from './ensemble-art-catalog.js';
import { turnPlates as plate } from './ensemble-turn-plates.js';

const scene = (name, alt, focus, width = 960, height = 816, version = 'v17') => ({
  src: 'assets/scenes/' + name + '-' + version + '.webp',
  small: 'assets/scenes/' + name + '-' + version + '-640.webp',
  width, height, alt, focus, frameGesture:true
});
const grass = {...scene('rabbit-grass','토끼는 풀숲 어귀에, 자라는 물가에 있다.','46% 56%',1280,720), keepTogether:true};
const water = scene('turtle-water','토끼가 사라진 풀숲 쪽을 자라가 바라본다.','71% 54%',1280,720);
const listening = scene('turtle-hears', '자라가 목을 길게 뻗어 고개를 든다.', '38% 36%');
const turning = scene('turtle-turns', '자라가 한쪽 앞발을 들고 용왕 쪽으로 고개를 돌린다.', '46% 48%');
const throne = scene('turtle-throne', '용궁 마루에 선 자라 앞에 용왕이 앉아 있다.', '73% 60%');
const asking = scene('gildong-asks', '길동이 두 손을 모으고 아버지를 올려다본다.', '60% 36%');
const hurt = scene('gildong-hurt', '길동이 눈을 내리깔고 옷자락을 만진다.', '56% 38%');
const father = scene('father-pauses', '아버지가 길동에게 한 손을 내민 채 말끝을 기다린다.', '52% 55%');
const gate = scene('gildong-gate', '해가 뜨기 전, 길동이 열린 대문을 등지고 담 앞에 서 있다.', '45% 48%', 1280, 720);
const cloth = scene('mother-cloth', '어머니가 무릎 위에 갠 옷을 놓고 길동을 바라본다.', '48% 40%',1440,811);
const seated = scene('gildong-seated', '길동이 등잔 옆에 앉아 어머니 쪽으로 고개를 돌린다.', '45% 40%',1440,811);
const together = {...scene('family-night', '달이 뜬 저녁, 어머니와 길동이 보자기를 펼쳐 놓고 마주 앉았다.', '47% 43%',1440,811), keepTogether:true};
const lamp = scene('wick-mother', '어머니가 등잔 심지를 다듬으며 길동의 말을 기다린다.', '62% 62%');
const ruby = scene('ruby-palm', '아이의 침대 곁에서 어머니가 손바닥에 놓인 루비를 바라본다.', '51% 70%',1120,680);
const welcome = scene('welcome-changnam', '운동장에서 한 아이가 창남에게 손을 내밀어 옆자리를 가리킨다.', '65% 62%');
const minister = scene('march-minister', '행렬의 그늘 아래 신하가 임금에게 바짝 다가와 말한다.', '55% 38%',1088,816);

// Only visible events may determine an illustration. In particular, never use
// the world facts here. Every alternate is a view of the same moment or place.
function palace({node,seat,shorePositions,events}, last) {
  if (node === 'turtle-resolve' && last?.node === 'court-presses') {
    if (last.action === 'go-with') return [throne,plate['tokki-court-v1']];
    if (last.action === 'swear-demand') return [turning, throne];
    if (last.action === 'swear-ask') return [listening, plate['tokki-court-v1']];
  }
  if (node === 'court-presses') return [plate['tokki-king-ill-v1'], throne];
  if (node === 'travel-condition') return last?.action === 'heard'
    ? [plate['tokki-threshold'], art['tokki-doorway']] : [listening, plate['tokki-threshold']];
  if (node === 'turtle-condition') return seat === 0
    ? [listening, art['tokki-doorway']] : [art['tokki-doorway'], plate['tokki-threshold']];
  if (node === 'shore' && shorePositions?.distance === 'far') return [grass, art.t04];
  if (node === 'shore-report') {
    if (last?.action === 'silent') return [water,art.t04];
    if (last?.action === 'call') return [art.t04,water];
    if (last?.action === 'whisper') return [art.shore,plate['tokki-shore-reply']];
  }
  if (node === 'shore-part') {
    const silent=events.some(e=>e.node==='shore' && e.action==='silent');
    return silent ? [art.t04,water] : [water,art.t04];
  }
  if (node === 'end' && last?.node === 'shore-part') return last.action === 'run'
    ? [plate['tokki-shore-separation-v1'], grass] : [endingIllustration('solitaryShore'), art.t04];
}

function family({node,seat,scene:chapter,ending}, last) {
  if (node === 'end' && ending?.id === 'home-mother' && seat === 0) return [together, cloth];
  if (node === 'den' && seat === 0 && (last?.node === 'farewell' || last?.action === 'leave-late')) return [gate, art['gildong-camp']];
  if (node === 'father' && last?.node === 'moon') {
    if (last.action === 'hurt') return [hurt, art.gildong];
    if (last.action === 'ask') return [asking, art.gildong];
  }
  if (node === 'gildong-example' && last?.action === 'listen') return [father,art.h01];
  if (node === 'father-listening') return [art.gildong,asking];
  if (node === 'father-reason') return [asking,art.gildong];
  if (node === 'gildong-rule-answer') return [art.father,art.h02];
  if (chapter !== 1) return;
  // The wick is a decision, not a foregone conclusion when the boy sits down.
  if (last?.node === 'mother-quiet' && last.action === 'wait') return [lamp,art.mother];
  if (node === 'mother') return [art.mother,art['gildong-mother']];
  if (node === 'mother-quiet') return [seated,art['gildong-mother']];
  if (node === 'mother-heard') return seat === 1
    ? [art['gildong-mother'],seated] : [cloth,art.mother];
  if (last?.node === 'mother-quiet' && last.action === 'ask') return [cloth,art.mother];
  if (node === 'mother-detail') return [seated,art['gildong-mother']];
  if (node === 'gildong-mother-decision') return [cloth,art.mother];
  return last?.actor === 0 ? [art['gildong-mother'],art.mother] : [art.mother,art['gildong-mother']];
}

function prince({node,seat,events},last) {
  if (seat === 0) {
    // A report is audible from the column. The inside of the room is not visible.
    if (node === 'ruby-observe') return [art['ruby-away'],art['prince-night-roofs']];
    if (node === 'ruby-prince-message') return [art['ruby-returned'],plate['prince-swallow-pov-v1']];
    return;
  }
  if (node === 'ruby-mother-message') return [ruby,plate['seamstress-lamp']];
  if (node === 'ruby-bedside') return [art['ruby-room'],plate['seamstress-lamp']];
  if (node === 'ruby-prince-message' || (node === 'ruby-next-plan' && last?.node === 'ruby-mother-message')) {
    return [art.statue,art['prince-night-roofs']];
  }
  if (['writer-prince-reply','eye-travel-choice','last-request','last-answer'].includes(node) &&
      events.some(e=>['eye-answer','eye-final'].includes(e.node) && e.action==='deliver')) {
    return [plate['prince-one-eye'],art.p03b];
  }
}

function school({node,seat},last) {
  if (node === 'tomorrow' && last?.node === 'teacher-entrusted') {
    return last.action === 'pass' ? [welcome,plate['shirt-exercise']] : [plate['shirt-friend-v1'],art.s05];
  }
  if (node === 'jacket' && last?.node === 'explain' && last.action === 'shoes') {
    return seat === 0 ? [art.s03,art.s02] : [art.s04,plate['teacher-changnam-pov-v2']];
  }
  if (node === 'teacher-entrusted' && seat === 0) return [art.s02,art.s03];
  if (node === 'next-explain') return [art.s05,plate['teacher-changnam-pov-v2']];
}

function clothes({node,seat}, last) {
  if (node === 'king-rumor') return seat === 1 ? [minister,art.e04d] : [art.e04d,minister];
  if (node === 'minister-public') return [art.e04d,minister];
  if (node === 'last' && last?.node === 'minister-public') return [minister,plate['emperor-listening']];
  if (node === 'inspection') return [plate['emperor-empty-loom'],art.loom];
  if (node === 'minister-witness') return [art.loom,plate['emperor-empty-loom']];
  if (node === 'inspection-decision') return [plate['emperor-empty-loom'],art.loom];
  if (node === 'king-plan-response') return last?.action === 'together'
    ? [plate['emperor-private-report'],art.e01] : [art.e01,plate['emperor-private-report']];
  if (node === 'king-verification' || node === 'after-question') return [art.e01,plate['emperor-private-report']];
}

const byEpisode = {
  'palace-draft-v4': palace, 'honggildong-v3': family, 'happy-prince-v1': prince,
  'everlasting-shirt-v1': school, 'emperor-clothes-v1': clothes
};

const painting = (name, alt, width, height, focus = '50% 42%', keepTogether = false) => ({
  ...scene(name, alt, focus, width, height, 'v18'), keepTogether
});
const explains = painting('turtle-speaks','자라가 토끼를 향해 입을 열었다. 등 뒤로 용왕이 보인다.',1152,684,'50% 44%',true);
const reporting = painting('turtle-bows','자라가 고개를 들어 아뢰자 용왕이 몸을 기울인다.',978,864,'49% 24%',true);
const foam = painting('shore-foam','물가에 멈춘 토끼가 앞발을 물에 담근 자라와 마주 보고 있다.',1152,864,'50% 58%',true);
const prints = painting('shore-footprints','물가에 선 토끼가 돌아보자 자라가 물 밖으로 나와 모래 위에 서 있다.',1152,864,'50% 56%',true);
const morningSon = painting('dawn-son','아침 햇살이 비치는 마당에서 길동이 두 손을 모으고 아버지를 바라본다.',880,864,'50% 36%');
const morningFather = painting('dawn-father','아버지가 아침 햇살이 닿는 마루 앞에 서서 길동 쪽으로 손을 내민다.',976,848,'60% 33%');
const study = painting('father-study','아버지가 길동의 책상 곁에 앉고 길동은 책에서 고개를 들어 아버지를 바라본다.',968,864,'50% 42%',true);
const brothers = painting('brother-reply','길동이 형을 부르자 형이 읽던 책에서 눈을 들어 길동을 돌아본다.',966,864,'52% 46%',true);
const notice = painting('gate-notice','곡식 수레가 떠난 뒤 북문에 ‘활빈당 행수 홍길동’이라고 쓴 종이가 붙어 있다.',976,838,'45% 48%');
const bareGate = painting('gate-bare','이름을 남기지 않은 북문 앞에 수레바퀴 자국만 이어진다.',976,838,'49% 54%',true);
const room = painting('gildong-room','길동이 등잔 옆에 무릎을 꿇고 두 손을 모은 채 눈을 내렸다.',948,852,'56% 42%');
const pause = painting('lamp-pause','달빛이 비치는 방 안에 등잔이 켜져 있고 옆에는 옷이 반듯하게 개어져 있다.',972,852,'53% 53%',true);
const stay = painting('mother-stay','어머니가 곁에 앉으라는 듯 빈자리에 손을 짚었다.',892,864,'55% 52%',true);
const dusk = painting('father-dusk','해가 저문 뜰을 향해 아버지가 마루 끝에 서 있다.',1024,862,'36% 50%');
const cart = painting('grain-cart','무리 두 사람이 곡식 자루를 실은 수레를 북문 밖으로 밀고 나간다.',1152,864,'52% 58%',true);
const awaiting = painting('royal-return','임금이 창가에 두 손을 뒤로 모으고 서서 문 쪽을 바라본다.',964,864,'47% 25%');
const askingKing = painting('king-asks','임금이 신하 쪽으로 손바닥을 펼쳐 보이며 되묻는다.',1032,846,'53% 42%');
const thinkingKing = painting('king-considers','임금이 턱에 손을 대고 창가에 서 있다.',1032,846,'59% 42%');
const sleeve = painting('street-sleeve','행렬을 보던 사람이 신하의 푸른 소매를 붙잡고 곁에 있는 이가 몸을 기울인다.',968,864,'36% 50%',true);
const witness = painting('minister-at-loom','신하가 빈 베틀 사이로 한 손을 내밀며 임금을 바라본다.',976,842,'60% 42%');
const listeningTeacher = painting('school-listen','친구들과 조금 떨어진 곳에서 선생님이 창남이 쪽으로 몸을 숙여 귀를 기울인다.',1024,844,'68% 35%');
const gift = painting('shirt-gift','집에서 창남이가 어머니에게 흰 셔츠를 건네던 저녁이다.',1032,836,'54% 50%',true);
const step = painting('shirt-step','창남이가 운동장에서 양팔을 조금 벌리고 한 발을 내디딘다.',936,864,'49% 54%',true);
const jacket = painting('jacket-offer','창남이가 겉옷 앞섶을 한 손으로 짚고 말한다. 뒤에서 아이들이 팔을 뻗고 있다.',912,864,'49% 35%');
const yard = painting('winter-yard','기운 바지에 짚신을 신은 창남이가 눈이 남은 운동장에 서 있다.',764,864,'50% 52%',true);
const quiet = painting('shirt-silence','말을 마친 창남이가 고개를 들고 선생님을 바라본다.',1024,844,'57% 36%');

const breeze = painting('ruby-breeze','골무 곁에 루비가 놓여 있다. 제비가 날갯짓을 하자 이마에 수건을 얹은 아이가 눈을 감았다.',896,832,'64% 53%',true);
const noJewels = painting('last-jewel','두 눈의 보석을 모두 내어 준 왕자가 금빛 얼굴로 서 있고 제비가 곁에 내려앉았다.',976,844,'51% 45%',true);
const lane = painting('match-lane','제비가 본 소녀의 모습이다. 두 손을 가슴에 모은 소녀가 웃으며 가로등이 켜진 골목을 달려간다.',942,864,'64% 54%',true);
const returned = painting('gold-return','금빛이 사라진 왕자의 발치에 제비가 내려앉았다. 지붕 너머로 마을의 불이 켜져 있다.',1152,864,'55% 52%',true);
const companions = painting('reed-companions','제비 세 마리가 강가의 갈대에 나란히 앉았다.',972,816,'57% 48%',true);
const landmark = painting('reed-landmark','제비 한 마리가 갈대 위에서 굽이치는 강과 마을의 지붕을 바라본다.',960,818,'43% 38%');

// Each illustration is keyed by the receiving scene and a choice the reader made.
// An independent turn by the other pupil cannot disclose an unspoken thought.
const details = {
  'shore-caution': painting('shore-caution','토끼가 왼쪽 모래에서 몸을 낮췄다. 물가의 자라가 목을 뻗어 토끼를 바라본다.',1152,794,'50% 55%',true),
  'turtle-appeal': painting('turtle-appeal','모래에 앞발을 짚은 자라가 토끼 쪽을 올려다보며 입을 조금 벌린다.',1008,864,'42% 44%'),
  'waiting-hand': painting('waiting-hand','친구들과 떨어진 곳에서 창남이와 선생님이 나란히 서 있다.',1024,844,'48% 41%',true),
  'jacket-close': painting('jacket-close','창남이가 겉옷 깃의 단추에 손을 대며 선생님께 말한다.',984,864,'49% 44%'),
  'winter-pause': painting('winter-pause','기운 바지에 짚신을 신고 선 창남이가 교문 쪽으로 잠시 고개를 돌렸다.',986,864,'54% 48%',true),
  'boy-to-line': painting('boy-to-line','창남이가 운동장에 줄을 선 친구들 쪽으로 눈을 돌렸다.',1052,864,'38% 45%',true),
  'boy-quiet': painting('boy-quiet','창남이는 두 손을 포갠 채 입을 다물고 눈길을 옆으로 돌렸다.',1000,864,'45% 38%'),
  'village-ashes': painting('village-ashes','창남이 마을에 불이 난 뒤, 낮은 돌담 너머에 검게 탄 서까래가 남아 있다.',1064,864,'38% 52%'),
  'teacher-looks': painting('teacher-looks','운동장에서 선생님이 창남이를 바라보며 기다린다.',1010,864,'48% 41%'),
  'teacher-line': painting('teacher-line','선생님이 손바닥을 펴서 창남이에게 손을 내민다. 뒤에서 아이들이 줄을 맞춰 기다린다.',1060,864,'46% 48%',true),
  'attic-outside': painting('attic-outside','기둥 너머 지붕들 사이로 불 꺼진 다락방 창이 보인다.',1056,864,'44% 49%'),
  'writer-desk': painting('writer-desk','다락방 책상, 시든 제비꽃 사이에 놓아둔 푸른 보석이 떠오른다.',964,842,'36% 46%'),
  'swallow-echo': painting('swallow-echo','제비가 달빛 아래 돌턱에서 고개를 돌려 왕자를 올려다본다.',1044,864,'46% 45%'),
  'southward': painting('southward','왕자가 서 있는 기둥을 떠나 남쪽으로 날아가던 제비의 모습이 떠오른다.',1072,864,'40% 42%',true),
  'stone-touch': painting('stone-touch','왕자의 옷자락 아래 거친 돌턱에 눈이 소복이 쌓였다.',1050,864),
  'stone-wing': painting('stone-wing','왕자의 발치, 눈 쌓인 돌 위에 작은 깃털 하나가 놓여 있다.',1020,864,'49% 52%'),
  'ruby-quiet': painting('ruby-quiet','창으로 달빛이 들어오던 방에서 아이가 이마에 수건을 얹고 눈을 감고 있었다.',980,788,'65% 48%'),
  'nile-talk': painting('nile-talk','갈대 줄기에 앉은 두 제비가 서로 마주 본다.',1000,864,'50% 46%',true),
  'nile-drink': painting('nile-drink','제비가 부리를 가져다 댄 강물에 동그란 물결이 퍼진다.',1048,864,'61% 58%'),
  'prince-answer': painting('prince-answer','두 눈에 푸른 보석이 빛나는 왕자가 발치를 내려다본다.',1042,864,'53% 42%'),
  'winter-ledge': painting('winter-ledge','눈 내리는 지붕들 앞, 왕자의 발치에 빈자리가 보인다.',1072,864,'29% 48%',true),
  'winter-ruby': painting('winter-ruby','눈 덮인 도시 아래로 불빛이 비치고 왕자의 허리에는 아직 루비가 있다.',992,864,'65% 50%'),
  'window-lit': painting('window-lit','눈 내리는 저녁, 성에 낀 작은 창 안에 주황빛 불이 켜졌다.',1044,864),
  'teacher-admit': painting('teacher-admit','선생님이 가슴에 손을 얹고 창남에게 말한다.',1036,864),
  'palace-passage': painting('palace-passage','베틀을 뒤로하고 돌아온 신하가 임금 앞에 섰다.',1044,864,'51% 40%',true),
  'palace-door': painting('palace-door','용궁 마루에서 바다로 나가는 문이 활짝 열려 있다.',1026,864),
  'shore-question': painting('shore-question','용궁 문턱에서 토끼가 앞발을 들고 자라를 돌아본다.',1022,864),
  'gildong-return-look': painting('gildong-return-look','길동이 걸음을 멈추고 뒤를 돌아본다.',990,864),
  'gildong-silent': painting('gildong-silent','길동은 달빛 아래서 두 손을 포개고 눈길을 내렸다.',998,864),
  'mother-question': painting('mother-question','떠나겠다는 말을 들은 어머니가 옷깃에 손을 대고 길동을 올려다본다.',1020,864),
  'gildong-homeward': painting('gildong-homeward','대문을 등진 길동이 아침 햇살 속으로 한 발 내디뎠다.',1064,864,'50% 48%',true),
  'temple-courtyard': painting('temple-courtyard','산사 마당 한쪽에 나무 궤짝 뚜껑이 열린 채 놓여 있다.',1064,864,'37% 55%'),
  'father-sorrow': painting('father-sorrow','아침 마당의 아버지가 두 손을 소매에 넣고 눈길을 내렸다.',1040,864),
  'son-distance': painting('son-distance','아침 마당에 선 길동이 두 손을 모은 채 대문 쪽으로 시선을 돌린다.',988,864),
  'study-question': painting('study-question','낮에 책을 읽다가 아버지를 올려다보는 길동의 모습이 떠오른다.',1068,864),
};
function afterDecision(view, last, prior) {
  const {episode,seat,node,events} = view;
  const mine = last?.actor===seat ? last : prior;
  if (episode==='palace-draft-v4') {
    if (['shore-positions','shore-rabbit-position','shore-turtle-position'].includes(node)) {
      // Neither reader should learn the other's position before both have chosen.
      const invitation = events.findLast(e=>!e.private);
      if (['turtle-resolve','turtle-condition'].includes(invitation?.node) && invitation.action==='scope') {
        // Only the pupil who just placed a character sees the waiting view.
        if (last?.node==='shore-positions' && last.actor===seat) return art.shore;
        return details['shore-caution'];
      }
    }
    if (seat===0 && node==='last' && prior?.node==='shore' && prior.action==='hear' && last?.node==='plea') return details['turtle-appeal'];
    if (seat===0 && node==='shore-part' && prior?.node==='shore' && prior.action==='whisper') return art.shore;
    if (seat===0 && node==='answer' && mine?.node==='clarify' && mine.action==='return') return details['palace-door'];
    if (seat===1 && node==='escort' && prior?.node==='relay' && prior.action==='check') return throne;
    if (seat===1 && node==='turtle-condition' && last?.node==='travel-condition' && last.action==='ask-safety') return details['shore-question'];
  }
  if (episode==='honggildong-v3') {
    if (seat===0) {
      if (node==='mother') {
        if (mine?.node==='reply' && mine.action==='leave') return details['gildong-silent'];
        if (mine?.node==='reply' && mine.action==='question') return details['gildong-return-look'];
        if (mine?.node==='gildong-rule-answer') {
          if (mine.action==='difference') return plate['gildong-brothers'];
          if (mine.action==='finish') return details['gildong-silent'];
        }
      }
      if (node==='gildong-mother-answer' && prior?.node==='mother' && prior.action==='threat' &&
          last?.node==='mother-reply' && last.action==='why') return details['mother-question'];
      if (node==='parting') {
        if (prior?.node==='mother' && prior.action==='ask') return art['gildong-annex'];
        if (mine?.node==='gildong-mother-decision') {
          if (mine.action==='sit') return plate['gildong-empty-room'];
          if (mine.action==='uncertain') return art['gildong-annex'];
        }
      }
      if (node==='den' && mine?.node==='farewell' && mine.action==='worry') return art['gildong-annex'];
      if (node==='den' && mine?.node==='farewell' && mine.action==='wish') return details['gildong-homeward'];
      if (node==='hwalbin' && mine?.node==='den' && mine.action==='temple') return details['temple-courtyard'];
      if (node==='farewell' && prior?.node==='morning-gildong' && prior.action==='leave-deaths') return details['father-sorrow'];
    } else {
      if (node==='mother-detail' && prior?.node==='mother-heard' && prior.action==='hear' && last?.action==='threat') return room;
      if (node==='permission' && prior?.node==='morning' && prior.action==='hide') return details['son-distance'];
      if (node==='household-evening' && prior?.node==='household' && prior.action==='talk' && last?.action==='study') return details['study-question'];
    }
  }
  if (episode==='happy-prince-v1' && seat===0) {
    // The other pupil can have a private turn on the Nile in between.
    const thought = events.at(-1);
    if (node==='eye-request' && prior?.node==='ruby-prince-message' && prior.action==='ask-child') return details['swallow-echo'];
    if (node==='eye-next-night' && mine?.node==='eye-request' && mine.action==='stop') return details['attic-outside'];
    // In solo play the swallow can answer twice, first about leaving, then about the jewel.
    if (node==='eye-reply' && last?.node==='eye-answer' && events.at(-2)?.node==='eye-capacity' &&
        events.at(-2).id===last.id-1 && events.some(e=>e.node==='ruby-deliver' && e.action==='deliver')) {
      return art['ruby-returned'];
    }
    if (node==='prince-winter' && thought?.actor===seat && thought.node==='departure-witness' &&
        thought.action==='bird' && !events.some(e=>['last-answer','last-next-answer'].includes(e.node) && e.action==='deliver')) {
      return details.southward;
    }
    // Once both eyes are gone, the prince can hear the swallow but not see the children.
    if (node==='gold-request' && prior?.node==='gold' && prior.action==='ask') return details['stone-touch'];
    const request = events.at(-3);
    if (node==='gold-reply' && request?.node==='gold' && request.actor===seat && request.action==='report-back' &&
        request.id+2===last?.id && events.at(-2)?.node==='gold-answer' && last.node==='gold-observe') return details['stone-wing'];
    if (node==='winter-window' && thought?.actor===seat && thought.node==='prince-winter') {
      if (thought.action==='hope') return details['winter-ledge'];
      if (thought.action==='regret') return details['winter-ruby'];
    }
    if (node==='winter-memory' && mine?.node==='winter-window' && mine.action==='watch') return details['window-lit'];
  }
  if (episode==='happy-prince-v1' && seat===1) {
    const memory = events.at(-1);
    if (node==='nile-memory' && memory?.actor===seat && memory.node==='egypt') {
      if (memory.action==='tell') return details['nile-talk'];
      if (memory.action==='forget') return details['nile-drink'];
    }
    if (node==='eye-final' && prior?.node==='eye-answer' && prior.action==='ask-purpose') return details['attic-outside'];
    if (node==='eye-travel-choice' && last?.node==='writer-prince-reply' && last.action==='heard' &&
        ['writer-look','writer-return'].includes(prior?.node) && prior.action==='detail') return details['writer-desk'];
    if (node==='ruby-scope-answer' && mine?.node==='ruby-answer' && mine.action==='limit') return plate['prince-pov-v2'];
    if (node==='ruby-report' && last?.node==='ruby-observe' && last.action==='watch') return details['ruby-quiet'];
    if (node==='ruby-next-plan' && last?.node==='ruby-prince-message' &&
        ['ask-child','send-name'].includes(last.action)) return details['prince-answer'];
  }
  if (episode==='everlasting-shirt-v1' && seat===0) {
    if (node==='jacket' && mine?.node==='quiet-answer') {
      if (mine.action==='shoes') return art['shirt-repaired-shoe'];
      if (mine.action==='fire') return details['village-ashes'];
      if (mine.action==='later') return details['teacher-looks'];
    }
    if (node==='today' && prior?.node==='participation-step' && prior.action==='join') return step;
    if (node==='classroom-practice' && last?.node==='last' && last.action==='revise') return details['teacher-line'];
  }
  if (episode==='everlasting-shirt-v1' && seat===1) {
    if (node==='teacher-private' && last?.node==='private-detail' && last.action==='mother') return details['jacket-close'];
    if (node==='last' && prior?.node==='tomorrow' && prior.action==='space' && last?.node==='next-explain') return details['winter-pause'];
    if (node==='teacher-entrusted' && last?.node==='today') {
      // Only the invitation itself permits a view of the waiting line. The
      // classmates do not respond until the teacher chooses to pass it on.
      if (last.action==='invite-line' &&
          ((prior?.node==='teacher' && prior.action==='listen') ||
           (prior?.node==='teacher-follow' && prior.action==='acknowledge'))) return details['boy-to-line'];
      if (last.action==='keep-between' && prior?.node==='teacher-private' && prior.action==='time') return details['waiting-hand'];
    }
    if (node==='neighbor-response' && last?.node==='next-explain' && last.action==='neighbors') return details['village-ashes'];
    if (node==='teacher-boundary' && last?.node==='mother-sight' && last.action==='limit') return details['boy-quiet'];
    if (node==='last' && mine?.node==='teacher-rethink' && mine.action==='revise') return details['teacher-admit'];
  }
  if (episode==='emperor-clothes-v1' && seat===0 && node==='report' && mine?.node==='loom' &&
      mine.action==='return') return details['palace-passage'];
}

function echoIllustrations(view, last) {
  const {episode,seat,node,events} = view;
  // Only connect a reply to the action immediately before it. A private turn
  // can leave a gap in the visible history.
  const before = events.at(-2);
  const prior = before?.actor === seat && before.id + 1 === last?.id ? before : undefined;
  // The statue has its own winter turns. The swallow can still remember its
  // own private choice across that gap, even when the other reader is offline.
  if (episode==='happy-prince-v1' && seat===1 && ['winter-window','winter-memory','spring-choice'].includes(node)) {
    const memory = events.at(-1);
    if (memory?.actor===seat && memory.node==='nile-memory') {
      if (memory.action==='companions') return [companions];
      if (memory.action==='landmark') return [landmark];
    }
  }
  const shot = settledReaction(view,last) ?? settledReaction(view,prior);
  const detail = shot?.frame ?? afterDecision(view,last,prior);
  // The previous night's wider view may already be on the page when the
  // reader asks about the journey. Keep a closer view of the same bird.
  if (detail===art['ruby-returned']) return [detail,details['swallow-echo']];
  if (detail) return [detail, ...(byEpisode[episode](view,last) ?? [])];
  // The server releases the pair only when both seats have decided where to stand.
  if (episode==='palace-draft-v4' && node==='shore' && view.shorePositions?.rabbit==='water') {
    return [view.shorePositions.turtle==='sand' ? prints : foam];
  }
  if (episode === 'honggildong-v3') {
    if (seat===0 && node==='parting') return [art.father,art.h01];
    if (node==='permission' && last?.node==='morning-gildong') return [morningSon];
    if (node==='farewell' && last?.node==='permission' && events.at(-2)?.node==='morning-gildong') return [morningFather];
    if (node==='household-gildong' && last?.node==='household') {
      // Only Gildong sees his brother's reaction to the newly permitted address.
      if (seat===0 && last.action==='allow') return [brothers];
      if (last.action==='talk') return [study];
    }
    if (seat===1 && node==='household-evening' && last?.node==='household-gildong') {
      if (last.action==='mother') return [endingIllustration('courtyard')];
    }
    if (seat===0 && node==='gildong-mother-decision' && last?.node==='mother-detail') {
      if (last.action==='stay') return [stay];
      if (last.action==='space') return [pause];
    }
    if (seat===1 && node==='mother-detail' && last?.node==='gildong-mother-answer' && last.action==='limit') return [room,seated];
    if (seat===0 && node==='granary' && last?.node==='hwalbin') return [cart,plate['gildong-north-gate']];
    if (seat===1 && node==='mother-quiet' && last?.action==='keep-word') return [room,seated];
    if (seat===0 && node==='next-step' && prior?.node==='name' && last.node==='father-rumor') {
      if (prior.action==='post') return [notice];
      if (prior.action==='nameless') return [bareGate];
    }
    if (seat===1 && node==='father-rumor') return [dusk,endingIllustration('courtyard')];
  }
  if (episode === 'emperor-clothes-v1' && seat===1 && node==='inspection-decision'
      && last?.node==='minister-witness') return [witness,plate['emperor-empty-loom']];
  if (episode === 'emperor-clothes-v1' && seat===0 && node==='street-listener'
      && last?.node==='public' && last.action==='to-crowd') return [sleeve];
  if (episode==='emperor-clothes-v1' && seat===0 && node==='report' && last?.actor===seat &&
      ((last.node==='loom' && last.action==='ask') || (last.node==='loom-notes' && last.action==='both'))) return [awaiting];
  if (episode === 'emperor-clothes-v1' && seat===0 && prior?.node==='report') {
    if (node==='question' && prior.action==='uncertain') return [askingKing,art.e02];
    if (node==='minister-plan' && prior.action==='compare') return [thinkingKing,art.e02];
  }
  if (episode === 'everlasting-shirt-v1' && seat===1) {
    if (node==='last' && last?.node==='next-explain' && last.action==='limit') return [yard];
    if (node==='teacher-movement' && last?.node==='explain' && last.action==='show-movement') return [step];
    if (node==='participation-response' && last?.node==='jacket' && last.action==='propose') return [jacket];
    if (node==='last' && ((last?.node==='neighbor-response' && last.action==='heard') ||
        (last?.node==='teacher-boundary' && last.action==='respect'))) return [quiet];
  }
  if (episode === 'everlasting-shirt-v1' && seat===0) {
    if (node==='today' && prior?.node==='private-detail') {
      if (prior.action==='fire') return [plate['shirt-clothes-sharing-v1'],art['shirt-teacher-aside']];
      if (prior.action==='mother') return [gift,art['shirt-teacher-aside']];
    }
    if (node==='today' && last?.node==='teacher' && last.action==='listen') {
      return [listeningTeacher,art['shirt-teacher-aside']];
    }
    if (node==='next-explain' && prior?.node==='today') {
      if (prior.action==='mother') return [gift,art.s05];
      if (prior.action==='fire') return [plate['shirt-clothes-sharing-v1'],art.s05];
    }
  }
  if (episode === 'palace-draft-v4' && seat === 0) {
    if (node==='need-answer' && last?.node==='need-explain') {
      return last.action==='distinguish' ? [explains,listening] : [throne,plate['tokki-king-ill-v1']];
    }
    if (node==='answer' && last?.node==='relay' && last.action==='check') return [reporting,art.t02b];
    if (node==='evidence-reply' && last?.action==='separate-evidence') return [listening,turning];
  }
  if (episode === 'palace-draft-v4' && seat === 1) {
    if (node === 'evidence-reply') return [art.t01b, art.rabbit];
    if (node === 'evidence-report') return [plate['turtle-court-pov-v1'], art.t01b];
    if (node === 'escort' && prior?.node === 'evidence-report' && prior.action === 'both') {
      return [plate['tokki-threshold'], art['tokki-doorway']];
    }
  }
  if (episode === 'honggildong-v3' && seat === 0) {
    if (node === 'shelter-reply') return [art.father, art.h02];
    if (node === 'farewell' && prior?.node === 'parting') {
      if (prior.action === 'regret') return [art['gildong-annex'], art.h03];
      if (prior.action === 'ask') return [art.h01, art.h03];
    }
  }
  // The swallow alone remembers the girl's face. A solo reply may arrive in
  // the same update. If the reader already saw the lane, return to the statue.
  if (episode==='happy-prince-v1' && seat===1) {
    const report = node==='match-prince-reply' ? last :
      node==='match-departure' && last?.node==='match-prince-reply' ? prior : undefined;
    if (report?.actor===seat && report.action==='detail' &&
        (report.node==='match-look' || report.node==='match-return')) return [lane,noJewels];
  }
  if (episode === 'happy-prince-v1' && seat===1 && node==='match-return'
      && last?.node==='match-look' && last.action==='wait') return [noJewels];
  if (episode === 'happy-prince-v1' && seat===1 && node==='gold-return'
      && last?.node==='gold-observe' && last.action==='return') return [returned];
  if (episode === 'happy-prince-v1' && seat===1 && node==='ruby-report' && last?.action==='fan'
      && (last.node==='ruby-bedside' || last.node==='ruby-observe')) return [breeze];
  if (episode === 'happy-prince-v1' && seat === 1 && node === 'ruby-next-plan'
      && last?.node === 'ruby-report' && last.action === 'report') {
    return [art['prince-night-roofs'], art.statue];
  }
  if (episode === 'everlasting-shirt-v1' && seat === 1 && node === 'teacher-entrusted'
      && last?.node === 'today' && last.action === 'invite-line'
      && prior?.node === 'teacher' && prior.action === 'question') {
    return [plate['shirt-friend-v1'], art.s04];
  }
  if (episode === 'emperor-clothes-v1' && seat === 1 && node === 'king-final-word'
      && last?.node === 'minister-procession' && last.action === 'correct'
      && prior?.node === 'last' && prior.action === 'ask') {
    return [minister, plate['emperor-listening']];
  }
}

export function responsiveIllustrations(view) {
  if (!hasResponsiveScenes(view.edition)) return;
  const latest = view.events.at(-1);
  const last = latest?.id === view.revision ? latest : undefined;
  const reaction = view.edition === echoEdition ? echoIllustrations(view,last) : undefined;
  return reaction ?? byEpisode[view.episode]?.(view,last);
}
