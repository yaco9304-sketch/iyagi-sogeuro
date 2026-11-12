export function createMinisterConversationV4(previous) {
  const work = structuredClone(previous);
  work.version = 'minister-conversation-v4';
  work.speakers.emperor = '임금 · 문가에서';
  work.speakers.emperorNear = '임금 · 내 곁에서';
  const portrait = { src: 'assets/portraits/emperor-king-v1.webp', position: 'outside' };
  work.speakerPresentation = { emperor: portrait, emperorNear: portrait };
  const choices = Object.values(work.nodes).flatMap(node => node.choices);
  const choice = id => choices.find(item => item.id === id);
  const reportOrigin = structuredClone(choice('e-keep').reply.origin);
  const reply = text => ({ speaker: 'emperor', text, origin: reportOrigin });

  for (const id of ['e-report-seen', 'e-admit']) {
    const item = choice(id);
    item.reply.speaker = 'emperorNear';
    item.transitions = [
      { when: { praised: true }, text: `직공이 “아까는 훌륭하다고 하셨는데요” 하고 중얼거린다. ${item.transition}` },
      { when: { promised: true }, text: `직공이 “무늬를 전하신다고 하셨는데요” 하고 중얼거린다. ${item.transition}` },
    ];
  }
  for (const item of work.nodes['beside-emperor'].choices) item.reply.speaker = 'emperorNear';
  work.nodes['beside-emperor'].observation = '내 눈에는 여전히 옷감이 보이지 않는다. 어리석거나 일을 감당하지 못하면 안 보인다던 말이 떠오른다.';
  choice('e-follow').reply.text = '그렇지? 그대 눈에도 이제 보이는 게지?';
  choice('e-wait').reply.text = '그럼 살펴보아라. 아까 한 말은 기억해 두겠다.';
  work.endings.changed = { title: '임금이 내 말에 고개를 끄덕인다.', text: '임금은 내 말에 고개를 끄덕인다. 내 눈앞의 베틀은 그대로다. 보이지 않는다고 했던 말도 떠오른다.' };

  const praise = choice('e-report-praise');
  praise.speeches = [{ when: { descriptionKnown: true }, text: '금빛 바탕에 은빛 덩굴무늬가 참으로 훌륭합니다.' }];
  praise.reply = reply('훌륭하다니, 어떤 빛깔과 무늬더냐?');
  praise.replies = [{ when: { descriptionKnown: true }, ...reply('금빛 바탕에 은빛 덩굴무늬라! 그 옷을 내가 입겠구나.') }];
  praise.transition = '';
  praise.transitions = [{ when: { saidUnseen: true }, text: '직공들이 내 칭찬에 고개를 끄덕인다. 아까 보이지 않는다고 했던 내 말이 떠오른다.' }];
  praise.next = 'describe';
  praise.routes = [{ when: { descriptionKnown: true }, next: 'praised' }];
  work.nodes.describe = {
    title: '칭찬 뒤에 빛깔을 묻는다.', location: '작업실 문가 · 보고하는 자리',
    observation: '훌륭하다고 말했지만, 빛깔과 무늬의 이름은 듣지 못했다. 임금이 내 답을 기다린다.',
    question: '내가 아는 만큼 어떻게 답할까?',
    choices: [
      { id: 'e-no-detail', label: '빛깔과 무늬는 듣지 못했다고 말하기', speech: '빛깔과 무늬의 이름은 듣지 못했습니다.',
        reply: reply('이름은 듣지 못했구나. 나는 그대가 직접 본 것을 물은 것이다.'), next: 'unexplained', listeners: ['emperor', 'weaver'] },
      { id: 'e-ask-detail', label: '직공에게 설명을 부탁하기', speech: '직공들에게 빛깔과 무늬를 설명해 달라고 하겠습니다.',
        reply: { ...structuredClone(choice('e-detail').reply), text: '금빛 바탕에 은빛 덩굴무늬입니다, 폐하.' },
        sets: { descriptionKnown: true }, next: 'borrowed', listeners: ['emperor', 'weaver'] },
    ],
  };
  work.endings.unexplained = { title: '칭찬 뒤에 물음이 남았다.', text: '훌륭하다고 보고했지만 빛깔과 무늬는 말하지 못했다. 임금이 내게 직접 살피라고 했던 일이 떠오른다.' };
  work.endings.borrowed = { title: '직공의 말이 내 보고를 잇는다.', text: '직공이 내 곁에서 빛깔과 무늬를 말했다. 임금은 그 말을 듣는다. 내 눈앞에 보이는 것은 아까와 같다.' };
  choice('e-report-heard').reply = reply('직공들은 아름답다고 했구나. 그런데 그대 눈에도 보였느냐?');
  choice('e-keep').reply = reply('빛깔과 무늬까지 들은 것은 아니구나. 내가 직접 보겠다.');
  choice('e-keep').replies = [{ when: { descriptionKnown: true }, ...reply('그대가 들은 말은 알겠다. 내가 직접 보겠다.') }];

  const reading = work.readings[0];
  reading.momentPriority = ['e-report-seen', 'e-admit', ...reading.momentPriority];
  reading.comparePages = { 'e-report-seen': 3, 'e-admit': 3 };
  reading.help = '원작의 임금은 속으로 이렇게 생각했어요. 체험 속 임금의 마음은 정해 두지 않았어요. 내가 들은 말과 견주어 생각해 보세요.';
  reading.reading = reading.pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.kind === 'omission' ? `[제작진 안내: ${p.text}]` : p.text).join('\n\n');
  return work;
}
