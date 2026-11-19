import { supportsEnsembleEvidence } from './ensemble-content.js';

// Each entry depicts the committed public action only, never the next response.
const base = "assets/reactions/";
const question = {
  id: "swallow-question-ruby-v2",
  src: base + "swallow-question-ruby-v2.mp4",
  poster: base + "swallow-question-ruby-v2.webp",
  captions: base + "swallow-question-ruby-v2.vtt",
  width: 1280,
  height: 720,
  description:
    "제비가 고개를 기울이고 부리를 움직여 물은 뒤, 왕자의 답을 기다린다.",
};
export const reactionVideos = {
  "happy-prince-v1/ruby-answer/question": question,
  "happy-prince-v1/travel/ask": question,
};
export function reactionVideoForEvent(view, event) {
  if (
    !view ||
    view.episode !== "happy-prince-v1" ||
    !supportsEnsembleEvidence(view.edition)
  )
    return null;
  if (!event || event.actor === view.seat || event.private) return null;
  const clip = reactionVideos[`${view.episode}/${event.node}/${event.action}`];
  return clip
    ? {
        ...clip,
        event,
        key: `${view.episode}/${view.seat}/${event.id}/${clip.id}`,
      }
    : null;
}
