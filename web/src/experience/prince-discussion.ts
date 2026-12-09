import { hasClassroomDialogue, hasSpringEdition } from '../../dist/ensemble-content.js';
import { asksLensAtEnding, hasDeepEnsemble, isRevisedEdition } from '../../dist/ensemble-content.js';
import { ensembleSourcePages } from '../../dist/ensemble-learning.js';
import { array } from '../contracts/common.ts';
import { linkedPage } from '../contracts/ensemble.ts';
import type { Current, StoryEvent } from '../contracts/ensemble.ts';

export type Turns = readonly [string, string];
type PairEntry = NonNullable<Current['comparisons']>[number];

const sharedPassages: Record<string, { scene: number; page: number; blocks: number[]; question: string }> = {
  'palace-draft-v4': { scene: 1, page: 7, blocks: [1, 2], question: '용왕과 자가사리는 토끼의 같은 말을 듣고 왜 다르게 판단했을까요?' },
  'honggildong-v3': { scene: 2, page: 9, blocks: [0, 1, 2], question: '아버지의 허락을 듣고 길동이 할 수 있게 된 일과 여전히 어려운 일은 무엇인가요?' },
  'happy-prince-v1': { scene: 2, page: 13, blocks: [1, 2, 3], question: '왕자와 제비는 서로를 걱정하면서도 왜 다른 말을 했을까요?' },
  'everlasting-shirt-v1': { scene: 2, page: 9, blocks: [0, 1], question: '창남의 말을 들은 뒤 교실이 조용해진 까닭을 짐작해 보세요.' },
  'emperor-clothes-v1': { scene: 2, page: 9, blocks: [3, 4, 5], question: '사람들의 말이 옳다고 느낀 임금은 왜 행진을 계속했을까요?' },
};

export function commonOriginal(episode: string, edition: string) {
  const passage = sharedPassages[episode];
  if (!isRevisedEdition(edition) || !passage) return null;
  const page = array(ensembleSourcePages(episode, edition, passage.scene), linkedPage)
    .find(page => page.index === passage.page);
  if (!page) return null;
  const paragraphs = page.text.split(/\n\s*\n/).filter(Boolean);
  const blocks = passage.blocks.flatMap(index => paragraphs[index] ? [paragraphs[index]] : []);
  return { title: page.title, source: page.source, blocks, question: passage.question };
}

function hasAction(event: StoryEvent, node: string, action: string) {
  return !event.private && event.node === node && event.action === action;
}

function reportRecall(events: StoryEvent[], nodes: string[], brief: string, detail: string) {
  const report = events.find(event => !event.private && nodes.includes(event.node) && (event.action === 'brief' || event.action === 'detail'));
  if (report?.action === 'brief') return brief + ' ';
  if (report?.action === 'detail') return detail + ' ';
  return '';
}

function splitSummary(pairs: readonly PairEntry[], myWorld: number): string {
  const mine = pairs.find(pair => pair.pair === myWorld);
  const other = pairs.find(pair => pair.pair !== myWorld);
  if (!mine?.ending || !other?.ending || mine.ending.id === other.ending.id) return '';
  return `우리 쌍은 〈${mine.ending.title}〉, 다른 쌍은 〈${other.ending.title}〉 결말에 닿았어요. `;
}

