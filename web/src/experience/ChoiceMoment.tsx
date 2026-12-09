import { pictureAt, pictureConsequence } from '../../dist/ensemble-picture-scenes.js';
import { hasClassroomDialogue } from '../../dist/ensemble-content.js';
import { ownDecisions } from '../../dist/ensemble-engine.js';
import { sceneLine } from '../../dist/prince-scene-lines.js';
import type { Current, StoryEvent } from '../contracts/ensemble.js';
import type { WorkId } from '../contracts/common.js';

// Each line describes what the actor's completed choice made possible at that
// point. The listener's answer, including a classmate's own words, comes from the log.
type TurningPoint = string | { consequence: string; next: string; question: string };
const turningPoints: Record<WorkId, Record<string, Record<string, TurningPoint>>> = {
  'palace-draft-v4': {
    claim: {
      liver: '자라는 간을 가져오려면 다시 육지에 가야 한다는 토끼의 말을 들었다.',
      ask: '토끼가 돌아갈 길을 물었다. 토끼를 등에 태우고 그 길을 건너온 자라에게 말할 차례가 왔다.',
      stop: '간을 내줄 수 없다는 말이 용왕 앞에 떨어졌다. 자라는 이 대답을 안고 왕을 마주하게 됐다.',
      'ask-need': '간이 왜 필요한지, 왕의 명을 직접 들은 자라에게 물을 자리가 생겼다.',
    },
    relay: {
      check: '용왕도 한 가지는 분명히 알게 됐다. 자라는 간이 어디 있는지 직접 보지 못했다.',
      quote: '토끼의 말이 용왕에게 닿았다. 그 말을 한 이가 누구인지도 함께 전해졌다.',
    },
    answer: {
      escort: '혼자서는 바닷길을 건널 수 없다. 이제 자라가 등을 내줄지가 남았다.',
      withdraw: '용왕은 토끼에게서 간을 가져오겠다는 약속을 얻지 못했다.',
    },
    'court-presses': {
      'go-with': {
        consequence: '토끼가 육지로 나갈 길을 열었다. 바다를 건너려면 자라의 등이 필요했다.',
        next: 'shore', question: '뭍에 닿았어요. 자라에게 뭐라고 할까요?',
      },
      'hold-out': {
        consequence: '토끼는 용궁에 남게 됐다. 간을 찾으러 갈 몫은 자라에게 돌아갔다.',
        next: 'palace-rabbit', question: '용궁에 남은 지금, 무엇을 할까요?',
      },
    },
    escort: {
      mission: '자라와 토끼가 용궁 문을 나섰다. 함께 육지로 갈 조건을 이야기할 수 있게 됐다.',
      delay: '용궁 문 앞에서 걸음이 멈췄다. 두 인물은 다시 용왕 앞에서 답해야 했다.',
    },
  },
  'honggildong-v3': {
    moon: {
      wish: '뜰에서 아버지는 길동이 마음에 품었던 호칭을 직접 들었다.',
      hurt: '길동은 그 말을 입에 담지 못하면서 겪은 서러움을 아버지 앞에서 꺼냈다.',
      'ask-rule': '길동이 삼켜 왔던 말이 아버지 귀에 닿았다. 두 사람 사이에 집안의 법도가 이야기로 올랐다.',
    },
    father: {
      listen: '아버지가 더 듣기로 했다. 길동은 자기가 겪은 일을 하나 골라 들려줄 수 있게 됐다.',
      'explain-fear': '길동은 아버지가 무엇을 걱정하는지 들었다. 그 걱정에 제 말로 답할 차례가 됐다.',
      rule: '아버지가 집안 법도를 꺼냈다. 길동은 허락을 받지 못한 채 답해야 했다.',
    },
    reply: {
      question: '아버지가 무엇을 두려워하는지 묻는 말이 뜰에 남았다.',
      compare: '집안의 다른 자식 이야기가 나왔다. 아버지는 길동이 짚은 차이를 두고 답할 수 있게 됐다.',
    },
    'shelter-choice': {
      stay: {
        consequence: '길동은 아버지가 사람을 세워 지키는 방에서 하룻밤을 보냈다.',
        next: 'morning-gildong', question: '날이 밝았어요. 이 집에 더 머물까요?',
      },
      leave: {
        consequence: '길동은 집을 나서기로 했다. 떠나기 전에 아버지께 작별을 고할 차례가 왔다.',
        next: 'farewell', question: '떠나기 전, 아버지께 어떤 말을 남길까요?',
      },
    },
    granary: {
      share: '감영에서 실어 낸 곡식이 굶주린 백성들의 손으로 갔다.',
      keep: '감영에서 가져온 곡식은 활빈당의 소굴로 향했다.',
    },
  },
  'happy-prince-v1': {
    'ruby-request': {
      request: '칼자루의 루비를 가져갈지 결정할 수 있는 이는 이제 제비다.',
      ask: '루비는 아직 칼자루에 꽂혀 있다. 제비에게는 어디로 날아가려 했는지 먼저 이야기할 틈이 생겼다.',
      withdraw: '루비는 칼자루에 그대로 있었다. 그날 밤 제비는 배달 약속 없이 길을 정할 수 있었다.',
      scope: '제비는 하룻밤에 어디까지 도울 수 있을지 먼저 정할 수 있게 됐다.',
    },
    travel: {
      tell: '왕자도 이제 제비가 이집트로 가던 길이었다는 걸 안다.',
      ask: '목적지 이야기는 잠시 뒤로 밀렸다. 왕자는 왜 제비를 불렀는지 답할 수 있게 됐다.',
    },
    'ruby-answer': {
      accept: '이집트로 가던 여행에 하룻밤이 더해졌다. 이제 루비를 어떻게 전할지가 제비에게 달렸다.',
      decline: '제비는 배달을 맡지 않았다. 왕자에게는 루비가, 제비에게는 떠날 길이 남았다.',
    },
    'ruby-deliver': {
      deliver: {
        consequence: '제비가 루비를 들고 재봉사의 방으로 향했다. 아이 곁에서 무엇을 할지 고를 수 있게 됐다.',
        next: 'ruby-observe', question: '루비를 놓았어요. 아이 곁에서 무엇을 할까요?',
      },
      return: {
        consequence: '제비는 재봉사의 집까지 가지 않고 왕자 곁으로 돌아섰다. 부탁은 다음 밤까지 남았다.',
        next: 'ruby-next-answer', question: '다시 만난 왕자에게 어떻게 답할까요?',
      },
    },
  },
  'everlasting-shirt-v1': {
    shoes: {
      ask: {
        consequence: '운동장에서 신발 이야기가 시작됐다. 친구들도 선생님의 물음을 들을 수 있는 자리였다.',
        next: 'teacher-movement', question: '창남의 움직임을 보았어요. 이제 어떻게 할까요?',
      },
      quiet: {
        consequence: '창남은 친구들과 떨어져 선생님과 이야기할 시간을 얻었다.',
        next: 'quiet-question', question: '창남과 단둘이 무엇을 이야기할까요?',
      },
    },
    explain: {
      shoes: '선생님과 친구들은 창남이 왜 신발을 고쳐 신었는지 들었다.',
      private: '운동장의 친구들은 창남의 사정을 듣지 못했다. 창남은 선생님께 따로 이야기하고 싶다는 뜻만 전했다.',
      fire: '선생님은 마을에 불이 났다는 것을 들었다. 다음에 창남을 만날 때 기억할 말이 생겼다.',
      'show-movement': '신발을 설명하던 자리가 직접 움직여 보이는 자리로 바뀌었다.',
    },
    'quiet-question': {
      shoes: '친구들과 떨어진 자리에서 신발 이야기가 나왔다. 어디까지 말할지는 창남이 정할 수 있다.',
      school: '선생님은 등굣길과 수업 이야기를 꺼냈다. 창남은 신발부터 설명하지 않아도 된다.',
    },
    'quiet-answer': {
      shoes: '이번에는 선생님만 창남이 신발을 고쳐 신으며 걸어온 이야기를 들었다.',
      later: '선생님은 창남이 아직 말할 준비가 되지 않았다는 걸 알았다. 자세한 사정은 창남에게 남았다.',
    },
    tomorrow: {
      'ask-invite': '바지와 짚신을 본 선생님이 창남에게 말할 자리를 내주었다. 무슨 이야기부터 할지는 창남의 몫이다.',
      space: '선생님이 먼저 묻지 않고 기다렸다. 이제 창남이 먼저 말을 꺼낼 수 있다.',
    },
    'participation-response': {
      allow: '창남은 겉옷을 벗지 않고 체조에 참여할 수 있게 됐다.',
      private: '체조를 시작하기 전에 창남이 선생님과 따로 이야기할 자리가 생겼다.',
    },
    today: {
      fire: '마을에 난 불은 선생님도 아는 일이 됐다.',
      wait: '창남은 어디까지 말할지 다음 날 다시 정할 수 있게 됐다.',
    },
  },
  'emperor-clothes-v1': {
    loom: {
      look: '다시 들여다봐도 신하의 눈에 옷감은 보이지 않았다. 임금께 보고할 때 떠올릴 장면이 생겼다.',
      ask: '신하에게는 직공에게 들은 무늬 이야기가 생겼다. 이제 들은 말과 직접 본 것을 어떻게 보고할지 정해야 한다.',
    },
    report: {
      compare: '임금은 신하가 본 것과 직공에게 들은 것을 나누어 들었다. 확인할 방법을 정할 차례가 왔다.',
      praise: '직공이 말한 무늬가 신하의 칭찬이 되어 임금에게 전해졌다.',
      truth: '옷감이 보이지 않았다는 보고가 임금에게 닿았다.',
    },
    king: {
      question: '소문이 궁 안을 더 돌기 전에, 신하가 제 눈으로 본 것을 임금 앞에서 다시 말할 자리가 생겼다.',
      inspect: '보고를 듣던 임금이 베틀 앞으로 갔다. 이번에는 임금 자신의 눈으로 볼 차례다.',
    },
    'king-verification': {
      plan: '베틀을 다녀온 신하가 이번에는 옷감을 확인할 방법을 임금에게 내놓게 됐다.',
      inspect: '신하의 말을 듣던 임금이 직접 베틀 앞에 섰다. 거기서 무엇을 보는지 스스로 말할 차례다.',
    },
    'king-deadline': {
      inspect: {
        consequence: '행진에 나서기 전에 임금이 직접 베틀 앞으로 갔다.',
        next: 'inspection', question: '베틀 앞에 선 지금, 뭐라고 할까요?',
      },
      march: {
        consequence: '임금은 베틀을 다시 보지 않고 행진 날을 맞았다. 이제 거리에 선 사람들과 마주하게 됐다.',
        next: 'king-hears', question: '거리에서 들려온 말에 어떻게 답할까요?',
      },
    },
  },
};

