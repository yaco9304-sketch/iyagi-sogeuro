import { array, numeric, object, text } from './common.ts';

export type ObservationTarget = {round:string | number; participant:string; revision:number};
export function observationMarks(value: Record<string,unknown>) {
  return {observationMask:numeric(value.observationMask ?? 0), earlierObservations:array(value.earlierObservations ?? [], item => {
    const entry = object(item);
    return {revision:numeric(entry.revision), mask:numeric(entry.mask)};
  })};
}
export function parseExchange(value: unknown) {
  const e = object(value);
  return { id: text(e.id), title: text(e.title), lines: array(e.lines, value => {
    const line = object(value);
    return { speaker: text(line.speaker), text: text(line.text) };
  }) };
}
export type Exchange = ReturnType<typeof parseExchange>;
export function parseNotice(value: unknown) {
  if (value == null) return null;
  const notice = object(value);
  return {revision: numeric(notice.revision), answered: notice.answered === true};
}
export type FeedbackNotice = NonNullable<ReturnType<typeof parseNotice>>;
export function parseNote(value: unknown) {
  if (value == null) return null;
  const note = object(value);
  return {
    text: text(note.text), revision: numeric(note.revision), writingRevision: numeric(note.writingRevision),
    thoughtIsQuote: note.thoughtIsQuote === true, thought: typeof note.thought === 'string' ? note.thought : '', exchange: note.exchange ? parseExchange(note.exchange) : null,
    responses: array(note.responses ?? [], value => {
      const r = object(value);
      return { feedbackRevision: numeric(r.feedbackRevision), question: text(r.question), quote: text(r.quote), text: text(r.text), keep: r.keep === true };
    }),
  };
}
export type WritingNote = NonNullable<ReturnType<typeof parseNote>>;
type LessonGroup = {number: number; phase: string; players: {id: string; connected: boolean}[]};
export function canRecoverReply(groups: LessonGroup[] | undefined, group: number, participant: string, note: WritingNote | null | undefined) {
  return Boolean((note?.text || note?.responses.length) && groups?.some(g => g.number === group && g.phase === 'closed' && g.players.some(p => p.id === participant && !p.connected)));
}
export type Reply = {requestId: string; round: string; feedbackRevision: number; quote: string; text: string; keep: boolean};
