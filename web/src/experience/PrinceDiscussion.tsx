import type { Current, StoryEvent } from '../contracts/ensemble.js';

type Turns = readonly [string, string];

function hasAction(event: StoryEvent, node: string, action: string) {
  return !event.private && event.node === node && event.action === action;
}

function reportRecall(events: StoryEvent[], nodes: string[], brief: string, detail: string) {
  const report = events.find(event => !event.private && nodes.includes(event.node) && (event.action === 'brief' || event.action === 'detail'));
  if (report?.action === 'brief') return brief + ' ';
  if (report?.action === 'detail') return detail + ' ';
  return '';
}

export function princeDiscussionFor(view: Current, solo: boolean): Turns | null {
  const pairs = view.comparisons;
  if (solo || view.edition !== 'ensemble-v5' || view.episode !== 'happy-prince-v1' || !pairs) return null;
  const allDid = (matches: (event: StoryEvent) => boolean) =>
    pairs.length === 2 && pairs.every(pair => pair.events.some(matches));
  const myEvents = pairs.find(({ pair }) => pair === view.world)?.events ?? [];

  if (allDid(event => hasAction(event, 'gold-answer', 'give'))) {
    const recall = reportRecall(myEvents, ['gold-observe', 'gold-return'],
      '우리 쌍에서 왕자는 금박을 나눠 준 결과만 들었어요.',
      '우리 쌍에서 왕자는 제비가 거리에서 보거나 들은 일도 전해 들었어요.');
    return [
      recall + '짝과 이야기해 보세요. 제비는 거리에서 무엇을 보거나 들었나요? 왕자는 제비에게 어디까지 들었나요?',
      '원작에서 아이들은 “이제 우리에게 빵이 있어!”라고 외쳐요. 미술 교수는 잿빛 동상을 보고 “이제 아름답지 않으니 더는 쓸모가 없군.”이라고 해요. 아이들과 미술 교수는 무엇을 보고 이렇게 다르게 말했을까요?',
    ];
  }
  if (allDid(event => hasAction(event, 'last-answer', 'deliver'))) {
    return [
      '원작에서 첫날 제비는 “하룻밤은 머물면서 왕자님의 심부름을 할게요.”라고 해요. 소녀에게 보석을 전한 뒤에는 왕자에게 “늘 곁에 있을게요.”라고 말해요.',
      '처음과 마지막에 머물겠다고 한 말은 어떻게 다르게 들리나요? 그렇게 들린 까닭을 이야기 속 장면을 들어 말해 보세요.',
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
  return null;
}

export function PrinceDiscussion({ turns }: { turns: Turns }) {
  return <section className="pair-discussion" aria-label="모둠에서 이야기하기">
    <ol><li>{turns[0]}</li><li>{turns[1]}</li></ol>
  </section>;
}
