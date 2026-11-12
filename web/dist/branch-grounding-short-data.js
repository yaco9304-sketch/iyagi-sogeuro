import { gildongSourceNote } from './gildong-reading.js';
import { additionalSceneArt } from './scene-art-assets.js';

// Phase K step B: one-turn manuscripts for the brother and the mayor. The shared short scenes stay for saved rooms,
// friend rooms and the remaining short activities. Grounding table:
// output/development/revision-2026-11-07/phase-k-branch-grounding/implementation-b/claude/grounding.json
const made = { kind: 'new', note: '원작에 없는 대화예요. 원작 인물의 처지와 말을 바탕으로 새로 만들었어요.' };
const adapted = (scene, location) => ({ kind: 'adapted', scene, location, note: '원작의 말과 상황을 짧게 바꾸어 이 대화에 놓았어요.' });
const say = (speaker, text, origin = made) => ({ speaker, text, origin: { ...origin } });
const n = text => ({ kind: 'narration', text });
const s = (speaker, text) => ({ kind: 'speech', speaker, text });
const reading = value => ({ readingLabel: '제작진 현대어 옮김', ...value, momentPriority: value.actions,
  reading: value.pages.flat().map(p => p.kind === 'speech' ? `${p.speaker}: “${p.text}”` : p.text).join('\n\n') });

// 30장 경판본 1166–1181: the father falls ill with worry; the mother and the elder son 인형 do not know what to do,
// and in tears agree to Chonan's scheme "for the country, for the father, for the family".
const brotherIds = ['bg-with', 'bg-endure'];
export const brotherReading = reading({
  id: 'brother-family-first', passage: 'brother-family-first', title: '집안을 앞세운 형',
  context: '원작에서 형 인형은 길동과 따로 이야기하지 않아요. 아버지가 근심으로 병이 난 뒤, 집안 사람들이 길동의 일을 어떻게 처리할지 정하는 대목이에요.',
  location: '30장 경판본, “심ᄉᆡ ᄌᆞ연 산난ᄒᆞ여”부터 “너의 계교ᄃᆡ로 ᄒᆡᆼ혀라”까지 (보관 전사본 1166~1181행)',
  time: '원작에서 · 길동이 집을 떠나기 전', comparePage: 1,
  pages: [
    [n('아버지는 길동의 일로 마음이 어지러워 밤마다 잠을 이루지 못하다가 병이 났다. 부인과 맏아들 인형은 크게 근심했지만 어찌해야 할지 몰랐다.')],
    [n('줄거리 요약: 아버지의 첩 초란이 와서, 길동을 없애야 아버지의 병이 낫고 집안도 지킬 수 있다고 말했다. 부인은 차마 그럴 수 없다고 했지만, 초란은 사람을 시켜 몰래 해치자고 거듭 말했다.'),
      n('부인과 인형은 눈물을 흘리며 말했다.'),
      s('부인과 인형', '이는 차마 못 할 일이지만, 첫째는 나라를 위하고, 둘째는 아버지를 위하고, 셋째는 집안을 지키기 위함이다. 너의 꾀대로 하여라.')],
  ],
  question: '집안을 앞세운 형의 말과 체험에서 내가 길동에게 한 말을 함께 읽으면 어떤 생각이 드나요?',
  actions: brotherIds,
  help: '원작의 형은 길동과 직접 이야기하지 않아요. 형이 눈물을 흘리며 한 말과 그 까닭은 작품이 보여 줘요. 내 체험은 형이 길동에게 말을 건넨 가상 장면이에요. 형의 말에 동의해야 하는 것은 아니에요.',
});

