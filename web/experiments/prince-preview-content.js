export function entryId(s) {
  switch(s.phase) {
    case 'acceptance': return s.night === 1 ? 'n1_accept' : s.night === 2 ? 'n2_accept' : s.eyes === 1 ? 'n3_accept_one_eye' : 'n3_accept_two_eyes';
    case 'n3_context': return s.eyes === 1 ? 'n3_context_after_delivery' : 'n3_context_after_withdrawal';
    case 'n3_request': return 'n3_selected_request';
    case 'eye_refusal': return s.eyes === 1 ? 'eye_refusal_one' : 'eye_refusal_two';
    case 'utterance_preview': return 'maintain_request';
    case 'return_response': return s.night === 1 ? 'n1_return' : s.night === 2 ? 'n2_return' : `n3_return_${s.currentTarget}`;
    case 'withdraw_response': return s.night === 2 ? 'withdraw_n2' : s.eyes === 1 ? 'withdraw_n3_one' : 'withdraw_n3_two';
    case 'closure_sighted': return s.closureReason;
    case 'closure_blind': return 'blind_stays';
    case 'closure_response': return ({ask_about_egypt:'sighted_ask_egypt',say_goodbye:'sighted_say_goodbye',ask_city_report:'blind_report',ask_leave_for_egypt:'blind_departure_request'})[s.closureAction];
    default: return s.phase;
  }
}
export function sceneBeats(manuscript, state) {
  const entry = manuscript.entries.find(item => item.id === entryId(state));
  if (!entry) throw Error(`Missing manuscript: ${state.phase}`);
  const variant = entry.variants.find(item => Object.entries(item.when).every(([key,value]) => state[key] === value));
  return (variant?.beats || entry.beats).map(beat => ({ ...beat, text: beat.text
    .replaceAll('{recipient}', manuscript.placeholders.recipient[state.currentTarget] || '')
    .replaceAll('{egypt_story}', manuscript.placeholders.egypt_story[state.night]) }));
}
export const actionLabels = {
  request:'하룻밤 더 머물러 달라고 하기', finish_request:'오늘 부탁 마치기',
  target_writer:'청년에게 전해 달라고 하기', target_matchgirl:'아이에게 전해 달라고 하기',
  change_target:'전할 곳 다시 고르기', maintain:'보석을 전해 달라는 부탁 유지하기', withdraw:'눈의 보석을 내달라는 부탁 거두기',
  confirm:'이렇게 말하기', change_choice:'부탁을 다시 생각하기',
  ask_about_egypt:'이집트 이야기를 들려 달라고 하기', say_goodbye:'잘 가라고 인사하기',
  ask_city_report:'도시에서 본 일을 들려 달라고 하기', ask_leave_for_egypt:'이집트로 가라고 말하기', read_original:'작품에서는 어떻게 했을까?',
  continue:'이어서 듣기'
};
export function actionLabel(action, state) {
  if (action === 'request') return state.phase === 'n3_request' ? '이곳에 보석을 전해 달라고 하기' : state.night === 1 ? '하룻밤 머물러 달라고 하기' : '하룻밤 더 머물러 달라고 하기';
  if (action === 'continue' && ['return_response','withdraw_response'].includes(state.phase)) return state.night < 3 ? '다음 날 밤' : '그 밤이 지난 뒤';
  if (action === 'continue' && state.phase === 'delivery_pending') return '제비가 돌아오기를 기다리기';
  if (action === 'continue' && state.phase === 'n2_eye_offer') return '제비의 대답 듣기';
  return actionLabels[action];
}
export function readingRelation(page, record) {
  const night = ({'first-request':1,warmth:1,'second-night':2,'words-of-request':2,'third-night':3})[page.id];
  if (page.id === 'stay-or-go' && record.state.closureAction === 'ask_leave_for_egypt' || page.id === 'looking-and-listening' && ['ask_city_report','ask_about_egypt'].includes(record.state.closureAction)) return '내가 한 말과 견주어 읽기';
  if (!night) return '내 체험 뒤에 이어지는 원작의 이야기';
  const turn = record.state.history.find(item => item.night === night);
  if (!turn) return '내 체험에서는 이어 가지 않은 밤';
  const recipient = ['seamstress','writer','matchgirl'][night-1];
  return turn.action === 'D' && turn.target === recipient ? '같은 곳에 보석을 보낸 밤 · 말과 전개는 견주어 읽기' : '내 선택과 다르게 이어진 원작의 밤';
}

export function firstReadingPage(record) {
  const targets=['seamstress','writer','matchgirl'];
  const different=record.state.history.find(t=>t.action!=='D'||t.target!==targets[t.night-1]);
  if(different)return [0,2,4][different.night-1];
  return ['ask_city_report','ask_about_egypt'].includes(record.state.closureAction)?6:5;
}

export function readingQuestion(page, record) {
  const night=({'first-request':1,warmth:1,'second-night':2,'words-of-request':2,'third-night':3})[page.id];
  const turn=record.state.history.find(t=>t.night===night);
  if(!turn)return page.question;
  const action=turn.action==='D'?'나는 보석을 전해 달라고 했어요.':turn.action==='K'?'나는 눈의 보석을 내달라는 부탁을 거두었어요.':'나는 그 밤의 부탁을 마쳤어요.';
  if(page.id==='words-of-request')return `${action} 원작의 “내가 시키는 대로 하렴”과 내 말은 어떻게 다르게 들리나요?`;
  return `${action} ${page.question}`;
}

export function readingOwnWords(page, record) {
  const night=({'first-request':1,warmth:1,'second-night':2,'words-of-request':2,'third-night':3})[page.id];
  const turn=record.state.history.find(t=>t.night===night);
  if(!turn)return '';
  if(turn.authored)return `내가 쓴 말: ${turn.authored}`;
  if(turn.action==='D'&&night>1)return '내가 전한 말: 제비야, 내 부탁대로 해 주렴.';
  return `내가 고른 행동: ${turn.action==='F'?'오늘 부탁 마치기':turn.action==='K'?'눈의 보석을 내달라는 부탁 거두기':'하룻밤 머물러 달라고 하기'}`;
}
