import { newLocalId } from './local-id.js';
import { speechLimit, validAuthoredSpeech } from './tokki-experience-engine.js';

export { speechLimit, validAuthoredSpeech };

export function createCharacterAttempt(work) {
  const state = { node: work.start, place: 'encounter', history: [], facts: {}, last: null, end: null, revision: 0 };
  return { id: newLocalId(), version: work.version, episode: work.episode, role: work.role,
    parentId: null, checkpoint: structuredClone(state), state };
}

export function characterChoices(work, attempt) {
  if (attempt.state.place === 'ended') return [];
  return work.nodes[attempt.state.node].choices.map(choice => {
    const matching = variants => variants?.find(item => Object.entries(item.when).every(([key, value]) => attempt.state.facts[key] === value));
    const speech = matching(choice.speeches), transition = matching(choice.transitions), route = matching(choice.routes);
    return speech || transition || route ? { ...choice,
      ...(speech ? { speech: speech.text } : {}), ...(transition ? { transition: transition.text } : {}), ...(route ? { next: route.next } : {}),
    } : choice;
  });
}

export function speakAsCharacter(work, attempt, id, authored, revision = attempt.state.revision) {
  if (attempt.version !== work.version || revision !== attempt.state.revision
      || (authored !== undefined && !validAuthoredSpeech(authored))) return attempt;
  const choice = characterChoices(work, attempt).find(item => item.id === id);
  if (!choice || (choice.kind === 'action' && authored !== undefined)) return attempt;
  const prior = [...attempt.state.history].reverse().find(item => choice.after?.[item.action]);
  const conditional = choice.replies?.find(item => Object.entries(item.when).every(([key, value]) => attempt.state.facts[key] === value));
  const reply = conditional || (prior ? choice.after[prior.action] : choice.reply);
  const next = structuredClone(attempt);
  Object.assign(next.state.facts, choice.sets);
  next.state.history.push({ node: attempt.state.node, action: id,
    ...(choice.kind === 'action' ? { kind: 'action' } : {}),
    speech: authored === undefined ? choice.speech : authored, gist: choice.gist || choice.label,
    authored: authored !== undefined, meaningDriven: authored !== undefined || attempt.state.history.some(item => item.authored),
    speaker: reply.speaker, response: reply.text, ...(reply.origin ? { origin: structuredClone(reply.origin) } : {}), transition: choice.transition || '', listeners: choice.listeners || [reply.speaker], facts: structuredClone(next.state.facts), place: 'encounter' });
  next.state.last = { speaker: reply.speaker, text: reply.text, ...(reply.origin ? { origin: structuredClone(reply.origin) } : {}), transition: choice.transition || '' };
  next.state.revision++;
  if (Object.hasOwn(work.endings, choice.next)) {
    next.state.end = choice.next;
    next.state.place = 'ended';
  } else next.state.node = choice.next;
  return next;
}

export function characterResult(work, attempt) {
  return attempt.state.place === 'ended' ? work.endings[attempt.state.end] : null;
}

export const retryExchangeRead = attempt => Number.isInteger(attempt.retryFrom) && attempt.state.history.length > attempt.retryFrom;

export function retryCharacter(work, attempt, chosenIndex) {
  const index = chosenIndex ?? 0;
  if ((!characterResult(work, attempt) && !retryExchangeRead(attempt)) || !Number.isInteger(index) || index < 0 || index >= attempt.state.history.length) return attempt;
  let next = createCharacterAttempt(work);
  for (const item of attempt.state.history.slice(0, index)) {
    const replay = speakAsCharacter(work, next, item.action, item.authored ? item.speech : undefined);
    if (replay === next) return attempt;
    next = replay;
  }
  return { ...next, parentId: attempt.id, ...(chosenIndex === undefined ? {} : { retryFrom: index }) };
}

export function characterMoment(work, attempt, passageId) {
  const reading = work.readings.find(item => item.passage === passageId);
  if (reading.momentPriority) {
    for (const action of reading.momentPriority) {
      const moment = attempt.state.history.find(item => item.action === action);
      if (moment) return moment;
    }
    return null;
  }
  return [...attempt.state.history].reverse().find(item => reading.actions.includes(item.action)) || null;
}