export const brotherGroundedWork = {
  episode: 'honggildong-v3', role: 'brother', roleName: '형', version: 'brother-grounded-conversation-v1',
  title: '떠나려는 길동에게', location: '아버지가 병중인 집', start: 'start', flexibleMeaning: true,
  textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  sourceNote: gildongSourceNote,
  sourceExplanation: '원작에서 형은 떠나려는 길동과 이야기하지 않아요. 아버지가 병이 나고 집안을 지키려 했다는 원작의 처지를 바탕으로, 형이 길동에게 말을 건넸다면 어떨지 새로 만든 가상 장면이에요. 길동의 대답과 끝맺음도 새로 썼어요.',
  opening: ['아버지께서 근심으로 밤잠을 못 이루시다 병이 나셨다. 어머니와 나는 어찌해야 할지 모르겠다.', '길동이 나를 찾아왔다. 이 집을 떠나고 싶다고 한다.'],
  art: { src: 'assets/portraits/gildong.jpg', width: 1024, height: 1024, alt: '내 앞에서 말하는 길동의 얼굴', portrait: true },
  speakers: { gildong: '길동' },
  nodes: {
    start: {
      title: '길동이 떠나겠다는 말을 꺼낸다.', observation: '길동이 내 앞에 서 있다.',
      line: say('gildong', '이 집에서는 아버지를 아버지라, 형을 형이라 부를 수 없습니다. 저는 집을 떠나려 합니다.', adapted('길동의 호소', '홍길동전 전사본 1094–1098행')),
      question: '형인 나는 길동에게 뭐라고 할까?',
      choices: [
        { id: 'bg-with', label: '아버지께 함께 말씀드리자고 하기', speech: '혼자 떠나지 말고, 나와 함께 아버지께 말씀드려 보자.',
          reply: say('gildong', '아버지께서는 다시 이런 말을 하면 앞에 나오지 못하게 하겠다고 하셨습니다. 병중이신 아버지께 그 말씀을 다시 드려도 될지 모르겠습니다.'), next: 'with' },
        { id: 'bg-endure', label: '집안을 생각해 조금 더 참으라고 하기', speech: '아버지께서 편찮으시다. 집안을 생각해서 조금만 더 참아 다오.',
          reply: say('gildong', '참으라는 말씀은 늘 들어 왔습니다. 아버지의 명이 무거운 줄은 알지만, 이 집에서 제 자리가 어디인지 모르겠습니다.'), next: 'endure' },
      ],
    },
  },
  endings: {
    with: { title: '나는 아버지의 방 쪽을 바라본다.', text: '함께 가자고 했지만 길동은 아직 대답하지 않았다. 아버지는 병중이시고, 다시 그 말을 꺼내지 말라던 아버지의 말씀도 그대로다.' },
    endure: { title: '길동이 제 방으로 돌아간다.', text: '나는 아버지와 집안을 먼저 생각하라고 말했다. 길동은 더 말하지 않고 돌아섰다. 길동이 이 집에 남을지는 내 말로 정해지지 않았다.' },
  },
  readings: [brotherReading],
};

// The Happy Prince 932–976 (1910 edition): early next morning after the swallow dies, the Mayor walks in the square with
// the Town Councillors, "who always agreed with the Mayor"; he sees the ruby gone, the eyes gone, the gold gone and a
// dead bird; the Town Clerk notes his proposal; later each councillor wants the new statue to be of himself.
const mayorIds = ['mg-ask', 'mg-meet'];
export const mayorReading = reading({
  id: 'mayor-shabby-statue', passage: 'mayor-shabby-statue', title: '초라해진 동상을 본 시장',
  context: '원작에서 제비가 죽은 다음 날 아침이에요. 시장과 시의원들은 왕자와 제비가 한 일을 알지 못해요.',
  location: 'The Happy Prince, “Early the next morning the Mayor”부터 “they were quarrelling still”까지 (보관 1910년 영문판 932~976행)',
  time: '원작의 겨울 끝 · 광장', comparePage: 1,
  pages: [
    [n('다음 날 이른 아침, 시장은 시의원들과 함께 광장을 걷고 있었다. 기둥 곁을 지나다가 시장은 동상을 올려다보았다.'),
      s('시장', '저런! 행복한 왕자가 정말 초라해 보이는군!'),
      s('시의원들', '정말 초라하군요!'),
      n('늘 시장의 말에 맞장구치는 시의원들이 소리쳤다. 그들은 동상을 보러 올라갔다.')],
    [s('시장', '칼에서 루비가 떨어졌고, 두 눈도 없어졌고, 이제 금빛도 아니야. 거지나 다름없군!'),
      s('시의원들', '거지나 다름없군요.'),
      s('시장', '게다가 발치에 죽은 새까지 있잖아! 새들이 여기서 죽지 못하게 포고문을 내야겠어.'),
      n('그러자 서기가 그 제안을 적어 두었다.')],
    [n('그래서 사람들은 행복한 왕자 동상을 끌어내렸다. 대학의 미술 교수는 이제 아름답지 않으니 더는 쓸모가 없다고 말했다.'),
      n('동상은 용광로에서 녹았다. 시장은 그 쇠로 무엇을 할지 정하려고 회의를 열었다.'),
      s('시장', '물론 새 동상을 세워야지. 내 동상으로 말이야.'),
      s('시의원들', '내 동상으로!'),
      n('시의원들은 저마다 이렇게 말하며 다투었다. 마지막으로 들었을 때도 그들은 여전히 다투고 있었다.')],
  ],
  question: '시장과 시의원들의 말, 그리고 체험에서 내가 한 말을 함께 읽으면 어떤 생각이 드나요?',
  actions: mayorIds,
  help: '원작의 시장은 동상의 겉모습을 보고 판단해요. 시의원들이 시장의 말을 따라 하는 모습도 작품이 보여 줘요. 내 체험은 원작의 시장과 다르게 해 본 가상 장면이에요.',
});

