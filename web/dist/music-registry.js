export const commonMusic = Object.freeze({
  title: '74. Blumenlied (Flower Song)_ 꽃노래_국악',
  artist: '한국저작권위원회',
  src: 'assets/music/bookshelf-flower-song.mp3',
  sourcePage: 'https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?wrtSn=13159103&menuNo=200020',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/deed.ko',
  modification: '음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩',
  attribution: '74. Blumenlied (Flower Song)_ 꽃노래_국악 — 한국저작권위원회 · CC BY 4.0 · https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?wrtSn=13159103&menuNo=200020 · 음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩',
});

export const landingMusic = Object.freeze({
  title: 'Amberlight',
  artist: 'Scott Buckley',
  src: 'assets/music/amberlight.mp3',
  startAt: 120.70,
  sourcePage: 'https://www.scottbuckley.com.au/library/amberlight/',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  modification: '원본 무편집',
  attribution: "'Amberlight' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
});

export const workMusic = Object.freeze({
  "honggildong-v3": {
    "title": "국악연주곡_중광지곡_상령산1-2",
    "artist": "한국저작권위원회",
    "src": "assets/music/gildong-sangryeongsan.mp3",
    "sourcePage": "https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?menuNo=200020&wrtSn=13263764",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.ko",
    "modification": "음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩",
    "attribution": "국악연주곡_중광지곡_상령산1-2 — 한국저작권위원회 · CC BY 4.0 · https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?menuNo=200020&wrtSn=13263764 · 음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩"
  },
  "palace-draft-v4": {
    "title": "국악 배경음악 #72",
    "artist": "공유마당",
    "src": "assets/music/tokki-gugak-72.mp3",
    "sourcePage": "https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?menuNo=200020&wrtSn=13379655",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.ko",
    "modification": "음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩",
    "attribution": "국악 배경음악 #72 — 공유마당 · CC BY 4.0 · https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?menuNo=200020&wrtSn=13379655 · 음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩"
  },
  "everlasting-shirt-v1": {
    "title": "국악연주곡_구아리랑 피아노ver.",
    "artist": "한국저작권위원회",
    "src": "assets/music/shirt-gu-arirang.mp3",
    "sourcePage": "https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?menuNo=200196&wrtSn=13263032",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/deed.ko",
    "modification": "음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩",
    "attribution": "국악연주곡_구아리랑 피아노ver. — 한국저작권위원회 · CC BY 4.0 · https://gongu.copyright.or.kr/gongu/wrt/wrt/view.do?menuNo=200196&wrtSn=13263032 · 음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩"
  },
  "happy-prince-v1": {
    "title": "Gymnopedie No. 1",
    "artist": "Kevin MacLeod (recording/arrangement)",
    "src": "assets/music/prince-gymnopedie.mp3",
    "sourcePage": "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "modification": "음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩",
    "attribution": "Gymnopedie No. 1 — Kevin MacLeod (recording/arrangement) · CC BY 4.0 · https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787 · 음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩"
  },
  "emperor-clothes-v1": {
    "title": "Minuet in D",
    "artist": "Marcelo Fernandez (marcelofg55)",
    "src": "assets/music/emperor-minuet.mp3",
    "sourcePage": "https://opengameart.org/content/minuet-in-d",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "modification": "음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩",
    "attribution": "Minuet in D — Marcelo Fernandez (marcelofg55) · CC BY 3.0 · https://opengameart.org/content/minuet-in-d · 음량 조절·시작 0.75초/끝 1.5초 페이드·MP3 재인코딩"
  }
});

export const musicForContext = (context, work) => context === 'landing' ? landingMusic : workMusic[work] || commonMusic;
