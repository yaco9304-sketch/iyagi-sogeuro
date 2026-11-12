// First-person solo manuscripts for the turtle and the minister. They replace only the new solo start; legacy attempts
// and rooms keep the four-turn scene. Neither role is added to dialogueDefinitions, so no room can open on these.
// Source: 『토생전』 scan pages already read for the king and rabbit manuscripts. The minister is a production-made
// role: no single courtier's words were read from the scan, so it is a perspective conversation, not a source comparison.
import { adapted, kingClaim, kingReading, n, portrait, reading, s, say, work } from './role-experience-data.js';
import { originalPages, provenance, tokkiOrigins } from './tokki-experience-data-v5r2.js';

const [, , plea, reversal] = originalPages;
const block = b => (b.kind ? b : s(b.speaker, b.text));
const courtArt = portrait('rabbit', '내 앞에서 말하는 토끼의 얼굴');
const doubt = adapted('토끼의 말을 의심하는 용왕', '『토생전』 PDF 23쪽', '원작에서 토끼를 의심하는 용왕의 말을, 나에게 답하는 말로 바꾸었어요.');
const medicine = adapted('온갖 약이 듣지 않아 토끼의 간을 구하는 용왕', '『토생전』 PDF 3·20쪽', '원작에서 용왕이 토끼에게 한 말을 바탕으로, 대신에게 답하는 말로 바꾸었어요.');
const later = '체험보다 뒤 · 원작의 육지';

const turtleFirst = ['t-heard', 't-refute', 't-unseen'], turtleLater = ['t-go', 't-worry', 't-ask'];
const turtle = work({
  episode: 'palace-draft-v4', role: 'turtle', roleName: '자라', version: 'turtle-perspective-v1',
  title: '데려온 토끼의 말', location: '용궁 · 왕좌 앞', sourceNote: provenance.rightsNote, art: courtArt, speakers: { king: '용왕', rabbit: '토끼' },
  opening: ['용왕의 병을 고치려고 육지에서 토끼를 데려왔다. 그런데 토끼는 간을 몸 밖에 두고 왔다고 한다.', '나는 그 간을 본 적이 없다. 용왕이 내게 묻는다.'],
  sourceExplanation: '토끼의 장담과 용왕의 의심, 자라가 토끼의 말을 반박하는 원작의 흐름에서 시작한 가상 대화예요. 내가 고르는 말과 그 뒤의 대답은 대부분 새로 만들었고, 원작을 바탕으로 바꾼 대답은 따로 표시했어요.',
  nodes: {
    start: {
      title: '용왕이 나를 내려다본다.', observation: '왕좌 앞에 토끼가 서 있다. 간을 산에 두었다는 말이 아직 귀에 남아 있다.',
      line: say('king', '자라야, 토끼를 데려올 때 간을 두고 왔다는 말을 들었느냐?'), question: '자라인 나는 무엇부터 아뢸까?',
      choices: [
        { id: 't-heard', label: '데려올 때 들은 것만 아뢰기', speech: '데려오는 길에 그런 말은 듣지 못했습니다.',
          reply: say('king', '듣지 못했다니, 이제 와 저 말을 어찌 믿겠느냐?', doubt), next: 'land' },
        { id: 't-refute', label: '간을 몸 밖에 둔다는 말을 따지기', speech: '몸 밖에 간을 두고 다닌다는 말은 믿기 어렵습니다.', listeners: ['king', 'rabbit'],
          reply: say('rabbit', '간을 따로 두고 다닌다는 증거가 분명합니다.', kingClaim), next: 'land' },
        { id: 't-unseen', label: '내 눈으로 보지 못했다고 말하기', speech: '제 눈으로 본 일이 아니라 참인지 거짓인지 단정할 수 없습니다.',
          reply: say('king', '네가 데려온 토끼다. 네가 맡아 확인해야 하지 않겠느냐?'), next: 'land' },
      ],
    },
    land: {
      title: '토끼를 육지로 보낸다면 어찌할까?', observation: '용왕의 병은 급하다. 간은 아직 아무도 보지 못했다.', question: '이 말을 듣고 무엇을 아뢸까?',
      choices: [
        { id: 't-go', label: '함께 가서 확인하겠다고 하기', speech: '제가 토끼와 함께 육지로 가서 간이 있는지 확인하겠습니다.', sets: { goes: true },
          reply: say('king', '그러면 네가 함께 가서 간을 가져오너라.', tokkiOrigins.return), next: 'sent',
          after: { 't-refute': say('king', '믿기 어렵다더니 함께 가겠다는 말이냐. 네가 직접 확인하고 오너라.') } },
        { id: 't-worry', label: '돌아오지 않을까 걱정을 아뢰기', speech: '토끼를 육지로 보내면 돌아오지 않을까 걱정됩니다.',
          reply: say('king', '나도 그 걱정을 모르지 않는다. 그러나 내 병은 오래 기다려 주지 않는다.'), next: 'waiting' },
        { id: 't-ask', label: '토끼에게 간을 둔 곳을 직접 묻기', speech: '토끼야, 간을 둔 곳을 정확히 말해 줄 수 있느냐?', listeners: ['king', 'rabbit'],
          reply: say('rabbit', '육지에 가야 제 말을 확인할 수 있습니다.'), next: 'asked',
          after: { 't-heard': say('rabbit', '들은 적이 없으셔도 제 말은 같습니다. 육지에 가야 확인할 수 있습니다.') } },
      ],
    },
  },
  endings: {
    sent: { title: '나는 토끼와 함께 길을 나선다.', text: '명을 받았다. 간이 정말 있는지는 아직 아무도 모른다. 육지에서 무슨 일이 벌어질지 나는 아직 알지 못한다.' },
    waiting: { title: '걱정을 아뢰고 왕 앞에 남는다.', text: '토끼와 나는 아직 왕좌 앞에 있다. 병은 급한데 확인한 것은 아무것도 없다.' },
    asked: { title: '토끼의 대답이 귀에 남는다.', text: '토끼는 육지에 가야 한다고 한다. 그 말이 참인지 나는 아직 확인하지 못했다.' },
  },
  readings: [
    reading('role-turtle-court', '왕 앞에서 오간 의심과 장담', kingReading.pages,
      '토끼가 간을 몸 밖에 두었다고 말한 뒤의 용궁이에요. 자라가 반박했다는 것은 줄거리 요약으로만 옮겼어요. 자라의 말 자체는 이 쪽에 없어요.',
      kingReading.location, '내가 왕 앞에서 한 말과 원작의 의심·장담을 나란히 놓으면 어떤 생각이 드나요?',
      '자라가 무엇을 직접 보고 들었는지와 짐작한 것을 나누어 보세요. 간을 따로 두었다는 말은 작품 속 토끼의 주장이지 몸에 관한 사실이 아니에요.',
      [...turtleLater, ...turtleFirst]),
    { ...reading('role-turtle-shore', '육지에서 매달린 자라', [[n(`줄거리 요약: ${plea.before}`), ...plea.blocks.map(block)], reversal.blocks.map(block)],
      '내가 겪은 왕 앞 장면보다 뒤예요. 토끼와 함께 육지에 닿은 자라의 말과 모습이에요.', `${plea.location} / ${reversal.location}`,
      '목이 두 동강 난다는 자라의 말은 어떻게 들리나요?', '내 체험은 육지에 닿기 전에 멈췄어요. 토끼가 웃자 구경 잘했다는 인사로 여긴 자라의 모습과, 왕 앞에서 내가 한 말을 함께 떠올려 보세요.', []), time: later },
  ],
});

