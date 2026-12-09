import { hasClassroomDialogue, ensembleWork } from '../../dist/ensemble-content.js';
import { dialogueLine, dialogueScene } from '../../dist/ensemble-content-v13.js';
import { sceneLine } from '../../dist/prince-scene-lines.js';
import type { Current, StoryEvent } from '../contracts/ensemble.ts';

type Exchange = { choice: StoryEvent; response: StoryEvent };

export function sharedPairFork(view: Current) {
  if (!hasClassroomDialogue(view.edition) || view.comparisons?.length !== 2) return null;
  const own = view.comparisons.find(pair => pair.pair === view.world);
  const peer = view.comparisons.find(pair => pair.pair !== view.world);
  if (!own || !peer) return null;
  const work = ensembleWork(view.episode, view.edition);
  const exchanges = (events: StoryEvent[]): Exchange[] => events.flatMap((choice, i) => {
    const response = events[i + 1], node = work.nodes[choice.node];
    if (!response || response.id !== choice.id + 1 || choice.private || response.private ||
        choice.actor === response.actor || choice.scene !== response.scene ||
        node?.kind === 'bridge' || work.nodes[response.node]?.kind === 'bridge' || !(node?.choices.length > 1)) return [];
    return [{ choice, response }];
  });
  const others = exchanges(peer.events);
  const conversations = exchanges(view.events).flatMap(mine => {
    const other = others.find(turn => turn.choice.node === mine.choice.node && turn.choice.actor === mine.choice.actor);
    return other ? [{ mine, other, same: other.choice.action === mine.choice.action && other.response.node === mine.response.node && other.response.action === mine.response.action }] : [];
  });
  const focus = dialogueScene(view.episode, view.edition);
  const atFocus = (turn: typeof conversations[number]) => turn.mine.choice.node === focus?.node &&
    turn.mine.response.node === focus.replyNode && turn.other.response.node === focus.replyNode;
  const fork = conversations.find(turn => atFocus(turn) && !turn.same) ?? conversations.find(turn => !turn.same) ??
    conversations.find(atFocus) ?? conversations[0];
  return fork ? { ...fork, title: work.scenes[fork.mine.choice.scene].title } : null;
}

export function SharedFork({ view, fork }: { view: Current; fork: NonNullable<ReturnType<typeof sharedPairFork>> }) {
  const peerAction = (event: StoryEvent) => {
    const line = dialogueLine(view.episode, view.edition, event.node, event.action);
    const scene = dialogueScene(view.episode, view.edition);
    return line && scene ? scene.opening + line.end : event.label;
  };
  return <section className="shared-fork" data-class-fork>
    <h3>{fork.title}</h3>
    <p><strong>우리 쌍에서 오간 말과 행동</strong></p>
    <dl>{[fork.mine.choice, fork.mine.response].map(event => {
      const line = sceneLine(view.episode, event, view.edition);
      return <div key={event.id}><dt>{event.role}</dt><dd className="student-text">{line.speech ? '“' + line.text + '”' : line.text}</dd></div>;
    })}</dl>
    {fork.same ? <p>다른 쌍도 같은 행동을 골랐어요. 각 쌍이 실제로 주고받은 말을 서로 읽어 주세요.</p> :
      <><p><strong>다른 쌍이 고른 행동</strong></p>
        <dl>{[fork.other.choice, fork.other.response].map(event => <div key={event.id}>
          <dt>{event.role}</dt><dd>{peerAction(event)}</dd></div>)}</dl>
        <p>다른 쌍이 그때 주고받은 말도 들어 보세요.</p></>}
    <p>상대의 마음을 짐작하게 한 말이나 행동은 무엇이었나요?</p>
  </section>;
}
