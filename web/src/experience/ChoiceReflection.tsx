import { useLayoutEffect, useRef } from 'react';
import { choiceExchange, recalledEvents } from '../../dist/feedback-exchange.js';
import { QuotePicker } from '../components/FeedbackNote.js';
import { sceneLine } from '../../dist/prince-scene-lines.js';
import type { Current, StoryEvent } from '../contracts/ensemble.js';
import type { WorkId } from '../contracts/common.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { SceneImage } from './Elements.js';
import type { ExtractScreen, ScreenProps } from './Student.js';

type Reasons = readonly [string, string];
const reasonsByRole: Record<WorkId, readonly [readonly Reasons[], readonly Reasons[]]> = {
  'palace-draft-v4': [
    [
      ['용왕이 내 말을 믿을지 궁금했어요.', '수궁에서 벗어날 길을 찾고 싶었어요.'],
      ['자라가 어디까지 데려다줄지 알고 싶었어요.', '육지에 닿기 전에는 마음을 놓을 수 없었어요.'],
      ['이제 내 몸을 내가 지킬 수 있다고 생각했어요.', '자라가 돌아가서 할 말이 마음에 걸렸어요.'],
    ], [
      ['용왕의 병이 걱정됐어요.', '토끼의 말을 어디까지 믿을지 망설였어요.'],
      ['용왕과 한 약속을 지키고 싶었어요.', '토끼에게 어디까지 약속할 수 있을지 생각했어요.'],
      ['용왕에게 어떻게 알릴지 생각했어요.', '토끼가 내 말을 들어 줄지 궁금했어요.'],
    ],
  ],
  'honggildong-v3': [
    [
      ['아버지께 내 마음을 알리고 싶었어요.', '내 말을 들은 아버지가 뭐라고 하실지 궁금했어요.'],
      ['어머니의 걱정을 덜어 드리고 싶었어요.', '어머니께 내 뜻을 알리고 싶었어요.'],
      ['떠나기 전에 가족에게 해 둘 말이 있었어요.', '앞으로 내 몸을 어떻게 지킬지 생각했어요.'],
      ['내 선택이 무리에게 어떤 영향을 줄지 생각했어요.', '내 힘으로 누구를 도울 수 있을지 생각했어요.'],
    ], [
      ['길동의 말을 좀 더 듣고 싶었어요.', '집안의 법도가 마음에 걸렸어요.'],
      ['길동이 다치지 않을까 걱정됐어요.', '아들이 무슨 생각을 하는지 듣고 싶었어요.'],
      ['길동을 안전하게 지키고 싶었어요.', '아들이 스스로 정한 길도 생각했어요.'],
      ['길동이 무사한지 알고 싶었어요.', '집안사람들에게 어떤 일이 생길지 생각했어요.'],
    ],
  ],
  'happy-prince-v1': [
    [
      ['창 너머로 본 아이가 마음에 걸렸어요.', '내가 갈 수 없는 곳에 제비가 가 줄지 궁금했어요.'],
      ['추위에 떨던 작가가 생각났어요.', '내 눈을 떼어야 하는 제비의 마음도 궁금했어요.'],
      ['소녀에게 지금 필요한 게 무엇인지 생각했어요.', '눈이 보이지 않게 된 뒤의 일도 생각했어요.'],
      ['거리에서 무슨 일이 일어나는지 알고 싶었어요.', '제비가 어디에서 겨울을 날지 생각했어요.'],
    ], [
      ['추워지기 전에 떠나야 한다는 게 마음에 걸렸어요.', '왕자가 본 집을 나도 살펴보고 싶었어요.'],
      ['작가에게 내가 해 줄 수 있는 일을 생각했어요.', '왕자의 눈을 건드려도 될지 망설였어요.'],
      ['소녀가 보석을 받으면 어떻게 될지 생각했어요.', '떠난 뒤 왕자 곁에 누가 있을지 생각했어요.'],
      ['따뜻한 곳까지 날아갈 힘을 생각했어요.', '내가 본 것을 왕자에게 들려주고 싶었어요.'],
    ],
  ],
  'everlasting-shirt-v1': [
    [
      ['친구들과 함께 체조하고 싶었어요.', '친구들 앞에서 어디까지 말할지 생각했어요.'],
      ['내 사정을 내가 말하고 싶었어요.', '친구들이 내 말을 어떻게 들을지 생각했어요.'],
      ['내 이야기를 어디까지 들려줄지 정하고 싶었어요.', '다시 친구들과 수업하고 싶었어요.'],
    ], [
      ['창남에게 먼저 물어보고 싶었어요.', '친구들이 듣는 자리가 마음에 걸렸어요.'],
      ['창남이 수업에 함께할 방법을 찾고 싶었어요.', '창남이 스스로 말할 때를 기다리고 싶었어요.'],
      ['창남이 말하고 싶은 만큼만 듣고 싶었어요.', '내가 미처 몰랐던 사정이 궁금했어요.'],
    ],
  ],
  'emperor-clothes-v1': [
    [
      ['내 눈에 무엇이 보였는지 생각했어요.', '보이지 않는다고 하면 사람들이 뭐라고 할지 걱정됐어요.'],
      ['내가 본 것을 임금에게 어떻게 말할지 고민했어요.', '다른 사람도 옷감을 보았는지 궁금했어요.'],
      ['거리에서 들은 말을 임금에게 전하고 싶었어요.', '지금 입을 열면 무슨 일이 생길지 생각했어요.'],
    ], [
      ['신하가 실제로 본 것을 알고 싶었어요.', '사람들이 나를 어떻게 볼지 걱정됐어요.'],
      ['옷감을 직접 확인하고 싶었어요.', '신하의 보고를 얼마나 믿을지 생각했어요.'],
      ['사람들이 보는 앞에서 멈출 수 있을지 고민했어요.', '아이의 말이 내 눈에 보인 것과 맞는지 생각했어요.'],
    ],
  ],
};

