import { echoEdition } from './ensemble-picture-editions.js';

// Sounds belong to a visible place or movement, never to a score or mood.
// Only a confirmed solo action can trigger a request for an audio file.
const cues = {
 'palace-draft-v4': {
  water:'claim/liver claim/ask claim/ask-need claim/stop answer/escort clarify/return relay/check relay/quote relay/question evidence-report/both evidence-report/quote',
  surf:'travel-condition/confirm turtle-condition/scope turtle-condition/mission shore/reveal shore/hear shore/whisper shore/call',
  grass:'shore/leave shore/silent'
 },
 'honggildong-v3': {
  sleeve:'moon/wish moon/ask moon/hurt moon/ask-rule father/listen father/rule father/explain-fear mother/threat mother/ask mother/keep-word mother/relay-father mother-heard/hear gildong-mother-decision/sit',
  threshold:'reply/leave gildong-rule-answer/finish gildong-rule-answer/separate gildong-rule-answer/difference farewell/thanks farewell/wish farewell/worry'
 },
 'happy-prince-v1': {
  flight:'ruby-request/ask ruby-request/request ruby-answer/accept ruby-answer/decline ruby-deliver/deliver farewell-0/leave eye-answer/deliver eye-final/deliver last-answer/deliver gold-answer/give',
  wind:'ruby-request/withdraw eye-request/stop eye-request/ask-travel gold/ask gold/request gold/report-back'
 },
 'everlasting-shirt-v1': {
  wind:'teacher-rethink/hear',
  sleeve:'jacket/propose jacket/tell jacket/private teacher-private/keep-jacket teacher-rethink/revise',
  yard:'participation-step/join teacher-movement/join tomorrow/ask-invite today/invite-line',
  shuffle:'teacher-entrusted/pass participation-response/private teacher/listen teacher-follow/listen tomorrow/space'
 },
 'emperor-clothes-v1': {
  timber:'inspection/check inspection-check/witness minister-witness/empty truth-response/confirm',
  street:'public/to-king public/to-crowd street-listener/follow street-listener/tell-king last/continue king-deadline/march'
 }
};
const byBook = Object.fromEntries(Object.entries(cues).map(([id,groups])=>[id,new Map(
 Object.entries(groups).flatMap(([sound,keys])=>keys.split(' ').map(key=>[key,'story-'+sound]))
)]));
export const sceneSounds = new Set(Object.values(byBook).flatMap(map=>[...map.values()]));

export function sceneSound(before, view, solo) {
 if (!solo || !before?.myTurn || view?.edition!==echoEdition || view.edition!==before.edition ||
     view.episode!==before.episode || view.seat!==before.seat || view.world!==before.world || view.node==='end') return;
 const delta=view.revision-before.revision;
 if (delta!==1 && delta!==2) return;
 const action=view.events.at(-delta);
 if (!action || action.actor!==view.seat || action.id!==before.revision+1 || action.node!==before.node) return;
 const reply=view.events.at(-1);
 if (delta===2 && (reply.private || reply.id!==view.revision || reply.actor===view.seat)) return;
 // A public return can arrive with either of the prince's private thoughts.
 // Play the same wings for both. Never use a hidden turn to choose a sound.
 if (view.episode==='happy-prince-v1' && reply.node==='spring-choice' && reply.action==='return' &&
     !reply.private && view.node==='spring-meeting') return 'story-flight';
 if (action.private) return;
 return byBook[view.episode]?.get(action.node+'/'+action.action);
}
