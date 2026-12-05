import type { Current, StoryEvent } from '../contracts/ensemble.js';
import type { DialogueExchange } from '../services/dialogue-exchange.js';

function Line({ event, program }: { event: StoryEvent; program: boolean }) {
  const speech = event.speech;
  return <p className="dialogue-line"><strong>{program ? '프로그램의 ' : ''}{event.role}</strong>{' '}
    <span className="student-text">{speech ? `“${speech}”` : event.label}</span>
  </p>;
}
export function SpokenExchange({ exchange, view, solo }: { exchange: DialogueExchange; view: Current; solo: boolean }) {
  return <div className="spoken-exchange">
    <Line event={exchange.said} program={solo && exchange.said.actor !== view.seat} />
    {exchange.reply && <Line event={exchange.reply} program={solo && exchange.reply.actor !== view.seat} />}
  </div>;
}
