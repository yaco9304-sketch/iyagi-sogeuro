import { InformationDialog } from '../components/InformationDialog.js';
import { StudentFeedback } from '../components/FeedbackNote.js';
import { useLayoutEffect, useRef, useState } from 'react';
import { hasClassroomDialogue, canReflectIndividually, hasSpringEdition, hasDeepEnsemble, hasExpandedStory, isRevisedEdition, supportsEnsembleEvidence } from '../../dist/ensemble-content.js';
import type { StoryEvent } from '../contracts/ensemble.js';
import type { ExtractScreen, ScreenProps } from './Student.js';
import { Button, Heading, SceneImage, SourceBlocks } from './Elements.js';
import { choiceLenses, choiceLensButtons } from '../../dist/reading-support.js';
import { lensKind, canAddChoiceSource } from '../contracts/ensemble.ts';
import type { LensKind } from '../contracts/ensemble.js';
import { PairMeters, StateBoard } from '../components/StateBoard.js';
import { PrinceDiscussion, princeDiscussionFor } from './PrinceDiscussion.js';
import { SharedFork, sharedPairFork } from './SharedFork.js';
import { commonOriginal } from './prince-discussion.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { reflectionChoices, reflectionChoice } from '../../dist/ensemble-engine.js';
import { ChoiceReflection, RememberedExchange } from './ChoiceReflection.js';
import { EndingBook, type EndingPosition } from './EndingBook.js';

const lensOptions = Object.entries(choiceLensButtons).filter((entry): entry is [LensKind, string] => lensKind(entry[0]) !== '');
const sceneMeaningTitles = new Set([
  '왕자를 두고 한 말들',
  '보석을 받은 작가와 소녀',
  '담장 안의 기쁨과 납 심장의 눈물',
  '신기한 먼 나라와 가장 큰 신비',
  '은인이라 믿은 용왕과 의심한 신하',
  '사정을 들은 교실의 침묵',
  '두 벌 남았다는 거짓말과 어머니의 눈',
  '아이의 말 뒤에도 계속한 행진',
  '임금의 속생각과 입에서 입으로 퍼진 칭찬',
]);

