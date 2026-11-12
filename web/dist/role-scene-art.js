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
  const mapped = roleScenes[`${work?.episode}/${work?.role}`]?.[fallback.src];
  if (mapped?.moments) return mapped.moments[moment] ?? mapped.moments.play;
  return mapped ?? fallback;
}
