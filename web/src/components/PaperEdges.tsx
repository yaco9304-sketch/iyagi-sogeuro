import type { CSSProperties } from 'react';

const paperLayers = ['#977c58', '#c8b28e', '#b19a76', '#d1bc98', '#ad9574', '#cdb793',
  '#b7a17d', '#d9c6a5', '#b6a07e', '#deccac', '#b7a483', '#e3d3b8'];

export function PaperEdges() {
  return <div className="paper-edges" aria-hidden="true">
    <span className="paper-boards" />
    <span className="paper-binding" />
    <span className="paper-layer paper-cover" />
    {paperLayers.map((color, index) => {
      const style: CSSProperties & { '--layer-offset': number; '--edge-color': string } = {
        '--layer-offset': .8 - (index + 1) * .8 / (paperLayers.length + 1),
        '--edge-color': color,
      };
      return <span key={color} className="paper-layer" style={style} />;
    })}
    <span className="paper-fore-edges" />
  </div>;
}