function Exchange({ title, event, lens }: { title: string; event: StoryEvent | null; lens?: LensKind | undefined }) {
  const recalled = event?.lens ?? lens;
  return event ? <div><dt>{title} ({event.role})</dt><dd>{event.label}{recalled ? <p className="small lens-recall">고른 까닭은 ‘{choiceLenses[recalled]}’였어요.</p> : null}{event.speech ? <details><summary>그때 쓴 말</summary><p className="student-text">{event.speech}</p></details> : null}</dd></div> : null;
}
const extraTitles = { author: '작가의 뜻을 생각하며 쓴 글', self: '내 경험을 떠올리며 쓴 글' } as const;
export function Ending({ screen, store, state }: ScreenProps<ExtractScreen<'ending'>>) {
  const { scene, learning, pages, question, evidence, sourceScene, firstThought, prompts, bookmarks, lensEvent } = screen, { view, work, solo, art, closed } = scene, { draft, blocked } = state;
  const connected = supportsEnsembleEvidence(view.edition), evidenceForm = view.form === 'evidence-v1', focus = learning?.own ?? learning?.received;
  const princeEnding = canReflectIndividually(view.episode, view.edition), deep = hasDeepEnsemble(view.edition);
  const expandedStory = hasExpandedStory(view.edition);
  const revised = isRevisedEdition(view.edition);
  const commonPassage = !solo ? commonOriginal(view.episode, view.edition) : null;
  const princeDiscussion = princeDiscussionFor(view, solo);
  const fork = !solo ? sharedPairFork(view) : null;
  const reflection = view.reflection;
  const inbox = scene.feedback;
  const teacherReply = inbox && <InformationDialog title="선생님이 보낸 답장" label="선생님 답장">
    <StudentFeedback key={inbox.round + inbox.participant + inbox.notice.revision} round={inbox.round} participant={inbox.participant} notice={inbox.notice} read={store.readFeedback} send={store.sendFeedbackReply}/>
  </InformationDialog>;
  const currentEnding = hasSpringEdition(view.edition) && view.ending !== null;
  const [study, setStudy] = useState(view.read || reflection !== null || closed);
  const bookPosition = useRef<EndingPosition | null>(null);
  const [writingFromPlay, setWritingFromPlay] = useState<'write' | 'review' | null>(null);
  const choices: StoryEvent[] = evidenceForm ? reflectionChoices(view.episode, view.edition, view.events, view.seat) : [];
  const savedChoice: StoryEvent | null = reflection?.kind === 'choice' ? reflectionChoice(view.episode, view.edition, view.events, view.seat, reflection.choiceEvent) : null;
  const [showStudyRecord, setShowStudyRecord] = useState(false);
  const [changingMark, setChangingMark] = useState(false);
  const sourcePicker = useRef<HTMLSelectElement>(null);
  const lastReflectionFocus = useRef(0);
  useLayoutEffect(() => {
    if (changingMark) sourcePicker.current?.focus();
  }, [changingMark]);
  useLayoutEffect(() => {
    if (state.dialog === null && state.focus.selector === '#reflection-title' && state.focus.revision > lastReflectionFocus.current) {
      lastReflectionFocus.current = state.focus.revision;
      setChangingMark(false);
      const frame = requestAnimationFrame(() => {
        const title = document.getElementById('reflection-title');
        if (title) {
          const reduced = document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
          title.focus({ preventScroll: true });
          title.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
          return;
        }
        document.getElementById('source-picker-title')?.focus({ preventScroll: state.focus.preventScroll });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [state.focus, state.dialog]);
  const submission = reflection ? <><h2 id="submitted-thought" tabIndex={-1}>{solo ? '내가 남긴 생각' : '선생님께 제출한 생각'}</h2>

    {reflection.kind !== 'choice' && evidence ? <><p className="small">{reflection.meaning ? '내가 짚은 말' : '함께 짚은 말'} (〈{evidence.title}〉)</p><blockquote>{evidence.text}</blockquote></> : null}
    {reflection.meaning ? <><p className="small">이 말에서 알 수 있는 것</p><blockquote className="student-text">{reflection.meaning}</blockquote><p className="small">이 인물에 대한 내 생각</p></> : null}
    {reflection.quote && <blockquote>체험에서 짚은 구절 · {reflection.quote}</blockquote>}
    {savedChoice && <p className="small">{reflection.reasonMode === 'quoted' ? '체험에서 내가 짚은 구절' : '선택을 돌아보며 남긴 생각'}</p>}
    <blockquote className="student-text">{reflection.text}</blockquote>
    <p className="small">{solo ? '이 기기에 보관했어요.' : '선생님에게 제출했어요. 상대에게는 보이지 않아요.'}</p>
    {savedChoice && <details><summary>이 생각을 남긴 선택</summary><RememberedExchange view={view} choice={savedChoice} /></details>}
    {reflection.addition && evidence && <section className="source-selection" aria-label="덧붙인 원작 대목"><p className="small">나중에 짚은 말 · {evidence.title}</p>
      <blockquote>{evidence.text}</blockquote>{reflection.addition.text && <><p className="small">다시 읽고 든 생각</p><p className="student-text">{reflection.addition.text}</p></>}</section>}
    {!closed && canAddChoiceSource(view) && <button type="button" id="append-reading" onClick={() => store.open('reading', undefined, 'append-reading')}>원작 한 줄 덧붙이기</button>}
    {reflection.extra ? <><p className="small">{extraTitles[reflection.extra.kind]}</p><blockquote className="student-text">{reflection.extra.text}</blockquote></> : null}
    </> : null;
  const sceneSelect = <><label htmlFor="source-scene">{connected ? '함께 읽을 장면' : '근거로 삼을 대목'}</label><select ref={sourcePicker} id="source-scene" name="sourceScene" value={sourceScene} onChange={event => store.sourceScene(Number(event.currentTarget.value))}>{work.scenes.map((scene, index) => <option key={index} value={index}>{scene.title}</option>)}</select></>;
  const submit = <button type="submit" className="primary" disabled={blocked}>{solo ? '내 생각 보관하기' : '선생님에게 제출하기'}</button>;
  const onSubmit = (event: { preventDefault(): void }) => { event.preventDefault(); void store.reflect(); };
  const lensAction = view.events.find(event => event.id === lensEvent);
  const lens = lensEvent !== null && !reflection ? <div className="ending-lens" role="group" aria-labelledby="ending-lens-question"><p id="ending-lens-question" tabIndex={-1}>{hasClassroomDialogue(view.edition) ? '이 행동을 고른 까닭은? (선택)' : '이 행동을 고른 까닭은?'}</p>{princeEnding && lensAction ? <p className="small">{lensAction.label}</p> : null}<div className="ending-lens__options">{lensOptions.map(([id, label]) => <button key={id} type="button" data-lens={id} aria-pressed={draft.lens === id} disabled={blocked} onClick={() => store.setLens(id)}>{label}</button>)}</div></div> : null;
  const secondPromptLabel = deep && evidence && sceneMeaningTitles.has(evidence.title)
    ? '이 표현을 근거로 인물이나 장면의 뜻에 대한 내 생각 쓰기 (필수)'
    : princeEnding ? '이 표현을 근거로 인물에 대한 내 생각 쓰기 (필수)' : '이 말을 읽고 인물을 어떻게 보게 됐나요? (필수)';
  const form = evidenceForm
    ? <form id="reflection" aria-labelledby="reflection-title" onSubmit={onSubmit}>
        <h2 id="reflection-title" tabIndex={-1}>작품을 보며 내 생각 쓰기</h2>
        {deep && firstThought.trim() ? <div className="initial-thought-compare" data-initial-thought-compare>
          <p className="small">체험 전 내 생각</p>
          <blockquote className="student-text">{firstThought}</blockquote>
          <p className="small">처음 생각과 지금 읽은 대목을 나란히 살펴보세요. 생각이 그대로여도 작품 속 까닭이 더 분명해졌다면 좋아요.</p>
        </div> : null}
        {evidence ? <div className="source-selection">
          <p className="small" id="reflection-evidence-title">내가 짚은 말 (〈{evidence.title}〉)</p>
          <blockquote id="reflection-evidence">{evidence.text}</blockquote>
        </div> : null}
        <p id="reflection-question">{question}</p>
        <label htmlFor="reflection-meaning">{hasClassroomDialogue(view.edition) ? '이 대목에서 누가 무엇을 말하거나 했나요?' : '이 말에서 무엇을 알 수 있나요?'} (필수)</label>
        {princeEnding ? <p id="reflection-meaning-hint" className="small">한 문장으로 가볍게 써 보세요.</p> : null}
        <textarea id="reflection-meaning" name="meaning" className={princeEnding ? 'reflection-meaning--brief' : undefined} maxLength={500} rows={princeEnding ? 2 : 3} required aria-describedby={princeEnding ? 'reflection-evidence-title reflection-evidence reflection-question reflection-meaning-hint' : 'reflection-evidence-title reflection-evidence reflection-question'} value={draft.meaning} onChange={event => store.setMeaning(event.currentTarget.value)} />
        <label htmlFor="reflection-text">{secondPromptLabel}</label>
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
        {princeEnding ? lens : null}
        <p className="small">{solo ? '이 기기에 보관해요.' : '제출하면 선생님에게만 보여요.'}</p>
        {submit}
      </form>
    : <form id="reflection" aria-labelledby="reflection-title" onSubmit={onSubmit}>{connected ? <h2 id="reflection-title" tabIndex={-1}>작품을 보며 내 생각 쓰기</h2> : null}{sceneSelect}{connected ? <><p id="reflection-question">{question}</p><p id="reflection-hint" className="small">체험에서 한 행동과 작품의 말을 함께 보며 써 보세요. 생각이 그대로여도 괜찮아요.</p>{evidence ? <div className="source-selection">
      <p className="small">내가 짚은 말 (〈{evidence.title}〉)</p>
      <blockquote>{evidence.text}</blockquote>
      <Button action="clear-source-mark" store={store}>표시 지우기</Button>
    </div> : null}</> : null}<label htmlFor="reflection-text">{connected ? '내 생각과 그 근거가 된 대목 (필수)' : '내 생각과 작품 속 근거'}</label><textarea id="reflection-text" name="reflection" maxLength={2000} required aria-describedby={connected ? 'reflection-question reflection-hint' : undefined} value={draft.text} onChange={event => store.setText(event.currentTarget.value)} />{connected ? <p className="small">{solo ? '이 기기에 보관해요.' : '제출하면 선생님에게만 보여요.'}</p> : null}{submit}</form>;
  const board = <StateBoard board={revised && view.board ? { ...view.board, meters: [] } : view.board} motionKey={princeEnding ? undefined : String(view.revision)} title="이야기가 끝났을 때" />;
  const readingTitle = princeEnding && !view.read && pages[0] ? '원작 대목 읽기'
    : princeEnding && view.read ? '원작 다시 읽기'
    : connected ? '관련 원작 대목 읽기' : '원작 이어 읽기';
  const readingActions = <>
    <Button action="reading" store={store} primary>{readingTitle}</Button>
    {draft.originalFinished && !view.read ? <Button action="read" store={store} disabled={blocked}>{connected ? '결말과 이어지는 원작 대목을 읽었어요' : '원작을 읽었어요'}</Button> : null}
  </>;
  const exchange = focus ? <dl className="learning-exchange"><Exchange title={learning?.own ? '내가 한 행동' : '상대가 한 행동'} event={focus} lens={reflection?.lensEvent === focus.id ? reflection.lens : undefined} /><Exchange title="그 뒤 상대의 행동" event={learning?.reply ?? null} /></dl> : null;
  const initialThought = firstThought ? <details id="initial-thought"><summary>체험 전 내 생각</summary><p className="student-text">{firstThought}</p></details> : null;
  const endingCard = view.ending ? <section className="ending-card" aria-labelledby="ending-card-title" data-ending={view.ending.id}>
    {!princeEnding && <p className="small">이 쌍의 결말</p>}
    <h2 id="ending-card-title">{view.ending.title}</h2>
    {view.ending.text.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
  </section> : null;
  const endingIllustration = art && <div className="paper-leaf paper-illustration ending-art" data-image-fit={art.src.endsWith('/gildong-annex.webp') ? 'contain' : undefined}>
          <p className="paper-work-title">{work.title}</p>
          <SceneImage art={art} scopeKey={`${view.episode}:${view.seat}`} store={store} />
        </div>;
  if ((writingFromPlay === 'review' || (writingFromPlay === 'write' && !reflection)) && choices.length) return <ChoiceReflection screen={screen} store={store} state={state} choices={choices} onBack={() => {
    setWritingFromPlay(null);
    requestAnimationFrame(() => (document.getElementById(study ? 'write-from-overview' : bookPosition.current?.trigger ?? 'write-from-play') ?? document.getElementById('stage-title'))?.focus({preventScroll: true}));
  }} />;
  if (currentEnding && !study && !(writingFromPlay && reflection)) return <EndingBook screen={screen} store={store} position={bookPosition.current} teacherReply={teacherReply}
    onWrite={choices.length && !reflection && !closed ? position => { bookPosition.current = position; setWritingFromPlay('write'); } : undefined}
    onRemember={choices.length ? (id, position) => { bookPosition.current = position; store.chooseReflectionEvent(id); setWritingFromPlay(reflection || closed ? 'review' : 'write'); } : undefined}
    onRead={() => {
    setStudy(true);
    store.open('reading');
  }} />;
  if (currentEnding && reflection?.kind === 'choice' && !showStudyRecord) return <div className="paper-book paper-book--scene">
    <PaperEdges /><div className="paper-spread paper-ending ending-overview">
      {endingIllustration}
      <section className="paper-leaf paper-copy saved-thought" aria-labelledby="submitted-thought">
        {submission}{teacherReply}
        <div className="footer-actions">
          <button type="button" onClick={() => { setShowStudyRecord(true); requestAnimationFrame(() => document.getElementById('stage-title')?.focus()); }}>결말과 체험 기록 열기</button>
          {solo && <a href="index.html#solo">책장으로</a>}
        </div>
      </section>
    </div>
  </div>;
  return <>
    <div className={`paper-book paper-book--scene${!art ? ' paper-book--text' : ''}`}>
      <PaperEdges />
      <div className="paper-spread paper-ending ending-overview">
        {endingIllustration}
        <section className="paper-leaf paper-copy ending-main" aria-label="체험 결과" tabIndex={0}>
          <Heading scene={scene} inBook />
          {teacherReply}
          <p className="prose">{princeEnding ? learning?.aftermath ?? view.text : view.text}</p>
          {!princeEnding && endingCard}
          {princeEnding && !view.read && pages[0] && <p className="small">원작 대목 · {pages[0].title}</p>}
          <div className="footer-actions">
            {readingActions}
            {Boolean(choices.length) && !reflection && !closed && <button type="button" id="write-from-overview" onClick={() => setWritingFromPlay('write')}>감상 쓰기</button>}
            {currentEnding && <button type="button" className="text-button" onClick={() => { bookPosition.current = null; setWritingFromPlay(null); setStudy(false); }}>결말과 내 선택 다시 보기</button>}
            {solo && view.events.some(event => event.actor === view.seat) &&
              <button type="button" className="text-button" onClick={store.previousChoice}>← 이전 선택으로</button>}
          </div>
        </section>
      </div>
    </div>
    {princeEnding ? <>
      {expandedStory && endingCard}
      <details className="learning-bridge"><summary>{expandedStory ? '체험 기록 보기' : '결말과 체험 기록 보기'}</summary>
        {!expandedStory && endingCard}
        {board}{exchange}{initialThought}<Button action="history" store={store}>체험에서 오간 말 보기</Button>
      </details>
    </> : <>
      {board}
      <section className={connected ? 'learning-bridge' : undefined}>{connected ? <><h2>이 장면을 원작과 함께 읽기</h2>{learning?.aftermath ? <p className="prose">{learning.aftermath}</p> : null}{exchange}{lens}<p className="prose">{learning?.question}</p></> : null}{initialThought}
        <div className="footer-actions"><Button action="history" store={store}>우리의 말 돌아보기</Button></div>
      </section>
    </>}
    {commonPassage ? <details className="learning-bridge" data-common-original>
      <summary>두 쌍이 함께 읽을 원작 대목</summary>
      <h2>{commonPassage.title}</h2>
      <blockquote>{commonPassage.blocks.map(block => <p key={block}>{block}</p>)}</blockquote>
      <p>{commonPassage.question}</p>
    </details> : null}
    {view.read && !view.comparisons ? <p className="waiting">{princeEnding ? hasClassroomDialogue(view.edition) ? '친구들도 원작 대목을 읽거나 감상을 제출하면 모둠 질문이 열려요.' : '모두 원작을 읽으면 모둠에서 이야기할 질문이 열려요.' : '다른 쌍도 원작을 읽으면 결과를 함께 비교해요.'}</p> : null}
    {view.comparisons ? (
      connected ? <>
        {princeEnding && !solo ? <section aria-labelledby="pair-discussion-title">
          <h2 id="pair-discussion-title">모둠에서 이야기하기</h2>
          {fork ? <><SharedFork view={view} fork={fork} />
            {princeDiscussion && <details><summary>결말과 원작도 함께 이야기하기</summary><PrinceDiscussion turns={princeDiscussion} /></details>}</> :
            princeDiscussion ? <PrinceDiscussion turns={princeDiscussion} /> : <><PairDifference pairs={view.comparisons} />{evidenceForm ? <p className="prose critique-question">{prompts.critique}</p> : null}</>}
        </section> : null}
        <details className="learning-comparisons">
          <summary>{solo ? (evidenceForm && screen.previous ? '지난 시도와 이번 시도 견주기' : '내 선택과 남은 일') : '두 쌍의 선택과 결과'}</summary>
          <Comparisons screen={screen} showDifference={!princeEnding} foldHistory={princeEnding} />
          {evidenceForm && !princeEnding ? <p className="prose critique-question">{prompts.critique}</p> : null}
        </details>
      </> : <><h2>{solo ? '내 선택과 남은 일' : '두 쌍의 선택과 결과'}</h2><Comparisons screen={screen} /><p className="prose">{view.question}</p></>
    ) : null}
    {view.comparisons || (princeEnding && (view.read || reflection)) ? <>
      {submission ?? (connected ? (
        evidenceForm && evidence && !changingMark ? form :
        <div className={evidenceForm ? 'learning-picker' : 'learning-workspace'}>
          <section className="learning-source"><h2 id="source-picker-title" tabIndex={-1}>작품에서 살펴볼 말</h2>
            {evidenceForm ? <>{sceneSelect}<p className="small">기억에 남은 말이나 내 생각의 근거가 되는 말을 하나 짚어 보세요.</p></> : null}
            {pages.map(page => <details key={page.index} id={`source-page-${page.index}`}><summary>{page.title}</summary><p className="small">{page.label}</p>
              <SourceBlocks view={view} page={page} index={page.index} sourceScene={sourceScene} sourceMark={draft.sourceMark} sceneCount={work.scenes.length} store={store}
                {...(evidenceForm ? { focusAfterMark: '#reflection-title', afterMark: () => setChangingMark(false) } : {})} />
            </details>)}
            {changingMark && evidence ? <button type="button" onClick={() => { if (princeEnding) store.cancelSourceBrowse(); setChangingMark(false); requestAnimationFrame(() => document.getElementById('reflection-title')?.focus()); }}>짚어 둔 말로 계속 쓰기</button> : null}
          </section>
          {evidenceForm ? null : form}
        </div>
      ) : form)}
    </> : null}
    {solo && bookmarks.length ? <details className="scene-bookmarks" data-scene-bookmarks>
      <summary>지나온 갈림길에서 다시 골라 보기</summary>
      <p className="small">처음부터 다시 하지 않고, 지나온 장면의 시작점으로 돌아가 다른 선택과 결과를 견주어 볼 수 있어요.</p>
      <div className="footer-actions">
        {bookmarks.map(item => <button key={item.scene} type="button" data-bookmark-scene={item.scene} onClick={() => store.restartFromScene(item.scene)}>〈{item.title}〉부터 다시 해 보기</button>)}
      </div>
    </details> : null}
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
function ComparisonHistory({ events, folded, studentSeat }: { events: StoryEvent[]; folded: boolean; studentSeat?: StoryEvent['actor'] | undefined }) {
  if (!events.length) return null;
  const history = events.map(event => <p key={event.id}><strong>{studentSeat !== undefined && event.actor !== studentSeat ? '프로그램의 ' : ''}{event.role}</strong> {event.label}</p>);
  return folded ? <details><summary>선택한 행동 보기</summary>{history}</details> : history;
}

function Comparisons({ screen, showDifference = true, foldHistory = false }: { screen: ExtractScreen<'ending'>; showDifference?: boolean; foldHistory?: boolean }) {
  const { view, solo } = screen.scene;
  const revised = isRevisedEdition(view.edition);
  const studentSeat = revised && solo ? view.seat : undefined;
  const connected = supportsEnsembleEvidence(view.edition), previous = solo && view.form === 'evidence-v1' ? screen.previous : null;
  return <>
    {showDifference && !solo && connected && view.comparisons ? <PairDifference pairs={view.comparisons} /> : null}
    <div className="compare">
      {previous ? <section data-previous-attempt>
        <h3>지난 시도의 결과</h3>
        {previous.ending ? <p className="pair-ending">〈{previous.ending.title}〉</p> : null}
        {!revised && previous.meters ? <PairMeters meters={previous.meters} /> : null}
        <p>{previous.outcome || '체험을 마쳤어요.'}</p>
        <ComparisonHistory studentSeat={studentSeat} events={previous.events} folded={foldHistory} />
      </section> : null}
      {view.comparisons?.map(pair => <section key={pair.pair}>
        <h3>{solo ? (previous ? '이번 시도의 결과' : '내 선택의 결과') : `${pair.pair}쌍의 결과`}</h3>
        {pair.ending ? <p className="pair-ending">〈{pair.ending.title}〉</p> : null}
        {!revised && pair.meters ? <PairMeters meters={pair.meters} /> : null}
        <p>{pair.outcome}</p>
        <ComparisonHistory studentSeat={studentSeat} events={pair.events} folded={!connected || foldHistory} />
      </section>)}
    </div>
  </>;
}
