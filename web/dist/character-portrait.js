import { hasResponsiveScenes } from './ensemble-picture-editions.js';

// These are questions about two authored actions, never about a child's personality.
// The same seat can be the father in the yard and the mother in the room.
export const characterThreads = {
 'palace-draft-v4': {
  '토끼': [
   ['claim/ask claim/ask-need travel-condition/ask-safety travel-condition/confirm court-presses/swear-ask', '토끼는 곧장 나서기 전에 자라에게 거듭 물었어요. 두 번 다 같은 걱정 때문이었을까요?'],
   ['claim/liver clarify/claim answer/claim-now need-answer/claim evidence-reply/claim court-presses/swear-demand court-presses/swear-ask', '토끼는 용궁에서 간을 두고 왔다는 말을 거듭 꺼냈어요. 두 번째에는 누가 그 말을 믿어 주길 바랐을까요?'],
   ['claim/stop need-answer/boundary evidence-reply/refuse court-presses/hold-out answer/withdraw', '토끼는 용궁의 요구를 그대로 받아들이지 않았어요. 두 번 다 지키고 싶었던 게 무엇일까요?']
  ],
  '자라': [
   ['relay/check relay/separate-evidence evidence-report/both escort/heard turtle-condition/scope turtle-resolve/scope shore-report/saw', '자라는 자기가 확인한 데까지만 말하려 했어요. 그 말을 들은 토끼와 용왕은 어떻게 받아들였을까요?'],
   ['relay/quote evidence-report/quote return-report/full shore-report/heard-quiet shore-report/heard-call', '자라는 토끼에게서 직접 들은 말을 전하려 했어요. 용왕이 꼭 알아야 한다고 본 말은 무엇일까요?']
  ]
 },
 'honggildong-v3': {
  '길동': [
   ['moon/wish gildong-example/name reply/compare gildong-rule-answer/difference', '길동은 집에서 누가 누구를 어떻게 부르는지 거듭 이야기했어요. 길동에게 그 이름은 어떤 뜻이었을까요?'],
   ['mother/keep-word gildong-mother-answer/limit gildong-mother-decision/uncertain', '길동은 어머니 곁에서도 말을 다 꺼내지 않았어요. 무엇이 마음에 걸렸을까요?'],
   ['mother/wish gildong-plan/wish gildong-mother-answer/wish', '길동은 어머니에게 집 밖에서 살고 싶은 마음을 다시 꺼냈어요. 어머니가 어떤 말을 해 주길 바랐을까요?']
  ],
  '아버지': [
   ['father/listen permission/ask permission/safe-ask shelter-reply/hear morning/hear','아버지는 길동에게 직접 물어보거나 말을 더 들어 보았어요. 처음과 나중에 알고 싶었던 게 같았을까요?'],
   ['father/rule father-reason/custom father-listening/limit', '아버지는 집안의 법도를 거듭 입에 올렸어요. 아들을 앞에 두고도 그 말을 놓지 못한 까닭은 무엇일까요?']
  ],
  '어머니': [
   ['mother-quiet/wait mother-detail/space mother-heard/hear mother-reply/hear-plan', '어머니는 길동이 제 이야기를 꺼낼 자리를 내주었어요. 듣고 싶었어도 묻지 않은 말이 있었을까요?']
  ]
 },
 'happy-prince-v1': {
  '왕자': [
   ['ruby-request/request ruby-again/request eye-request/request-tell eye-request/request-ask last-request/request gold/request gold-request/request','왕자는 자기 몸에 있던 것을 다른 사람에게 전해 달라고 했어요. 처음과 나중에 왕자가 내주어야 한 것은 어떻게 달라졌나요?'],
   ['ruby-request/withdraw ruby-again/withdraw ruby-explain/withdraw ruby-scope/withdraw eye-reply/withdraw last-request/keep gold/stop','왕자는 부탁을 거두거나 더 내어 주지 않기로 했어요. 그때마다 무엇을 생각했을까요?']
  ],
  '제비': [
   ['ruby-deliver/deliver eye-answer/deliver eye-final/deliver last-answer/deliver gold-answer/give','제비는 왕자에게 받은 것을 들고 다시 날아갔어요. 날아갈 때마다 제비에게 같은 일이 어려웠을까요?'],
   ['ruby-report/brief ruby-mother-message/brief writer-look/brief writer-return/brief match-look/brief match-return/brief gold-observe/brief gold-return/brief','제비는 돌아와서 본 일을 짧게만 전했어요. 왕자에게 하지 않은 말도 있었을까요?'],
   ['ruby-answer/question travel/ask eye-answer/ask-purpose ruby-next-plan/ask','제비는 바로 대답하지 않고 왕자에게 되물었어요. 어떤 말을 더 듣고 싶었을까요?']
  ]
 },
 'everlasting-shirt-v1': {
  '창남': [
   ['explain/private jacket/private today/keep-between private-detail/later quiet-answer/later next-explain/limit shirt-remainder/limit mother-sight/limit final-disclosure/stop final-disclosure/later', '창남은 언제, 누구에게, 어디까지 말할지 골랐어요. 두 순간에 마음에 걸린 일이 같았을까요?'],
   ['today/mother private-detail/mother next-explain/mother shirt-remainder/mother final-disclosure/mother','창남은 어머니께 셔츠를 드린 일을 다시 말했어요. 그 이야기로 누구에게 어떤 마음을 전하고 싶었을까요?']
  ],
  '선생님': [
   ['shoes/quiet teacher/listen teacher/defer teacher/question participation-response/private teacher-entrusted/between tomorrow/space teacher-boundary/respect last/thanks after-class/keep-quiet', '선생님은 창남이 말할 때와 자리를 살폈어요. 창남에게는 어느 순간이 더 편했을까요?'],
   ['teacher/allow teacher-movement/join teacher-entrusted/pass classroom-reply/invite','선생님은 창남이 친구들과 함께할 길을 찾았어요. 두 행동 중 어느 쪽이 창남에게 더 와닿았을까요?']
  ]
 },
 'emperor-clothes-v1': {
  '신하': [
   ['loom/separate-notes loom-notes/both report/compare question/separate minister-witness/heard minister-public/separate','신하는 본 것과 들은 말을 나누려고 했어요. 말하는 자리가 달라지면 어느 이야기를 꺼내기 어려웠을까요?'],
   ['report/truth question/admit minister-witness/empty public/to-crowd minister-public/correct','신하는 옷감을 보지 못한 일을 입 밖에 냈어요. 두 번 중 어느 때 더 망설였을까요?']
  ],
  '임금': [
   ['king/inspect king/question after-question/inspect king-verification/plan king-verification/inspect king-plan-response/inspect king-pressure/inspect inspection/check inspection-check/witness king-rumor/source','임금은 눈앞의 일을 한 번 더 확인하려 했어요. 내 눈으로 보는 것과 남에게 묻는 일은 어떻게 달랐을까요?'],
   ['king/delay after-question/delay king-verification/hold king-plan-response/hold king-pressure/hold inspection/delay inspection-decision/delay last/pause king-final-word/pause','임금은 서두르지 않고 준비나 걸음을 멈추었어요. 그때마다 무엇을 기다렸을까요?']
  ]
 }
};

