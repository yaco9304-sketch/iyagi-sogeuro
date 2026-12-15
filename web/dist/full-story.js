import tokki from './full-story/tokki.js';
import honggildong from './full-story/honggildong.js';
import prince from './full-story/prince.js';
import shirt from './full-story/shirt.js';
import emperor from './full-story/emperor.js';
import { expandedIllustrations } from './full-story-media.js';

export const fullStoryEdition = 'full-story-v1';

function newIllustration(at, file, alt) {
 return { at, src: `assets/full-story/${file}.webp`, alt, width: 1080, height: 720 };
}

export const fullStories = {
 'palace-draft-v4': {
  chapters: tokki, source: '토생전 필사본 · 주요 사건을 따라 현대어로 옮김',
  illustrations: [
   { at: '별주부라는 벼슬을 가진 자라가 나서자', src: 'assets/pov/court-immersive-v4.webp',
     alt: '푸른 용궁에서 용왕이 자라를 내려다본다.', width: 1672, height: 941 },
   { at: '자라는 자기 등에 올라 눈을 감으라고 했습니다', src: 'assets/reading/tokki-shore-v1.webp',
     alt: '파도가 일렁이는 물가에서 토끼와 자라가 마주 본다.', width: 1448, height: 1086,
     motion: 'assets/reactions/tokki-shore-motion.mp4' },
   newIllustration('마침 파리 한 마리가 눈가에 앉았습니다', 'tokki-net-v1', '그물에 걸린 토끼의 눈가에 파리 한 마리가 다가온다.'),
   ...expandedIllustrations['palace-draft-v4'],
  ],
 },
 'honggildong-v3': {
  chapters: honggildong, source: '홍길동전 경판 30장본 · 주요 사건을 따라 현대어로 옮김',
  illustrations: [
   newIllustration('팔도에서 한 명씩, 모두 여덟 명의 길동이', 'honggildong-eight-v1', '왕 앞에 얼굴과 옷차림이 똑같은 길동 여덟 명이 두 줄로 서 있다.'),
   newIllustration('길동은 무리를 거느리고 배를 띄웠습니다', 'honggildong-departure-v1', '벼 포대를 실은 배들이 조선의 물가를 떠나고, 길동이 앞선 배에 서 있다.'),
   newIllustration('길동의 군대는 도성으로 들어왔습니다', 'honggildong-yuldo-v2', '길동이 군사들과 율도국 도성에 들어서고, 주민들은 문 안쪽에서 조심스럽게 바라본다.'),
   ...expandedIllustrations['honggildong-v3'],
  ],
 },
 'happy-prince-v1': {
  chapters: prince, source: '오스카 와일드, The Happy Prince · 1910년 판본을 바탕으로 우리말로 옮김',
  illustrations: [
   { at: '어머니의 골무 옆에 루비를 내려놓았습니다', src: 'assets/scenes/seamstress-table-pov-v6.webp',
     alt: '탁자 위 수놓던 천 곁에 붉은 루비가 놓여 있다. 제비는 창턱에 앉아 있고, 아이는 침대에 누워 있다.', width: 1671, height: 941 },
   newIllustration('제비도 그곳에 있었습니다', 'prince-heart-swallow-v2', '서리 내린 쓰레기 더미 위에 죽은 제비와 두 조각 난 납 심장이 함께 놓여 있다.'),
   ...expandedIllustrations['happy-prince-v1'],
  ],
 },
 'everlasting-shirt-v1': {
  chapters: shirt, source: '방정환, 만년 샤쓰 · 위키문헌 보관본의 표기 일부를 다듬음',
  illustrations: [
   newIllustration('우는 소리만 여기저기서 조용히 들렸다', 'shirt-clothes-sharing-v1', '창남이가 앞서 들려준 옷 나눔 장면. 불이 난 뒤 창남이는 어머니의 말에 따라 이웃에게 옷을 건넨다.'),
   ...expandedIllustrations['everlasting-shirt-v1'],
  ],
 },
 'emperor-clothes-v1': {
  chapters: emperor, source: '한스 크리스티안 안데르센, Keiserens nye Klæder · 덴마크어 보관본을 바탕으로 우리말로 옮김',
  illustrations: [
   { at: '한 사람이 빈 베틀의 한쪽을 가리키며', src: 'assets/scenes/emperor-weavers-first-visit-640.webp',
     alt: '나이 든 직공이 빈 베틀을 가리키고 젊은 직공이 실을 집은 시늉을 한다.', width: 640, height: 640 },
   { at: '임금이 천막 아래로 거리에 나섰습니다', src: 'assets/ensemble/base-procession-640.webp',
     alt: '길 양쪽에 모인 사람들이 천막 아래 지나가는 임금의 행렬을 바라본다.', width: 640, height: 360 },
   ...expandedIllustrations['emperor-clothes-v1'],
  ],
 },
};