type Moment = { choice: StoryEvent; consequence?: string | undefined; reply?: StoryEvent | undefined; carried: boolean };

export function decisionConsequence(episode: WorkId, event: StoryEvent, reply?: StoryEvent) {
  if (episode === 'palace-draft-v4' && event.node === 'court-presses') {
    if (event.action === 'go-with' && reply?.node === 'turtle-resolve') return '자라가 등을 내주었다. 토끼는 바다를 건너 제 발로 뭍에 섰다.';
    if (event.action === 'hold-out' && reply?.node === 'palace-kept' && reply.action === 'go-alone') return '자라만 육지로 떠났다. 토끼는 용궁에 남아 문을 지키는 군졸과 마주했다.';
  }
  const point = turningPoints[episode][event.node]?.[event.action];
  return typeof point === 'string' ? point : point?.consequence;
}

export function choiceMoment(view: Current, ending = false): Moment | undefined {
  if (!hasClassroomDialogue(view.edition)) return;
  const decisions: StoryEvent[] = ownDecisions(view.episode, view.edition, view.events, view.seat);
  const resultFor = (event: StoryEvent) => (view.edition === 'ensemble-v16' && pictureConsequence(view.episode, event)) || decisionConsequence(view.episode, event);
  const last = decisions.at(-1);
  // On first entering another scene, recall a consequence the reader actually caused.
  const enteringScene = !ending && last && last.scene < view.scene && !view.events.some(event => event.scene === view.scene);
  const earlier = enteringScene ? decisions.filter(event => event.scene === last.scene && resultFor(event)).at(-1) : undefined;
  const choice = (ending ? decisions.filter(resultFor).at(-1) : earlier) ?? last;
  if (!choice) return;
  const reply = view.events.find(event => event.id === choice.id + 1 && !choice.private && !event.private && event.actor !== view.seat);
  const change = view.revision === choice.id && !choice.private ? view.board?.facts.find(fact => fact.changed) : null;
  return { choice, consequence: decisionConsequence(view.episode, choice, reply) ?? (resultFor(choice) || undefined) ?? (change ? change.label + ' · ' + change.text : undefined), reply, carried: Boolean(earlier) };
}

