export const commonMusic = Object.freeze({
  title: 'Growing Up',
  artist: 'Scott Buckley',
  src: 'assets/music/growing-up.mp3',
  sourcePage: 'https://www.scottbuckley.com.au/library/growing-up/',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  modification: '원본 무편집',
  attribution: "'Growing Up' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
});

export const landingMusic = Object.freeze({
  title: 'Solstice',
  artist: 'Scott Buckley',
  src: 'assets/music/solstice.mp3',
  sourcePage: 'https://www.scottbuckley.com.au/library/solstice/',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  modification: '원본 무편집',
  attribution: "'Solstice' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
});

export const musicForContext = context => context === 'landing' ? landingMusic : commonMusic;
