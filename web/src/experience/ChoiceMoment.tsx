import { simpleChoice } from './choice-language.js';
import { decisionConsequence, turningPoints } from './choice-effects.ts';
import { choiceEcho } from '../../dist/ensemble-echoes.js';
import { echoEdition, hasPictureScenes } from '../../dist/ensemble-picture-editions.js';
import { pictureAt, pictureConsequence } from '../../dist/ensemble-picture-scenes.js';
import { hasClassroomDialogue } from '../../dist/ensemble-content.js';
import { ownDecisions } from '../../dist/ensemble-engine.js';
import { turnLine } from './partner-line.js';
import type { Current, StoryEvent } from '../contracts/ensemble.js';
import type { WorkId } from '../contracts/common.js';

// Both moves in each pair are available under the same conditions in the current edition.
const otherPath: Record<WorkId, {node:string; lines:Record<string,string>}> = {
  'palace-draft-v4': {node:'court-presses', lines:{
    'go-with':'버텼다면 토끼는 용궁에 남아 자라가 어떻게 할지 지켜봤을 거예요.',
    'hold-out':'함께 가겠다고 했다면 자라의 등을 타고 나갈 길이 열렸을 거예요.',
  }},
  'honggildong-v3': {node:'shelter-choice', lines:{
    stay:'떠나기로 했다면 길동은 아버지께 작별 인사를 건넬 수 있었어요.',
    leave:'머물렀다면 아버지가 사람을 세워 지키는 방에서 아침을 맞았을 거예요.',
  }},
  'happy-prince-v1': {node:'ruby-answer', lines:{
    accept:'거절했다면 루비는 왕자에게 남고 제비는 떠날 수 있었어요.',
    decline:'맡았다면 제비가 하룻밤 더 머물며 루비를 어떻게 전할지 골랐을 거예요.',
  }},
  'everlasting-shirt-v1': {node:'today', lines:{
    'invite-line':'둘만 간직하자고 했다면 친구들에게는 그 말이 전해지지 않았을 거예요.',
    'keep-between':'부탁했다면 선생님이 친구들에게 함께 체조하고 싶다는 말을 전할 수 있었어요.',
  }},
  'emperor-clothes-v1': {node:'king-deadline', lines:{
    inspect:'그대로 행진했다면 임금은 베틀을 다시 보지 않고 사람들 앞에 나섰을 거예요.',
    march:'베틀로 갔다면 행진 전에 임금이 직접 옷감을 살펴볼 수 있었어요.',
  }},
};

type Moment = { choice: StoryEvent; consequence?: string | undefined; reply?: StoryEvent | undefined; carried: boolean };

export function choiceMoment(view: Current, solo = false): Moment | undefined {
  if (!hasClassroomDialogue(view.edition)) return;
  const decisions: StoryEvent[] = ownDecisions(view.episode, view.edition, view.events, view.seat);
  const resultFor = (event: StoryEvent) => (hasPictureScenes(view.edition) && pictureConsequence(view.episode, event)) || decisionConsequence(view.episode, event);
  const last = decisions.at(-1);
  // On first entering another scene, recall a consequence the reader actually caused.
  const enteringScene = last && last.scene < view.scene && !view.events.some(event => event.scene === view.scene);
  const echo = choiceEcho(view, last, solo);
  const earlier = enteringScene && !echo ? decisions.filter(event => event.scene === last.scene && resultFor(event)).at(-1) : undefined;
  const choice = earlier ?? last;
  if (!choice) return;
  // One student takes both family roles. Once Gildong reaches his mother,
  // a previous exchange with his father cannot stand in for her reaction.
  if (view.edition === echoEdition && choice.role !== view.role && !enteringScene) return;
  const reply = view.events.find(event => event.id === choice.id + 1 && !choice.private && !event.private && event.actor !== view.seat);
  const change = view.revision === choice.id && !choice.private ? view.board?.facts.find(fact => fact.changed) : null;
  return { choice, consequence: echo ?? decisionConsequence(view.episode, choice, reply) ?? (resultFor(choice) || undefined) ?? (change ? change.label + ' · ' + change.text : undefined), reply, carried: Boolean(earlier) };
}

export function choicePrompt(view: Current, moment?: Moment) {
  const picture = pictureAt(view);
  if (picture) return picture.question;
  if (hasPictureScenes(view.edition) && view.node === 'king-rumor') return '신하에게 물을까요, 길가 사람들의 말을 들을까요?';
  const choice = moment?.choice;
  const point = choice && turningPoints[view.episode][choice.node]?.[choice.action];
  return point && typeof point !== 'string' && point.next === view.node ? point.question : '어떻게 할까요?';
}

export function ChoiceMoment({ view, moment, solo, exchangeVisible = false, replyOnly = false }: { view: Current; moment: Moment; solo: boolean; exchangeVisible?: boolean; replyOnly?: boolean }) {
  const { choice, consequence, reply } = moment;
  const fork = otherPath[view.episode];
  let alternative: string | undefined;
  if (hasPictureScenes(view.edition)) {
    if (fork.node === choice.node) alternative = fork.lines[choice.action];
    if (view.episode === 'palace-draft-v4' && choice.node === 'shore' && choice.action === 'whisper') {
      alternative = '외쳤다면 자라는 파도 소리 너머로 토끼의 말을 들었을 거예요.';
    }
  }
  const line = reply && turnLine(view, reply, solo && reply.actor !== view.seat);
  const showAction = replyOnly && exchangeVisible && !moment.carried;
  if (!showAction && exchangeVisible && !consequence) return null;

  let heading = choice.speech ? '내가 전한 말' : '내가 고른 행동';
  let detail: string | undefined = choice.speech || choice.label;
  if (showAction) {
    heading = '내가 고른 행동';
    detail = simpleChoice(choice.label);
  } else if (exchangeVisible) {
    heading = '내 선택으로 달라진 일';
    detail = undefined;
  } else if (view.edition === echoEdition && choice.role !== view.role) {
    heading = choice.role + '의 선택';
  } else if (moment.carried) {
    heading = '앞 장면에서 고른 선택';
  }
  return <section className="choice-moment" aria-label="내 선택이 남긴 변화" data-choice-moment={choice.node + '/' + choice.action}>
    <p className="moment-choice">
      <strong>{heading}</strong>
      {detail && <span>{detail}</span>}
    </p>
    {consequence && <p className="moment-consequence">{consequence}</p>}
    {alternative && <p className="moment-alternative"><strong>다른 길</strong>　{alternative}</p>}
    {!exchangeVisible && !moment.carried && reply && line && <p className="moment-reply"><strong>{reply.role}{!line.speech && ' · 행동'}</strong> {line.speech ? '“' + line.text + '”' : line.text}</p>}
  </section>;
}