function otherWorksDiscussionFor(view: Current, pairs: readonly PairEntry[]): Turns | null {
  if (!hasDeepEnsemble(view.edition) || pairs.length !== 2) return null;
  const split = splitSummary(pairs, view.world);
  const allDid = (matches: (event: StoryEvent) => boolean) => pairs.every(pair => pair.events.some(matches));

  if (view.episode === 'palace-draft-v4') {
    if (hasClassroomDialogue(view.edition) && pairs.every(pair => pair.ending?.id.startsWith('held-'))) {
      return [
        split + '두 쌍 모두 토끼가 용궁에 남았어요. 각 쌍의 토끼는 거기서 무엇을 하기로 했나요? 자라의 마지막 선택도 함께 짚어 보세요.',
        '원작에서 자가사리는 토끼를 보내면 돌아오지 않을 거라고 해요. 용왕은 무엇을 믿고 둘을 함께 보냈나요?',
      ];
    }
    if (hasSpringEdition(view.edition) && split && pairs.some(pair => pair.ending?.id.startsWith('held-'))) {
      return [
        split + '한 쌍에서는 토끼가 용궁에 남았어요. 토끼가 육지로 간 쌍과 비교하면서, 용왕의 명과 자라가 할 수 있었던 일이 어떻게 달랐는지 이야기해 보세요.',
        '원작에서는 자가사리가 토끼가 돌아오지 않을 거라고 해요. 용왕은 왜 토끼와 자라를 함께 보냈을까요? 두 사람의 말을 원작에서 찾아보세요.',
      ];
    }
    if (split) {
      return [
        split + '어느 장면의 어떤 말이나 선택에서 두 쌍의 길이 갈라졌나요? 그때 용궁의 의심과 자라의 처지는 각각 어떠했는지 나누어 보세요.',
        '원작에서 용왕은 토끼를 “나의 은인이로다”라고 믿지만, 신하 자가사리는 돌아오지 않을 것이라 의심해요. 육지에 닿은 토끼의 웃음까지 함께 보면 누구의 판단이 어떻게 보이나요?',
      ];
    }
    if (allDid(event => event.scene === 2)) {
      return [
        '짝과 번갈아 이야기해 보세요. 용궁에 있을 때와 육지에 닿은 뒤, 토끼와 자라가 처한 상황은 어떻게 달라졌나요?',
        '원작에서 자라는 “나는 긴 목이 두 동강 날 것이오”라고 애원하고, 토끼는 웃으며 “요술인 줄 몰랐더냐?”라고 말해요. 두 인물이 각각 지키려 한 것은 무엇인가요?',
      ];
    }
    return [
      '용왕 앞에서 토끼와 자라는 각각 무엇을 알고 무엇을 확인하지 못한 상태였나요? 짝과 나누어 보세요.',
      '원작에서 토끼는 “간을 꺼내 두고 다닌다는 증거가 분명합니다”라고 장담하고 용왕은 증거를 되물어요. 내 장면의 말과 원작의 장담은 어떻게 달랐나요?',
    ];
  }

  if (view.episode === 'honggildong-v3') {
    const stayedHome = (id?: string) => id === 'sheltered' || Boolean(id?.startsWith('home-'));
    if (isRevisedEdition(view.edition) && view.edition !== 'ensemble-v10' && pairs.some(pair => stayedHome(pair.ending?.id))) {
      const bothStayed = pairs.every(pair => stayedHome(pair.ending?.id));
      return [
        split + (bothStayed
          ? '두 쌍에서 길동은 아버지의 보호를 받은 뒤 집에 남았어요. 아버지의 보호로 달라진 것과 그대로 남은 것을 짝과 이야기해 보세요.'
          : '한 쌍에서는 길동이 집에 남았고, 다른 쌍에서는 집을 떠났어요. 아버지가 지켜 준 일이 두 쌍의 길동에게 각각 무엇을 바꾸었고 무엇을 바꾸지 못했는지 비교해 보세요.'),
        '원작에서 길동은 아버지와 형을 그렇게 불러도 된다는 허락을 받고도 집을 떠나요. 원작의 길동이 돌문 안의 무리에게 말한, 집을 떠난 까닭을 찾아보세요.',
      ];
    }
    if (view.edition === 'ensemble-v10' && pairs.some(pair => pair.ending?.id === 'sheltered')) {
      const bothStayed = pairs.every(pair => pair.ending?.id === 'sheltered');
      return [
        split + (bothStayed
          ? '두 쌍에서 길동은 아버지 가까이에서 하룻밤을 보냈어요. 아버지가 길동에게서 들은 일과 아침까지 남은 일을 짝과 이야기해 보세요.'
          : '한 쌍에서는 길동이 하룻밤 더 집에 있었어요. 떠난 쌍과 이야기하며 그날 아버지가 각각 무엇을 들었고 무엇을 할 수 있었는지 비교해 보세요.'),
        '원작에서 길동은 아버지와 형을 그렇게 불러도 된다는 허락을 받고도 집을 떠나요. 길동이 떠날 때까지 달라진 것과 그대로였던 것은 무엇인가요?',
      ];
    }
    if (split) {
      return [
        split + '집을 나선 뒤 두 쌍의 길동과 아버지는 각각 어떤 선택을 했나요? 가난한 사람에게 간 몫과 관아의 추적이 어떻게 달라졌는지 비교해 보세요.',
        '원작은 활빈당이 가난한 사람을 구제했다고 서술하면서, 절과 감영에서 재물을 가져간 사건도 함께 보여 줘요. 두 모습을 함께 읽으면 길동을 어떻게 이해할 수 있을까요?',
      ];
    }
    return [
      '달밤의 대화부터 집 밖의 선택까지 돌아보며, 길동과 아버지가 서로에게 말한 것과 끝내 바뀌지 않은 제약을 짝과 이야기해 보세요.',
      '원작에서 길동은 호칭을 허락받은 뒤에도 집을 떠나 활빈당을 이끌어요. 앞선 달밤의 탄식과 집 밖의 행동을 이어 읽으면 길동은 무엇을 바랐던 인물인가요?',
    ];
  }

  if (view.episode === 'everlasting-shirt-v1') {
    if (hasClassroomDialogue(view.edition)) {
      const kept = pairs.filter(pair => pair.ending?.id === 'kept').length;
      const question = kept === 2
        ? '두 쌍에서 창남이는 다 말하지 않았어요. 선생님이 본 것과 창남이에게 직접 들은 말을 짚어 보세요. 어디까지 알 수 있나요?'
        : kept === 1
          ? '각 쌍의 창남이가 어디까지 말했는지 짚어 보세요. 선생님이 듣지 못해 아직 모르는 일은 무엇인가요?'
          : '각 쌍에서 창남이가 직접 들려준 말 하나를 골라 보세요. 그 말을 듣고 선생님은 창남이의 차림을 어떻게 바라봤을까요?';
      return [split + question, '원작에서 창남이가 자기 이야기를 마쳤을 때 교실은 조용해져요. 친구들이 들은 말 중 무엇이 웃음을 멈추게 했을까요?'];
    }
    if (split) {
      return [
        split + '두 쌍에서 창남이가 선생님께 말한 사정의 범위는 어떻게 달랐나요? 말하기로 한 까닭과 남겨 두기로 한 까닭을 서로 들어 보세요.',
        '원작에서 창남이는 이웃에게 옷을 준 일 뒤에 ‘두 벌 남았다는 거짓말’과 ‘어머니의 눈’ 이야기를 차례로 꺼내요. 사정을 듣기 전의 웃음과 들은 뒤의 침묵은 무엇이 달랐나요?',
      ];
    }
    return [
      '짝과 이야기해 보세요. 체조 시간의 겉모습만 보았을 때 선생님이 알던 사실과, 다음 날 대화를 거치며 새로 알게 된 사정은 무엇이었나요?',
      '원작에서 창남이는 맨몸을 “만년 샤쓰”라 부르고, 다음 날에는 스스로를 “거짓말쟁이”라고 말해요. 두 표현에는 어머니와 동무들을 향한 어떤 마음이 담겨 있을까요?',
    ];
  }

  if (view.episode === 'emperor-clothes-v1') {
    if (hasClassroomDialogue(view.edition)) {
      const parade = pairs.filter(pair => ['child-stop', 'late-stop', 'to-the-end'].includes(pair.ending?.id ?? '')).length;
      const question = parade === 0
        ? '새 옷을 입고 행진하기 전에 두 쌍의 임금은 어떤 결정을 내렸나요? 신하에게 들은 말과 직접 살펴본 일을 구별해 보세요.'
        : parade === 1
          ? '한 쌍은 새 옷을 입고 행진하기 전에 다른 결정을 내렸어요. 두 쌍의 임금이 각각 누구의 말을 듣고 결정했는지 이야기해 보세요.'
          : '거리에서 아이의 말이 퍼졌을 때 각 쌍의 임금은 어떻게 했나요? 그때까지 임금이 듣거나 본 일에서 까닭을 찾아보세요.';
      return [split + question,
        '원작에서 임금은 사람들이 하는 말이 옳다고 느끼면서도 행진을 계속해요. 임금이 속으로 한 말에서 그 까닭을 찾아보세요.'];
    }
    if (split) {
      return [
        split + '베틀 앞이나 행진 길에서 두 쌍의 신하와 임금은 어디서 다른 말을 골랐나요? 한번 꺼낸 칭찬이 다음 선택에 어떤 부담을 주었는지 나누어 보세요.',
        '원작에서 신하와 임금은 모두 ‘내가 어리석거나 자격이 없다고 여겨질까’ 두려워하며 빈 베틀을 칭찬하고, 아이의 말 뒤에도 행진을 계속해요. 두 쌍의 선택과 원작의 결말은 무엇이 달랐나요?',
      ];
    }
    return [
      '짝과 번갈아 말해 보세요. 베틀 앞에서 내 눈에 직접 보인 것과, 직공이나 다른 사람의 말로만 들은 것은 무엇이었나요?',
      '원작에서 임금은 사람들이 옳다고 느끼면서도 속으로 ‘이제 이 행진을 끝까지 계속해야 해.’라고 생각해요. 임금과 시종이 끝내 내려놓지 못한 것은 무엇일까요?',
    ];
  }

  return null;
}

