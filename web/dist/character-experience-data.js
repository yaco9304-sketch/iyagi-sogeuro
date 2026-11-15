import { createGildongLinkedScenes, createGildongLinkedScenesV2 } from './gildong-linked-scenes.js';
import { turtleReadingEdition, kingReadingEdition } from './palace-reading-depth.js';
import { roleWorks } from './role-experience-data.js';
import { roleDepthWorks } from './role-depth-data.js';
import { seamstressWork } from './seamstress-experience-data.js';
import { shirtFriendWork } from './shirt-friend-experience-data.js';
import { groundedWorks } from './branch-grounding-data.js';
import { sharedRoleGroundedWorks, swallowGroundedWork } from './shared-role-grounded-data.js';
import { createSwallowDelivery } from './swallow-delivery.js';
import { palaceRoleWorks } from './palace-role-dialogue-data.js';
import { princeReading, princeReturnReading, princeFinalReading, princeOrigins, shirtReading, shirtMotherReading, shirtOrigins, ministerReading, ministerOrigins } from './representative-readings.js';
import { gildongReading, gildongOrigins, gildongSourceNote } from './gildong-reading.js';
import { createMinisterConversationV3 } from './minister-conversation-v3.js';
import { createMinisterConversationV4 } from './minister-conversation-v4.js';
import { createChangnamConversationV3, createTeacherPerspectiveV2 } from './shirt-conversation-depth.js';

const father = { src: 'assets/portraits/father.jpg', width: 1024, height: 1024, alt: '내 앞에서 말을 듣는 아버지의 얼굴', portrait: true };
const mother = { src: 'assets/portraits/mother.jpg', width: 1024, height: 1024, alt: '내 말을 듣는 어머니의 얼굴', portrait: true };
const princeArt = { src: 'assets/scenes/prince-request-v1.webp', width: 1168, height: 652, alt: '받침대 곁에 앉은 제비와 아래로 이어지는 도시' };
const shirtArt = { src: 'assets/scenes/shirt-speak-v1.webp', width: 1168, height: 658, alt: '내게 말을 건네는 선생님, 뒤에서 기다리는 아이들' };
const loom = { src: 'assets/scenes/emperor-report-v1.webp', width: 1168, height: 658, alt: '빈 베틀 너머에서 옷을 설명하는 두 직공' };

