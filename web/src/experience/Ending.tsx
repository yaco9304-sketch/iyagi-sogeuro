import { useLayoutEffect, useRef, useState } from 'react';
import { supportsEnsembleEvidence } from '../../dist/ensemble-content.js';
import type { StoryEvent } from '../contracts/ensemble.js';
import type { ExtractScreen, ScreenProps } from './Student.js';
import { Button, SceneImage, SourceBlocks } from './Elements.js';
import { choiceLenses, choiceLensButtons } from '../../dist/reading-support.js';
import { lensKind } from '../contracts/ensemble.ts';
import type { LensKind } from '../contracts/ensemble.js';
import { PairMeters, StateBoard } from '../components/StateBoard.js';
import { PrinceDiscussion, princeDiscussionFor } from './PrinceDiscussion.js';

const lensOptions = Object.entries(choiceLensButtons).filter((entry): entry is [LensKind, string] => lensKind(entry[0]) !== '');
function Exchange({ title, event, lens }: { title: string; event: StoryEvent | null; lens?: LensKind | undefined }) {
  const recalled = event?.lens ?? lens;
  return event ? <div><dt>{title} ({event.role})</dt><dd>{event.label}{recalled ? <p className="small lens-recall">고른 까닭은 ‘{choiceLenses[recalled]}’였어요.</p> : null}{event.speech ? <details><summary>그때 쓴 말</summary><p className="student-text">{event.speech}</p></details> : null}</dd></div> : null;
}
const extraTitles = { author: '작가의 뜻을 생각하며 쓴 글', self: '내 경험을 떠올리며 쓴 글' } as const;
export function Ending({ screen, store, state }: ScreenProps<ExtractScreen<'ending'>>) {
  const { scene, learning, pages, question, evidence, sourceScene, firstThought, prompts, lensEvent } = screen, { view, work, solo, art, closed } = scene, { draft, blocked } = state;
  const connected = supportsEnsembleEvidence(view.edition), evidenceForm = view.form === 'evidence-v1', focus = learning?.own ?? learning?.received;
  const princeDiscussion = princeDiscussionFor(view, solo);
  const reflection = view.reflection;
  const [changingMark, setChangingMark] = useState(false);
  const sourcePicker = useRef<HTMLSelectElement>(null);
  useLayoutEffect(() => {
    if (changingMark) sourcePicker.current?.focus();
  }, [changingMark]);
  useLayoutEffect(() => {
    if (state.focus.selector === '#reflection-title' && state.focus.revision) {
      setChangingMark(false);
      const frame = requestAnimationFrame(() => document.getElementById('reflection-title')?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [state.focus]);
  const submission = reflection ? <><h2 id="submitted-thought" tabIndex={-1}>내가 제출한 생각</h2>
    {evidence ? <><p className="small">{reflection.meaning ? '내가 짚은 말' : '함께 짚은 말'} (〈{evidence.title}〉)</p><blockquote>{evidence.text}</blockquote></> : null}
    {reflection.meaning ? <><p className="small">이 말에서 알 수 있는 것</p><blockquote className="student-text">{reflection.meaning}</blockquote><p className="small">이 인물에 대한 내 생각</p></> : null}
    <blockquote className="student-text">{reflection.text}</blockquote>
    {reflection.extra ? <><p className="small">{extraTitles[reflection.extra.kind]}</p><blockquote className="student-text">{reflection.extra.text}</blockquote></> : null}
    <p className="small">{solo ? '이 기기에 보관했어요.' : '선생님에게 제출했어요. 상대에게는 보이지 않아요.'}</p></> : null;
  const sceneSelect = <><label htmlFor="source-scene">{connected ? '함께 읽을 장면' : '근거로 삼을 대목'}</label><select ref={sourcePicker} id="source-scene" name="sourceScene" value={sourceScene} onChange={event => store.sourceScene(Number(event.currentTarget.value))}>{work.scenes.map((scene, index) => <option key={index} value={index}>{scene.title}</option>)}</select></>;
  const submit = <button type="submit" className="primary" disabled={blocked}>{solo ? '내 생각 보관하기' : '선생님에게 제출하기'}</button>;
  const onSubmit = (event: { preventDefault(): void }) => { event.preventDefault(); void store.reflect(); };
  const form = evidenceForm
    ? <form id="reflection" aria-labelledby="reflection-title" onSubmit={onSubmit}>
        <h2 id="reflection-title" tabIndex={-1}>작품을 보며 내 생각 쓰기</h2>
        {evidence ? <div className="source-selection">
          <p className="small" id="reflection-evidence-title">내가 짚은 말 (〈{evidence.title}〉)</p>
          <blockquote id="reflection-evidence">{evidence.text}</blockquote>
        </div> : null}
        <p id="reflection-question">{question}</p>
        <label htmlFor="reflection-meaning">이 말에서 무엇을 알 수 있나요? (필수)</label>
        <textarea id="reflection-meaning" name="meaning" maxLength={500} rows={3} required aria-describedby="reflection-evidence-title reflection-evidence reflection-question" value={draft.meaning} onChange={event => store.setMeaning(event.currentTarget.value)} />
        <label htmlFor="reflection-text">이 말을 읽고 인물을 어떻게 보게 됐나요? (필수)</label>
        <textarea id="reflection-text" name="reflection" maxLength={2000} required aria-describedby="reflection-evidence reflection-question" value={draft.text} onChange={event => store.setText(event.currentTarget.value)} />
        <button type="button" className="source-change" onClick={() => setChangingMark(true)}>짚은 말 바꾸기</button>
        <details className="reflection-more"><summary>더 생각해 보기 (선택)</summary><fieldset className="reflection-extra">
          <legend>어떤 이야기를 더 쓰고 싶나요?</legend>
          {prompts.author ? <label><input type="radio" name="extra-kind" value="author" checked={draft.extraKind === 'author'} onChange={() => store.setExtraKind('author')} /> {prompts.author}</label> : null}
          <label><input type="radio" name="extra-kind" value="self" checked={draft.extraKind === 'self'} onChange={() => store.setExtraKind('self')} /> {prompts.self}</label>
          {draft.extraKind ? <>
            <label htmlFor="reflection-extra">{extraTitles[draft.extraKind]}</label>
            <textarea id="reflection-extra" name="extra" maxLength={1000} rows={3} aria-describedby="reflection-extra-note" value={draft.extraText} onChange={event => store.setExtraText(event.currentTarget.value)} />
            <p id="reflection-extra-note" className="small">{draft.extraKind === 'self' ? (solo ? '이 기기에만 보관해요. 쓰기 싫으면 비워 두어도 돼요.' : '선생님이 읽어요. 쓰기 싫으면 비워 두어도 돼요.') : '비워 두어도 제출할 수 있어요.'}</p>
            <button type="button" className="text-button" onClick={() => store.setExtraKind('')}>고르지 않기</button>
          </> : null}
        </fieldset></details>
        <p className="small">{solo ? '이 기기에 보관해요.' : '제출하면 선생님에게만 보여요.'}</p>
        {submit}
      </form>
    : <form id="reflection" aria-labelledby="reflection-title" onSubmit={onSubmit}>{connected ? <h2 id="reflection-title" tabIndex={-1}>작품을 보며 내 생각 쓰기</h2> : null}{sceneSelect}{connected ? <><p id="reflection-question">{question}</p><p id="reflection-hint" className="small">체험에서 한 행동과 작품의 말을 함께 보며 써 보세요. 생각이 그대로여도 괜찮아요.</p>{evidence ? <div className="source-selection">
      <p className="small">내가 짚은 말 (〈{evidence.title}〉)</p>
      <blockquote>{evidence.text}</blockquote>
      <Button action="clear-source-mark" store={store}>표시 지우기</Button>
    </div> : null}</> : null}<label htmlFor="reflection-text">{connected ? '내 생각과 그 근거가 된 대목 (필수)' : '내 생각과 작품 속 근거'}</label><textarea id="reflection-text" name="reflection" maxLength={2000} required aria-describedby={connected ? 'reflection-question reflection-hint' : undefined} value={draft.text} onChange={event => store.setText(event.currentTarget.value)} />{connected ? <p className="small">{solo ? '이 기기에 보관해요.' : '제출하면 선생님에게만 보여요.'}</p> : null}{submit}</form>;
  return <>
    <div className={connected ? 'ending-overview' : undefined}><div className="ending-art"><SceneImage key={art?.src} art={art} store={store} /></div><div><p className="prose">{view.text}</p>{view.ending ? <section className="ending-card" aria-labelledby="ending-card-title" data-ending={view.ending.id}><p className="small">이 쌍의 결말</p><h2 id="ending-card-title">{view.ending.title}</h2><p>{view.ending.text}</p></section> : null}</div></div>
    <StateBoard board={view.board} motionKey={String(view.revision)} title="이야기가 끝났을 때" />
    <section className={connected ? 'learning-bridge' : undefined}>{connected ? <><h2>이 장면을 원작과 함께 읽기</h2>{learning?.aftermath ? <p className="prose">{learning.aftermath}</p> : null}{focus ? <dl className="learning-exchange"><Exchange title={learning?.own ? '내가 한 행동' : '상대가 한 행동'} event={focus} lens={reflection?.lensEvent === focus.id ? reflection.lens : undefined} /><Exchange title="그 뒤 상대의 행동" event={learning?.reply ?? null} /></dl> : null}{lensEvent !== null && !reflection ? <div className="ending-lens" role="group" aria-labelledby="ending-lens-question"><p id="ending-lens-question" tabIndex={-1}>이 행동을 고른 까닭은?</p><div className="ending-lens__options">{lensOptions.map(([id, label]) => <button key={id} type="button" data-lens={id} aria-pressed={draft.lens === id} disabled={blocked} onClick={() => store.setLens(id)}>{label}</button>)}</div></div> : null}<p className="prose">{learning?.question}</p></> : null}{firstThought ? <details id="initial-thought"><summary>체험 전 내 생각</summary><p className="student-text">{firstThought}</p></details> : null}<div className="footer-actions"><Button action="reading" store={store} primary>{connected ? '관련 원작 대목 읽기' : '원작 이어 읽기'}</Button>{draft.originalFinished && !view.read ? <Button action="read" store={store} disabled={blocked}>{connected ? '이 대목을 읽었어요' : '원작을 읽었어요'}</Button> : null}<Button action="history" store={store}>우리의 말 돌아보기</Button></div></section>
    {view.read && !view.comparisons ? <p className="waiting">다른 쌍도 원작을 읽으면 결과를 함께 비교해요.</p> : null}
    {view.comparisons ? <>
      {connected ? <details className="learning-comparisons">
        <summary>{solo ? (evidenceForm && screen.previous ? '지난 시도와 이번 시도 견주기' : '내 선택과 남은 일') : princeDiscussion ? '두 쌍의 결과를 보고 모둠에서 이야기하기' : '두 쌍의 선택과 결과'}</summary>
        {princeDiscussion ? <PrinceDiscussion turns={princeDiscussion} /> : null}
        <Comparisons screen={screen} showDifference={!princeDiscussion} />
        {evidenceForm && !princeDiscussion ? <p className="prose critique-question">{prompts.critique}</p> : null}
      </details> : <><h2>{solo ? '내 선택과 남은 일' : '두 쌍의 선택과 결과'}</h2><Comparisons screen={screen} /><p className="prose">{view.question}</p></>}
      {submission ?? (connected ? (
        evidenceForm && evidence && !changingMark ? form :
        <div className={evidenceForm ? 'learning-picker' : 'learning-workspace'}>
          <section className="learning-source"><h2 id="source-picker-title" tabIndex={-1}>작품에서 살펴볼 말</h2>
            {evidenceForm ? <>{sceneSelect}<p className="small">기억에 남은 말이나 내 생각의 근거가 되는 말을 하나 짚어 보세요.</p></> : null}
            {pages.map(page => <details key={page.index} id={`source-page-${page.index}`}><summary>{page.title}</summary><p className="small">{page.label}</p>
              <SourceBlocks view={view} page={page} index={page.index} sourceScene={sourceScene} sourceMark={draft.sourceMark} sceneCount={work.scenes.length} store={store}
                {...(evidenceForm ? { focusAfterMark: '#reflection-title', afterMark: () => setChangingMark(false) } : {})} />
              <p className="small">{page.source}</p>
            </details>)}
            {changingMark && evidence ? <button type="button" onClick={() => { setChangingMark(false); requestAnimationFrame(() => document.getElementById('reflection-title')?.focus()); }}>짚어 둔 말로 계속 쓰기</button> : null}
          </section>
          {evidenceForm ? null : form}
        </div>
      ) : form)}
    </> : null}
    <div className="footer-actions"><Button action="download" store={store}>내 기록 내려받기</Button>{solo ? <Button action="restart" store={store}>새 시도로 다시 해 보기</Button> : closed ? <Button action="forget" store={store}>다른 수업으로</Button> : null}</div>
  </>;
}
function PairDifference({ pairs }: { pairs: NonNullable<ExtractScreen<'ending'>['scene']['view']['comparisons']> }) {
  const [first, second] = pairs;
  if (!first || !second) return null;
  for (const firstAction of first.events) {
    if (firstAction.private) continue;
    const secondAction = second.events.find(event => !event.private && event.node === firstAction.node && event.actor === firstAction.actor && event.scene === firstAction.scene);
    if (!secondAction || secondAction.action === firstAction.action) continue;
    return <section className="pair-discussion">
      <h3>같은 장면에서 왜 다르게 골랐나요?</h3>
      <p><strong>{firstAction.role}의 차례</strong></p>
      <ul><li><strong>{first.pair}쌍</strong> {firstAction.label}</li><li><strong>{second.pair}쌍</strong> {secondAction.label}</li></ul>
      <p>서로 고른 까닭을 들려주세요. 친구 이야기를 듣고 떠오른 생각은 내 글에 담아도 좋아요.</p>
    </section>;
  }
  return null;
}
function Comparisons({ screen, showDifference = true }: { screen: ExtractScreen<'ending'>; showDifference?: boolean }) {
  const { view, solo } = screen.scene, previous = solo && view.form === 'evidence-v1' ? screen.previous : null;
  return <>{showDifference && !solo && supportsEnsembleEvidence(view.edition) && view.comparisons ? <PairDifference pairs={view.comparisons} /> : null}<div className="compare">{previous ? <section data-previous-attempt><h3>지난 시도의 결과</h3><p>{previous.outcome || '체험을 마쳤어요.'}</p>{previous.events.map(event => <p key={event.id}><strong>{event.role}</strong> {event.label}</p>)}</section> : null}{view.comparisons?.map(pair => <section key={pair.pair}><h3>{solo ? (previous ? '이번 시도의 결과' : '내 선택의 결과') : `${pair.pair}쌍의 결과`}</h3>{pair.ending ? <p className="pair-ending">〈{pair.ending.title}〉</p> : null}{pair.meters ? <PairMeters meters={pair.meters} /> : null}<p>{pair.outcome}</p>{supportsEnsembleEvidence(view.edition) ? pair.events.map(event => <p key={event.id}><strong>{event.role}</strong> {event.label}</p>) : <details><summary>선택한 행동 보기</summary>{pair.events.map(event => <p key={event.id}><strong>{event.role}</strong> {event.label}</p>)}</details>}</section>)}</div></>;
}
