import { outcome, turnPrompt } from './tokki-experience-engine.js';

export function splitLine(text) {
  const match = text.match(/^([^“”]*)“([^“”]*)”([^“”]*)$/s);
  return match ? { before: match[1], quote: `“${match[2]}”`, after: match[3] }
    : { before: text, quote: '', after: '' };
}

export function stageFor(attempt, page) {
  const s = attempt.state, ending = page === 'ending' ? outcome(attempt) : null;
  const prompt = ending ? null : turnPrompt(attempt);
  const departure = ending?.id === 'search';
  const place = departure ? 'departure' : s.place === 'foyer' ? 'foyer' : 'court';
  const text = ending?.text || s.last?.text || prompt.text;
  const line = splitLine(text);
  const speaker = line.quote ? ending?.speaker || s.last?.speaker : null;
  const last = s.history.at(-1);
  const mine = last && (s.place === 'ended' || last.place === s.place) ? last : null;
  return {
    key: `${attempt.id}:${s.revision}:${page}`, place,
    background: place === 'court' ? 'assets/pov/court-immersive-v4.webp' : 'assets/pov/foyer-immersive-v3.webp',
    figures: place === 'court' ? ['turtle', 'king'] : ['turtle'],
    label: place === 'court' ? '내 앞에서 지친 용왕이 손을 내밀며 말하고, 옆의 자라는 용왕을 살피고 있다.' : '닫힌 병풍 앞에서 자라가 내 쪽으로 다가와 말을 건네고 있다.',
    location: place === 'foyer' ? '병풍 밖 · 자라만 듣고 있다' : departure ? '떠나기 전 · 자라와 출발을 준비한다' : ending ? '용왕 앞 · 자라가 내 곁에 있다' : '용왕 앞 · 용왕과 자라가 함께 듣고 있다',
    title: ending?.title || prompt.title, speaker, line,
    beforeLabel: s.place === 'foyer' && !last ? '상상해 볼 장면' : '이어진 상황', afterLabel: ending ? '이어진 상황' : '내 눈앞에서',
    mine, mineLabel: mine ? `${ending ? '용왕 앞에서' : '방금'} ${mine.authored ? '내가 쓴 말' : '내가 한 말'}` : '',
    meaningDriven: Boolean(mine?.meaningDriven), condition: ending?.condition,
  };
}
