import { dialogueScene } from './ensemble-content-v13.js';
import { sceneLine } from './prince-scene-lines.js';
import { supportsEnsembleEvidence } from './ensemble-content.js';

// Each entry depicts the committed public action only, never the next response.
const base = "assets/reactions/";
const reaction = (id, description, { width = 1280, height = 720 } = {}) => ({
  id,
  src: base + id + ".mp4",
  poster: base + id + ".webp",
  captions: base + id + ".vtt",
  width,
  height,
  description,
});
const question = reaction(
  "swallow-question-ruby-v2",
  "제비가 고개를 기울이고 부리를 움직여 물은 뒤, 왕자의 답을 기다린다.",
);
const accept = reaction(
  "swallow-accept-ruby-v2",
  "제비가 돌턱에 앉은 채 고개를 돌려 정면을 본다.",
);
const refuse = reaction(
  "swallow-refuse-ruby-v2",
  "제비가 고개를 돌려 지붕 너머 도시를 바라본다.",
);
const sapphire = reaction(
  "sapphire-roof-v2",
  "제비가 밤하늘을 가로질러 날아가 지붕의 작은 틈 옆에 내려앉는다.",
);
const rubyDeparture = reaction(
  "ruby-departure-v1",
  "제비가 루비를 물고 왕자 곁을 떠나 지붕 위로 날아간다.",
);
const rubyRequest = reaction(
  "prince-ruby-request-v1",
  "왕자의 칼자루에 박힌 붉은 루비가 가까이 보인다.",
  { width: 1080, height: 720 },
);
const lastSapphireRequest = reaction(
  "last-sapphire-request-v1",
  "왕자의 한쪽 눈에 박힌 푸른 보석이 가까이 보인다.",
);
const firstSapphireRequest = reaction(
  "first-sapphire-request-v1",
  "왕자의 두 눈에 박힌 푸른 보석이 가까이 보인다.",
);
const goldLeafRequest = reaction(
  "gold-leaf-request-v2",
  "왕자 동상의 금빛 어깨가 점점 가까이 보인다.",
);
const unaskedDeparture = reaction(
  "swallow-leave-empty-v1",
  "제비가 돌턱에서 날아올라 지붕 너머로 멀어진다.",
);
const unaskedRest = reaction(
  "swallow-rest-ledge-v1",
  "제비가 돌턱에서 날개를 접고 몸을 낮춰 쉰다.",
);
export const reactionVideos = {
  "happy-prince-v1/ruby-request/request": rubyRequest,
  "happy-prince-v1/ruby-again/request": rubyRequest,
  "happy-prince-v1/ruby-answer/question": question,
  "happy-prince-v1/travel/ask": question,
  "happy-prince-v1/ruby-next-plan/ask": question,
  "happy-prince-v1/eye-answer/ask-purpose": question,
  "happy-prince-v1/ruby-answer/accept": accept,
  "happy-prince-v1/ruby-reanswer/accept": accept,
  "happy-prince-v1/ruby-scope-answer/accept": accept,
  "happy-prince-v1/ruby-answer/decline": refuse,
  "happy-prince-v1/ruby-reanswer/decline": refuse,
  "happy-prince-v1/ruby-scope-answer/decline": refuse,
  "happy-prince-v1/ruby-alternative/leave": refuse,
  "happy-prince-v1/ruby-deliver/deliver": rubyDeparture,
  "happy-prince-v1/ruby-no-request/leave": unaskedDeparture,
  "happy-prince-v1/ruby-no-request/rest": unaskedRest,
  "happy-prince-v1/eye-answer/deliver": sapphire,
  "happy-prince-v1/eye-request/request": firstSapphireRequest,
  "happy-prince-v1/eye-reply/ask": firstSapphireRequest,
  "happy-prince-v1/eye-final/deliver": sapphire,
  "happy-prince-v1/last-request/request": lastSapphireRequest,
  "happy-prince-v1/gold/request": goldLeafRequest,
  "happy-prince-v1/gold/report-back": goldLeafRequest,
  "happy-prince-v1/gold-request/request": goldLeafRequest,
};
export function reactionVideoForEvent(view, event) {
  if (
    !view ||
    view.episode !== "happy-prince-v1" ||
    !supportsEnsembleEvidence(view.edition)
  )
    return null;
  if (!event || event.actor === view.seat || event.private) return null;
  const fork = dialogueScene(view.episode, view.edition);
  const action = fork?.node === event.node && fork.lines.some(line => line.id === event.action) ? fork.action : event.action;
  const clip = reactionVideos[`${view.episode}/${event.node}/${action}`];
  return clip
    ? {
        ...clip,
        event,
        line: sceneLine(view.episode, event, view.edition),
        key: `${view.episode}/${view.seat}/${event.id}/${clip.id}`,
      }
    : null;
}