const ministerFirst = ['m-protect', 'm-cause', 'm-ask'], ministerLater = ['m-send', 'm-promise', 'm-wait'];
const minister = work({
  episode: 'palace-draft-v4', role: 'minister', roleName: '대신', version: 'court-minister-perspective-v1',
  title: '왕 곁에서 들은 말', location: '용궁 · 왕좌 곁', sourceNote: provenance.rightsNote, art: courtArt, speakers: { king: '용왕', rabbit: '토끼', turtle: '자라' },
  readingPrompt: '왕 앞의 원작 대목 읽기',
  opening: ['나는 용왕의 곁에서 명을 받드는 대신이다. 토끼가 간을 몸 밖에 두고 왔다고 아뢰었다.', '용왕의 병은 급하다. 저 말이 참인지는 아직 아무도 확인하지 못했다.'],
  sourceExplanation: '이 대신은 제작진이 만든 자리예요. 왕 앞에서 토끼의 말을 듣는 상황만 원작에서 빌렸어요. 신하 한 사람의 말을 원작에서 따로 옮기지 못해서, 내가 고른 말은 원작과 견줄 수 있는 말이 아니라 그 자리에 있었다면 하고 상상한 말이에요. 원작을 바탕으로 바꾼 대답은 따로 표시했어요.',
  nodes: {
    start: {
      title: '용왕이 어찌하면 좋겠느냐고 묻는다.', observation: '토끼와 자라가 왕좌 앞에 있다. 나는 왕좌 곁에서 모든 말을 들었다.',
      line: say('king', '대신은 저 말을 어찌 듣느냐? 어찌하면 좋겠느냐?'), question: '대신인 나는 무엇부터 아뢸까?',
      choices: [
        { id: 'm-protect', label: '확인하는 동안 토끼를 해치지 말자고 하기', speech: '말이 참인지 확인할 때까지 토끼를 해치지 말아 주십시오.',
          reply: say('king', '해치지 않고 기다리면 내 병은 어찌하느냐?'), next: 'plan' },
        { id: 'm-cause', label: '약이 된다는 말의 까닭을 다시 묻자고 하기', speech: '토끼의 간이 약이 된다는 말을 누가 어떻게 했는지 다시 따져 보시지요.',
          reply: say('king', '이미 온갖 약이 듣지 않았다. 도사는 토끼의 간을 먹으면 나을 거라고 했다.', medicine), next: 'plan' },
        { id: 'm-ask', label: '토끼에게 증거를 직접 묻기', speech: '토끼야, 간을 몸 밖에 둔다는 증거가 무엇이냐?', listeners: ['king', 'rabbit'],
          reply: say('rabbit', '간을 따로 두고 다닌다는 증거가 분명합니다.', kingClaim), next: 'plan' },
      ],
    },
    plan: {
      title: '아뢸 말이 하나 더 남았다.', observation: '확인된 간은 아직 없다. 정하는 것은 용왕이다.', question: '이제 무엇을 아뢸까?',
      choices: [
        { id: 'm-send', label: '자라를 함께 보내자고 하기', speech: '자라를 토끼와 함께 보내 간이 있는지 확인하게 하시지요.', listeners: ['king', 'turtle'],
          reply: say('turtle', '명이 내리면 따르겠습니다.'), next: 'sent',
          after: { 'm-protect': say('turtle', '토끼를 해치지 않고 함께 가라는 말씀이시군요. 명이 내리면 따르겠습니다.') } },
        { id: 'm-promise', label: '돌아올 약속을 먼저 받자고 하기', speech: '토끼를 보내신다면, 언제까지 돌아올지 약속부터 받으시지요.', listeners: ['king', 'rabbit'],
          reply: say('rabbit', '약속하겠습니다. 저를 보내 주십시오.'), next: 'promised' },
        { id: 'm-wait', label: '결정을 서두르지 말자고 하기', speech: '한 번 더 들어 보신 뒤에 정하시지요.',
          reply: say('king', '병이 급하다. 오래 기다릴 수는 없다.'), next: 'waiting',
          after: { 'm-cause': say('king', '까닭을 따지는 사이에도 병은 깊어진다. 오래 기다릴 수는 없다.') } },
      ],
    },
  },
  endings: {
    sent: { title: '내 말이 왕 앞에 남았다.', text: '자라를 보내자고 아뢰었다. 정하는 것은 용왕이다. 육지의 일은 아직 아무도 모른다.' },
    promised: { title: '약속의 말을 들었다.', text: '토끼가 돌아오겠다고 한다. 그 약속이 지켜질지는 아직 알 수 없다.' },
    waiting: { title: '아직 정하지 못한 왕 곁에 서 있다.', text: '용왕의 병은 급하고, 토끼와 자라는 왕좌 앞에 남아 있다.' },
  },
  readings: [
    reading('role-minister-king', '왕이 되묻는 말', kingReading.pages,
      '내 체험의 대신은 제작진이 만든 자리예요. 원작에서 왕 앞에 오간 말을 곁에서 듣는다고 생각하며 읽어 보세요.',
      kingReading.location, '왕이 의심하며 되묻는 말을 곁에서 들었다면 어떤 생각이 드나요?',
      '대신 한 사람의 말은 원작에서 따로 옮기지 못했어요. 그래서 내가 고른 말은 원작과 맞는지 틀리는지 견줄 수 없어요. 왕의 의심과 토끼의 장담에서 무엇을 확인해야 했을지 생각해 보세요.',
      [...ministerLater, ...ministerFirst]),
    { ...reading('role-minister-taunt', '토끼가 신하들을 부른 말', [[n('줄거리 요약: 용왕이 토끼를 자라와 함께 육지로 보낸 뒤의 일이에요.'), ...reversal.blocks.map(block)]],
      '내가 겪은 왕 앞 장면보다 뒤예요. 육지에 닿은 토끼가 자라에게 용왕과 신하들을 어떻게 부르는지 읽어요.', reversal.location,
      '“둔한 신하들”이라는 말은 왕 곁에 있던 사람에게 어떻게 들릴까요?', '토끼가 살아 나가려고 한 말이라는 사정과 그 말의 표현을 나누어 읽어 보세요. 이 말이 내가 맡은 대신을 가리킨다고 정해진 것은 아니에요.', []), time: later },
  ],
});

export const palaceRoleWorks = [turtle, minister];