const readingQuestions: Record<WorkId, string> = {
  'palace-draft-v4': '이 장면에서 누구의 말을 어디까지 믿을 수 있었나요?',
  'honggildong-v3': '인물이 하고 싶어도 쉽게 하기 어려운 말이나 행동은 무엇이었나요?',
  'happy-prince-v1': '누군가를 걱정하는 마음이 어떤 말이나 행동에서 드러났나요?',
  'everlasting-shirt-v1': '이 자리에서 인물이 들려주고 싶었던 말은 어디까지였을까요?',
  'emperor-clothes-v1': '인물이 본 것과 입 밖에 낸 말은 어떻게 이어졌나요?',
};

function reasons(view: Current, choice: StoryEvent): Reasons {
  if (choice.actor !== view.seat) return ['그 인물이 무엇을 알고 있었는지 궁금했어요.', '내가 그 자리에 있었다면 어땠을지 생각했어요.'];
  if (choice.node === 'next-step' && choice.action === 'decoys') return ['쫓아오는 사람들의 눈을 돌리고 싶었어요.', '무리가 몸을 피할 시간을 벌고 싶었어요.'];
  if (choice.node === 'classroom-practice') return ['친구들과 함께 체조하고 싶었어요.', '내 옷 이야기는 여기서 마치고 싶었어요.'];
  return reasonsByRole[view.episode][choice.actor][choice.scene] ?? ['상대가 어떤 마음인지 궁금했어요.', '이 선택 뒤에 어떤 일이 생길지 생각했어요.'];
}

export function RememberedExchange({ view, choice }: { view: Current; choice: StoryEvent }) {
  return <dl className="remembered-exchange" data-recalled-choice={choice.id}>
    {(recalledEvents(view.episode, view.edition, view.events, choice) as StoryEvent[]).map(event => {
      const line = sceneLine(view.episode, event, view.edition);
      return <div key={event.id}><dt>{event.role} · {event.id === choice.id ? '돌아본 선택' : event.id < choice.id ? '바로 앞에서' : '그다음에'}</dt>
        <dd className="student-text">{line.speech ? '“' + line.text + '”' : line.text}</dd></div>;
    })}
  </dl>;
}

