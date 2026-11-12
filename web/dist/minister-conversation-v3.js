import { ministerReading, ministerOrigins } from './representative-readings.js';

const made = {
  kind: 'new', scene: '신하가 전한 말에 따라 이어지는 보고',
  location: 'Keiserens nye Klæder · 보관 TXT1004–1038행',
  note: '옷이 보이지 않으면 자격이 없다는 주장과 인물들의 걱정은 원작에 있어요. 이 선택 뒤의 물음과 대답은 새로 만든 전개예요. 다른 반응도 가능해요.',
};
const atLoom = {
  kind: 'adapted', scene: '임금의 칭찬을 신하의 솔직한 보고 뒤에 놓은 장면',
  location: 'Keiserens nye Klæder · 보관 TXT1034–1038행',
  note: '“아주 아름답구나”는 원작에서 옮겼어요. 원작에서는 두 신하가 먼저 칭찬해요. 솔직한 보고를 듣고도 임금이 같은 말을 하는 것은 제작진의 해석이에요. 임금이 의심을 털어놓았을 가능성도 있어요.',
};
const reply = text => ({ speaker: 'emperor', text, origin: made });

export function createMinisterConversationV3(legacy, kingReading) {
  const work = structuredClone(legacy);
  work.version = 'minister-conversation-v3';
  work.speakers.emperor = '곁의 임금';
  work.sourceExplanation = '빈 베틀을 본 신하가 직공의 설명을 기억해 보고하는 일은 원작에 있어요. 보고를 작업실 문가에서 하는 것은 각색이에요. 솔직한 보고 뒤에도 임금이 옷을 칭찬하는 전개는 가능한 해석 중 하나이며, 원작에서 일어난 사건은 아니에요. 원작의 임금 속생각은 체험 뒤 읽어요.';

  const choice = id => Object.values(work.nodes).flatMap(node => node.choices).find(item => item.id === id);
  choice('e-detail').sets = { descriptionKnown: true };
  choice('e-detail').reply = { ...choice('e-detail').reply,
    text: '금빛 바탕에 은빛 덩굴무늬입니다. 임금께 이 아름다움을 전해 주십시오.',
    origin: { ...ministerOrigins.description, note: '색과 무늬를 설명하는 사건은 원작에 있어요. 금빛 바탕과 은빛 덩굴무늬라는 이름은 체험을 위해 새로 썼어요.' } };

  const heard = choice('e-report-heard');
  heard.label = '직공에게 들은 말만 전하기';
  heard.speech = '직공들은 아름다운 옷이라고 했습니다.';
  heard.speeches = [{ when: { descriptionKnown: true }, text: '직공들은 금빛 바탕에 은빛 덩굴무늬라고 했습니다.' }];
  heard.reply = reply('아름답다고 했다니, 어떤 빛깔과 무늬더냐? 그대 눈에도 보였느냐?');
  heard.replies = [{ when: { descriptionKnown: true }, ...reply('금빛 바탕에 은빛 덩굴무늬라……. 그대 눈에도 보였느냐?') }];
  work.nodes['asked-again'].observation = '나는 직공에게 들은 말을 전했다. 임금은 내 눈에도 보였는지 묻는다.';
  choice('e-admit').speech = '직공의 말은 들었습니다만, 제 눈에는 옷이 보이지 않았습니다.';
  choice('e-keep').label = '직공의 말을 전했을 뿐이라고 답하기';
  choice('e-keep').speech = '직공에게 들은 말을 전했을 뿐입니다.';
  choice('e-keep').reply = reply('그대가 들은 말은 알겠다. 내가 직접 가서 보겠다.');

  for (const id of ['e-report-seen', 'e-admit']) {
    const item = choice(id);
    item.transition = '임금은 한동안 말이 없다. 내 곁으로 와서 베틀을 들여다본다.';
    item.reply = { speaker: 'emperor', origin: atLoom, text: '오, 아주 아름답구나! 그런데 그대는 보이지 않았다고 했지?' };
    delete item.replies;
    item.next = 'beside-emperor';
  }
  work.nodes['beside-emperor'] = {
    title: '내 말 뒤에 임금의 칭찬이 놓였다.',
    location: '직공들의 작업실 · 임금 곁',
    observation: '임금은 아름답다고 했다. 내 눈에는 여전히 옷감이 보이지 않는다.',
    question: '임금이 다시 묻는다. 나는 어떻게 답할까?',
    choices: [
      { id: 'e-stand', label: '여전히 보이지 않는다고 말하기', speech: '다시 보아도 제 눈에는 옷감이 보이지 않습니다.',
        sets: { finalReport: 'unseen' }, reply: reply('그대 눈에는 여전히 안 보인다는 말이구나…….'), next: 'seen', listeners: ['emperor', 'weaver'] },
      { id: 'e-follow', label: '이제는 보이는 것 같다고 말하기', speech: '다시 보니 보이는 것 같습니다.',
        sets: { finalReport: 'changed' }, reply: reply('아까는 안 보인다고 했지. 지금은 보이는 것이냐?'), next: 'changed', listeners: ['emperor', 'weaver'] },
      { id: 'e-wait', label: '대답을 미루겠다고 말하기', speech: '잠시 더 살펴보고 말씀드리겠습니다.',
        sets: { finalReport: 'waiting' }, reply: reply('그럼 살펴보아라. 아까 한 말은 듣고 있겠다.'), next: 'waiting', listeners: ['emperor', 'weaver'] },
    ],
  };
  work.endings.seen = { title: '임금의 칭찬 곁에 내 말이 남았다.', text: '임금은 옷을 칭찬했고, 나는 보이지 않는다고 말했다. 직공들은 베틀 앞에 있다. 이 뒤에 어떤 말을 하게 될지는 아직 모른다.' };
  work.endings.changed = { title: '서로 다른 내 말이 남았다.', text: '보이지 않는다고 했다가 보이는 것 같다고 말했다. 내 눈앞의 베틀은 그대로다. 임금은 내가 바꾼 말을 들었다.' };
  work.endings.waiting = { title: '대답을 미룬 채 베틀 앞에 있다.', text: '조금 더 보겠다고 말했다. 임금의 칭찬도, 내가 보이지 않는다고 한 말도 사라지지 않았다.' };
  const pages = [...ministerReading.pages, [
    { kind: 'omission', text: '중간 생략 · 그 뒤 다른 관리도 다녀간 다음, 임금이 직접 찾아간 대목이에요.' },
    ...kingReading.pages[0], kingReading.pages[1][0],
  ]];
  work.readings[0] = {
    ...ministerReading, pages,
    title: '신하의 말, 임금의 말',
    time: '원작의 행진 전 · 신하의 방문과 뒤이은 임금의 방문',
    reading: pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n'),
    location: `${ministerReading.location}; 보관 TXT1034–1038행의 임금 방문 발췌`,
    context: `${ministerReading.context} 신하의 방문 뒤 일부를 건너뛰어 임금의 방문도 읽어요.`,
    question: '속생각을 읽고 나니, 두 사람의 칭찬은 어떻게 들리나요?',
    help: '체험에서 나는 임금의 속생각을 들을 수 없었어요. 원작을 읽는 지금은 알아요. 두 사람이 입 밖으로 한 말과 속으로 한 말을 함께 읽어 보세요.',
  };
  return work;
}
