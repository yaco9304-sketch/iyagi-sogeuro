// Use only the events this reader actually saw. An action can stand alone.
import { dialogueScene } from './ensemble-content-v13.js';
import { performedLine } from './ensemble-performed-lines.js';

export function recalledEvents(episode, edition, events, choice) {
 if (choice.private) return [choice];
 const beside = offset => events.find(e => e.id === choice.id + offset && !e.private && e.actor !== choice.actor && e.scene === choice.scene);
 const before = beside(-1), after = beside(1);
 if (before && (choice.node === dialogueScene(episode, edition)?.replyNode || !after)) return [before, choice];
 return after ? [choice, after] : [choice];
}
export function choiceExchange(episode, edition, events, choice, title, soloSeat = -1) {
 return {id: 'event-' + choice.id, title, lines: recalledEvents(episode, edition, events, choice).map(e => ({
  speaker: e.role, text: performedLine(episode, edition, e, soloSeat >= 0 && e.actor !== soloSeat, events).text
 }))};
}
export function quoteFragments(text) {
 return (text.match(/[^.!?。！？…,，\n]+[.!?。！？…,，]*/gu) ?? [text]).map(s => s.trim()).filter(Boolean);
}
export function containsQuote(exchange, quote) {
 return typeof quote === 'string' && Boolean(quote.trim()) && Boolean(exchange?.lines.some(line => line.text.includes(quote)));
}