export const mayorGroundedWork = {
  episode: 'happy-prince-v1', role: 'prince-mayor', roleName: '시장', version: 'mayor-grounded-conversation-v1',
  title: '광장의 초라한 동상', location: '겨울 끝 아침의 광장', start: 'start', flexibleMeaning: true,
  textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
  sourceNote: '보관한 1910년 영문판에서 새로 옮긴 발췌예요. 현대 출판사의 번역은 쓰지 않았어요.',
  sourceExplanation: '원작의 시장은 동상이 초라하다며 끌어내리게 해요. 같은 아침, 시장인 내가 다르게 해 본다면 어떨지 새로 만든 가상 장면이에요. 시의원들의 대답과 끝맺음은 원작 시의원들의 모습을 바탕으로 새로 썼어요.',
  opening: ['이른 아침, 시의원들과 광장을 걷는다. 기둥 위의 행복한 왕자 동상을 올려다보았다.', '칼의 루비가 빠지고 두 눈이 없다. 금빛도 사라졌다. 동상 발치에는 죽은 새가 있다. 내가 초라해 보인다고 말하자 시의원들이 곧바로 맞장구친다.'],
  art: { ...additionalSceneArt['happy-prince-v1']['prince-city'], alt: '광장 너머 기둥 위의 동상과 문 앞에 선 도시 사람들' },
  speakers: { councillors: '시의원들' },
  nodes: {
    start: {
      title: '시의원들이 내 말을 기다린다.', observation: '시의원들이 내 곁에 서 있다. 서기는 수첩을 들고 있다.',
      line: say('councillors', '정말 초라하군요!', adapted('시장의 말에 맞장구치는 시의원들', 'The Happy Prince 939–940행')),
      question: '시장인 나는 무엇을 할까?',
      choices: [
        { id: 'mg-ask', label: '보석과 금이 어디로 갔는지 동네에 가서 알아보기', speech: '보석과 금이 어디로 갔는지 동네에 가서 알아봐야겠소.',
          reply: say('councillors', '알아봐야지요! 꼭 알아봐야지요!'), next: 'ask' },
        { id: 'mg-meet', label: '동상을 어떻게 할지 시민들과 의논하자고 하기', speech: '이 동상을 어떻게 할지 시민들에게도 물어봅시다.',
          reply: say('councillors', '물어봐야지요! 그런데 이 자리에 새 동상을 세운다면 누구 모습으로 합니까?'), next: 'meet' },
      ],
    },
  },
  endings: {
    ask: { title: '서기가 내 말을 적는다.', text: '시의원들이 내 말을 따라 했다. 하지만 누구도 어느 집부터 가 볼지 말하지 않는다. 동상 발치의 죽은 새는 그대로 있다.' },
    meet: { title: '시의원들이 다른 것을 묻는다.', text: '나는 시민들에게 물어보자고 했다. 시의원들은 맞장구를 친 뒤 새 동상을 누구 모습으로 세울지부터 묻는다. 시민들에게 무엇을 물을지는 아직 정하지 않았다.' },
  },
  readings: [mayorReading],
};

// Edition v2 changes only the picture: a reviewed winter-square scene (two councillors, the clerk with a closed
// notebook, the gray statue on its column and the dead swallow at its foot). Text, choices, replies and readings are
// the v1 objects; v1 stays for saved records and classes opened before (Phase K remaining, actual Claude review).
export const mayorGroundedWorkV2 = { ...mayorGroundedWork, version: 'mayor-grounded-conversation-v2',
  art: { src: 'assets/scenes/mayor-square-winter-pov-v2.webp', width: 1376, height: 775, alt: '광장에서 내 말을 기다리는 시의원 두 명과 공책을 든 서기, 높은 기둥 위의 잿빛 동상과 그 아래 쓰러진 작은 새' } };

// The first edition for a role is the current one.
export const groundedShortWorks = [brotherGroundedWork, mayorGroundedWorkV2, mayorGroundedWork];
