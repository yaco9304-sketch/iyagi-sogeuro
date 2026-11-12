import { tokkiOrigins } from './tokki-reading-origins.js';
import * as legacy from './tokki-experience-data.js';
import * as grounded from './tokki-experience-data-v5.js';

const { actions } = legacy;
// Saved v4 attempts and the v1 court class replay with v4; new attempts use v5 (the other-medicine branch).
export const legacyVersion = legacy.version, currentVersion = grounded.version;
const editions = { [legacy.version]: legacy, [grounded.version]: grounded };
const edition = attempt => editions[attempt.version] || legacy;
const isGrounded = attempt => attempt.version === grounded.version;

export const speechLimit = 100;
export function validAuthoredSpeech(value) {
  return typeof value === 'string' && value.trim().length > 0 && [...value].length <= speechLimit;
}

export function createExperience(version = currentVersion) {
  return { id: crypto.randomUUID(), version: editions[version] ? version : currentVersion, parentId: null, checkpoint: null,
    state: { place: 'foyer', revision: 0, knowsEscort: false, knowsConcern: false,
      heard: { turtle: [], king: [] }, suspicion: 0, intent: null, agreement: null, history: [], last: null } };
}

export function enterCourt(attempt) {
  if (attempt.state.place !== 'foyer') return attempt;
  const next = structuredClone(attempt);
  next.state.place = 'court'; next.state.revision++;
  next.state.last = { speaker: 'king', origin: tokkiOrigins.premise, text: '“내 병을 고칠 간이 필요하다.” 용왕이 나를 바라본다. 자라도 옆에서 듣고 있다.' };
  next.checkpoint = structuredClone(next.state);
  return next;
}

export function availableActions(attempt) {
  const s = attempt.state;
  if (s.place === 'ended') return [];
  const unused = ids => ids.filter(id => !s.history.some(item => item.action === id));
  if (s.place === 'foyer') return unused(['ask-turtle', 'protest']);
  if (s.suspicion === 2) return unused(['persist', 'clarify', 'stop']);
  if (s.intent === 'liver') return unused(['persist', s.knowsEscort ? 'escort' : 'ask-turtle', 'help', 'stop']);
  if (s.intent === 'medicine') return unused([...(s.knowsConcern ? ['search'] : []), 'claim', 'stop']);
  return unused(['claim', 'help', ...(!s.knowsEscort ? ['ask-turtle'] : [])]);
}

function hear(s, fact, listeners) {
  for (const listener of listeners) if (!s.heard[listener].includes(fact)) s.heard[listener].push(fact);
}