const questions = {
 '토끼':'용궁에서와 그 뒤에 토끼가 가장 지키고 싶었던 것은 같았을까요?',
 '자라':'두 순간에 자라는 누구의 말을 더 무겁게 받아들였을까요?',
 '길동':'처음의 길동과 나중의 길동이 바란 것은 어떻게 이어질까요?',
 '아버지':'두 순간에 아버지는 길동에게 어떤 말을 해 주고 싶었을까요?',
 '어머니':'두 순간에 어머니가 길동에게서 듣고 싶었던 말은 무엇일까요?',
 '왕자':'왕자는 누구의 처지를 먼저 떠올렸을까요? 두 선택에서 같은 마음이 느껴지나요?',
 '제비':'두 순간에 제비에게 가장 중요한 일은 같았을까요?',
 '창남':'두 순간에 창남은 다른 사람들이 무엇을 알아주길 바랐을까요?',
 '선생님':'선생님이 창남을 바라보는 마음은 두 순간에 어떻게 달랐을까요?',
 '신하':'신하는 누구에게 무엇을 말할지 정할 때 어떤 점을 생각했을까요?',
 '임금':'임금은 두 순간에 각각 무엇을 믿고 결정을 내렸을까요?'
};

export function characterPortrait(view, choices) {
 if (!hasResponsiveScenes(view.edition) || view.node !== 'end') return null;
 const roles = characterThreads[view.episode];
 if (!roles) return null;
 const own = choices.filter(e=>e.actor===view.seat && roles[e.role]);
 let fallback = null;
 for (const role of new Set(own.map(e=>e.role).reverse())) {
  const acts=own.filter(e=>e.role===role);
  if (acts.length < 2) continue;
  for (const [keys, question] of roles[role]) {
   const allowed=keys.split(' ');
   const pair=acts.filter(e=>allowed.includes(e.node+'/'+e.action));
   if (pair.length>=2) return { role, evidence:[pair[0], pair.at(-1)], question, repeated:true };
  }
  fallback ??= { role, evidence:[acts[0],acts.at(-1)], question:questions[role], repeated:false };
 }
 return fallback;
}
