import type { Board } from '../contracts/ensemble.js';

type BoardMeter = Board['meters'][number];
type PairMeter = { label: string; value: number; min: number; max: number; units?: string[] };

/** Signed change with a real minus sign, e.g. "−1" or "+1". */
export const signed = (change: number) => `${change < 0 ? '−' : '+'}${Math.abs(change)}`;
const spoken = (meter: { label: string; value: number }, change: number) =>
  `${meter.label} ${meter.value}${change ? `, 방금 ${Math.abs(change)} ${change < 0 ? '줄었어요' : '늘었어요'}` : ''}`;

/**
 * Marks for one meter. A meter with `units` names each piece the character can lose, so every slot is drawn
 * and lost ones stay as outlines. A plain count is drawn as tally marks only, so there is no bar to fill.
 * Every mark uses the same ink: no colour says a value is good or bad.
 */
function Marks({ meter, change, motionKey }: { meter: PairMeter; change: number; motionKey: string | undefined }) {
  const slots = meter.units ? meter.max - meter.min : Math.max(meter.value - meter.min, 0);
  const lostFrom = change < 0 ? meter.value - meter.min : -1, gainedFrom = change > 0 ? meter.value - meter.min - change : Infinity;
  return <span className="state-board__marks" aria-hidden="true">
    {Array.from({ length: slots }, (_, index) => {
      const held = index < meter.value - meter.min;
      const moving = motionKey !== undefined && (held ? index >= gainedFrom : index >= lostFrom && index < lostFrom - change);
      return <span key={`${motionKey ?? 'still'}-${index}`} className="state-board__mark" data-held={held} data-moving={moving || undefined}>
        <span className="state-board__pip" />
        {meter.units ? <span className="state-board__unit">{meter.units[index]}</span> : null}
      </span>;
    })}
  </span>;
}

function MeterRow({ meter, motionKey, includeKey = true }: { meter: BoardMeter; motionKey: string | undefined; includeKey?: boolean }) {
  const change = motionKey === undefined ? 0 : meter.change;
  return <div className="state-board__meter" data-meter={includeKey ? meter.key : undefined} role="group" aria-label={spoken(meter, change)}>
    <div className="state-board__meter-head">
      <span className="state-board__label">{meter.label}</span>
      <span className="state-board__value" aria-hidden="true">{meter.value}</span>
      {change ? <span key={motionKey} className="state-board__change" aria-hidden="true">{signed(change)}</span> : null}
    </div>
    <Marks meter={meter} change={change} motionKey={motionKey} />
    <p className="state-board__meaning">{meter.meaning}</p>
  </div>;
}

/**
 * The shared state board (ensemble-v5): what a choice has cost the characters so far, and up to three
 * facts both characters can see. Pass `motionKey` (the world revision) to show the latest change.
 * `compact` keeps only the meters in view (for the decision step, where the choices must stay on screen)
 * and folds the meanings and facts away.
 * `folded` collapses the entire board to a single neutral summary line (for reading turns so story prose
 * comes first) while keeping meter values and changes visible and expandable on demand.
 */
export function StateBoard({ board, motionKey, title = '지금 상황', compact = false, folded = false }: { board: Board | null; motionKey?: string | undefined; title?: string; compact?: boolean; folded?: boolean }) {
  if (!board || (!board.meters.length && !board.facts.length)) return null;
  const changes = board.meters.filter(meter => meter.change).map(meter => spoken(meter, meter.change));
  const changedFacts = board.facts.filter(fact => fact.changed).map(fact => `${fact.label}: ${fact.text}`);
  const meanings = board.meters.map(meter => <p key={meter.key}><strong>{meter.label}</strong> {meter.meaning}</p>);
  const facts = board.facts.length ? <dl className="state-board__facts">{board.facts.map(fact =>
    <div key={motionKey === undefined ? fact.label : `${motionKey}-${fact.label}`} className="state-board__fact" data-changed={(motionKey !== undefined && fact.changed) || undefined}>
      <dt>{fact.label}</dt><dd>{fact.text}</dd>
    </div>)}</dl> : null;
  if (folded) {
    return <section className="state-board state-board--folded" aria-labelledby="state-board-title" data-state-board="folded">
      <h2 id="state-board-title" className="state-board__title">{title}</h2>
      <details className="state-board__fold">
        <summary className="state-board__fold-summary">
          <span className="state-board__fold-label">{title}</span>
          {board.meters.length ? <span className="state-board__fold-chips">{board.meters.map(meter => {
            const change = motionKey === undefined ? 0 : meter.change;
            return <span key={meter.key} className="state-board__chip" data-meter={meter.key} aria-label={spoken(meter, change)}>
              <span className="state-board__label">{meter.label}</span>
              <span className="state-board__value" aria-hidden="true">{meter.value}</span>
              {change ? <span key={motionKey} className="state-board__change" aria-hidden="true">{signed(change)}</span> : null}
            </span>;
          })}</span> : null}
        </summary>
        <div className="state-board__fold-body">
          {board.meters.length ? <div className="state-board__meters">{board.meters.map(meter => <MeterRow key={meter.key} meter={meter} motionKey={motionKey} includeKey={false} />)}</div> : null}
          {facts}
        </div>
      </details>
      {motionKey !== undefined ? <p className="state-board__live" aria-live="polite">{[...changes, ...changedFacts].length ? `방금 바뀐 것: ${[...changes, ...changedFacts].join(', ')}` : ''}</p> : null}
    </section>;
  }
  return <section className={compact ? 'state-board state-board--compact' : 'state-board'} aria-labelledby="state-board-title" data-state-board={compact ? 'compact' : 'full'}>
    <h2 id="state-board-title" className="state-board__title">{title}</h2>
    {board.meters.length ? <div className="state-board__meters">{board.meters.map(meter => <MeterRow key={meter.key} meter={meter} motionKey={motionKey} />)}</div> : null}
    {compact ? <details className="state-board__more"><summary>지금 상황 자세히</summary>{meanings}{facts}</details> : <>
      {board.meters.length ? <details className="state-board__about"><summary>수치의 뜻</summary>{meanings}</details> : null}
      {facts}
    </>}
    {motionKey !== undefined ? <p className="state-board__live" aria-live="polite">{[...changes, ...changedFacts].length ? `방금 바뀐 것: ${[...changes, ...changedFacts].join(', ')}` : ''}</p> : null}
  </section>;
}

/** Short, neutral one-line change note for reading turns when state just shifted. */
export function StateChangeNote({ board, motionKey }: { board: Board | null; motionKey?: string | undefined }) {
  if (!board || motionKey === undefined) return null;
  const parts = [
    ...board.meters.filter(meter => meter.change).map(meter => `${meter.label} ${meter.value} (${signed(meter.change)})`),
    ...board.facts.filter(fact => fact.changed).map(fact => `${fact.label}: ${fact.text}`),
  ];
  if (!parts.length) return null;
  return <p key={motionKey} className="state-change-note" data-state-change-note>{parts.join(' · ')}</p>;
}

/** Compact meters for comparing two pairs' endings side by side. */
export function PairMeters({ meters }: { meters: PairMeter[] }) {
  if (!meters.length) return null;
  return <ul className="state-board__pair">{meters.map(meter => <li key={meter.label} aria-label={`${meter.label} ${meter.value}`}>
    <span className="state-board__label">{meter.label}</span>
    <Marks meter={meter} change={0} motionKey={undefined} />
    <span className="state-board__value" aria-hidden="true">{meter.value}</span>
  </li>)}</ul>;
}
