import { ReadingHelp } from './ReadingHelp.js';
import { useChoiceClip } from './ChoiceClip.js';
import { echoEdition, hasProposalScenes, hasPictureScenes, hasResponsiveScenes } from '../../dist/ensemble-picture-editions.js';
import { choiceEcho, soloResponse } from '../../dist/ensemble-echoes.js';
import { turnLine } from './partner-line.js';
import { choiceWords, simpleChoice } from './choice-language.js';
import { readingQuestions } from '../books/reading-inquiry.js';
import { ReadAloud } from '../components/ReadAloud.js';
import { books } from '../contracts/books.js';
import { FullStoryButton } from '../books/FullStory.js';
import { ensembleSourceExcerpt } from '../../dist/ensemble-learning.js';
import { dialogueLine, dialogueScene } from '../../dist/ensemble-content-v13.js';
import { dialogueExchange } from '../services/dialogue-exchange.js';
import { SpokenExchange } from './DialogueExchange.js';
import { sceneLine } from '../../dist/prince-scene-lines.js';
import { reactionVideoForEvent } from '../../dist/reaction-videos.js';
import { passageIllustration } from '../../dist/ensemble-turn-art.js';
import { useReactionFilm } from './ReactionFilm.js';
import { ScenePassage, ScenePageNavigation, SceneComposer, useFittedScenePassages } from './PrincePassage.js';
import { usePaperTurn } from './usePaperTurn.js';
import { passagePages } from './prince-passages.js';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { EnsembleStore, Screen, State } from '../services/ensemble-store.js';
import { editorialText, works } from '../services/ensemble-store.js';
import { art as parseArt, seat, lensKind, canAddChoiceSource } from '../contracts/ensemble.ts';
import type { Current, LensKind, StoryEvent } from '../contracts/ensemble.ts';
import { hasClassroomDialogue, canReflectIndividually, hasDeepEnsemble, hasExpandedStory, isRevisedEdition, supportsEnsembleEvidence } from '../../dist/ensemble-content.js';
import { choiceLensButtons } from '../../dist/reading-support.js';
import { Button, Heading, SceneImage, SourceBlocks } from './Elements.js';
import { ChoiceMoment, choiceMoment, choicePrompt } from './ChoiceMoment.js';
import { pictureAt } from '../../dist/ensemble-picture-scenes.js';
import { PictureScene } from './PictureScene.js';
import type { Picture } from './PictureScene.js';
import { sceneDiscovery } from './scene-discoveries.js';
import { FirstReading } from './FirstReading.js';
import { PrinceOriginalSources } from './PrinceOriginalSources.js';
import { Ending } from './Ending.js';
import { InformationDialog } from '../components/InformationDialog.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { StateBoard, StateChangeNote, signed } from '../components/StateBoard.js';

export type ExtractScreen<K extends Screen['kind']> = Extract<Screen, { kind: K }>;
export type ScreenProps<S extends Screen> = { screen: S; store: EnsembleStore; state: State };
const portraits: Record<string, string> = { '토끼': 'rabbit.jpg', '자라': 'turtle.jpg', '길동': 'gildong.jpg', '아버지': 'father-scholar-v2.webp', '어머니': 'mother.jpg', '왕자': 'prince-statue-v1.webp', '제비': 'prince-swallow-v1.webp', '창남': 'shirt-changnam-v1.webp', '선생님': 'shirt-teacher-v1.webp', '신하': 'emperor-minister-v2.webp', '임금': 'emperor-king-v1.webp' };
function Entry({ screen, store, state }: ScreenProps<ExtractScreen<'entry'>>) {
  const [form, setForm] = useState({ code: screen.classCode, group: '1', nickname: '', roomCode: '', recoveryCode: '' });
  return <><p className="eyebrow">이야기를 함께 움직이기</p><h1>서로 다른 인물로 만나기</h1><form id="join" className="form-grid" aria-label="수업 참가" onSubmit={event => { event.preventDefault(); void store.join(form.code, Number(form.group), form.nickname); }}><label htmlFor="code">수업 코드</label><input id="code" name="code" type="text" pattern="[0-9]{6}" inputMode="numeric" required value={form.code} onChange={event => setForm({ ...form, code: event.currentTarget.value })} /><label htmlFor="group">모둠 번호</label><input id="group" name="group" type="number" min="1" max="10" required value={form.group} onChange={event => setForm({ ...form, group: event.currentTarget.value })} /><label htmlFor="nickname">별명</label><input id="nickname" name="nickname" type="text" maxLength={12} autoComplete="nickname" required value={form.nickname} onChange={event => setForm({ ...form, nickname: event.currentTarget.value })} /><button type="submit" className="primary" disabled={state.busy}>참가하기</button></form><details><summary>복구코드로 이어하기</summary><form id="recover" aria-label="자리 복구" onSubmit={event => { event.preventDefault(); void store.recover(form.roomCode, form.recoveryCode); }}><label htmlFor="room-code">모둠 방 코드</label><input id="room-code" name="room-code" type="text" pattern="[0-9]{6}" required value={form.roomCode} onChange={event => setForm({ ...form, roomCode: event.currentTarget.value })} /><label htmlFor="recovery-code">복구코드</label><input id="recovery-code" name="recovery-code" type="text" required value={form.recoveryCode} onChange={event => setForm({ ...form, recoveryCode: event.currentTarget.value })} /><button type="submit" disabled={state.busy}>이어하기</button></form></details><h2>혼자 이어지는 장면 체험하기</h2><div className="books">{works.map(w => <a key={w.id} href={`ensemble.html?solo=${w.id}`}>{w.title}</a>)}</div></>;
}
const lensOptions = Object.entries(choiceLensButtons).filter((entry): entry is [LensKind, string] => lensKind(entry[0]) !== '');
type ScenePosition = { page: number; offset: number; choosing: boolean; opened?: boolean };
function restoreScene(key: string, solo: boolean): ScenePosition {
  try {
    const raw = (solo ? localStorage.getItem(key) : null) ?? sessionStorage.getItem(key);
    if (raw) {
      const saved: unknown = JSON.parse(raw);
      if (saved && typeof saved === 'object' && 'page' in saved && 'choosing' in saved &&
          typeof saved.page === 'number' && Number.isSafeInteger(saved.page) && saved.page >= 0 &&
          typeof saved.choosing === 'boolean') {
        const offset = 'offset' in saved && typeof saved.offset === 'number' && Number.isSafeInteger(saved.offset) && saved.offset >= 0 ? saved.offset : 0;
        return { page: saved.page, offset, choosing: saved.choosing, opened: true };
      }
    }
  } catch { /* The reader stays usable when tab storage is unavailable. */ }
  return { page: 0, offset: 0, choosing: false };
}