export const characterWorks = [
  {
    episode: 'honggildong-v3', role: 'gildong', version: 'gildong-conversation-v3', start: 'courtyard',
    flexibleMeaning: true, sourceNote: gildongSourceNote, extraReadingsLabel: '요약과 다른 대목 읽기', textOrigins: { opening: 'adapted', observation: 'new', endings: 'new', speech: 'new' },
    title: '아버지 앞에서 삼킨 말', roleName: '길동', location: '밤의 마당',
    opening: ['어머니의 신분 때문에 나는 아버지를 아버지라, 형을 형이라 부르지 못한다.', '밤이 되어 마당에서 아버지와 마주쳤다. 삼켰던 말을 꺼낼 수 있을까?'],
    art: father, speakers: { father: '아버지', mother: '어머니' },
    nodes: {
      courtyard: {
        title: '아버지가 내 쪽을 돌아본다.', observation: '아버지 앞에 서니 부르고 싶던 말이 목에 걸린다.',
        line: { origin: gildongOrigins.question, speaker: 'father', text: '밤이 늦었는데 어찌 잠들지 않았느냐?' }, question: '아버지께 어떤 말을 꺼낼까?',
        choices: [
          { id: 'g-name', gist: '아버지라 부르기', sets: {"calledFather": true}, label: '삼켰던 ‘아버지’라는 말을 불러 보기', speech: '아버지, 저도 이렇게 부르고 싶었습니다.',
            reply: { origin: gildongOrigins.rebuke, speaker: 'father', text: '그 호칭은 삼가라. 재상 집안에서 이런 처지에 있는 이가 너 하나뿐이더냐?' }, next: 'answer' },
          { id: 'g-chance', gist: '배운 것을 펼칠 기회 묻기', label: '배운 것을 펼칠 기회를 묻기', speech: '형처럼 제가 배운 것을 펼칠 기회는 없습니까?',
            reply: { origin: gildongOrigins.invented, speaker: 'father', text: '네 재주를 모르는 것은 아니다. 그러나 재주가 있다고 집안의 법도를 바꿀 수는 없다.' }, next: 'answer' },
          { id: 'g-hard', gist: '말하기 두려운 마음 전하기', label: '말을 꺼내기 두려운 마음부터 전하기', speech: '말씀드리고 싶은 것이 있지만, 꾸중을 들을까 두렵습니다.',
            reply: { origin: gildongOrigins.invented, speaker: 'father', text: '무슨 말인지 들어 보자. 다만 분수를 넘는 말은 삼가거라.' }, next: 'answer' },
        ],
      },
      answer: {
        title: '마음과 법도 사이에 말이 남는다.', observation: '아버지의 대답을 들었다. 아직 마당을 떠나지 않았다.', question: '내 마음을 어떻게 더 전할까?',
        choices: [
          { id: 'g-why', gist: '호칭이 다른 까닭 묻기', label: '왜 가족을 부르는 말까지 다른지 묻기', speech: '같은 집의 가족인데, 부르는 말까지 달라야 합니까?',
            reply: { origin: gildongOrigins.invented, speaker: 'father', text: '내가 마음대로 정한 일만은 아니다. 집안과 세상이 그 차이를 따지고 있다.' }, next: 'pause',
            after: { 'g-chance': { origin: gildongOrigins.invented, speaker: 'father', text: '네가 기회를 바라는 뜻은 들었다. 하지만 집안과 세상은 네 어머니의 신분부터 따진다.' } } },
          { id: 'g-hear', gist: '내 마음을 들어 달라 하기', label: '허락보다 내 마음을 먼저 들어 달라고 하기', speech: '당장 허락하지 않으셔도 좋으니, 제가 왜 서러운지 들어 주십시오.',
            reply: { origin: gildongOrigins.invented, speaker: 'father', text: '무슨 말인지는 들어 보겠다. 그렇다고 집안의 법도를 잊어서는 안 된다.' }, next: 'pause',
            after: { 'g-hard': { origin: gildongOrigins.invented, speaker: 'father', text: '말하기 두렵다고 했지. 꾸짖을까 걱정되는 말을, 이제 꺼내 보겠느냐?' } } },
          { id: 'g-mother', gist: '어머니께 이야기하러 가기', transition: '마당을 떠나 어머니 방으로 간다.', label: '잠시 물러나 어머니께 이야기하기', speech: '지금은 어머니께 제 마음을 이야기하고 오겠습니다.',
            reply: { origin: gildongOrigins.invented, speaker: 'mother', text: '이 밤에 어찌 왔느냐? 무슨 일이 있었느냐?' }, next: 'mother', listeners: ['father'] },
        ],
      },
      pause: {
        title: '아버지의 대답 뒤에 내가 서 있다.', observation: '집안의 법도가 바뀐 것은 아니다. 그래도 아직 하지 못한 말이 남아 있다.', question: '이 자리에서 어떻게 할까?',
        choices: [
          { id: 'g-sorrow', gist: '호칭을 삼켰던 순간 전하기', sets: {"rebuked": true}, label: '이름을 부르지 못했던 순간을 전하기', speech: '형이 아버지를 부를 때마다, 저는 그 말을 삼켜야 했습니다.',
            reply: { origin: gildongOrigins.sorrow, speaker: 'father', text: '분수를 넘는 말을 계속하는구나. 오늘은 더 말하지 말고 물러가거라.' }, next: 'heard',
            after: { 'g-hear': { origin: gildongOrigins.sorrow, speaker: 'father', text: '들어 보니 분수를 넘는 말이로구나. 오늘은 더 말하지 말고 물러가거라.' } } },
          { id: 'g-mother-later', gist: '어머니께 마음 나누러 가기', transition: '마당을 떠나 어머니 방으로 간다.', label: '어머니께 마음을 나누러 가기', speech: '더 말씀드리고 싶지만, 먼저 어머니와 이야기하겠습니다.',
            reply: { origin: gildongOrigins.invented, speaker: 'mother', text: '이리 앉아라. 네 말을 듣고 있겠다.' }, next: 'mother', listeners: ['father'] },
          { id: 'g-quiet', gist: '오늘은 물러나기', label: '오늘은 더 말하지 않고 물러나기', speech: '오늘은 이만 물러가겠습니다.',
            reply: { origin: gildongOrigins.invented, speaker: 'father', text: '들어가 쉬어라. 오늘 밤 이야기는 여기서 멈추자.' }, next: 'unspoken' },
        ],
      },
      mother: {
        title: '어머니가 내 말을 기다린다.', image: mother, location: '같은 밤 · 어머니 방', observation: '마당을 떠나 어머니 곁에 앉는다. 아버지 앞에서 한 말과 하지 못한 말이 떠오른다.', question: '어머니께 무엇을 전할까?',
        choices: [
          { id: 'g-share', gist: '가족으로 불리고 싶은 마음 전하기', label: '가족으로 불리고 싶은 마음을 말하기', speech: '가족을 부르는 말 하나가 제게는 어렵습니다. 어머니께라도 말씀드리고 싶었습니다.',
            reply: { origin: gildongOrigins.mother, speaker: 'mother', text: '그 마음을 모르겠느냐. 하지만 이런 집안에서 그런 처지에 놓인 이가 너뿐만은 아니란다.' }, next: 'shared' },
          { id: 'g-outside', gist: '집 밖의 길을 물어보기', sets: {"leavingMentioned": true}, label: '집 밖에서 길을 찾고 싶은 마음을 전하기', speech: '집 밖이라면 제 뜻을 펼칠 길을 찾을 수 있을까요?',
            reply: { origin: gildongOrigins.leaving, speaker: 'mother', text: '집 밖으로 나간다니…… 어디서 어떻게 지낼 생각이냐? 갑자기 들으니 걱정이 앞서는구나.' }, next: 'outside' },
          { id: 'g-near', gist: '말없이 곁에 머물기', label: '지금은 곁에 앉아 있게 해 달라고 하기', speech: '아직 말이 잘 나오지 않습니다. 잠깐 곁에 앉아 있어도 될까요?',
            reply: { origin: gildongOrigins.invented, speaker: 'mother', text: '그래. 말할 수 있을 때 들려다오.' }, next: 'shared' },
        ],
      },
    },
    endings: {
      heard: { title: '내 말이 이 마당에 남았다.', text: '이 밤에 아버지께 내 말을 전했다. 마당을 떠나는 지금, 가족을 부르는 말과 집안의 법도 사이의 간격은 남아 있다.' },
      unspoken: { title: '오늘의 말을 남기고 돌아선다.', text: '마당을 나선다. 오늘 꺼낸 말과 아직 전하지 못한 말이 함께 남는다.' },
      shared: { title: '어머니 곁에서 숨을 고른다.', text: '집안의 사정이 달라진 것은 아니다. 어머니 곁에서 내가 전한 말을 되짚어 본다.' },
      outside: { title: '집 밖을 떠올리자 다른 걱정이 들린다.', text: '나는 집 밖의 길을 떠올렸다. 어머니는 내가 떠난 뒤의 삶을 걱정한다. 아직 떠날 날을 정하지 않았다.' },
    },
    readings: [
      gildongReading,
      { passage: 'honggildong-father', title: '아버지 대목 요약', readingLabel: '제작진 요약', context: '“달밤에 나눈 말” 2쪽을 짧게 줄인 글이에요.', reading: '아버지는 길동이 가엾었지만, 달래 주면 마음이 제멋대로 될까 걱정하며 크게 꾸짖었어요.', time: '원작의 같은 달밤', actions: ['g-name', 'g-chance', 'g-hard', 'g-why', 'g-hear', 'g-sorrow'], help: '작품이 밝힌 아버지의 마음과 아버지가 한 말을 나누어 읽어 보세요. 그 밖에 내가 짐작한 마음은 내 생각으로 적어요. 길동에게는 어떻게 들렸을까요?' },
      { passage: 'honggildong-mother', time: '원작에서는 다른 날 · 길동이 떠날 뜻을 전한 뒤', actions: ['g-outside'], help: '내 체험에서 떠날 뜻을 말했는지 먼저 떠올려 보세요. 원작의 “크게 놀랐어요”에는 어떤 걱정이 담겼을까요?' },
    ],
  },
  {
    episode: 'happy-prince-v1', role: 'prince-statue', version: 'prince-conversation-v2', flexibleMeaning: true, start: 'ledge',
    textOrigins: { opening: 'adapted', observation: 'adapted', endings: 'new', speech: 'new' },
    sourceNote: '원전의 해당 장면을 새로 옮긴 짧은 발췌예요. 현대 번역본은 복제하지 않았어요. 위키문헌 전사본의 부가 편집과 이용 조건은 원전 출처 이력을 따라요.',
    sourceExplanation: '원작의 첫 부탁과 제비의 떠날 사정을 바탕으로 쓴 가상 체험이에요. 먼저 살펴보러 가거나 부탁을 거두는 갈래는 새로 만들었어요. 루비를 전하고 돌아오는 사건도 제비가 직접 말하는 대사로 바꾸었어요. 대답마다 바탕을 따로 표시했어요.',
    title: '움직일 수 없는 밤', roleName: '왕자', location: '도시 위의 받침대', art: princeArt,
    opening: ['내 발은 받침대에 붙어 있다. 저 멀리 창가에는 바느질하는 어머니와 아픈 아이가 보인다.', '제비 한 마리가 내 곁에 내려앉았다. 제비는 따뜻한 나라로 가는 길이다.'],
    speakers: { swallow: '제비' },
    nodes: {
      ledge: {
        title: '제비가 내 곁에 내려앉았다.', observation: '나는 움직일 수 없다. 제비는 날개를 접고 내 곁에 앉아 있다.',
        line: { origin: princeOrigins.question, speaker: 'swallow', text: '나는 이집트로 가는 길이야. 무슨 일로 우는 거야?' }, question: '제비에게 어떻게 말을 건넬까?',
        choices: [
          { id: 'p-ruby', label: '내 루비를 아이의 집에 전해 달라고 부탁하기', speech: '내 칼의 루비를 저 집에 전해 주겠니? 나는 여기서 움직일 수가 없어.',
            reply: { origin: princeOrigins.leaving, speaker: 'swallow', text: '네 발이 붙어 있구나. 하지만 나는 이집트로 가야 해. 여기는 춥고 친구들이 기다리고 있어.' }, next: 'offer' },
          { id: 'p-listen', label: '그 집의 사정을 살펴 전해 달라고 부탁하기', speech: '저 집에 가서 어떤 사정인지 들려줄 수 있겠니?',
            reply: { origin: princeOrigins.leaving, speaker: 'swallow', text: '네가 보는 그 창문 말이구나. 나는 오늘 밤에 이집트로 가려던 길이야. 여기에 오래 머물 수는 없어.' }, next: 'offer' },
          { id: 'p-time', label: '제비의 떠날 계획부터 물어보기', speech: '너는 언제 떠나려던 길이니? 네 이야기도 듣고 싶어.',
            reply: { origin: princeOrigins.leaving, speaker: 'swallow', text: '오늘 밤에 떠나려고 했어. 여기는 춥고 친구들이 이집트에서 기다리고 있어.' }, next: 'offer' },
        ],
      },
      offer: {
        title: '제비에게도 가야 할 곳이 있다.', observation: '칼의 루비가 내 곁에 있다. 제비는 아직 이 도시를 떠나지 않았다.', question: '제비의 계획을 듣고 어떻게 부탁할까?',
        choices: [
          { id: 'p-night', transition: '제비가 날아간 뒤 얼마간의 시간이 흐른다. 다시 날갯소리가 들린다.', sets: {"oneNight": true, "rubySent": true}, label: '오늘 하룻밤만 루비를 전해 달라고 부탁하기', speech: '하룻밤만 내 심부름을 해 주겠니? 내 루비를 저 아이에게 전하고 싶어.',
            reply: { origin: princeOrigins.delivery, speaker: 'swallow', text: '네 부탁대로 루비를 전하고 왔어. 아이에게 날개로 바람을 보내 주었고, 오늘 밤만 여기 머물 생각이야.' }, next: 'returned' },
          { id: 'p-look', transition: '제비가 날아간 뒤 얼마간의 시간이 흐른다. 다시 날갯소리가 들린다.', label: '먼저 그 집을 살펴봐 달라고 부탁하기', speech: '루비를 옮기기 전에 저 집의 사정을 살펴봐 주겠니?',
            reply: { origin: princeOrigins.invented, speaker: 'swallow', text: '다녀왔어. 어머니는 일하느라 지쳐 있었고, 아이는 열이 났어. 네 루비는 아직 여기 있어.' }, next: 'needs' },
          { id: 'p-let-go', sets: {"released": true}, label: '제비를 붙잡지 않고 보내기', speech: '기다리는 친구들이 있구나. 지금 떠나야 한다면 너를 붙잡지는 않을게.',
            reply: { origin: princeOrigins.invented, speaker: 'swallow', text: '우는 너를 두고 가려니 마음에 남아. 그래도 나는 친구들에게 가야겠어.' }, next: 'waiting' },
        ],
      },
      needs: {
        title: '다녀온 제비의 말로 그 집을 듣는다.', observation: '제비가 돌아와 내 곁에 앉아 있다. 나는 여전히 받침대 위에 있다.', question: '들은 사정에 어떻게 답할까?',
        choices: [
          { id: 'p-send', transition: '제비가 날아간 뒤 얼마간의 시간이 흐른다. 다시 날갯소리가 들린다.', sets: {"rubySent": true}, label: '그 집에 내 루비를 전해 달라고 부탁하기', speech: '내 루비가 먹을 것을 구하는 데 쓰이면 좋겠어. 전해 주겠니?',
            reply: { origin: princeOrigins.delivery, speaker: 'swallow', text: '이번에는 루비를 전하고 왔어. 아이는 잠들었고, 어머니의 골무 곁에 보석을 놓았어.' }, next: 'returned' },
          { id: 'p-tell', label: '제비가 본 아이의 모습을 더 듣기', speech: '아이는 어떤 모습이었니? 나는 가까이 가 볼 수가 없어.',
            reply: { origin: princeOrigins.description, speaker: 'swallow', text: '작은 침대에 누워 있었어. 입술은 말랐고, 어머니 손에는 바늘 자국이 많았어. 그 방을 떠난 뒤에도 생각이 나.' }, next: 'held-story' },
          { id: 'p-stop', label: '지금은 더 심부름을 부탁하지 않기', speech: '다녀온 이야기를 들려줘서 고마워. 지금은 더 부탁하지 않을게.',
            reply: { origin: princeOrigins.invented, speaker: 'swallow', text: '네가 왜 울었는지 이제 조금 알겠어. 떠나기 전에 그 창문을 한 번 더 보게 될 것 같아.' }, next: 'held-story' },
        ],
      },
      returned: {
        title: '루비를 전한 제비가 돌아왔다.', observation: '제비의 말을 듣는다. 내 몸의 보석 하나가 그 집에 가 있다.', question: '돌아온 제비에게 무슨 말을 할까?',
        choices: [
          { id: 'p-stay', label: '조금 더 곁에 있어 달라고 말하기', speech: '네가 곁에 있어 주면 좋겠어. 조금 더 머물 수 있겠니?',
            reply: { origin: princeOrigins.night, speaker: 'swallow', text: '오늘 밤은 네 곁에 있을게. 그렇지만 아침에는 떠날 생각이야.' }, next: 'one-night',
            replies: [{ when: { oneNight: true }, origin: princeOrigins.night, speaker: 'swallow', text: '하룻밤이라고 약속했지. 그 밤은 네 곁에 있을게. 아침에는 친구들에게 가고 싶어.' }] },
          { id: 'p-thanks', label: '고마움을 전하고 제비의 계획을 존중하기', speech: '네가 대신 가 주어서 고마워. 이제 네가 가려던 길도 생각해 줘.',
            reply: { origin: princeOrigins.invented, speaker: 'swallow', text: '하룻밤은 쉬었다 갈게. 떠나는 길이 아까와는 다르게 느껴져.' }, next: 'one-night' },
          { id: 'p-hear', label: '제비에게 그 심부름이 어떻게 느껴졌는지 묻기', speech: '그 집에 다녀온 일은 너에게 어떻게 느껴졌니?',
            reply: { origin: princeOrigins.warmth, speaker: 'swallow', text: '추운 밤인데 몸이 조금 따뜻해진 것 같아. 그렇다고 먼 길이 사라진 건 아니지만.' }, next: 'one-night' },
        ],
      },
    },
    endings: {
      'one-night': { title: '하룻밤의 시간이 내 곁에 있다.', text: '내 루비는 이제 그 집에 가 있다. 도시의 어려움이 모두 사라진 것은 아니고, 제비에게는 떠날 길이 남아 있다.' },
      'held-story': { title: '보내지 않은 루비와 들은 이야기가 남는다.', text: '나는 그 집의 사정을 제비의 말로 들었다. 내 몸의 루비는 아직 여기에 있다.' },
      waiting: { title: '붙어 있는 발로 도시를 바라본다.', text: '제비를 떠나보내기로 했다. 나는 여전히 움직이지 못하고, 저 창가의 사정도 해결되지 않았다.' },
    },
    readings: [
      princeReading,
      princeReturnReading,
      { passage: 'prince-useful', context: '원작 끝부분에서 보석과 금을 나누어 준 동상을 보고, 미술 교수가 아름다움과 쓸모에 관해 말해요.', time: '체험보다 뒤 · 원작 끝부분', actions: [], help: '이 말은 체험보다 뒤의 대목이에요. 보석을 내준 왕자를 바라보는 교수의 말은 너에게 어떻게 들리나요?' },
    ],
  },
  {
    episode: 'everlasting-shirt-v1', role: 'shirt-changnam', version: 'changnam-conversation-v2', flexibleMeaning: true, start: 'exercise',
    textOrigins: { opening: 'adapted', observation: 'adapted', endings: 'new', speech: 'new' },
    sourceNote: '원전의 해당 장면을 새로 옮긴 짧은 발췌예요. 현대 번역본은 복제하지 않았어요. 위키문헌 전사본의 부가 편집과 이용 조건은 원전 출처 이력을 따라요.',
    sourceExplanation: '원작3절의 체조 시간과4절의 다음 날 이야기를 바탕으로 쓴 가상 체험이에요. 여기서는 한 체조 시간에 말을 나누고, 선생님께만 말하거나 말하지 않는 길도 새로 만들었어요. 내가 선택하는 말은 제작진 예시이며, 선생님의 대답은 아래 바탕을 확인할 수 있어요.',
    title: '웃옷을 벗으라는 말', roleName: '창남', location: '추운 날의 운동장', art: shirtArt,
    opening: ['마을에 불이 난 뒤, 나는 어머니께 셔츠를 드렸다. 어머니께는 한 벌이 더 있다고 했지만, 웃옷 안에는 셔츠가 없다.', '체조 시간이 되었다. 친구들이 서 있는 운동장에서 선생님이 내게 말을 건넨다.'],
    speakers: { teacher: '선생님' },
    nodes: {
      exercise: {
        title: '선생님의 말에 내 손이 옷깃으로 간다.', observation: '웃옷을 여민다. 선생님 곁에 선 친구들이 나를 보고 있다.',
        line: { origin: shirtOrigins.question, speaker: 'teacher', text: '창남아, 왜 웃옷을 벗지 않느냐?' }, question: '선생님께 어떻게 말할까?',
        choices: [
          { id: 's-public', sets: {"scope": "class"}, label: '셔츠가 없다고 지금 말하기', speech: '저는 안에 입은 셔츠가 없습니다. 웃옷을 입고 하겠습니다.',
            reply: { origin: shirtOrigins.asking, speaker: 'teacher', text: '안에 입은 것이 없다고? 어찌 된 일이냐? 웃옷은 여미고 있어라.' }, next: 'public', listeners: ['teacher', 'classmates'] },
          { id: 's-private', sets: {"scope": "teacher"}, label: '선생님께만 조용히 말씀드리기', speech: '선생님께 따로 말씀드려도 될까요? 웃옷을 벗기 어렵습니다.',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '여기서 작게 말해 보아라. 무슨 사정이 있느냐?' }, next: 'private' },
          { id: 's-joke', sets: {"scope": "class"}, label: '농담으로 말을 꺼내 보기', speech: '제 샤쓰는 오래오래 입어도 해지지 않는 것입니다.',
            reply: { origin: shirtOrigins.joke, speaker: 'teacher', text: '해지지 않는 샤쓰라니, 무슨 말이냐? 지금 웃옷을 벗기 어려운 까닭이 있느냐?' }, next: 'public', listeners: ['teacher', 'classmates'] },
        ],
      },
      public: {
        title: '친구들 앞에서 내 말이 멈춘다.', observation: '아이들 쪽에서 작은 웃음소리가 들린다. 내 웃옷은 그대로 여며져 있다.', question: '내 사정을 어디까지 말할까?',
        choices: [
          { id: 's-fire', sets: {"scope": "class", "fireTold": true}, label: '불이 난 마을과 어머니 이야기를 하기', speech: '마을에 불이 났습니다. 어머니가 추워하셔서 제 셔츠를 드렸습니다.',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '그런 일이 있었구나…… 잠깐, 모두 하던 말을 멈추어라.' }, next: 'after-story', listeners: ['teacher', 'classmates'] },
          { id: 's-boundary', label: '지금 모두에게 사정을 말하지 않기', speech: '집안 이야기를 지금 모두에게 말씀드리기는 어렵습니다. 웃옷을 입고 하게 해 주십시오.',
            reply: { origin: shirtOrigins.permission, speaker: 'teacher', text: '그럼 오늘은 웃옷을 입은 채로 해라.' }, next: 'boundary', listeners: ['teacher', 'classmates'] },
          { id: 's-later', label: '수업 뒤에 선생님께 이야기하겠다고 하기', speech: '체조 뒤에 따로 말씀드리겠습니다. 지금은 웃옷을 입고 있겠습니다.',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '알겠다. 지금은 옷을 여미고 있어라. 뒤에 네 말을 듣겠다.' }, next: 'later', listeners: ['teacher', 'classmates'] },
        ],
      },
      private: {
        title: '선생님께 목소리를 낮춘다.', observation: '친구들 쪽에서 조금 물러나 선생님께 작게 말한다.', question: '선생님께 무엇을 전할까?',
        choices: [
          { id: 's-private-fire', sets: {"scope": "teacher", "fireTold": true}, label: '어머니께 셔츠를 드린 사정을 전하기', speech: '불이 난 뒤 어머니께 제 셔츠를 드렸습니다. 어머니는 제게 한 벌이 더 있는 줄 아십니다.',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '그래서 셔츠가 없단 말이냐. 아이들이 묻거든 네가 말하겠느냐?' }, next: 'permission' },
          { id: 's-private-short', label: '셔츠가 없다는 것까지만 말하기', speech: '지금 제게 셔츠가 없다는 것만 말씀드리고 싶습니다.',
            reply: { origin: shirtOrigins.permission, speaker: 'teacher', text: '알았다. 그럼 웃옷을 입은 채로 해라.' }, next: 'boundary' },
          { id: 's-private-later', label: '나중에 더 이야기하겠다고 하기', speech: '아직 말을 꺼내기가 어렵습니다. 수업 뒤에 조금 더 말씀드려도 될까요?',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '그러자. 지금은 웃옷을 입고 있어라.' }, next: 'later' },
        ],
      },
      permission: {
        title: '내 이야기를 누가 들을지 묻는다.', observation: '선생님은 아직 친구들에게 내 사정을 말하지 않았다.', question: '내 이야기를 어떻게 하고 싶을까?',
        choices: [
          { id: 's-share', sets: {"scope": "class"}, label: '친구들에게 내가 직접 말하기', speech: '얘들아, 마을에 불이 났어. 어머니가 추워하셔서 내 셔츠를 드렸어. 지금은 셔츠가 없어.',
            reply: { origin: shirtOrigins.permission, speaker: 'teacher', text: '모두 제자리에 서라. 창남이는 웃옷을 입은 채로 해라.' }, next: 'shared', listeners: ['teacher', 'classmates'] },
          { id: 's-keep', label: '선생님만 알고 계셔 달라고 하기', speech: '지금은 선생님만 알고 계셔 주십시오.',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '알겠다. 네가 말하기 전에는 내가 먼저 꺼내지 않겠다.' }, next: 'boundary' },
        ],
      },
      'after-story': {
        title: '내 말을 마치고 운동장에 선다.', observation: '내 말이 끝났다. 아까 웃던 아이가 나를 보고 있다. 그 아이가 무슨 생각을 하는지는 모르겠다.', question: '조용해진 자리에서 무슨 말을 할까?',
        choices: [
          { id: 's-carry', listeners: ['teacher', 'classmates'], label: '웃옷을 입고 함께하겠다고 말하기', speech: '저는 웃옷을 입고 하겠습니다. 함께 서 있어도 되겠지요?',
            reply: { origin: shirtOrigins.permission, speaker: 'teacher', text: '그러면 웃옷을 입고 제자리에 서라.' }, next: 'shared' },
          { id: 's-rest', listeners: ['teacher', 'classmates'], label: '잠깐 숨을 고르고 싶다고 말하기', speech: '말하고 나니 잠깐 쉬고 싶습니다.',
            reply: { origin: shirtOrigins.invented, speaker: 'teacher', text: '저쪽에서 잠깐 쉬고 와라. 웃옷은 여미고 있어라.' }, next: 'shared' },
        ],
      },
    },
    endings: {
      shared: { title: '입고 있는 웃옷을 다시 여민다.', text: '내가 전한 말이 운동장에 남았다. 집안의 어려움이 사라진 것은 아니다. 내 말이 친구들에게 어떻게 들렸을지 생각해 본다.' },
      boundary: { title: '말하지 않은 사정도 내게 남아 있다.', text: '나는 말할 범위를 정했다. 웃옷을 여미고 서 있다. 모두가 내 집의 사정을 알게 된 것은 아니다.' },
      later: { title: '오늘 다 꺼내지 않은 말이 있다.', text: '수업 뒤에 할 이야기를 남겨 두었다. 지금 내게 필요한 웃옷은 입고 있다.' },
    },
    readings: [
      shirtReading,
      { passage: 'shirt-silence', title: '다음 날, 사정을 들은 뒤의 모습', readingLabel: '제작진 요약', time: '체험 다음 날 · 원작에서 불난 사정을 말한 뒤', actions: ['s-fire', 's-share', 's-carry', 's-rest'], help: '다음 날의 행동을 짧게 요약한 글이에요. 앞서 웃던 모습과 이 침묵이 이어질 때 어떤 느낌이 드나요? 조용해진 까닭을 모두 같다고 정할 필요는 없어요.' },
      shirtMotherReading,
    ],
  },
  {
    episode: 'emperor-clothes-v1', role: 'emperor-minister', version: 'minister-conversation-v2', flexibleMeaning: true, start: 'loom',
    textOrigins: { opening: 'adapted', observation: 'adapted', endings: 'new', speech: 'new' },
    sourceNote: '원전의 해당 장면을 새로 옮긴 짧은 발췌예요. 현대 번역본은 복제하지 않았어요. 위키문헌 전사본의 부가 편집과 이용 조건은 원전 출처 이력을 따라요.',
    sourceExplanation: '신하가 빈 베틀을 보고 속으로 걱정한 원작 장면을 바탕으로 쓴 가상 체험이에요. 직공이 나를 떠보는 여러 대답과, 임금이 작업실 문가에서 보고를 듣는 장면은 바꾸어 썼어요. 원작에서는 신하가 임금에게 돌아가 보고해요. 대답의 구체적인 말은 아래 바탕을 따로 표시했어요.',
    title: '빈 베틀 앞에서 꺼낼 말', roleName: '신하', location: '행진 전 · 직공들의 작업실', art: loom,
    opening: ['임금은 나를 보내 새 옷을 살펴오라고 했다. 직책을 감당하지 못하거나 어리석은 사람에게는 옷이 안 보인다고 한다.', '내 눈앞에는 베틀이 있지만, 옷감은 보이지 않는다. 직공들이 내 대답을 기다린다.'],
    speakers: { weaver: '직공', emperor: '문가의 임금' },
    nodes: {
      loom: {
        title: '직공의 빈손과 내 눈 사이에 말이 있다.', observation: '직공은 베틀 위를 가리킨다. 내가 옷을 못 보는 까닭을 묻게 될까 걱정된다.',
        line: { origin: ministerOrigins.question, speaker: 'weaver', text: '이 고운 빛깔과 무늬가 어떻습니까? 대신께서는 잘 보이시겠지요?' }, question: '직공에게 어떤 말을 할까?',
        choices: [
          { id: 'e-unseen', sets: { saidUnseen: true }, label: '내 눈에는 옷감이 보이지 않는다고 말하기', speech: '내 눈에는 옷감이 보이지 않소. 무엇을 가리키는 것이오?',
            reply: { origin: ministerOrigins.pressure, speaker: 'weaver', text: '아주 가는 천이라 그렇습니다. 찬찬히 보십시오. 이 일을 맡을 자격이 없는 분은 아니시겠지요?' }, next: 'pressure' },
          { id: 'e-detail', label: '어떤 빛깔과 무늬인지 설명해 달라고 하기', speech: '빛깔과 무늬를 더 자세히 설명해 주시오.',
            reply: { origin: ministerOrigins.description, speaker: 'weaver', text: '금빛 바탕에 고운 무늬입니다. 임금께 이 아름다움을 잘 전해 주십시오.' }, next: 'pressure' },
          { id: 'e-praise', sets: {"praised": true}, label: '마음에 든다고 답하기', speech: '참으로 훌륭한 빛깔과 무늬로군.',
            reply: { origin: ministerOrigins.pleased, speaker: 'weaver', text: '역시 알아보시는군요. 임금께도 그 말씀을 전해 주십시오.' }, next: 'pressure' },
        ],
      },
      pressure: {
        title: '보고할 때가 가까워진다.', observation: '옷감은 여전히 보이지 않는다. 문 쪽에서 임금이 내 보고를 기다리고 있다는 전갈을 듣는다.', question: '직공 앞에서 어떻게 할까?',
        choices: [
          { id: 'e-who', label: '다른 사람들도 보았는지 물어보기', speech: '다른 사람들도 이 옷감을 보았소?',
            reply: { origin: ministerOrigins.invented, speaker: 'weaver', text: '다들 훌륭하다고 했습니다. 대신께서도 임금께 그렇게 말씀하시겠지요?' }, next: 'report',
            after: { 'e-praise': { origin: ministerOrigins.invented, speaker: 'weaver', text: '방금 훌륭하다고 하시지 않았습니까? 다른 분들도 모두 칭찬하셨습니다.' } } },
          { id: 'e-check', label: '보지 못한 채 확답할 수 없다고 하기', speech: '내 눈으로 확인하지 못했으니, 보았다고 확답할 수는 없소.',
            reply: { origin: ministerOrigins.invented, speaker: 'weaver', text: '그렇다면 임금께 무엇이라고 말씀하시겠습니까? 여기서 본 그대로 전하시겠지요?' }, next: 'report',
            after: { 'e-praise': { origin: ministerOrigins.invented, speaker: 'weaver', text: '조금 전의 칭찬과 다른 뜻입니까? 임금께는 어느 말씀을 전하실 건가요?' } } },
          { id: 'e-leave', sets: {"promised": true}, label: '더 묻지 않고 보고하러 나서기', speech: '그 빛깔과 무늬를 임금께 전하겠소. 이제 가 보겠소.',
            reply: { origin: ministerOrigins.invented, speaker: 'weaver', text: '그 고운 무늬를 잘 전해 주십시오. 임금께서 기뻐하실 겁니다.' }, next: 'report' },
        ],
      },
      report: {
        title: '임금께 전할 말이 내게 있다.', observation: '작업실 문가에 임금이 와 있다. 직공들도 내 보고를 들을 수 있는 거리에 있다.', question: '임금께 무엇을 전할까?',
        choices: [
          { id: 'e-report-seen', sets: {"reported": "unseen"}, label: '직접 옷감을 보지는 못했다고 보고하기', speech: '제 눈에는 옷감이 보이지 않았습니다.',
            reply: { origin: ministerOrigins.invented, speaker: 'emperor', text: '직공들의 설명과 다르구나. 내가 직접 확인해 보아야겠다.' }, replies: [
              { when: { praised: true }, origin: ministerOrigins.invented, speaker: 'emperor', text: '직공들은 그대도 훌륭하다고 했다던데…… 내 눈으로 보아야겠구나.' },
              { when: { promised: true }, origin: ministerOrigins.invented, speaker: 'emperor', text: '직공들에게 무늬를 전하겠다고 했다지? 그런데 보이지 않았다니…… 내가 보러 가겠다.' }
            ], next: 'seen', listeners: ['emperor', 'weaver'] },
          { id: 'e-report-heard', sets: {"reported": "description"}, label: '직공에게 들은 빛깔과 무늬를 전하기', speech: '직공들은 고운 빛깔과 무늬를 설명했습니다.',
            reply: { origin: ministerOrigins.invented, speaker: 'emperor', text: '그 설명은 들었다. 그런데 너는 직접 무엇을 보았느냐?' }, next: 'asked-again', listeners: ['emperor', 'weaver'] },
          { id: 'e-report-praise', sets: {"reported": "praised"}, label: '훌륭한 옷이라고 보고하기', speech: '훌륭한 옷입니다. 임금께서도 마음에 드실 것입니다.',
            reply: { origin: ministerOrigins.invented, speaker: 'emperor', text: '그러냐. 나도 그 옷을 보아야겠구나.' }, replies: [{ when: { saidUnseen: true }, origin: ministerOrigins.invented, speaker: 'weaver', text: '대신께서 아까는 보이지 않는다고 하셨지요? 이제는 보이신다는 말씀입니까?' }], next: 'praised', listeners: ['emperor', 'weaver'] },
        ],
      },
      'asked-again': {
        title: '들은 설명 뒤에 내 눈을 묻는다.', observation: '나는 직공의 설명을 전했다. 임금은 내가 보았는지를 다시 물었다.', question: '내 눈에 관해 어떻게 답할까?',
        choices: [
          { id: 'e-admit', sets: {"reported": "unseen"}, label: '설명은 들었지만 옷은 보지 못했다고 밝히기', speech: '설명은 들었습니다만, 제 눈에는 옷이 보이지 않았습니다.',
            reply: { origin: ministerOrigins.invented, speaker: 'emperor', text: '설명은 들었는데 옷은 안 보였다니…… 내가 가 보아야겠구나.' }, replies: [
              { when: { praised: true }, origin: ministerOrigins.invented, speaker: 'emperor', text: '직공들은 그대도 훌륭하다고 했다던데…… 그런데 보이지 않았다는 말이냐? 내가 직접 보아야겠다.' },
              { when: { promised: true }, origin: ministerOrigins.invented, speaker: 'emperor', text: '빛깔과 무늬를 전하겠다고 했다지? 그 말 뒤에 보이지 않았다는 말이 남아 있었구나. 내가 보러 가겠다.' }
            ], next: 'seen', listeners: ['emperor', 'weaver'] },
          { id: 'e-keep', sets: {"reported": "description"}, label: '설명한 옷이 훌륭하다는 말만 이어가기', speech: '직공이 설명한 빛깔과 무늬는 훌륭했습니다.',
            reply: { origin: ministerOrigins.invented, speaker: 'emperor', text: '아직 네 눈에 관해서는 듣지 못했구나. 내가 가서 보겠다.' }, next: 'words', listeners: ['emperor', 'weaver'] },
        ],
      },
    },
    endings: {
      words: { title: '들은 말을 남긴 채 문을 나선다.', text: '직공의 설명을 전했다. 내 눈에 관한 임금의 물음은 남아 있다. 임금은 직접 보러 가려 한다.' },
      seen: { title: '내 눈에 관해 말한 뒤 문을 나선다.', text: '보이지 않았다는 말을 전했다. 임금은 이제 직접 확인하려 한다. 사람들이 어떻게 말할지는 아직 알지 못한다.' },
      praised: { title: '칭찬한 말이 보고로 남았다.', text: '임금께 훌륭한 옷이라고 보고했다. 내가 들은 설명과 내 눈에 보이지 않던 베틀이 함께 떠오른다.' },
    },
    readings: [
      ministerReading,
      { passage: 'emperor-voice', context: '원작에서는 임금이 행진하는 동안, 한 아이가 옷이 보이지 않는다고 말해요.', time: '체험보다 뒤 · 원작의 행진', actions: [], help: '아이는 내가 겪은 작업실보다 뒤의 행진에서 말해요. 짧은 한마디가 앞선 칭찬과 나란히 놓일 때 어떤 느낌이 드나요?' },
      { passage: 'emperor-parade', time: '체험보다 뒤 · 원작의 행진', actions: [], help: '내 체험은 행진 전에 멈췄어요. 원작에서 임금이 계속 걷는 모습은 너에게 어떻게 보이나요?' },
    ],
  },
];

