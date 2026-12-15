import { turnLine } from './partner-line.js';
import type { Current, StoryEvent } from '../contracts/ensemble.js';
import type { DialogueExchange } from '../services/dialogue-exchange.js';

function Line({ view, event, program }: { view: Current; event: StoryEvent; program: boolean }) {
  const line = turnLine(view, event, program);
  return <p className="dialogue-line"><strong>{event.role}{!line.speech && ' · 행동'}</strong>{' '}
    <span className="student-text">{line.speech ? `“${line.text}”` : line.text}</span>
  </p>;
}
export function SpokenExchange({ exchange, view, solo }: { exchange: DialogueExchange; view: Current; solo: boolean }) {
  return <div className="spoken-exchange">
    <Line view={view} event={exchange.said} program={solo && exchange.said.actor !== view.seat} />
    {exchange.reply && <Line view={view} event={exchange.reply} program={solo && exchange.reply.actor !== view.seat} />}
  </div>;
}
