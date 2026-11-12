export { tokkiOrigins } from './tokki-reading-origins.js';
import { source, passages } from './tokki-source.js';

export const version = 'tokki-palace-experience-v4';
export const provenance = source;
export const introduction = {
  title: '토끼가 되어 말을 건네 보자.',
  paragraphs: [
    '용왕은 토끼의 간을 구한다.',
    '토끼가 되어 자라와 용왕에게 할 말을 골라 보자.',
  ],
  rule: '내 말을 들은 상대가 어떻게 답하는지 읽어 보자.',
};
export const sceneArt = {
  journey: { src: 'assets/reading/tokki-turtle-departs-v2.webp', width: 1376, height: 768, alt: '자라가 수궁 문을 나서 바닷속 물길로 헤엄쳐 간다.' },
  illness: { src: 'assets/reading/tokki-king-ill-v1.webp', width: 1672, height: 941, alt: '용왕이 왕좌에 힘없이 기대어 가슴에 손을 얹고 있다.' },
  foyer: { src: 'assets/reading/tokki-foyer-v1.webp', width: 1448, height: 1086, alt: '닫힌 병풍 앞에서 토끼와 자라가 마주 보고 있다. 용왕은 보이지 않는다.' },
  court: { src: 'assets/reading/tokki-court-v1.webp', width: 1448, height: 1086, alt: '높은 자리에 앉은 용왕 앞에 토끼와 자라가 함께 있다.' },
  departure: { src: 'assets/reading/tokki-departure-v1.webp', width: 1448, height: 1086, alt: '바닷물이 보이는 열린 궁궐 문 앞에서 토끼와 자라가 출발을 앞두고 있다.' },
  arrival: { src: 'assets/reading/tokki-rabbit-ride-v2.webp', width: 1672, height: 941, alt: '토끼가 자라의 등에 몸을 낮춰 앉아 바닷속 수궁으로 향한다.' },
  doubt: { src: 'assets/scenes/S03.webp', width: 1168, height: 880, alt: '의자에 앉은 용왕과 그 앞에서 용왕을 올려다보는 토끼.' },
  claim: { src: 'assets/scenes/S01.webp', width: 1168, height: 880, alt: '마루에 앉은 토끼가 멀리 높은 자리에 앉은 용왕을 바라보고 있다.' },
  shore: { src: 'assets/reading/tokki-shore-separation-v1.webp', width: 1672, height: 941, alt: '토끼가 풀숲 쪽으로 뛰며 돌아보고, 자라는 물가에 남아 토끼에게 말을 건넨다.' },
};
export const opening = {
  title: '돌아올 수 있을까?',
  paragraphs: [
    '토끼는 수궁에 가면 돌아오기 어려울까 걱정했다. 자라는 토끼를 안심시키고, 등에 태워 바다를 건넜다.',
    '그런데 수궁에 도착하자 토끼를 잡아들이라는 명이 내려왔다. 용왕 앞에 선 토끼는 용왕이 병을 고치려고 자기 간을 구한다는 것을 알게 되었다.',
  ],
  location: '『토생전』 PDF 16–20쪽 · 제작진 줄거리 요약',
  question: '자라의 등에 탈 때와 지금, 토끼에게 무엇이 달라졌을까?',
};
export const actions = {
  'ask-turtle': { gist: '자라에게 육지로 돌아갈 방법과 조건을 묻는다.', label: '돌아갈 수 있는지 묻기', speech: '자라야, 나를 다시 육지로 데려다줄 수 있어?', target: '자라' },
  protest: { gist: '간은 내 몸 안에 있다고 밝히고, 왜 나를 데려왔는지 따진다.', label: '나를 데려온 까닭 따지기', speech: '간은 내 몸 안에 있어. 왜 나를 데려온 거야?', target: '자라' },
  claim: { gist: '간을 산에 두고 왔으며, 육지에 가야 가져올 수 있다고 주장한다.', label: '간을 산에 두었다고 말하기', speech: '제 간은 산에 두고 왔습니다. 육지에 가야 가져올 수 있습니다.', target: '용왕' },
  persist: { gist: '간을 따로 두었다는 주장을 이어 가며 산에 가서 확인해 보라고 한다.', label: '의심을 받아도 말을 이어 가기', speech: '몸속의 간과 제가 따로 둔 간은 다릅니다. 산에 가서 직접 확인해 보십시오.', target: '용왕' },
  help: { gist: '간 대신 다른 약을 찾아 용왕의 병을 고치겠다고 제안한다.', label: '다른 약을 알아보겠다고 말하기', speech: '간 대신, 산에서 다른 약을 알아보면 어떨까요?', target: '용왕' },
  escort: { gist: '자라와 함께 육지로 가서 간이 있는지 확인하고 가져오겠다고 약속한다.', label: '자라와 간을 확인하고 가져오기로 하기', speech: '자라와 함께 육지로 가서 간을 확인하고 가져오겠습니다.', target: '용왕' },
  search: { gist: '자라와 함께 다른 약을 알아보고, 약이 듣는지 확인한 뒤 가져오겠다고 약속한다.', label: '약을 확인한 뒤 가져오기로 하기', speech: '자라와 함께 약을 알아보고, 약이 듣는지 확인받은 뒤 가져오겠습니다.', target: '용왕' },
  clarify: { gist: '간을 산에 두었다는 주장을 거두고, 간 대신 다른 약을 알아보겠다고 제안한다.', label: '앞말을 거두고 다른 방법 제안하기', speech: '간이 산에 있다는 말은 거두겠습니다. 간을 가져오는 대신 다른 약을 알아보겠습니다.', target: '용왕' },
  stop: { gist: '더 약속하지 않고 지금은 말을 멈춘다.', label: '지금은 말을 멈추기', speech: '지금은 더 약속드릴 수 없습니다.', target: '용왕' },
};
export const endings = {
  escort: { title: '자라가 내 곁으로 다가왔다.', speaker: 'king', text: '“자라야, 함께 육지로 가서 간을 확인하라.” 자라가 나를 돌아본다. 나는 간을 가져오겠다고 약속했다.', condition: '자라와 함께 간을 확인하러 가는 길' },
  search: { title: '다른 약속을 하고 길을 나선다.', speaker: 'turtle', text: '“함께 약을 알아보자. 확인도 받아야 해.” 자라가 길을 나설 채비를 한다. 내가 제안한 약속이 남았다.', condition: '자라와 함께 다른 약을 알아보는 길' },
  hold: { title: '말을 멈추고 용왕을 바라본다.', speaker: 'king', text: '“그렇다면 더 확인해 보겠다.” 용왕은 아직 나를 보내지 않았다. 자라와 나는 용궁에 남았다.', condition: '용궁에서 대화를 멈춘 자리' },
};
export const originalPages = [
  {
    id: 'doubt', title: '용왕은 곧바로 믿었을까?',
    before: '작품의 토끼는 간을 따로 두었다고 말한다. 자라가 그 설명에 반박하고, 용왕도 의심한다.',
    passage: passages.find(p => p.id === 'tokki-doubt'),
    text: '네 말은 아주 교활하구나.',
    after: '용왕의 말을 들은 토끼는 간을 몸 밖에 두었다는 설명을 계속한다.',
    location: 'PDF 21–23쪽 · 앞뒤 맥락은 제작진 요약',
    question: '용왕의 이 말은 토끼에게 어떻게 들렸을까?',
    help: '용왕이 토끼에게 요구한 것과 토끼가 돌아가려는 처지를 함께 살펴봐. 어떤 말이나 행동에서 네 생각이 떠올랐니?',
  },
  {
    id: 'claim', title: '토끼는 말을 이어 간다.',
    before: '용왕은 간을 몸 밖에 둘 수 있느냐고 묻고, 직접 확인하려 한다. 토끼는 물러서지 않고 말한다.',
    passage: passages.find(p => p.id === 'tokki-claim'),
    text: '토끼: “간을 꺼내 두고 다닌다는 증거가 분명합니다.”\n용왕: “너에게 무슨 증거가 있느냐?”',
    blocks: [{ speaker: '토끼', text: '간을 꺼내 두고 다닌다는 증거가 분명합니다.' }, { speaker: '용왕', text: '너에게 무슨 증거가 있느냐?' }],
    after: '의심과 반박이 이어져도 토끼는 간이 육지에 있다고 주장한다. 마침내 용왕은 간을 가져오길 바라며 토끼를 보내기로 한다.',
    location: '대사 PDF 27쪽 오른쪽 첫째·둘째 행 · 제작진 현대어 풀이. 앞뒤 PDF 25–32쪽은 요약',
    question: '이렇게 장담하는 토끼의 말은 너에게 어떻게 느껴지니?',
    help: '“분명합니다”라는 말 뒤에 용왕이 증거를 묻는 까닭을 생각해 봐. 토끼의 사정을 이해하는 것과 그 말을 믿는 것은 다를 수 있어. 어떤 느낌이 들었는지 말해도 좋아. 친구는 다르게 느낄 수도 있어.',
  },
  {
    id: 'shore', title: '육지에 돌아온 토끼',
    before: '토끼는 자라와 함께 육지에 도착한다. 자라는 간을 얻으려 하지만 토끼는 수궁에서 했던 말과 다르게 말한다.',
    passage: null,
    text: '토끼는 몸속의 간을 내주면 죽는다는 뜻으로 말한다. 자라는 다시 부탁하지만 간을 얻지 못하고 수궁으로 돌아간다.',
    after: '',
    location: 'PDF 35–39쪽 · 제작진 줄거리 요약',
    question: '약속을 지키지 않고 살아 돌아온 토끼가 어떻게 보이니?',
    help: '목숨을 지키려던 토끼와 간을 기다리던 자라의 처지를 함께 살펴봐. 처음 생각을 유지해도, 바꾸어도 괜찮아.',
  },
];

