import type { Art, Current } from '../contracts/ensemble.js';

type Spot = { action: string; label: string; x: number; y: number };
export type Picture = { art: string; prompt: string; question: string; points: Spot[] };

type Shore = NonNullable<Current['shorePositions']>;
const placeNames = {grass:'풀숲 어귀', sand:'모래밭', water:'물가'} as const;

function ShorePositions({ places, waterOnLeft }: { places: Shore; waterOnLeft: boolean }) {
  const order: (keyof typeof placeNames)[] = waterOnLeft ? ['water','sand','grass'] : ['grass','sand','water'];
  const description = `토끼 · ${placeNames[places.rabbit]}, 자라 · ${placeNames[places.turtle]}`;
  return <figcaption className="shore-positions" aria-live="polite" aria-label={description}>
    {order.map(place => <span className="shore-place" key={place}>
      <span>{placeNames[place]}</span>
      <span className="shore-characters">
        {places.rabbit === place && <strong>토끼</strong>}
        {places.turtle === place && <strong>자라</strong>}
      </span>
    </span>)}
  </figcaption>;
}

export function PictureScene({ art, picture, view, disabled, commit, enlarge }: {
  art: Art; picture: Picture | null; view: Current; disabled: boolean;
  commit(action: string): void; enlarge(): void;
}) {
  const spots = (picture?.points ?? []).filter(spot => view.choices.some(choice => choice.id === spot.action));
  const places = view.shorePositions;
  return <figure className="picture-stage" aria-label={picture?.prompt ?? art.alt}>
    <div className="picture-field">
      <div className="picture-canvas" style={{ aspectRatio: art.width / art.height, width: `min(100cqw, ${100 * art.width / art.height}cqh)` }}>
        <img data-scene-image src={art.small ?? art.src} srcSet={art.small ? `${art.small} 640w, ${art.src} ${art.width}w` : undefined}
          sizes="50vw" width={art.width} height={art.height} alt={art.alt} />
        {spots.map(spot => <button type="button" key={spot.action} className="picture-spot" data-picture-action={spot.action}
          disabled={disabled} onClick={() => commit(spot.action)} style={{left: spot.x + '%', top: spot.y + '%'}}>
          <span>{spot.label}</span>
        </button>)}
      </div>
      <button id="open-scene" className="picture-enlarge" type="button" onClick={enlarge} aria-haspopup="dialog" aria-label="장면 크게 보기">⤢</button>
    </div>
    {places && <ShorePositions places={places} waterOnLeft={art.src.includes('tokki-shore-reply')} />}
  </figure>;
}