export function applyAction(attempt, actionId, revision = attempt.state.revision, authored) {
  if (revision !== attempt.state.revision || !availableActions(attempt).includes(actionId)) return attempt;
  if (authored !== undefined && !validAuthoredSpeech(authored)) return attempt;
  const next = structuredClone(attempt), s = next.state;
  const meaningDriven = authored !== undefined || s.history.some(item => item.authored);
  const listeners = s.place === 'foyer' ? ['turtle'] : ['king', 'turtle'];
  let speaker = actions[actionId].target === '자라' ? 'turtle' : 'king';
  let text, origin = tokkiOrigins.invented;
  if (actionId === 'ask-turtle') {
    s.knowsEscort = true;
    text = '“내가 등에 태워 줘야 돌아갈 수 있어. 하지만 용왕의 명이 먼저야.” 자라는 용왕 쪽을 바라본다.';
  } else if (actionId === 'protest') {
    hear(s, 'inside', listeners); s.knowsConcern = true;
    text = '“듣지 않는 약만 기다리다 병이 깊어질까 걱정하셔.” 자라는 내 말을 듣고 용왕의 병 이야기를 꺼낸다.';
  } else if (actionId === 'claim') {
    s.intent = 'liver';
    s.suspicion = s.heard.turtle.includes('inside') && !s.heard.turtle.includes('clarified') ? 2 : 1;
    hear(s, 'mountain', listeners);
    speaker = s.suspicion === 2 ? 'turtle' : 'king';
    text = s.suspicion === 2 ? '“아까 내게는 몸 안에 있다고 했잖아!” 자라가 끼어든다. 용왕이 나를 바라본다.' : s.heard.king.includes('other-medicine') ? '“조금 전에는 다른 약을 찾겠다더니, 이제는 간이 산에 있다고? 어떻게 확인할 수 있느냐?” 용왕이 되묻는다.' : '“간이 산에 있다고? 어떻게 확인할 수 있느냐?” 용왕이 되묻는다.';
    if (s.suspicion !== 2 && !s.heard.king.includes('other-medicine')) origin = tokkiOrigins.proof;
  } else if (actionId === 'persist') {
    s.suspicion = 1; s.intent = 'liver';
    hear(s, 'insisted', listeners);
    text = s.heard.turtle.includes('inside') ? '“자라는 다른 말을 들었다는데, 계속 같은 주장이구나. 함께 가서 확인할 수 있겠느냐?” 용왕이 자라를 돌아본다.' : '“그렇다면 자라와 함께 가서 확인할 수 있겠느냐?” 용왕이 자라를 돌아본다.';
    if (!s.heard.turtle.includes('inside')) origin = tokkiOrigins.return;
    s.knowsEscort = true;
  } else if (actionId === 'help') {
    s.intent = 'medicine'; s.knowsConcern = true;
    hear(s, 'other-medicine', listeners);
    text = '“다른 약이라니… 약이 듣는지도 모른 채 기다릴 수는 없다.” 용왕이 말을 멈추고 내 대답을 기다린다.';
    if (isGrounded(attempt)) { text = grounded.medicineReplies.help; origin = grounded.tokkiOrigins.medicine; }
  } else if (actionId === 'escort') {
    s.agreement = 'escort'; origin = tokkiOrigins.return;
    text = '“자라야, 함께 육지로 가서 간을 확인하라.” 자라가 내 곁으로 온다.';
    hear(s, 'escort-offer', listeners);
  } else if (actionId === 'search') {
    if (isGrounded(attempt)) { s.ending = 'refused'; text = grounded.medicineReplies.search; }
    else { s.agreement = 'search'; text = '“약이 듣는지 먼저 확인한다면 알아보거라. 자라도 함께 가라.” 자라가 몸을 돌린다.'; }
    hear(s, 'medicine-check-offer', listeners);
  } else if (actionId === 'clarify') {
    s.suspicion = 1; s.intent = 'medicine'; s.knowsConcern = true;
    hear(s, 'clarified', listeners); hear(s, 'other-medicine', listeners);
    text = isGrounded(attempt) ? grounded.medicineReplies.clarify : '“그렇다면 약이 듣는지 어떻게 확인할지 말해 보아라.” 용왕이 내 말을 기다린다. 자라는 여전히 내 곁에 있다.';
  } else if (actionId === 'stop') {
    text = '“그렇다면 더 확인해 보겠다.” 용왕이 신하들을 돌아본다.';
  }
  if (meaningDriven && actionId === 'claim') {
    text = s.suspicion === 2
      ? '앞서 전한 뜻은 간이 몸 안에 있다는 것이었다. 자라가 두 뜻의 차이를 묻는다. “어느 쪽인지 확인해야겠어.” 용왕이 나를 바라본다.'
      : s.heard.king.includes('other-medicine')
        ? '다른 약을 찾겠다는 뜻에 이어, 간이 산에 있다는 뜻을 전했다. 용왕이 묻는다. “어떻게 확인할 수 있느냐?”'
        : '용왕은 간이 산에 있다는 뜻을 확인하려 한다. “어떻게 확인할 수 있느냐?”';
  } else if (meaningDriven && actionId === 'persist') {
    text = '용왕은 간이 따로 있다는 주장이 이어지자 자라를 돌아본다. “함께 가서 확인할 수 있겠느냐?”';
  }
  s.revision++; s.last = { speaker, text, origin };
  s.history.push({ action: actionId, speech: authored === undefined ? actions[actionId].speech : authored,
    authored: authored !== undefined, gist: actions[actionId].gist, place: attempt.state.place,
    meaningDriven, listeners, response: text, speaker, origin });
  if (s.agreement || s.ending || actionId === 'stop') s.place = 'ended';
  return next;
}

export function outcome(attempt) {
  const id = attempt.state.agreement || attempt.state.ending || 'hold';
  return attempt.state.place === 'ended' ? { id, ...edition(attempt).endings[id] } : null;
}

