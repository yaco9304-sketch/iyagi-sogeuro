import { ensembleArtCatalog } from './ensemble-art-catalog.js';
import { turnPlates } from './ensemble-turn-plates.js';
// Presentation-only overrides: manuscript objects and saved script hashes stay unchanged.
// Each role maps the picture its manuscript names to what the student sees, so a node with its own picture
// (Gildong at his mother's room) is never covered by the role's main scene. A picture may instead name moments: the
// opening, the scene that follows it, and any ending whose picture must differ, when an object or person has moved.
const scene = (file, alt, width = 1672, height = 941) => ({ src: `assets/scenes/${file}.webp`, width, height, alt });
const portrait = name => `assets/portraits/${name}.jpg`;

const seamstressAlone = scene('seamstress-departed-pov-v3', '바느질하는 내 자리에서 바라본 아픈 아이, 제비가 떠난 빈 창가, 탁자 위에 놓인 붉은 보석', 1671);

const roleScenes = {
  'palace-draft-v4/king': { [portrait('rabbit')]: scene('king-rabbit-pov-v1', '용왕인 내 앞에서 나를 올려다보는 토끼와 뒤편에서 토끼의 말을 듣는 자라') },
  'palace-draft-v4/turtle': { [portrait('rabbit')]: scene('turtle-court-pov-v1', '바닥 가까이 낮은 내 눈앞, 왕좌에 앉아 나를 내려다보는 용왕과 곁에 선 토끼') },
  'palace-draft-v4/minister': { [portrait('rabbit')]: scene('minister-court-pov-v1', '왕좌 옆에 선 내 눈앞, 왼쪽에 앉은 용왕과 바닥에 선 토끼와 자라') },
  'honggildong-v3/gildong': {
    [portrait('father')]: scene('gildong-father-pov-v2', '달밤의 마당에서 상아색 포를 입고 소매에 팔을 모은 채 나를 마주 보는 아버지'),
    [portrait('mother')]: scene('gildong-mother-pov-v1', '등잔이 켜진 방에서 내 앞에 앉아 내 말을 기다리는 어머니'),
  },
  'honggildong-v3/father': { [portrait('gildong')]: scene('father-gildong-pov-v1', '아버지인 내 앞에서 마음을 전하는 길동') },
  'honggildong-v3/mother': { [portrait('gildong')]: scene('mother-gildong-pov-v1', '어머니인 내 앞에 앉아 떠날 뜻을 말하는 길동') },
  'honggildong-v3/brother': { [portrait('gildong')]: scene('brother-gildong-pov-v2', '형인 내 앞에 서서 집을 떠나겠다고 말하는 길동') },
  'happy-prince-v1/prince-statue': { 'assets/scenes/prince-request-v1.webp': scene('prince-swallow-pov-v1', '내 곁 돌출한 돌에 앉은 제비와 저 아래로 펼쳐진 달밤의 지붕들') },
  'happy-prince-v1/prince-mother': { 'assets/scenes/prince-listen-v1.webp': { moments: {
    opening: scene('seamstress-arrival-pov-v6', '바느질하는 내 자리에서 바라본 아픈 아이와, 붉은 보석을 물고 창가에 내려앉은 제비', 1671),
    play: scene('seamstress-table-pov-v6', '바느질하는 내 자리에서 바라본 아픈 아이, 창가의 제비, 탁자 위에 놓인 붉은 보석', 1671),
    message: seamstressAlone,
    needle: seamstressAlone,
  } } },
  'everlasting-shirt-v1/shirt-teacher': { 'assets/scenes/shirt-speak-v1.webp': scene('teacher-changnam-pov-v2', '선생님인 내 앞에서 갈색 겉옷을 목까지 여민 채 서 있는 창남', 1376, 768) },
  // The mother cannot see, so no picture stands in for her view: a picture of the room would hand her sight, and a
  // picture of her is the outside view this role must not have.
  'everlasting-shirt-v1/shirt-mother': { 'assets/scenes/shirt-home-v1.webp': {
    senses: [['귀로 듣는 것', '창남이의 목소리'], ['손끝에 닿는 것', '창남이가 건네는 셔츠']],
    note: '앞을 볼 수 없는 자리예요. 창남이가 말해 주는 만큼만 알 수 있어요.',
  } },
  'emperor-clothes-v1/emperor-parent': { 'assets/scenes/emperor-listen-v1.webp': scene('parent-child-pov-v1', '행진 거리에서 내 곁에 서서 나를 올려다보며 말하는 아이와 멀어지는 임금의 행렬') },
};