type Props = ScreenProps<ExtractScreen<'ending'>> & { choices: StoryEvent[]; onBack(): void };
export function ChoiceReflection({ screen, state, store, choices, onBack }: Props) {
  const { view, work, solo, art } = screen.scene;
  const { draft } = state;
  const choice = choices.find(c => c.id === draft.choiceEvent) ?? (choices.length === 1 ? choices[0] : undefined);
  const readOnly = Boolean(view.reflection) || screen.scene.closed;
  const note = choice ? draft.choiceNotes[choice.id] : undefined;
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { title.current?.focus({preventScroll: true}); }, []);
  return <div className="paper-book paper-book--scene ending-book choice-memory">
    <PaperEdges /><div className="paper-spread paper-ending">
      <section className="paper-leaf paper-copy memory-scene">
        <h1 ref={title} tabIndex={-1} id="reflection-title">내 선택을 돌아보며</h1>
        <label htmlFor="reflection-choice">다시 보고 싶은 순간</label>
        <select id="reflection-choice" value={choice?.id ?? ''} onChange={e => store.chooseReflectionEvent(Number(e.currentTarget.value))}>
          <option value="" disabled>내 선택에서 하나 고르기</option>
          {choices.map((c, i) => <option key={c.id} value={c.id}>{i + 1}. {c.role} · {c.speech || c.label}</option>)}
        </select>
        {choice && <><p className="small">{work.scenes[choice.scene]?.title}</p><RememberedExchange view={view} choice={choice} /></>}
        {solo && choice?.actor === view.seat && <button type="button" className="text-button" data-replay-choice={choice.id} onClick={() => store.replayChoice(choice.id)}>이 선택부터 다시 해 보기</button>}
        <button type="button" className="text-button memory-back" onClick={onBack}>결말로 돌아가기</button>
      </section>
      {choice && !readOnly ? <form className="paper-leaf choice-reflection" id="reflection" aria-labelledby="memory-question" onSubmit={event => {
        event.preventDefault(); void store.reflectOnChoice();
      }}><div className="paper-copy reflection-fields">
        {solo && <p className="small">읽기 도움</p>}
        <h2 id="memory-question">{solo ? readingQuestions[view.episode] : choice.actor === view.seat ? '그때 무슨 생각이 들었나요?' : '이 장면이 왜 기억에 남나요?'}</h2>
        <fieldset className="reflection-reasons"><legend>마음에 가까운 문장 고르기</legend>
          {reasons(view, choice).map(reason => <button type="button" key={reason} aria-pressed={note?.mode === 'picked' && note.text === reason}
            onClick={() => store.setChoiceNote(choice.id, note?.mode === 'picked' && note.text === reason ? '' : reason, 'picked')}>{reason}</button>)}
        </fieldset>
        <QuotePicker exchange={choiceExchange(view.episode, view.edition, view.events, choice, work.scenes[choice.scene]?.title ?? '')}
          selected={note?.quote ?? ''} onChoose={phrase => store.chooseQuote(choice.id, phrase)}/>
        {note?.quote && <blockquote className="student-text">내가 짚은 구절 · {note.quote}</blockquote>}
        <label htmlFor="reflection-text">내 말로 써도 좋아요</label>
        <textarea id="reflection-text" name="reflection" required={!note?.quote} maxLength={2000} rows={2} value={note?.text ?? ''} onChange={e => store.setChoiceNote(choice.id, e.currentTarget.value, 'written')} />
        <p className="small">{solo ? '이 기기에 보관해요.' : '제출하면 선생님에게만 보여요.'}</p>
      </div><footer className="footer-actions reflection-save"><button type="submit" className="primary" disabled={state.blocked}>{solo ? '내 생각 보관하기' : '선생님에게 제출하기'}</button>{solo && <a href="index.html#solo">이대로 마치기</a>}</footer></form> : art ? <div className="paper-leaf paper-illustration ending-art"><SceneImage art={art} scopeKey={screen.scene.readingKey} store={store} /></div> : <div className="paper-leaf" aria-hidden="true" />}
    </div>
  </div>;
}