export function returnCondition(attempt) {
  const s = attempt.state;
  if (s.place === 'ended') return outcome(attempt).condition;
  if (s.suspicion === 2) return s.history.some(item => item.authored) ? '자라는 앞서 전한 뜻과 지금 뜻을 견준다.' : '자라는 내가 앞서 한 말을 꺼냈다.';
  if (s.intent === 'liver') return '용왕은 간이 어디 있는지 확인하려 한다.';
  if (s.intent === 'medicine') return isGrounded(attempt) ? grounded.medicineCondition : '용왕은 약이 듣는지 묻고 있다.';
  return s.knowsEscort ? '자라는 용왕의 명을 기다린다.' : '나를 데려온 자라가 곁에 있다.';
}

export function retryExperience(attempt) {
  if (!outcome(attempt) || !attempt.checkpoint) return attempt;
  return { id: crypto.randomUUID(), version: attempt.version, parentId: attempt.id,
    checkpoint: structuredClone(attempt.checkpoint), state: structuredClone(attempt.checkpoint) };
}

export function comparisonFor(attempt, topic) {
  const history = attempt.state.history;
  if (topic === 'shore') {
    // In v5 the other-medicine proposal no longer sends the rabbit to the shore.
    const promise = history.find(h => (isGrounded(attempt) ? ['escort'] : ['escort', 'search']).includes(h.action));
    return promise
      ? { label: '내가 용궁을 떠나며 한 약속 · 가상', speech: promise.speech, authored: promise.authored, gist: promise.gist, meaningDriven: promise.meaningDriven, context: '내 체험은 육지로 떠나기로 한 데서 멈췄다. 육지에 도착한 뒤의 행동은 아직 하지 않았다.' }
      : { label: '내 장면이 멈춘 곳 · 가상', context: '나는 용궁에 남았다. 육지에서 약속을 지키거나 어기는 장면은 겪지 않았다.' };
  }
  const moment = topic === 'doubt'
    ? history.find(h => h.action === 'claim')
    : [...history].reverse().find(h => ['persist', 'clarify', 'claim', 'help'].includes(h.action));
  if (!moment) return { label: '내 장면에서 · 가상', context: history.some(item => item.authored) ? '이 체험에서는 간을 산에 두었다는 뜻을 행동으로 고르지 않았다. 작품의 토끼와 다른 길을 겪었다.' : '나는 간을 산에 두었다고 말하지 않았다. 작품의 토끼와 다른 길을 겪었다.' };
  return { action: moment.action, label: topic === 'doubt' ? '내 말에 의심이 돌아온 순간 · 가상' : '내가 대응한 말 · 가상', speech: moment.speech, authored: moment.authored, gist: moment.gist, meaningDriven: moment.meaningDriven, response: moment.response, speaker: moment.speaker, origin: moment.origin };
}

export function observe(attempt) {
  const s = attempt.state;
  if (s.suspicion === 2) return '자라가 내 말 사이로 끼어들었다. 용왕은 자라와 나를 번갈아 본다.';
  if (s.heard.king.includes('insisted')) return '내가 말을 이어 가자 용왕이 자라 쪽으로 몸을 돌린다.';
  if (s.intent === 'medicine') return '용왕은 내 대답을 기다린다. 자라는 내 곁에 서 있다.';
  return s.place === 'foyer' ? '자라는 용왕이 있는 쪽을 바라본다.' : '용왕이 몸을 앞으로 기울인다. 자라는 내 곁에 서 있다.';
}

export function turnPrompt(attempt) {
  const s = attempt.state;
  if (s.place === 'ended') return null;
  const last = s.history.at(-1);
  const action = last?.place === s.place ? last.action : null;
  const key = s.place === 'foyer' ? `foyer-${action || 'start'}`
    : !action ? 'court-start'
    : action === 'ask-turtle' ? 'court-ask-turtle'
    : action === 'claim' && s.suspicion === 2 ? 'contradiction' : action;
  const prompts = edition(attempt).turnPrompts;
  return { key, ...prompts[key],
    title: key === 'contradiction' && !last.meaningDriven ? '자라가 내 앞말을 꺼낸다.' : prompts[key].title,
    question: availableActions(attempt).length ? prompts[key].question : null };
}
