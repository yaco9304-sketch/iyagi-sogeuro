import { readingQuestions } from '../books/reading-inquiry.js';
import { useLayoutEffect, useRef } from 'react';
import { choiceExchange, recalledEvents } from '../../dist/feedback-exchange.js';
import { QuotePicker } from '../components/FeedbackNote.js';
import { playedLine } from '../books/choice-comparison.js';
import type { Current, StoryEvent } from '../contracts/ensemble.js';
import { reasonsForChoice } from './choice-reasons.js';
import { turnLine } from './partner-line.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { SceneImage } from './Elements.js';
import type { ExtractScreen, ScreenProps } from './Student.js';

export function RememberedExchange({ view, choice, solo }: { view: Current; choice: StoryEvent; solo: boolean }) {
  return <dl className="remembered-exchange" data-recalled-choice={choice.id}>
    {(recalledEvents(view.episode, view.edition, view.events, choice) as StoryEvent[]).map(event => {
      const line = turnLine(view, event, solo && event.actor !== view.seat);
      return <div key={event.id}><dt>{event.role} · {event.id === choice.id ? '돌아본 선택' : event.id < choice.id ? '바로 앞에서' : '그다음에'}</dt>
        <dd className="student-text">{line.speech ? '“' + line.text + '”' : line.text}</dd></div>;
    })}
  </dl>;
}

function OtherPerspective({view,choice}: {view:Current; choice:StoryEvent}) {
  const beside = (recalledEvents(view.episode,view.edition,view.events,choice) as StoryEvent[]).find(e => e.actor !== choice.actor);
  return <details className="other-perspective"><summary>{beside ? beside.role + '의 자리에서는?' : '다른 인물은 무엇을 알 수 있었을까요?'}</summary>
    {beside ? <p>{beside.role}의 자리에서 {beside.id < choice.id ? '내 대답을 기다릴 때는 어떤 마음이었을까요?' : '방금 내 선택을 마주했을 때는 어떤 마음이었을까요?'}</p>
      : <p>{choice.private ? '내가 혼자 한 선택이에요. 다른 인물도 그 일을 알 수 있었을까요?' : '이 순간에 상대가 한 대답은 기록에 없어요. 내 말이나 행동에서 무엇을 알 수 있었을까요?'}</p>}
  </details>;
}

type Props = ScreenProps<ExtractScreen<'ending'>> & { choices: StoryEvent[]; onBack(): void };
export function ChoiceReflection({ screen, state, store, choices, onBack }: Props) {
  const { view, work, solo, art } = screen.scene;
  const { draft } = state;
  const choice = choices.find(c => c.id === draft.choiceEvent) ?? (choices.length === 1 ? choices[0] : undefined);
  const readOnly = Boolean(view.reflection) || screen.scene.closed;
  const note = choice ? draft.choiceNotes[choice.id] : undefined;
  const suggestions = choice && choice.actor === view.seat ? reasonsForChoice(view.episode, choice) : undefined;
  const reasons = [...new Set([...(suggestions ?? []), ...(note?.picked ? [note.picked] : [])])];
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { title.current?.focus({preventScroll: true}); }, []);
  return <div className="paper-book paper-book--scene ending-book choice-memory">
    <PaperEdges /><div className="paper-spread paper-ending">
      <section className="paper-leaf paper-copy memory-scene">
        <h1 ref={title} tabIndex={-1} id="reflection-title">내 선택을 돌아보며</h1>
        <label htmlFor="reflection-choice">다시 보고 싶은 순간</label>
        <select id="reflection-choice" value={choice?.id ?? ''} onChange={e => store.chooseReflectionEvent(Number(e.currentTarget.value))}>
          <option value="" disabled>내 선택에서 하나 고르기</option>
          {choices.map((c, i) => <option key={c.id} value={c.id}>{i + 1}. {c.role} · {playedLine(view.episode,view.edition,c)}</option>)}
        </select>
        {choice && <><p className="small">{work.scenes[choice.scene]?.title}</p><RememberedExchange view={view} choice={choice} solo={solo} />
          {solo && (readOnly || note?.picked || note?.text.trim() || note?.quote) && <OtherPerspective key={choice.id} view={view} choice={choice}/>}</>}
        {solo && choice?.actor === view.seat && <button type="button" className="text-button" data-replay-choice={choice.id} onClick={() => store.replayChoice(choice.id)}>이 선택부터 다시 해 보기</button>}
        <button type="button" className="text-button memory-back" onClick={onBack}>결말로 돌아가기</button>
      </section>
      {choice && !readOnly ? <form className="paper-leaf choice-reflection" id="reflection" aria-labelledby="memory-question" onSubmit={event => {
        event.preventDefault(); void store.reflectOnChoice();
      }}><div className="paper-copy reflection-fields">
        {solo && <p className="small">책을 열 때의 질문</p>}
        <h2 id="memory-question">{solo ? readingQuestions[view.episode] : choice.actor === view.seat ? '그때 무슨 생각이 들었나요?' : '이 장면이 왜 기억에 남나요?'}</h2>
        {!solo && <details><summary>책을 열 때의 질문</summary><p>{readingQuestions[view.episode]}</p></details>}
        {reasons.length > 0 && <fieldset className="reflection-reasons"><legend>마음에 가까운 문장 고르기</legend>
          {reasons.map(reason => <button type="button" key={reason} aria-pressed={note?.picked === reason}
            onClick={() => store.setChoiceNote(choice.id, note?.picked === reason ? '' : reason, 'picked')}>{reason}</button>)}
        </fieldset>}
        <QuotePicker key={choice.id} startOpen={!reasons.length} exchange={choiceExchange(view.episode, view.edition, view.events, choice, work.scenes[choice.scene]?.title ?? '', solo ? view.seat : -1)}
          selected={note?.quote ?? ''} onChoose={phrase => store.chooseQuote(choice.id, phrase)}/>
        {note?.quote && <blockquote className="student-text">내가 짚은 구절 · {note.quote}</blockquote>}
        <label htmlFor="reflection-text">내 말로 써도 좋아요</label>
        <textarea id="reflection-text" name="reflection" required={!note?.quote && !note?.picked} maxLength={2000} rows={2} value={note?.text ?? ''} onChange={e => store.setChoiceNote(choice.id, e.currentTarget.value, 'text')} />
        <p className="small">{solo ? '이 기기에 보관해요.' : '제출하면 선생님에게만 보여요.'}</p>
      </div><footer className="footer-actions reflection-save"><button type="submit" className="primary" disabled={state.blocked}>{solo ? '내 생각 보관하기' : '선생님에게 제출하기'}</button>{solo && <a href="index.html#solo">이대로 마치기</a>}</footer></form> : art ? <div className="paper-leaf paper-illustration ending-art"><SceneImage art={art} scopeKey={screen.scene.readingKey} store={store} /></div> : <div className="paper-leaf" aria-hidden="true" />}
    </div>
  </div>;
}