export function choicePrompt(view: Current, moment?: Moment) {
  const picture = pictureAt(view);
  if (picture) return picture.question;
  if (view.edition === 'ensemble-v16' && view.node === 'king-rumor') return '신하에게 물을까요, 길가 사람들의 말을 들을까요?';
  const choice = moment?.choice;
  const point = choice && turningPoints[view.episode][choice.node]?.[choice.action];
  return point && typeof point !== 'string' && point.next === view.node ? point.question : '어떻게 할까요?';
}

export function ChoiceMoment({ view, moment, solo, exchangeVisible = false }: { view: Current; moment: Moment; solo: boolean; exchangeVisible?: boolean }) {
  const { choice, consequence, reply } = moment;
  const line = reply && sceneLine(view.episode, reply, view.edition);
  if (exchangeVisible && !consequence) return null;
  return <section className="choice-moment" aria-label="내 선택이 남긴 변화" data-choice-moment={choice.node + '/' + choice.action}>
    <p className="moment-choice"><strong>{exchangeVisible ? '내 선택으로 달라진 일' : moment.carried ? '앞 장면에서 고른 선택' : choice.speech ? '내가 전한 말' : '내가 고른 행동'}</strong>{!exchangeVisible && <span>{choice.speech || choice.label}</span>}</p>
    {consequence && <p className="moment-consequence">{consequence}</p>}
    {!exchangeVisible && !moment.carried && reply && line && <p className="moment-reply"><strong>{solo ? '프로그램의 ' : ''}{reply.role}</strong> {line.speech ? '“' + line.text + '”' : line.text}</p>}
  </section>;
}