export const turnPrompts = {
  'foyer-start': { title: '병풍 밖에서 자라를 만났다.', text: '용왕이 내 간을 구한다는 말을 들은 뒤,\n잠깐 병풍 밖으로 나왔다고 상상해 보자.', question: '자라에게 무슨 말을 할까?' },
  'foyer-ask-turtle': { title: '자라가 돌아갈 조건을 말한다.', question: '자라에게 더 할 말이 있을까?' },
  'foyer-protest': { title: '자라가 용왕의 걱정을 전한다.', question: '자라에게 더 할 말이 있을까?' },
  'court-start': { title: '용왕이 내 간을 원한다.', question: '용왕 앞에서 무슨 말을 할까?' },
  'court-ask-turtle': { title: '자라가 돌아갈 조건을 말한다.', question: '이 말을 듣고, 다음에 무슨 말을 할까?' },
  claim: { title: '용왕이 간을 확인하려 한다.', question: '용왕의 물음을 듣고 무슨 말을 할까?' },
  contradiction: { title: '자라가 앞서 전한 뜻을 묻는다.', question: '자라의 말을 듣고 어떻게 답할까?' },
  persist: { title: '용왕이 함께 확인하자고 한다.', question: '용왕의 제안에 어떻게 답할까?' },
  help: { title: '용왕이 약의 효과를 걱정한다.', question: '용왕의 걱정에 어떻게 답할까?' },
  clarify: { title: '용왕이 약을 확인할 방법을 묻는다.', question: '용왕의 물음에 어떻게 답할까?' },
};
export const sharedClaimHelp = '토끼가 처한 상황과 “분명합니다”라는 말에서 어떤 마음이 느껴지니? 같은 뜻을 고른 내 마음과 견주어 봐. 같아도, 다르게 느껴도 괜찮아.';
