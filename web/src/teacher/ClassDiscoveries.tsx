import type { parseDiscoveries } from '../contracts/class-discoveries.js';

export function ClassDiscoveries({map}: {map:ReturnType<typeof parseDiscoveries>}) {
  if (!map) return null;
  return <section className="class-discoveries" aria-label="우리 반이 찾은 길">
    <h2>우리 반이 찾은 길</h2><p>함께 찾은 {map.kind === 'route' ? '갈림길' : '결말'} <strong>{map.endings.length} / {map.total}</strong></p>
    <ol aria-label="수업 갈림길 지도">{map.endings.map(e => <li key={e.id}>{e.title}</li>)}
      {Array.from({length:Math.max(0,map.total-map.endings.length)},(_,i) => <li className="unopened-ending" key={i}>아직 펼치지 않은 길</li>)}</ol>
    {map.roles.length > 0 && <p>우리가 맡아 본 인물 · {map.roles.join(', ')}</p>}
  </section>;
}