function ExchangeLine({ view, event, program = false }: { view: Current; event: StoryEvent; program?: boolean }) {
  const line = turnLine(view, event, program);
  return <div className="exchange-entry" data-event-id={event.id}>
    <h3>{event.role}{event.private ? ' · 나만 본 일' : !line.speech ? ' · 행동' : ''}</h3>
    {line.speech ? <blockquote className="exchange-speech student-text">“{line.text}”</blockquote> : <p className="exchange-action">{line.text}</p>}
  </div>;
}

// Only the published reaction and character script may accompany the page.
// The exchange can contain a classmate's or reader's own words. Never pass it to speech synthesis.
function pageNarration(view: Current, solo: boolean, body: string, choice?: StoryEvent, response?: StoryEvent | null) {
  if (!body || !choice || view.edition !== echoEdition || (!solo && choice.private)) return body;
  const change = choiceEcho(view, choice, solo);
  if (!change) return body;
  const answer = solo && response && response.actor !== view.seat &&
    soloResponse(view.episode, view.edition, response, view.events);
  const line = answer && response && (answer.speech ? response.role + '. ' + answer.text : answer.text);
  return [change, line, body].filter(Boolean).join('\n\n');
}

function HistoryTurn({ view, event, solo }: { view: Current; event: StoryEvent; solo: boolean }) {
  const program = solo && isRevisedEdition(view.edition) && event.actor !== view.seat;
  const change = choiceEcho(view, event, solo);
  const answer = program && soloResponse(view.episode, view.edition, event, view.events);
  const entry = view.episode === 'happy-prince-v1'
    ? <ExchangeLine view={view} event={event} program={program} />
    : <div>
      <p><strong>{program ? '프로그램의 ' : ''}{event.role}</strong> · {event.label}{event.private ? ' · 내가 본 일' : ''}</p>
      {event.speech && <p>{event.speech}</p>}
      {answer && <p>{answer.speech ? '“' + answer.text + '”' : answer.text}</p>}
    </div>;
  return change ? <div>{entry}<p className="history-consequence">{change}</p></div> : entry;
}

