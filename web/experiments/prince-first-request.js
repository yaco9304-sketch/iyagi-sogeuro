export function firstRequestView(state, beatIndex, beat, presentation, look) {
  if (presentation === 3 && state.phase === 'n1_context') return firstRequestObservations[look] || firstRequestObservations.swallow;
  if (presentation === 2 || presentation === 3) return beat;
  if (state.phase !== 'n1_context') return null;
  if (beatIndex === 1) return {
    scene: 'window', speaker: '내가 바라보는 곳',
    text: '저 창문 안에 바느질하는 어머니와 누워 있는 아이가 보인다.',
    next: '곁의 제비에게 시선 돌리기',
  };
  return {
    scene: 'swallow',
    speaker: beatIndex === 0 ? '나, 왕자' : beat.speaker,
    text: beat.text,
    next: '저 창문 바라보기',
  };
}

export function rubyTrace(state) {
  return state.ruby === 1
    ? { present: true, text: '내 칼자루에는 아직 루비가 있다.' }
    : { present: false, text: '내 칼자루의 루비를 어머니와 아이에게 보냈다.' };
}

export function isImmersiveScene(state) {
  return state.eyes > 0 && !['reading', 'utterance_preview'].includes(state.phase);
}

// Line numbers refer to evidence/literature/phase37/happy-prince.txt.
export const firstRequestPresentation = {
  context: [
    {scene:'swallow', speaker:'제비', text:'왜 울고 있어? 네 눈물에 내가 흠뻑 젖었잖아.',
      note:'나는 높은 받침대 위에 서 있다. 발이 붙어 있어 움직일 수 없다.',
      next:'제비에게 저 집 이야기하기', kind:'원작 현대어 요약', sourceLines:[565,593,611,614]},
    {scene:'window', speaker:'내가 바라보는 곳',
      text:'저 집에서 어머니가 바느질하고 있다. 열이 나는 아이가 오렌지를 달라며 울지만, 어머니에게는 강물밖에 없다.',
      next:'제비에게 부탁할 말 생각하기', kind:'원작 현대어 요약', sourceLines:[601,614]},
    {scene:'swallow', speaker:'제비에게 이렇게 말할까?',
      text:'저 집의 아이가 아픈데, 어머니는 줄 것이 없대. 내 칼자루의 루비를 어머니에게 가져다주겠니? 나는 움직일 수 없어.',
      kind:'원작 부탁을 짧게 옮긴 대사', sourceLines:[601,614]},
  ],
  acceptance: [
    {scene:'swallow', speaker:'제비', text:'이집트에서 친구들이 나를 기다리고 있어.', kind:'원작 현대어 요약', sourceLines:[617,624]},
    {scene:'swallow', speaker:'내가 다시 한 부탁', text:'하룻밤만 머물며 내 심부름을 해 주겠니? 아이는 몹시 목이 마르고, 어머니는 슬퍼하고 있어.', kind:'원작 현대어 요약', sourceLines:[627,630]},
    {scene:'swallow', speaker:'제비', text:'여기는 몹시 춥지만, 하룻밤 머물며 네 심부름을 해 줄게.', kind:'원작 현대어 요약', sourceLines:[642,645]},
  ],
};

export function firstRequestBeats(state, beats, presentation) {
  if (presentation === 3 && state.night === 1) {
    if (state.phase === 'n1_context') return [firstRequestObservations.swallow];
    if (state.phase === 'n1_reply') return [firstRequestPresentation.acceptance[0]];
    if (state.phase === 'acceptance') return [firstRequestPresentation.acceptance[2]];
  }
  if (![2, 3].includes(presentation) || state.night !== 1) return beats;
  if (state.phase === 'n1_context') return firstRequestPresentation.context;
  if (state.phase === 'acceptance') return firstRequestPresentation.acceptance;
  if (state.phase === 'return_response') return [
    {scene:'away', speaker:'내가 보는 것', text:'제비가 루비를 물고 지붕 너머로 날아갔다. 나는 이 자리에서 돌아오기를 기다린다.',
      next:'제비가 돌아오기를 기다리기', kind:'원작 행동과 제작진 관찰 연결', sourceLines:[651,653]},
    {scene:'swallow', speaker:'내 곁으로 돌아온 제비', text:'제비가 돌아와 내 곁에 앉는다.',
      kind:'원작 행동의 1인칭 옮김', sourceLines:[683,686]},
    ...beats.slice(1),
  ];
  return beats;
}

export const firstRequestObservations = {
  swallow: {scene:'swallow', speaker:'제비', text:'왜 울고 있어? 네 눈물에 내가 흠뻑 젖었잖아.', note:'나는 높은 받침대에 붙어 서 있다. 저 집의 아이에게 도움이 필요하다.', sourceLines:[565,601,614]},
  window: {...firstRequestPresentation.context[1], next:undefined},
  ruby: {scene:'swallow', speaker:'내가 할 수 있는 일', text:'내 칼자루에는 루비가 있다. 하지만 발이 받침대에 붙어 있어, 내가 직접 저 집으로 갈 수는 없다.', sourceLines:[611,614]},
};
