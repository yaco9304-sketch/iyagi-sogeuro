import {firstRequestPresentation} from './prince-first-request.js';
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
  if (state.phase === 'n1_reply') return [firstRequestPresentation.acceptance[0]];
  const entry = manuscript.entries.find(item => item.id === entryId(state));
  if (!entry) throw Error(`Missing manuscript: ${state.phase}`);
  const variant = entry.variants.find(item => Object.entries(item.when).every(([key,value]) => state[key] === value));
  return (variant?.beats || entry.beats).map(beat => ({ ...beat, text: beat.text
    .replaceAll('{recipient}', manuscript.placeholders.recipient[state.currentTarget] || '')
    .replaceAll('{egypt_story}', manuscript.placeholders.egypt_story[state.night]) }));
}

export function observationArt(state, beatIndex, view) {
  if (state.eyes === 0) return null;
  if (state.night === 1 && state.ruby === 1 && (
    (state.phase === 'n1_context' && view?.scene === 'swallow') || ['n1_reply', 'acceptance', 'delivery_pending'].includes(state.phase)
  )) return {
    file: 'prince-ruby-before-v5.webp',
    detailLabel: '같은 그림에서 내 칼자루에 남아 있는 루비를 확대한 모습이에요.',
    alt: '왕자의 눈으로 내려다본 금빛 몸과 칼자루의 붉은 루비. 발 앞 받침대에 작은 제비가 앉아 있다.',
    detail: [0.34, 0.24, 0.40, 0.40],
  };
  if (state.phase === 'n1_context' && view?.scene === 'window') return {
    file: 'prince-window-observation-v3.webp',
    detailLabel: '같은 그림에서 어머니와 아이가 있는 창문을 확대한 모습이에요.',
    alt: '높은 곳에서 지붕들 너머로 바라본 창문. 어머니가 바느질하고 아이는 침대에 누워 있다.',
    detail: [0.46, 0.28, 0.21, 0.29],
  };
  const writerAlreadyHelped = state.deliveries.some(delivery => delivery.recipient === 'writer');
  if (!writerAlreadyHelped && beatIndex === 1 && (state.phase === 'n2_context' || (state.phase === 'n3_context' && state.eyes === 2))) return {
    file: 'prince-writer-observation-v1.webp',
    detailLabel: '같은 그림에서 청년이 있는 다락방을 확대한 모습이에요.',
    alt: '지붕들 너머 다락방. 청년은 책상에 엎드려 있고 펜을 놓았다. 꽃은 시들었고 난로에는 불이 없다.',
    detail: [0.28, 0.43, 0.20, 0.27],
  };
  const matchgirlAlreadyHelped = state.deliveries.some(delivery => delivery.recipient === 'matchgirl');
  if (!matchgirlAlreadyHelped && state.phase === 'n3_context' && beatIndex === (state.eyes === 1 ? 1 : 2)) return {
    file: 'prince-matchgirl-observation-v5.webp',
    detailLabel: '같은 그림에서 맨발인 아이와 물가에 떨어진 성냥을 확대한 모습이에요.',
    alt: '높은 곳에서 내려다본 젖은 거리. 맨발인 아이가 얼굴에 손을 대고 서 있고, 발치 물가에 성냥이 떨어져 있다.',
    detail: [0.47, 0.27, 0.50, 0.58],
  };
  if (state.ruby === 0 && view && (state.night > 1 || state.phase === 'return_response')) {
    const away = view.scene === 'away';
    return {
      file: away ? 'prince-ruby-away-v5.webp' : 'prince-ruby-returned-v5.webp',
      detailLabel: '같은 그림에서 루비를 보낸 뒤의 빈 칼자루 장식을 확대한 모습이에요.',
      alt: away
        ? '왕자의 눈으로 내려다본 빈 받침대와 칼자루. 제비는 떠났고 둥근 금 장식 안의 루비는 없다.'
        : '왕자의 눈으로 내려다본 발 앞의 제비. 제비의 부리는 비어 있고 칼자루의 루비도 없다.',
      detail: [0.34, 0.24, 0.40, 0.40],
    };
  }
  return null;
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
export function writingHelp(edition) {
  return edition === 'prince-three-nights-prototype-v2'
    ? '부탁을 다시 생각하기를 누르면 쓰던 글은 지워져요.'
    : '쓴 글은 그대로 남아요. 고를 뜻은 아래에서 선택해요.';
}

export function actionLabel(action, state, edition = 'prince-three-nights-prototype-v3') {
  if (state.phase === 'utterance_preview' && edition !== 'prince-three-nights-prototype-v2') {
    if (action === 'confirm') return '보석을 전해 달라는 뜻으로 말하기';
    if (action === 'change_choice') return '부탁 거두기';
  }
  if (action === 'ask_stay') return '하룻밤만 머물러 달라고 부탁하기';
  if (action === 'finish_request' && state.phase === 'n1_reply') return '부탁을 거두기';
  if (action === 'request') return state.phase === 'n3_request' ? '이곳에 보석을 전해 달라고 하기' : state.night === 1 ? '하룻밤 머물러 달라고 하기' : '하룻밤 더 머물러 달라고 하기';
  if (action === 'continue' && ['return_response','withdraw_response'].includes(state.phase)) return state.night < 3 ? '다음 날 밤' : '그 밤이 지난 뒤';
  if (action === 'continue' && state.phase === 'delivery_pending') return '제비가 돌아오기를 기다리기';
  if (action === 'continue' && state.phase === 'n2_eye_offer') return '제비의 대답 듣기';
  return actionLabels[action];
}
export function readingRelation(page, record) {
  const night = ({'first-request':1,warmth:1,'second-night':2,'words-of-request':2,'third-night':3})[page.id];
  if (page.id === 'stay-or-go' && record.state.closureAction === 'ask_leave_for_egypt' || page.id === 'looking-and-listening' && ['ask_city_report','ask_about_egypt'].includes(record.state.closureAction)) return '내가 한 말과 견주어 읽기';
  if (page.id === 'stay-or-go' && record.state.eyes === 0 && record.state.closureAction === 'ask_city_report') return '내가 들은 제비의 말과 견주어 읽기';
  if (!night) return '원작에서 이어지는 이야기';
  const turn = record.state.history.find(item => item.night === night);
  if (!turn) return '내 체험에서는 이어 가지 않은 밤';
  const recipient = ['seamstress','writer','matchgirl'][night-1];
  return turn.action === 'D' && turn.target === recipient ? '같은 곳에 보석을 보낸 밤 · 말과 전개는 견주어 읽기' : '내 선택과 다르게 이어진 원작의 밤';
}

export function firstReadingPage(record) {
  const targets=['seamstress','writer','matchgirl'];
  const different=record.state.history.find(t=>t.action!=='D'||t.target!==targets[t.night-1]);
  if(different)return [0,2,4][different.night-1];
  if(record.edition==='prince-three-nights-prototype-v4')return 0;
  return ['ask_city_report','ask_about_egypt'].includes(record.state.closureAction)?6:5;
}

export function chosenMeaning(turn) {
  return turn.action === 'D' ? '보석을 전해 달라는 부탁' : turn.action === 'K' ? '보석을 내달라는 부탁 거두기' : '오늘 부탁 마치기';
}

export function readingQuestion(page, record) {
  if (page.id === 'first-request' && record.events.some(event => event.type === 'ask_stay' || event.type === 'request' && record.edition === 'prince-three-nights-prototype-v4')) {
    return record.events.some(event => event.type === 'ask_stay')
      ? '나는 다시 부탁했어요. 거듭 부르는 “제비야”와 제비의 “하룻밤”을 함께 읽으면 두 인물은 서로를 어떻게 대하는 것 같나요?'
      : '나는 부탁을 거두었어요. 거듭 부르는 “제비야”와 제비의 “하룻밤”을 함께 읽으면 두 인물은 서로를 어떻게 대하는 것 같나요?';
  }
  const night=({'first-request':1,warmth:1,'second-night':2,'words-of-request':2,'third-night':3})[page.id];
  const turn=record.state.history.find(t=>t.night===night);
  if(!turn)return page.question;
  if(turn.authored?.trim())return page.id === 'words-of-request'
    ? '원작의 왕자는 “내가 시키는 대로 하렴”이라고 했어요. 내가 쓴 말과 견주면 어떻게 다르게 들리나요?'
    : page.question;
  const action=turn.action==='D'?'나는 보석을 전해 달라고 했어요.':turn.action==='K'?'나는 눈의 보석을 내달라는 부탁을 거두었어요.':'나는 그 밤의 부탁을 마쳤어요.';
  if(page.id==='words-of-request')return `${action} 원작의 “내가 시키는 대로 하렴”과 내 말은 어떻게 다르게 들리나요?`;
  return `${action} ${page.question}`;
}

export function readingOwnWords(page, record, manuscript) {
  if (page.id === 'stay-or-go' && record.state.eyes === 0 && record.state.closureAction === 'ask_city_report') {
    const heard = sceneBeats(manuscript, {...record.state, phase:'closure_blind'}).find(beat=>beat.speaker==='제비');
    return `내가 들은 제비의 말: ${heard.text}`;
  }
  if (['stay-or-go','looking-and-listening'].includes(page.id) && record.state.closureAction) {
    const own = sceneBeats(manuscript, {...record.state, phase:'closure_response'}).find(beat=>beat.speaker==='나의 말');
    return own ? `내가 한 말: ${own.text}` : '';
  }
  const night=({'first-request':1,warmth:1,'second-night':2,'words-of-request':2,'third-night':3})[page.id];
  const turn=record.state.history.find(t=>t.night===night);
  if(!turn)return '';
  if(turn.authored?.trim())return `내가 쓴 말: ${turn.authored}\n이야기에 전한 뜻: ${chosenMeaning(turn)}`;
  if(turn.action==='K' && manuscript) {
    const own = sceneBeats(manuscript, {...record.state, night, currentTarget:turn.target, phase:'withdraw_response', eyes:2-record.state.history.filter(t=>t.night<=night && t.night>1 && t.action==='D').length}).find(beat=>beat.speaker==='나의 말');
    return `내가 한 말: ${own.text}\n내가 고른 행동: ${chosenMeaning(turn)}`;
  }
  if(turn.action==='D'&&night>1)return '내가 전한 말: 제비야, 내 부탁대로 해 주렴.';
  return `내가 고른 행동: ${turn.action==='F'?'오늘 부탁 마치기':turn.action==='K'?'눈의 보석을 내달라는 부탁 거두기':'하룻밤 머물러 달라고 하기'}`;
}