function MinisterProposal({ event }: { event: StoryEvent }) {
  const quote = useRef<HTMLParagraphElement>(null);
  const [clipped, setClipped] = useState(false);
  useLayoutEffect(() => {
    const preview = quote.current;
    if (!preview) return;
    const measure = () => setClipped(preview.scrollHeight > preview.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(preview);
    return () => observer.disconnect();
  }, [event.speech]);
  return <section className="minister-proposal" aria-label="신하의 제안">
    <p className="proposal-action"><strong>신하가 고른 행동</strong> <span>{event.label}</span></p>
    {event.speech && <>
      <div className="proposal-words"><strong>신하가 덧붙인 말</strong>
        {clipped && <InformationDialog title="신하가 덧붙인 말" label="말 전체">
          <p className="proposal-full-text">{event.speech}</p>
        </InformationDialog>}
      </div>
      <p className="proposal-preview" ref={quote}>{event.speech}</p>
    </>}
  </section>;
}

function RecentExchange({ view, solo }: { view: Current; solo: boolean }) {
  const last = view.events.at(-1);
  if (!last) return null;
  const lastOwn = view.events.filter(event => event.actor === view.seat).at(-1);
  const previous = view.events.at(-2);
  const offered = last.actor !== view.seat && previous?.actor === view.seat && previous.scene === last.scene && previous.id + 1 === last.id ? previous : null;
  const entry = (event: StoryEvent) => <ExchangeLine key={event.id} view={view} event={event} program={solo && isRevisedEdition(view.edition) && event.actor !== view.seat} />;
  return <section className="scene-exchange" aria-label="방금 오간 말과 행동">
    {view.episode === 'happy-prince-v1'
      ? view.events.filter(event => event.id >= (lastOwn?.id ?? last.id)).map(entry)
      : <>{offered && entry(offered)}{entry(last)}</>}
  </section>;
}

function Turn({ screen, state, store }: ScreenProps<ExtractScreen<'turn'>>) {
  const { scene } = screen, { view, work, art, solo, closed, paused, upgrade } = scene, { draft, blocked } = state;
  const streamlinedTurn = view.episode === 'happy-prince-v1' || hasDeepEnsemble(view.edition);
  const staged = supportsEnsembleEvidence(view.edition), cacheKey = `ensemble-scene-position:${scene.readingKey}`;
  const canGoBack = solo && view.events.some(event => event.actor === view.seat);
  const passages = useMemo(() => passagePages(view.text), [view.text]);
  const [positionState, setPositionState] = useState(() => ({ key: cacheKey, value: restoreScene(cacheKey, solo) }));
  const position = positionState.key === cacheKey ? positionState.value : restoreScene(cacheKey, solo);
  const choosing = staged && position.choosing;
  const reading = staged && view.myTurn && !choosing;
  const picture: Picture | null = reading ? pictureAt(view) : null;
  const pictureOpening = picture && !picture.inStory && !position.opened;
  const discovery = reading && !picture && hasClassroomDialogue(view.edition) ? sceneDiscovery(view.episode, view.node, view.choices) : undefined;
  const discoveries = discovery?.targets ?? [];
  const [inspection, setInspection] = useState<{ key: string; action: string } | null>(null);
  const inspected = inspection?.key === cacheKey ? discoveries.find(target => target.action === inspection.action) : undefined;
  const offeredAction = inspected && view.choices.find(choice => choice.id === inspected.action);
  const opening = (scene.playFirst || !solo) && !position.opened && !inspected ? discovery?.opening : undefined;
  const readingText = reading && !pictureOpening && !inspected && !opening;
  const exchange = dialogueExchange(view);
  const lastOwn = view.events.filter(event => event.actor === view.seat).at(-1);
  const reply = view.events.at(-1);
  const proposal = hasProposalScenes(view.edition) && view.node === 'king-plan-response' && view.myTurn
    && reply?.node === 'minister-plan' && reply.actor !== view.seat && !reply.private ? reply : null;
  const peerLine = !solo && hasClassroomDialogue(view.edition) && reply && reply.actor !== view.seat && !reply.private && reply.speech?.trim() ? reply : null;
  // The reply belongs to the previous conversation when I answered it
  // and the next chapter has begun. It stays in the conversation history.
  const incoming = reply && reply.actor !== view.seat && !reply.private && reply.id === view.revision ? reply : null;
  const recent = exchange && (view.edition !== echoEdition ||
    ((exchange.reply ?? exchange.said).id === view.revision && (incoming || reply?.scene === view.scene)))
    && (!peerLine || exchange.said.id === peerLine.id || exchange.reply?.id === peerLine.id)
    && (exchange.reply ? (lastOwn?.id ?? 0) <= exchange.reply.id : view.node === exchange.scene.replyNode);
  const partnerJustActed = solo && hasPictureScenes(view.edition) && reply && !reply.private &&
    reply.actor !== view.seat && reply.id === view.revision && reply.scene === view.scene;
  const showActionReply = reading && !proposal && !recent && (peerLine || partnerJustActed || (lastOwn && reply && !reply.private && !lastOwn.private
    && reply.actor !== view.seat && reply.id === lastOwn.id + 1 && reply.scene === lastOwn.scene));
  // The exchange takes space on the first page only. Measure it with the
  // passage so the next page can use the whole leaf, including on phones.
  const fitExchange = view.edition === echoEdition && readingText && Boolean(recent);
  const layout = useFittedScenePassages(passages, readingText, true, fitExchange || Boolean(showActionReply));
  const authoredPage = Math.min(position.page, passages.length - 1);
  const afterAnchor = layout.pages.findIndex(page => page.page > authoredPage || (page.page === authoredPage && page.offset > position.offset));
  const index = Math.max(0, (afterAnchor < 0 ? layout.pages.length : afterAnchor) - 1);
  const active = layout.pages[index];
  const passageStart = active ? passages.slice(0, active.page).join('').length + active.offset : 0;
  const illustratedPage = inspected?.image ? parseArt(inspected.image)
    : readingText && (index > 0 || !view.revision) ? passageIllustration(view, passageStart, art) : art;
  const cue = useChoiceClip(view, solo, Boolean(illustratedPage && index === 0 && !choosing && !inspected &&
    !paused && !closed && !state.dialog));
  const focusNext = useRef('');
  const paper = useRef<HTMLElement>(null);
  const updatePosition = (next: ScenePosition, target: string) => {
    setInspection(null);
    focusNext.current = target;
    setPositionState({ key: cacheKey, value: { ...next, opened: true } });
    try { (solo ? localStorage : sessionStorage).setItem(cacheKey, JSON.stringify(next)); } catch { /* Keep the in-memory position. */ }
  };
  const choose = () => updatePosition({ ...position, choosing: true }, 'action-title');
  const read = () => updatePosition({ ...position, choosing: false }, 'scene-passage');
  const turnPage = (next: number) => {
    const page = layout.pages[next];
    if (page) updatePosition({ page: page.page, offset: page.offset, choosing: false }, 'scene-passage');
  };
  const turn = usePaperTurn(paper, cacheKey, layout.pages, index, readingText, turnPage, choose);
  const observation = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (inspected) observation.current?.focus({ preventScroll: true });
  }, [inspected]);
  useLayoutEffect(() => {
    const pane = paper.current;
    if (!pane) return;
    pane.scrollTop = 0;
    const target = focusNext.current ? document.getElementById(focusNext.current) : null;
    if (target && pane.contains(target)) {
      target.focus({ preventScroll: true });
      const readingArea = pane.getBoundingClientRect();
      const content = target.getBoundingClientRect();
      if (content.top > readingArea.bottom - 48) {
        pane.scrollTop = Math.max(0, content.top - readingArea.top - 12);
      }
    }
    focusNext.current = '';
  }, [cacheKey, positionState]);
  const image = portraits[view.role], selected = view.choices.find(choice => choice.id === draft.selected);
  const privateAction = selected?.private || (!draft.selected && view.choices.some(choice => choice.private));
  const [lensFor, setLensFor] = useState(-1), askingLens = screen.askLens && lensFor === view.revision && Boolean(draft.selected);
  useLayoutEffect(() => { if (askingLens && (!staged || choosing)) document.getElementById('lens-question')?.focus(); }, [askingLens, choosing, staged]);
  const revised = isRevisedEdition(view.edition);
  const board = revised && view.board ? { ...view.board, meters: [] } : view.board;
  const dialogue = dialogueScene(view.episode, view.edition);
  const atFork = dialogue?.node === view.node;
  const chosenLine = dialogueLine(view.episode, view.edition, view.node, draft.selected);
  const answering = exchange && !exchange.reply && view.myTurn && view.node === exchange.scene.replyNode;
  const showActions = view.myTurn && (!staged || choosing);
  const prepareAction = !solo || screen.askLens || Boolean(draft.selected || draft.text.trim());
  function commitPicture(action: string) {
    if (blocked || !view.myTurn || !view.choices.some(choice => choice.id === action)) return;
    store.select(action);
    if (picture?.inStory ? prepareAction : screen.askLens || draft.text.trim()) choose();
    else void store.submit(view.revision);
  }
  function actOnDiscovery() {
    if (!offeredAction || blocked) return;
    store.select(offeredAction.id);
    if (prepareAction) choose();
    else void store.submit(view.revision);
  }
  const RightPage = showActions ? 'form' : 'div';
  const moment = choiceMoment(view, solo);
  const exchangeVisible = Boolean(moment && (
    (recent && (exchange?.said.id === moment.choice.id || exchange?.reply?.id === moment.choice.id))
    || (showActionReply && lastOwn?.id === moment.choice.id && index === 0)));
  const phase = view.myTurn ? choosing ? 'decision' : 'reading' : 'partner';
  const response = peerLine || (view.edition === echoEdition ? incoming : null);
  const pageText = active?.text ?? '';
  const narration = index === 0 && !proposal
    ? pageNarration(view, solo, pageText, moment?.choice, showActionReply || recent ? response : null)
    : pageText;
  const conversation = recent && !inspected && <section className="dialogue-receipt" tabIndex={0} aria-label="이 장면에서 오간 말"><SpokenExchange view={view} solo={solo} exchange={exchange} /></section>;
  const firstReply = fitExchange ? conversation : showActionReply && <section className="dialogue-receipt" data-arrival={view.edition === echoEdition && response ? "single" : undefined} tabIndex={0} aria-label={peerLine ? '짝이 보낸 말' : '내 행동에 돌아온 반응'}>
    {response ? <ExchangeLine view={view} event={response} program={solo} /> : <RecentExchange view={view} solo={solo} />}
  </section>;
  const passage = <ScenePassage text={pageText} layout={layout} sample={passages[0] ?? ''} first={index === 0}
    firstPageReply={firstReply} />;
  const referenceLinks = <div className="footer-actions" onClickCapture={e => { if (e.target instanceof Element && e.target.closest("button")) e.currentTarget.closest("dialog")?.close(); }}>{upgrade ? <Button action="restart" store={store}>확장판으로 새로 시작</Button> : null}<button type="button" id="open-history" data-do="history" aria-haspopup="dialog" aria-controls="reading" onClick={() => store.open("history", undefined, "scene-help")}>지금까지 오간 말</button>{canGoBack && <button type="button" onClick={store.previousChoice}>← 이전 선택으로</button>}</div>;

  const context = <>
              <StateBoard board={board} motionKey={String(view.revision)} compact={staged && (view.myTurn ? choosing : streamlinedTurn)} folded={choosing && hasDeepEnsemble(view.edition)} />
              {recent ? null : staged && choosing && view.myTurn && view.events.length ? <details className="decision-exchange"><summary>방금 오간 말과 행동</summary><RecentExchange view={view} solo={solo} /></details> : <RecentExchange view={view} solo={solo} />}
  </>;

  return <div className="paper-book paper-book--scene">
      <PaperEdges />
      <div className={`stage${art ? ' scene-stage' : ''}${staged ? ' staged-turn' : ''} paper-spread`} data-turn-phase={staged ? phase : undefined} data-proposal-response={proposal ? '' : undefined} data-inspecting={inspected || opening || pictureOpening ? '' : undefined} {...(readingText ? turn.handlers : {})}>
        <aside className={`scene-aside paper-leaf paper-illustration${art ? '' : ' paper-portrait'}`} aria-label={work.title}>
          {illustratedPage && (picture || view.shorePositions) ? <PictureScene cue={cue} art={illustratedPage} picture={picture} view={view}
            disabled={blocked} commit={commitPicture} enlarge={() => store.open('scene', illustratedPage)} />
            : illustratedPage ? <SceneImage cue={cue?.video} art={illustratedPage} scopeKey={`${view.episode}:${view.seat}`} store={store} />
            : image ? <img src={`assets/portraits/${image}`} alt="" /> : null}
          {discoveries.length > 0 && <div className="scene-discovery-options" role="group" aria-label="장면에서 해 보기">
            {discoveries.map(target => <button type="button" key={target.action} data-inspect={target.action}
              aria-pressed={inspected === target} aria-controls="scene-reading-area" disabled={blocked}
              onClick={() => { setInspection(inspected === target ? null : { key: cacheKey, action: target.action }); }}>{target.touch}</button>)}
          </div>}
          {proposal ? <MinisterProposal event={proposal} /> : moment && (!reading || index === 0) && <ChoiceMoment view={view} moment={moment} solo={solo} exchangeVisible={exchangeVisible} replyOnly={Boolean(response && showActionReply)} />}
        </aside>
        <RightPage className="paper-leaf paper-right-page" id={showActions ? 'act' : undefined}
          onSubmit={showActions ? event => {
            event.preventDefault();
            if (screen.askLens) setLensFor(view.revision);
            else void store.submit(view.revision);
          } : undefined}>
          <section className="turn-main paper-copy" id="scene-reading-area" ref={paper} aria-label="장면 본문" tabIndex={0}>
            <header className="scene-chapter">
              <div>
                <p className="scene-chapter-progress">{view.scene + 1} / {work.scenes.length} 사건 · 가상 체험{!solo && ` · ${scene.group}모둠 ${view.world}쌍`}</p>
                <h1 id="stage-title" tabIndex={-1}>{view.title}</h1>
              </div>
              <div className="scene-chapter-tools">
                {choosing && view.myTurn && <button type="button" onClick={read}>장면 다시 읽기</button>}
                {(inspected || opening || pictureOpening) && <button type="button" onClick={read}>장면 읽기</button>}
                {readingText && hasClassroomDialogue(view.edition) && index < layout.pages.length - 1 && <button type="button" data-act-now onClick={choose} disabled={blocked}>지금 행동하기</button>}
                {readingText && <ReadAloud text={narration} />}
                <div className="scene-reading-context"><InformationDialog title="읽기 도움" label="도움" triggerId="scene-help">
                  {context}
                  {solo && hasClassroomDialogue(view.edition) && <p>혼자 하기에서는 상대 인물의 차례를 프로그램이 맡아요.</p>}
                  {view.choices.some(c => simpleChoice(c.label) !== c.label) && <details><summary>행동을 자세히 보기</summary><dl>{view.choices.filter(c => simpleChoice(c.label) !== c.label).map(c => <div key={c.id}><dt>{simpleChoice(c.label)}</dt><dd>{c.label}</dd></div>)}</dl></details>}
                  {Object.entries(choiceWords).filter(([word]) => view.choices.some(c => (c.label + simpleChoice(c.label)).includes(word))).map(([word,meaning]) => <p key={word}><strong>{word}</strong> · {meaning}</p>)}
                  <StateChangeNote board={board} motionKey={String(view.revision)} />
                  {referenceLinks}
                </InformationDialog></div>
              </div>
            </header>
            {closed && <p className="waiting">선생님이 수업을 마쳤어요. 지금까지의 기록을 읽거나 내려받을 수 있어요.</p>}
            {paused && <p className="waiting">선생님이 잠시 멈췄어요.</p>}
            {!fitExchange && conversation}
            {pictureOpening ? <div className="scene-discovery scene-picture-prompt" data-picture-turn={view.node}>
              {firstReply}
              <p className="scene-discovery-detail">{picture.prompt}</p>
              {view.pictureMemory && <p className="picture-memory"><strong>뜰에서 들은 말씀</strong> {view.pictureMemory}</p>}
              <button type="button" className="text-button" onClick={choose}>글로 행동 고르기</button>
            </div> : inspected && offeredAction ? <div className="scene-discovery">
              <p className="scene-discovery-detail" ref={observation} tabIndex={-1}>{inspected.detail}</p>
              <div className="scene-discovery-moves">
                <button type="button" className="primary" data-discovery-action={offeredAction.id} disabled={blocked}
                  onClick={actOnDiscovery}>{simpleChoice(offeredAction.label)}</button>
                <button type="button" className="text-button" onClick={choose} disabled={blocked}>다른 행동 고르기</button>
              </div>
            </div> : opening ? <>
              {firstReply}
              <div className="scene-discovery">
                {!peerLine && <p className="scene-discovery-detail" data-scene-opening>{opening}</p>}
                <button type="button" className="text-button" data-act-now onClick={choose} disabled={blocked}>지금 행동 고르기</button>
              </div>
            </> : reading ? passage : <>

              {view.myTurn && !staged && <p className="prose">{view.text}</p>}
            </>}
            {view.myTurn ? showActions && <div className="scene-action-fields">
              <fieldset className={atFork ? "actions dialogue-choices" : "actions"}><legend id="action-title" tabIndex={-1}>{choicePrompt(view, moment)}</legend>
                <div className="action-options">{view.choices.map(choice => {
                  const line = dialogueLine(view.episode, view.edition, view.node, choice.id);
                  return <label key={choice.id} htmlFor={`choice-${choice.id}`}><input id={`choice-${choice.id}`} type="radio" name="action" value={choice.id} checked={draft.selected === choice.id} required disabled={blocked} onChange={() => { store.setLens(''); store.select(choice.id); setLensFor(-1); }} />{!revised && choice.costs?.length ? <span className="choice-with-costs">{choice.label}<span className="choice-costs">{choice.costs.map(cost => `${cost.label} ${signed(cost.change)}`).join(' · ')}</span></span> : line && dialogue ? <span>{dialogue.opening}<strong>{line.end}</strong></span> : simpleChoice(choice.label)}</label>; })}
                </div>
              </fieldset>
              {atFork && !selected ? null : chosenLine || (!solo && answering) ? (!solo && <div className="dialogue-editor"><label htmlFor="speech">{chosenLine ? '친구에게 전할 말' : '친구에게 답할 말 · 선택'}</label>
                <textarea id="speech" required={Boolean(chosenLine)} disabled={blocked} maxLength={500} value={draft.text} onChange={event => store.setText(event.currentTarget.value)} />
                <p className="small">{chosenLine ? '이대로 보내거나 내 말로 고쳐 보세요. 친구가 읽고 답해요.' : '고른 행동과 함께 이 말이 친구에게 전해져요.'}</p></div>) : <SceneComposer modal={staged} filled={Boolean(draft.text.trim())}>
                <label htmlFor="speech">상대에게 전할 말 · 선택</label>
                <textarea id="speech" maxLength={500} aria-describedby="speech-hint" value={draft.text} onChange={event => store.setText(event.currentTarget.value)} />
                <p id="speech-hint" className="small">선택한 행동으로 이야기가 이어져요. {solo ? '내가 쓴 말은 내 기록에 남아요.' : privateAction ? '혼자 살핀 내용은 선생님과 내 기록에 남아요.' : '내가 쓴 말은 같은 쌍의 상대와 선생님에게 보여요.'}</p>
              </SceneComposer>}
              {askingLens ? <div className="lens-choice" role="group" aria-labelledby="lens-question"><span id="lens-question" tabIndex={-1}>이 행동을 고른 까닭은?</span>{lensOptions.map(([id, label]) => <button key={id} type="button" data-lens={id} disabled={blocked} onClick={() => { store.setLens(id); void store.submit(view.revision); }}>{label}</button>)}<button type="button" className="text-button" onClick={() => { setLensFor(-1); document.getElementById('action-title')?.focus(); }}>행동 다시 고르기</button></div> : null}
            </div> : <section className="turn-handoff" aria-label="다음 반응">{partnerJustActed && !recent && <div className="handoff-last-line"><ExchangeLine view={view} event={reply} program /></div>}<span className="handoff-person" aria-hidden="true">{portraits[view.partnerRole] ? <img src={`assets/portraits/${portraits[view.partnerRole]}`} width={56} height={56} alt="" /> : view.partnerRole}</span><div className="handoff-copy"><h2>{view.partnerRole}의 차례</h2>{!solo || !streamlinedTurn ? <p>{solo ? '어떤 반응이 돌아오는지 확인해 보세요.' : scene.partner?.connected === false ? '연결이 끊겼어요. 선생님에게 복구코드를 부탁해요.' : view.events.some(event => !event.private) ? '‘도움’의 ‘지금까지 오간 말’에서 짝과 나눈 마지막 말을 찾아보세요. 내 인물이라면 어떻게 답할까요?' : '아직 짝과 주고받은 말이 없어요. 첫마디가 오면 내 인물의 입장에서 들어 보세요.'}</p> : null}</div>{solo ? <Button action="npc" store={store} primary disabled={blocked}>{view.partnerRole}의 반응 보기</Button> : null}</section>}
            {!reading && closed && <div className="footer-actions"><Button action="download" store={store}>내 기록 내려받기</Button><Button action="forget" store={store}>다른 수업으로</Button></div>}
          </section>
          {showActions && !askingLens && <footer className="scene-action-footer">
            <button type="submit" className="primary" disabled={blocked}>{chosenLine ? '이 말 전하기' : '이 행동 전하기'}</button>
          </footer>}
        </RightPage>
        {readingText && <ScenePageNavigation count={layout.pages.length} index={index} previous={turn.previous} next={turn.next} />}
      </div>
    </div>;
}
function ResumeChoice({ title, error, resume, restart }: { title: string; error: string; resume(): void; restart(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const focusChoice = () => {
      if (dialog.current?.open && (document.activeElement === dialog.current || !dialog.current.contains(document.activeElement))) {
        primary.current?.focus({ preventScroll: true });
      }
    };
    const frame = requestAnimationFrame(focusChoice);
    window.addEventListener('pageshow', focusChoice);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pageshow', focusChoice);
    };
  }, []);
  return <dialog ref={dialog} className="resume-dialog" aria-labelledby="resume-title" aria-describedby="resume-description" onCancel={() => location.replace('index.html')}>
    <p className="eyebrow">{title} · 혼자 하기</p>
    <h1 id="resume-title">읽던 이야기부터 이어 할까요?</h1>
    <p id="resume-description">같은 인물로 처음부터 읽을 수도 있어요. 이전 기록은 이 기기에 남아요.</p>
    {error && <p role="alert">{error}</p>}
    <div className="leave-class-actions">
      <button type="button" ref={primary} value="resume" className="primary" tabIndex={0} autoFocus onClick={resume}>이어하기</button>
      <button type="button" tabIndex={0} onClick={restart}>처음부터 읽기</button>
    </div>
  </dialog>;
}
function Interlude({ children, titleId = 'stage-title', illustration }: { children: ReactNode; titleId?: string; illustration?: ReactNode }) {
  return <div className={`paper-book paper-book--scene paper-interlude${illustration ? '' : ' paper-book--text'}`}>
    <PaperEdges />
    <div className="paper-spread">{illustration && <aside className="paper-leaf paper-illustration">{illustration}</aside>}<section className="paper-leaf paper-copy" aria-labelledby={titleId} tabIndex={0}>{children}</section></div>
  </div>;
}
function Body({ state, store }: { state: State; store: EnsembleStore }) {
  const screen = state.screen;
  switch (screen.kind) {
    case 'entry': return <Entry screen={screen} state={state} store={store} />;
    case 'resume': return <ResumeChoice title={screen.title} error={state.error} resume={store.resume} restart={store.restart} />;
    case 'roles': return <><p className="eyebrow">{screen.work.title} · 혼자 하기</p><h1>누가 되어 볼까요?</h1><p>내 선택으로 다음 사건을 이어 갑니다. 상대 인물은 정해진 반응으로 답합니다.</p><div className="actions">{screen.work.roles.map((name, index) => <button key={index} type="button" data-seat={index} onClick={() => store.chooseSeat(seat(index))}>{name} 되어 보기</button>)}</div></>;
    case 'first-reading': return <FirstReading screen={screen} state={state} store={store} />;
    case 'connecting': return <h1>이야기에 연결하고 있어요</h1>;
    case 'other': return <><h1>다른 활동에 참가 중이에요</h1><a href="index.html#room">하던 활동으로 돌아가기</a></>;
    case 'changed': return <><h1>이 수업의 판본을 확인해 주세요</h1><p>기록을 바꾸지 않고 보관하고 있어요. 선생님에게 알려 주세요.</p></>;
    case 'finished': return <><h1>이 수업을 마쳤어요</h1><Button action="forget" store={store}>다른 수업으로</Button></>;
    case 'lobby': {
      const { snapshot: s, work } = screen;
      const myIndex = s.players.findIndex(player => player.id === s.me);
      const partner = myIndex < 0 ? undefined : s.players[myIndex % 2 === 0 ? myIndex + 1 : myIndex - 1];
      return <Interlude titleId="lobby-title">
        <header className="paper-scene-heading"><p className="eyebrow">{work.title} · {s.group}모둠</p><h1 id="lobby-title" tabIndex={-1}>두 명씩 인물이 되어 만나요</h1></header>
        {myIndex >= 0 && <p><strong>내 인물 · {work.roles[myIndex % 2]}</strong><br />
          내 짝 · {partner ? partner.nickname : '입장을 기다리고 있어요'}</p>}
        <p>{readingQuestions[s.episode]}</p><ul>{s.players.map((player, i) => <li key={player.id}>{player.nickname}{player.id === s.me ? ' · 나' : ''} · {i < 2 ? '첫째' : '둘째'} 쌍 · {player.ready ? '준비됨' : '준비 전'}</li>)}</ul>
        <p className="small">전한 말은 상대와 선생님에게 보여요. 마지막 감상은 선생님만 봐요. 수업을 연 날부터 30일 동안 보관하며 선생님이 삭제할 수 있어요.</p>
        <p>네 명 모두 준비하면 선생님이 시작해요.</p>
        <div className="footer-actions"><Button action="leave" store={store}>대기실 나가기</Button><Button action="ready" store={store} primary disabled={state.busy}>{s.players.find(p => p.id === s.me)?.ready ? '준비 취소' : '준비됐어요'}</Button></div>
      </Interlude>;
    }
    case 'role-change': {
      const { scene, roleKey } = screen;
      const { view } = scene;
      const previous = choiceMoment(view, scene.solo);
      return <Interlude illustration={hasClassroomDialogue(view.edition) && scene.art && <>
        <SceneImage art={scene.art} scopeKey={scene.readingKey} store={store} />
        {previous && <ChoiceMoment view={view} moment={previous} solo={scene.solo} />}
      </>}>
        <div className="paper-scene-heading"><Heading scene={scene} /></div>
        <p className="eyebrow">시간과 인물이 달라졌어요</p>
        <h2>지금부터 {view.role} 역할을 맡아요</h2>
        {!hasExpandedStory(view.edition) && <p className="prose">{view.text}</p>}
        <p>앞의 인물이 했던 행동은 그대로 남아요. 지금 맡은 인물이 들은 말에서 이어 가요.</p>
        <div className="footer-actions">
          {scene.solo && view.events.some(event => event.actor === view.seat) && <button type="button" className="text-button" onClick={store.previousChoice}>← 이전 선택으로</button>}
          <button type="button" className="primary" data-do="confirm-role" data-key={roleKey} data-role={view.role} onClick={() => store.confirmRole(roleKey, view.role)}>이 인물로 이어가기</button>
        </div>
      </Interlude>;
    }
    case 'turn': return <Turn screen={screen} state={state} store={store} />;
    case 'ending': return <Ending screen={screen} state={state} store={store} />;
    default: { const exhaustive: never = screen; return exhaustive; }
  }
}
function DialogBody({ state, store }: { state: State; store: EnsembleStore }) {
  const d = state.dialog;
  if (!d) return null;
  if (d.kind === 'scene') return <>
    <h2 id="reading-title">지금의 장면</h2>
    <img className="scene-large" src={d.art.src} width={d.art.width} height={d.art.height} alt={d.art.alt} />
    <p>{d.art.alt}</p>
    {d.art.motion && <details onToggle={({ currentTarget }) => {
      if (!currentTarget.open) currentTarget.querySelector('video')?.pause();
    }}>
      <summary>이 장면 영상 보기</summary>
      <video className="scene-large" aria-label={d.art.alt} src={d.art.motion}
        width={1280} height={720} poster={d.art.src} controls playsInline preload="none" />
    </details>}
  </>;
  if (d.kind === 'history') {
    return <><h2 id="reading-title">지금까지 오간 말</h2>
      {d.view.events.length ? d.view.events.map(event =>
        <HistoryTurn key={event.id} view={d.view} event={event} solo={d.solo} />
      ) : <p>아직 전한 말이 없어요.</p>}
      <button type="button" data-history-download onClick={store.download}>내 기록 내려받기</button>
    </>;
  }
  const explicitWriting = canReflectIndividually(d.view.episode, d.view.edition);
  const waitingToWrite = state.busy || (state.screen.kind === 'ending' && (state.screen.scene.closed || state.screen.scene.paused)) || (state.blocked && !state.retry);
  const canWrite = !explicitWriting && state.screen.kind === 'ending' && state.screen.scene.view.form === 'evidence-v1' && Boolean(state.screen.scene.view.comparisons);
  const learning = state.screen.kind === 'ending' ? state.screen.learning : null;
  const matchingScene = d.scope === 'scene' && learning?.scene === d.sourceScene ? learning : null;
  const experienced = matchingScene?.own ?? matchingScene?.received;
  const scopeLabel = d.scope === 'scene' ? '이번 장면 원작' : editorialText(d.page.label);
  const turtleQuestion = d.view.node === 'end' && d.view.episode === 'palace-draft-v4' &&
    (d.scope === 'scene' ? d.index === 0 : d.page.title === '돌아갈 조건') && dialogueExchange(d.view)?.reply;
  const addition = state.screen.kind === 'ending' && !state.screen.scene.closed && canAddChoiceSource(state.screen.scene.view);
  const picked = addition ? ensembleSourceExcerpt(d.view.episode, d.view.edition, state.draft.sourceScene, state.draft.sourceMark) : null;
  const original = <>{d.view.node === 'end' && <FullStoryButton personal={state.screen.kind === 'ending' && state.screen.scene.solo} work={d.view.episode} title={books.find(book => book.id === d.view.episode)?.title ?? d.view.title} />}<p className="eyebrow">{scopeLabel} · {d.index + 1}/{d.count}쪽</p><h2 id="reading-title" tabIndex={-1}>{d.page.title}</h2>{d.view.node === 'end' && supportsEnsembleEvidence(d.view.edition) ? <SourceBlocks view={d.view} page={d.page} index={d.pageIndex} sourceScene={d.sourceScene} sourceMark={state.draft.sourceMark} sceneCount={d.sceneCount} store={store} prefix="dialog" {...(canWrite ? { afterMark: () => store.closeDialog('#reflection-title') } : {})} /> : <p className="prose">{editorialText(d.page.text)}</p>}
    {turtleQuestion && <p>원작에서 자라는 뭍으로 가는 길에 한 번 더 수고하겠다고 해요. 자라가 생각한 “서로 좋은 일”은 토끼에게도 좋은 일이었을까요?</p>}
    <div className="footer-actions"><button type="button" data-page="-1" disabled={d.index === 0} onClick={() => store.page(-1)}>앞 대목</button><button type="button" data-page="1" disabled={d.index === d.count - 1} onClick={() => store.page(1)}>다음 대목</button>{explicitWriting && d.view.node === 'end' && d.totalCount > d.count ? <button type="button" data-reading-scope="all" onClick={() => store.setReadingScope('all')}>전체 원작 둘러보기 ({d.totalCount}쪽)</button> : null}{explicitWriting && d.view.node === 'end' && d.scope === 'all' ? <button type="button" data-reading-scope="scene" onClick={() => store.setReadingScope('scene')}>이번 장면 원작만 보기</button> : null}</div>
    {picked && <form className="source-addition" aria-labelledby="addition-title" onSubmit={e => { e.preventDefault(); void store.addChoiceSource(); }}>
      <h3 id="addition-title">내 감상에 덧붙일 한 줄</h3>
      <blockquote className="student-text">{picked.text}</blockquote>
      <label htmlFor="after-reading">다시 읽고 든 생각 (선택)</label>
      <textarea id="after-reading" name="additionalThought" maxLength={500} rows={2} value={state.draft.additionText} onChange={e => store.setAdditionText(e.currentTarget.value)} />
      <button type="submit" className="primary" disabled={state.blocked}>{state.screen.kind === 'ending' && state.screen.scene.solo ? '내 감상에 덧붙이기' : '선생님에게 덧붙여 제출하기'}</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>}
    {explicitWriting && d.canContinueToWriting ? <div className="footer-actions"><button type="button" className="primary" disabled={waitingToWrite} onClick={() => { void store.continueToWriting(); }}>읽기를 마치고 글 쓰기</button>{state.error ? <p role="alert">{state.error}</p> : null}</div> : null}
  </>;
  const princeSources = (d.view.episode === 'happy-prince-v1' || hasDeepEnsemble(d.view.edition)) && ((state.screen.kind === 'turn' && state.screen.scene.solo) || state.screen.kind === 'ending');
  const exchange = matchingScene?.reply ??
    (experienced && sceneLine(d.view.episode, experienced, d.view.edition).text !== experienced.label ? experienced : null);
  const comparison = experienced ? <div className="paper-comparison">
    <section className="paper-experience" aria-labelledby="experienced-title">
      <h2 id="experienced-title">가상 체험 이야기</h2>
      <p className="small">{matchingScene?.own ? '내가 고른 행동' : '상대가 고른 행동'} · {experienced.label}</p>
      {exchange && <ExchangeLine view={d.view} event={exchange} />}
    </section>
    <section className="paper-original" aria-label="원작 이야기">
      <p className="paper-original-label">원작 이야기</p>
      {original}
    </section>
  </div> : original;
  const reading = princeSources ? <PrinceOriginalSources episode={d.view.episode}>{comparison}</PrinceOriginalSources> : comparison;
  return <div className={d.view.node === 'end' ? 'paper-source-reading paper-source-reading--ending' : 'paper-source-reading'}>
    {reading}
  </div>;
}
export function Student({ store, dialog, dialogBody, notice, error }: { store: EnsembleStore; dialog: HTMLDialogElement; dialogBody: HTMLElement; notice: HTMLElement; error: HTMLElement }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const lastFocusRevision = useRef(0);
  const leaveDialog = useRef<HTMLDialogElement>(null);
  const leaveHref = useRef('index.html#solo');
  const inActiveClass = state.screen.kind === 'lobby' || ((state.screen.kind === 'turn' || state.screen.kind === 'ending' || state.screen.kind === 'role-change') && !state.screen.scene.solo && !state.screen.scene.closed);
  useLayoutEffect(() => { document.querySelector('#ensemble')?.removeAttribute('aria-busy'); }, []);
  useLayoutEffect(() => { notice.textContent = state.notice; error.textContent = state.error; }, [notice, error, state.notice, state.error]);
  useLayoutEffect(() => {
    const screen = state.screen;
    if (screen.kind === 'turn' || screen.kind === 'ending' || screen.kind === 'role-change') document.body.dataset.work = screen.scene.view.episode;
    else if (screen.kind === 'roles' || screen.kind === 'resume') document.body.dataset.work = screen.id;
    else if (screen.kind === 'lobby') document.body.dataset.work = screen.snapshot.episode;
    else if (screen.kind === 'first-reading') document.body.dataset.work = screen.config.key.split('/')[0] || '';
  }, [state.screen]);
  useEffect(() => {
    if (!inActiveClass) return;
    const back = document.querySelector<HTMLAnchorElement>('header.top a.ui-chapter-nav__back');
    if (!back) return;
    const guard = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      leaveHref.current = back.getAttribute('href') || 'index.html#solo';
      if (leaveDialog.current && !leaveDialog.current.open) leaveDialog.current.showModal();
    };
    back.addEventListener('click', guard);
    return () => back.removeEventListener('click', guard);
  }, [inActiveClass]);
  useLayoutEffect(() => { if (state.dialog && !dialog.open) dialog.showModal(); else if (!state.dialog && dialog.open) dialog.close(); }, [dialog, state.dialog]);
  const sourcePage = state.dialog?.kind === 'reading' ? state.dialog.pageIndex : null;
  const sourceScope = state.dialog?.kind === 'reading' ? state.dialog.scope : null;
  useLayoutEffect(() => {
    if (sourcePage !== null) dialogBody.scrollTop = 0;
  }, [dialogBody, sourcePage, sourceScope]);
  useLayoutEffect(() => {
    if (!state.focus.revision || state.focus.revision <= lastFocusRevision.current) return;
    lastFocusRevision.current = state.focus.revision;
    if (state.dialog === null && state.focus.selector === '#reflection-title' && state.screen.kind === 'ending') return;
    const next = document.querySelector<HTMLElement>(state.focus.selector);
    const picker = state.focus.selector === '#reflection-title' ? document.getElementById('source-picker-title') : null;
    (next ?? picker ?? document.getElementById('stage-title'))?.focus({ preventScroll: state.focus.preventScroll });
  }, [state.focus, state.dialog, state.screen.kind]);
  const scene = 'scene' in state.screen ? state.screen.scene : null;
  const canGoBack = scene?.solo && scene.view.events.some(event => event.actor === scene.view.seat);
  const reaction = useReactionFilm(hasResponsiveScenes(scene?.view.edition) ? null : scene?.view ?? null, state.dialog !== null, canGoBack ? store.previousChoice : undefined);
  const wasPlaying = useRef(false);
  useLayoutEffect(() => {
    if (!reaction && wasPlaying.current) (document.getElementById('action-title') ?? document.getElementById('stage-title'))?.focus({ preventScroll: true });
    wasPlaying.current = Boolean(reaction);
  }, [reaction]);
  return <>{scene?.coaching && !reaction && <ReadingHelp key={scene.coaching.round} scene={scene} store={store} />}{reaction}<div hidden={Boolean(reaction)}><Body state={state} store={store} /></div>{state.retry ? <button id="retry-room" type="button" onClick={() => { void store.retry(); }}>같은 요청 다시 전하기</button> : null}<dialog ref={leaveDialog} id="leave-class-dialog" className="leave-class-dialog" aria-labelledby="leave-class-title" onClose={event => { const modal = event.currentTarget; const value = modal.returnValue; modal.returnValue = ''; if (value === 'leave') location.assign(leaveHref.current); }}><h2 id="leave-class-title">수업 화면에서 나갈까요?</h2><p>지금 모둠 수업에 참여하고 있어요. 책장으로 나가도 수업 자리는 남아요. 나중에 ‘함께 하기’에서 방으로 돌아오거나 이 화면으로 다시 들어올 수 있어요.</p><form method="dialog" className="leave-class-actions"><button type="submit" value="cancel" className="primary" autoFocus>수업에 머무르기</button><button type="submit" value="leave">책장으로 나가기</button></form></dialog>{createPortal(<DialogBody state={state} store={store} />, dialogBody)}</>;
}