export function princeDiscussionFor(view: Current, solo: boolean): Turns | null {
  const pairs = view.comparisons;
  if (solo || !asksLensAtEnding(view.edition) || !pairs) return null;
  if (view.episode !== 'happy-prince-v1') return otherWorksDiscussionFor(view, pairs);

  const result = princeTurns(view, pairs);
  if (!hasClassroomDialogue(view.edition) || !result || pairs.length !== 2) return result;
  const count = pairs.filter(departed).length;
  const place = count === 1
    ? '한 쌍에서는 제비가 남쪽으로 떠났어요. 다른 쌍에서는 제비가 이 도시에 남았어요. '
    : count === 2 ? '두 쌍의 제비는 남쪽으로 떠났어요. ' : '두 쌍의 제비는 왕자 곁에 남았어요. ';
  const summary = splitSummary(pairs, view.world);
  const question = result[0].startsWith(summary) ? result[0].slice(summary.length) : result[0];
  return [summary + (question.startsWith(place) ? question : place + question), result[1]];
}

function departed(pair: PairEntry) {
  return pair.ending?.id === 'spring-return' || pair.ending?.id === 'spring-apart';
}

function princeTurns(view: Current, pairs: readonly PairEntry[]): Turns | null {
  const deep = hasDeepEnsemble(view.edition);
  const allDid = (matches: (event: StoryEvent) => boolean) =>
    pairs.length === 2 && pairs.every(pair => pair.events.some(matches));
  const someDid = (matches: (event: StoryEvent) => boolean) =>
    pairs.length === 2 && pairs.some(pair => pair.events.some(matches));
  const myEvents = pairs.find(({ pair }) => pair === view.world)?.events ?? [];

  const mixed = pairs.some(departed) && !pairs.every(departed);
  if (hasSpringEdition(view.edition) && someDid(event => hasAction(event, 'farewell-0', 'leave')) && !pairs.every(departed)) {
    return [
      splitSummary(pairs, view.world) + '한 쌍에서는 제비가 남쪽으로 떠났어요. 다른 쌍에서는 제비가 이 도시에 남았어요. 제비가 언제 무엇을 골랐고, 그 뒤 왕자가 직접 알 수 있었던 일이 어떻게 달라졌는지 비교해 보세요.',
      '원작에서 왕자는 이집트로 가라고 하고 제비는 곁에 있겠다고 해요. 두 인물이 서로를 걱정하는 말이나 행동을 찾아 각자의 체험과 견주어 보세요.',
    ];
  }

  if (allDid(event => hasAction(event, 'gold-answer', 'give'))) {
    const recall = reportRecall(myEvents, ['gold-observe', 'gold-return'],
      '우리 쌍에서 왕자는 금박을 나눠 준 결과만 들었어요.',
      '우리 쌍에서 왕자는 제비가 거리에서 보거나 들은 일도 전해 들었어요.');
    return [
      recall + '짝과 이야기해 보세요. 제비는 거리에서 무엇을 보거나 들었나요? 왕자는 제비에게 어디까지 들었나요?',
      '원작에서 아이들은 “이제 우리에게 빵이 있어!”라고 외쳐요. 미술 교수는 잿빛 동상을 보고 “이제 아름답지 않으니 더는 쓸모가 없군.”이라고 해요. 아이들과 미술 교수는 무엇을 보고 이렇게 다르게 말했을까요?',
    ];
  }
  if (isRevisedEdition(view.edition) && someDid(event => hasAction(event, 'match-departure', 'leave'))) {
    return [
      splitSummary(pairs, view.world) + '제비가 떠날 때 왕자에게 남은 것과 제비가 지키려 한 것은 무엇인가요? 우리 쌍은 그 선택을 겪었는지, 앞에서 다른 길로 갔는지부터 이야기해 보세요.',
      '원작에서 눈을 모두 잃은 왕자는 이집트로 가라 하고, 제비는 늘 곁에 있겠다고 해요. 두 말에서 각 인물은 누구의 어떤 사정을 생각했을까요?',
    ];
  }
  if (allDid(event => hasAction(event, 'last-answer', 'deliver'))) {
    const matchRecall = deep ? reportRecall(myEvents, ['match-look', 'match-return'],
      '우리 쌍에서 왕자는 소녀에게 보석을 건넸다는 말만 들었어요.',
      '우리 쌍에서 왕자는 소녀가 사파이어를 “예쁜 유리 조각”이라 부르며 웃고 간 일도 전해 들었어요.') : '';
    return [
      matchRecall + '원작에서 첫날 제비는 “하룻밤은 머물면서 왕자님의 심부름을 할게요.”라고 해요. 소녀에게 보석을 전한 뒤에는 왕자에게 “늘 곁에 있을게요.”라고 말해요.',
      '처음과 마지막에 머물겠다고 한 말은 어떻게 다르게 들리나요? 그렇게 들린 까닭을 이야기 속 장면을 들어 말해 보세요.',
    ];
  }
  if (deep && (!hasClassroomDialogue(view.edition) || mixed) && allDid(event => hasAction(event, 'ruby-deliver', 'deliver')) &&
      someDid(event => hasAction(event, 'last-answer', 'deliver'))) {
    const split = splitSummary(pairs, view.world);
    return [
      split + '두 쌍의 이야기가 서로 다른 밤에서 갈라졌어요. 각 쌍에서 제비가 떠나기로 한 순간과 끝까지 남기로 한 순간에 왕자의 보석과 제비가 머문 밤은 어떠했나요?',
      '원작에서 눈을 모두 잃은 왕자는 제비에게 “너는 이집트로 떠나야 해.”라고 말하고, 제비는 “늘 곁에 있을게요.”라고 답해요. 떠난 선택과 남은 선택은 각각 무엇을 지키려 한 것인지 이야기해 보세요.',
    ];
  }
  if (allDid(event => hasAction(event, 'eye-answer', 'deliver') || hasAction(event, 'eye-final', 'deliver'))) {
    const recall = reportRecall(myEvents, ['writer-look', 'writer-return'],
      '우리 쌍에서 왕자는 보석을 전했다는 말만 들었어요.',
      '우리 쌍에서 왕자는 작가가 한 말도 전해 들었어요.');
    return [
      recall + '짝과 번갈아 이야기해 보세요. 제비는 작가의 방에서 무엇을 보거나 들었나요? 왕자는 제비에게 무엇을 전해 들었나요?',
      '원작에서 작가는 “대단한 누군가가 내 글을 좋아해서 보냈나 봐.”라고 말해요. 작가는 왜 그렇게 생각했을까요? 우리는 작가가 모르는 어떤 일을 알고 있나요?',
    ];
  }
  if (deep && (!hasClassroomDialogue(view.edition) || mixed) && allDid(event => hasAction(event, 'ruby-deliver', 'deliver')) &&
      pairs[0]?.ending?.id && pairs[1]?.ending?.id && pairs[0].ending.id !== pairs[1].ending.id) {
    const split = splitSummary(pairs, view.world);
    return [
      split + '첫날 루비를 전한 뒤 두 쌍은 서로 다른 선택을 했어요. 더 머물기로 한 쌍과 멈추거나 떠나기로 한 쌍은 그때 무엇을 가장 크게 생각했나요?',
      '원작에서 제비는 첫날 밤 “이상해요. 이렇게 추운데도 몸이 아주 따뜻하게 느껴져요.”라고 말한 뒤 다음 밤에도 발길을 멈춰요. 두 쌍의 선택을 원작의 제비와 견주어 이야기해 보세요.',
    ];
  }
  const noRequest = (event: StoryEvent) =>
    hasAction(event, 'ruby-no-request', 'leave') || hasAction(event, 'ruby-no-request', 'rest');
  if (pairs.some(pair => pair.events.some(noRequest))) {
    const response = myEvents.find(noRequest)?.action;
    const recall = response === 'leave' ? '우리 쌍에서 제비는 지붕 너머로 날아갔어요. '
      : response === 'rest' ? '우리 쌍에서 제비는 왕자 발치에 앉아 날개를 접었어요. '
      : '';
    return [
      recall + '처음 루비가 나왔을 때, 내가 맡은 인물은 무엇을 보거나 들었나요? 짝과 번갈아 이야기해 보세요.',
      '원작에서 왕자는 “하룻밤만 내 곁에 머물며 심부름을 해 주지 않겠니?”라고 말해요. 여러분에게 “하룻밤만”은 어떻게 들렸나요? 그렇게 느낀 까닭도 들려주세요.',
    ];
  }
  if (pairs.some(pair => pair.events.some(event => hasAction(event, 'ruby-deliver', 'deliver')))) {
    return [
      '루비를 전한 짝이 먼저 이야기해 주세요. 제비는 아이의 방에서 무엇을 봤나요? 왕자는 돌아온 제비에게 어떤 이야기를 들었나요?',
      '원작에서 제비는 “이상해요. 이렇게 추운데도 몸이 아주 따뜻하게 느껴져요.”라고 말해요. 제비는 왜 추운 밤에 따뜻하다고 했을까요? 그날 밤 제비가 겪은 일을 떠올리며 이야기해 보세요.',
    ];
  }
  if (hasClassroomDialogue(view.edition) && pairs.length === 2 && pairs.every(pair => pair.ending)) {
    return [
      '처음 만난 밤에 왕자와 제비는 서로에게 무엇을 부탁하거나 대답했나요? 우리 쌍에서 오간 말 하나를 떠올려 보세요.',
      '원작에서 왕자는 제비에게 하룻밤만 머물러 달라고 해요. 그 부탁을 들은 제비는 무엇 때문에 마음이 흔들렸을까요?',
    ];
  }
  return null;
}
