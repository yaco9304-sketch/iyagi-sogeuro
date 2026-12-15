import type { useChoiceClip } from './ChoiceClip.js';
import type { Art, Current } from '../contracts/ensemble.js';

type Spot = { action: string; label: string; x: number; y: number };
export type Picture = { art: string; prompt: string; question: string; points: Spot[]; controls?: 'below'; inStory?: string[] };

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

export function PictureScene({ art, picture, view, disabled, commit, enlarge, cue }: {
  cue: ReturnType<typeof useChoiceClip>;
  art: Art; picture: Picture | null; view: Current; disabled: boolean;
  commit(action: string): void; enlarge(): void;
}) {
  const spots = (picture?.points ?? []).filter(spot => view.choices.some(choice => choice.id === spot.action));
  const places = view.shorePositions;
  // A gesture ending on this illustration belongs behind its touch targets.
  const onCanvas = cue?.frame === art.src;
  const below = picture?.controls === 'below' ||
    (picture?.inStory && !picture.inStory.some(key => art.src.endsWith('/' + key + '.webp')));
  const buttons = spots.map(spot => <button type="button" key={spot.action} data-picture-action={spot.action}
    aria-description={picture?.inStory ? view.choices.find(choice => choice.id === spot.action)?.label : undefined}
    className={below ? undefined : 'picture-spot'} disabled={disabled} onClick={() => commit(spot.action)}
    style={below ? undefined : {left: spot.x + '%', top: spot.y + '%'}}><span>{spot.label}</span></button>);
  return <figure className="picture-stage" data-story-choices={picture?.inStory ? view.node : undefined} aria-label={picture?.prompt ?? art.alt}>
    <div className="picture-field">
      <div className="picture-canvas" style={{ aspectRatio: art.width / art.height, width: `min(100cqw, ${100 * art.width / art.height}cqh)` }}>
        <img data-scene-image src={art.small ?? art.src} srcSet={art.small ? `${art.small} 640w, ${art.src} ${art.width}w` : undefined}
          sizes="50vw" width={art.width} height={art.height} alt={art.alt} />
        {onCanvas && cue?.video}
        {!below && (places && spots.length ? <div className="shore-actions">{buttons}</div> : buttons)}
      </div>
      {!onCanvas && cue?.video}
      <button id="open-scene" className="picture-enlarge" type="button" onClick={enlarge} aria-haspopup="dialog" aria-label="장면 크게 보기">⤢</button>
    </div>
    {below && <div className="scene-discovery-options" role="group" aria-label={picture.question}>{buttons}</div>}
    {places && <ShorePositions places={places} waterOnLeft={art.src.includes('tokki-shore-reply') || art.src.includes('shore-footprints-v18')} />}
  </figure>;
}