export function roleSceneArt(work, fallback, moment = 'play') {
  if (work?.episode === 'palace-draft-v4' && work.role === 'king') {
    if (moment === 'check') return ensembleArtCatalog.t01b;
    if (moment === 'sent') return turnPlates['tokki-threshold'];
    if (moment === 'waiting') return turnPlates['tokki-court-v1'];
  }
  const mapped = roleScenes[`${work?.episode}/${work?.role}`]?.[fallback.src];
  if (mapped?.moments) return mapped.moments[moment] ?? mapped.moments.play;
  return mapped ?? fallback;
}

// Scene-only mode and class dialogue use the shorter role manuscripts.
// Rebuild their illustration sequence from the same history used by rewind.
function rolePlates(role, node, moment, base, last) {
  const a = ensembleArtCatalog, p = turnPlates;
  switch (role) {
    case 'king':
    case 'minister':
    case 'turtle':
      if (moment === 'sent') return [p['tokki-threshold'], a['tokki-doorway']];
      if (moment === 'waiting') return [p['tokki-court-v1'], a.rabbit];
      return [base, last?.speaker === 'rabbit' ? a.t01b : a.t02b, p['tokki-court-v1']];
    case 'gildong':
      if (base.src === a.mother.src) return [base, p['gildong-mother-listens']];
      return [base, a.h01, a.gildong];
    case 'father': return [base, a.h01, a.gildong];
    case 'mother': return [base, p['gildong-mother-listens'], a.mother];
    case 'brother': return [base, a['gildong-annex']];
    case 'prince-statue':
      if (node === 'returned') return [a['ruby-returned'], a['prince-night-roofs']];
      return [base, a['prince-night-roofs']];
    case 'prince-swallow':
      if (moment === 'delivered') return [a['prince-writer-look'], p['prince-writer-observation-v1']];
      if (node === 'garret') return [base, p['sapphire-roof-v2']];
      return [base, p['prince-pov-v2']];
    case 'prince-mother': return [base, p['seamstress-lamp']];
    case 'prince-mayor': return [base, a['prince-winter']];
    case 'shirt-teacher':
    case 'shirt-changnam':
    case 'shirt-friend': return [base, p['shirt-class-v1'], a.s04];
    case 'emperor-minister':
      if (node === 'report' || node === 'asked-again') return [p['emperor-private-report'], a.king];
      return [base, p['emperor-weavers'], p['emperor-empty-loom']];
    case 'emperor-king': return [base, p['emperor-weavers'], p['emperor-empty-loom']];
    case 'emperor-child':
    case 'emperor-parent': return [base, p['emperor-listening']];
    default: return [base];
  }
}

export function characterTurnIllustration(work, node, end, history) {
  function at(id, moment, last, previous) {
    const base = roleSceneArt(work, work.nodes[id]?.image || work.art, moment);
    if (!last || !base.src) return base;
    const plates = rolePlates(work.role, id, moment, base, last);
    return plates.find(plate => plate.src !== previous?.src) ?? base;
  }
  let before;
  for (const [i, event] of history.entries()) before = at(event.node, event.node, history[i - 1], before);
  const last = history.at(-1);
  const current = at(node, end || node, last, before);
  const previous = work.nodes[node]?.sceneChangeAfterReply && last && last.node !== node
    ? at(last.node, last.node, last, before) : null;
  return { current, previous };
}

export function rabbitTurnIllustration(place, history, base) {
  if (place === 'departure') return turnPlates['tokki-threshold'];
  const actions = history.filter(event => event.place === place);
  if (!actions.length || actions.length % 2 === 0) return base;
  if (place === 'foyer') return turnPlates['tokki-foyer'];
  return actions.at(-1).speaker === 'king' ? turnPlates['tokki-king-ill-v1'] : ensembleArtCatalog.t02b;
}