export const gildongConversationV3 = characterWorks.find(work => work.role === 'gildong');
export const gildongLinkedScenesV1 = createGildongLinkedScenes(gildongConversationV3, roleWorks.find(work => work.role === 'mother').readings[0]);
export const gildongLinkedScenesV2 = createGildongLinkedScenesV2(gildongLinkedScenesV1);

// New prince activities and classes read v3. The v2 object stays in characterWorks for the classes it pinned.
const princeConversationV2 = characterWorks.find(work => work.role === 'prince-statue');
export const princeConversationV3 = { ...princeConversationV2, version: 'prince-conversation-v3', readings: [princeReading, princeReturnReading, princeFinalReading] };
export const ministerConversationV2 = characterWorks.find(work => work.role === 'emperor-minister');
export const ministerConversationV3 = createMinisterConversationV3(ministerConversationV2, roleWorks.find(work => work.role === 'emperor-king').readings[0]);
export const ministerConversationV4 = createMinisterConversationV4(ministerConversationV3);
export const changnamConversationV2 = characterWorks.find(work => work.role === 'shirt-changnam');
export const changnamConversationV3 = createChangnamConversationV3(changnamConversationV2);
export const teacherPerspectiveV1 = roleWorks.find(work => work.role === 'shirt-teacher');
export const teacherPerspectiveV2 = createTeacherPerspectiveV2(teacherPerspectiveV1);
export const turtlePerspectiveV1 = palaceRoleWorks.find(work => work.role === 'turtle');
export const turtlePerspectiveV2 = turtleReadingEdition(turtlePerspectiveV1);
export const kingPerspectiveV1 = roleWorks.find(work => work.role === 'king');
export const kingPerspectiveV2 = kingReadingEdition(kingPerspectiveV1, palaceRoleWorks.find(work => work.role === 'minister'));
export const swallowDeliveryV2 = createSwallowDelivery(swallowGroundedWork);
// Older solo editions that still resume where they were left. Any other older edition stays read-only.
export const resumableCharacterEditions = [gildongConversationV3,gildongLinkedScenesV1,princeConversationV2, ministerConversationV2, ministerConversationV3, changnamConversationV2, teacherPerspectiveV1, turtlePerspectiveV1, kingPerspectiveV1, swallowGroundedWork];

export const characterWorkFor = (episodeId, role) => (role ? [gildongLinkedScenesV2, princeConversationV3, ministerConversationV4, changnamConversationV3, teacherPerspectiveV2, turtlePerspectiveV2, kingPerspectiveV2, swallowDeliveryV2, ...characterWorks, ...groundedWorks, ...sharedRoleGroundedWorks, ...roleDepthWorks, ...roleWorks, ...palaceRoleWorks, seamstressWork, shirtFriendWork] : characterWorks).find(work => work.episode === episodeId && (!role || work.role === role));
