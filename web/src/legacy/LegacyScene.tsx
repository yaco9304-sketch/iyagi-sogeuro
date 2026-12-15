import { ReadAloud } from '../components/ReadAloud.js';
import { RevealEnding } from '../books/EndingCard.js';
import { Button } from '../components/Button.js';
import { ChapterNav } from '../components/ChapterNav.js';
import { PaperEdges } from '../components/PaperEdges.js';
import { Action, Illustration, FirstMemory } from './LegacyElements.js';
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ReadingCycle, ReadingDialogs } from './ReadingCycle.js';
import type { ReadingDialogShells } from './ReadingCycle.js';
import { EntryReading } from '../reading/EntryReading.js';
import { SceneListening } from './SceneListening.js';
import type { LegacySceneState, LegacySceneStore } from '../services/legacy-scene-store.js';
import type { Frame } from '../contracts/legacy.js';
import { sourceRelationLabels } from '../../dist/gildong-reading.js';
import { editorialText } from '../../dist/editorial-copy.js';
import { object, text } from '../contracts/common.js';

type Conversation = Extract<LegacySceneState['screen'], { kind: 'conversation' }>;
export function FrameContent({ frame }: { frame: Frame | undefined }) {
  if (!frame) return null;
  if (frame.kind === 'introduction') return <div className="conversation-introduction">{frame.paragraphs.map((text, i) => <p key={i}>{text}</p>)}</div>;
  if (frame.kind === 'narration') return <p className={frame.transition ? "character-transition palace-observation" : "palace-observation"}>{frame.label ? <span className="palace-line-label">{frame.label}</span> : null}{frame.text}</p>;
  return <>{frame.portrait ? <img className="conversation-speaker-portrait" src={frame.portrait} width={52} height={52} alt="" /> : null}<div className="palace-utterance"><span className="palace-speaker">{frame.speaker}</span><p>{frame.text}</p></div></>;
}
function Choices({ scene, store, rabbit }: { scene: Conversation; store: LegacySceneStore; rabbit: boolean }) {
  return <fieldset><legend>{scene.question}</legend>{scene.choices.map(c => <label key={c.id}><input type="radio" name={rabbit ? 'palace-action' : 'character-action'} value={c.id} checked={scene.selected === c.id} onChange={() => store.select(c.id)} /><span data-choice-speech={c.speech}>{c.speech}</span></label>)}</fieldset>;
}
export function Actions({ state, store }: { state: LegacySceneState; store: LegacySceneStore }) {
  const scene = state.screen, composing = useRef(false); if (scene.kind !== 'conversation') return null;
  const { rabbit } = state, selected = scene.choices.find(c => c.id === scene.selected), authored = rabbit ? 'palace-authored' : 'character-authored';
  const commit = <button type="submit" className="story-button" {...(rabbit ? { 'data-palace': 'commit' } : { 'data-character': 'commit' })}>{scene.commitLabel}</button>;
  return <section className="conversation-actions" aria-label="내 차례"><p className="conversation-turn">{scene.opening ? '이야기 속으로' : `내 차례 · 나, ${scene.role}`}</p>{scene.opening ? <Action rabbit={rabbit} id={rabbit ? 'opening-next' : 'begin'} onClick={store.begin}>{scene.beginLabel}</Action> : scene.ending ? <>{scene.outcome && <RevealEnding work={state.work} title={scene.title} outcome={scene.outcome} moment={scene.comparison} replay={scene.comparison && <button type="button" className="reread-link" onClick={() => store.replayEndingChoice(scene.compareIndex)}>이 순간부터 다시 해 보기</button>}/>}<p className="literary-connection">{scene.readingQuestion}</p><Action rabbit={rabbit} id="original" onClick={store.original}>{scene.readingPrompt}</Action></> : <>
    <form className={scene.editing ? 'palace-composer' : 'palace-choices'} aria-label={scene.editing ? '내 말로 고쳐 쓰기' : scene.question} onSubmit={event => { event.preventDefault(); if (!composing.current) store.commit(scene.revision); }}>
      {scene.editing ? <>{scene.flexible ? <details className="conversation-meaning"><summary>내가 고른 뜻 정하기</summary><div className="palace-choices"><Choices scene={scene} store={store} rabbit={rabbit} /></div></details> : null}<p className="palace-meaning" {...(rabbit ? { 'data-palace-meaning': '' } : { 'data-character-meaning': '' })}>내가 고른 뜻: {selected?.gist || selected?.label}</p><label htmlFor={authored}>{rabbit ? '상대에게 할 말' : '내가 할 말'}</label><textarea id={authored} name="speech" rows={3} value={scene.draft} aria-describedby="scene-write-rule scene-write-error" aria-invalid={Boolean(state.error)} onCompositionStart={() => { composing.current = true; }} onCompositionEnd={() => { composing.current = false; }} onChange={event => store.write(event.currentTarget.value)} /><p id="scene-write-rule" className="palace-write-note">이야기는 고른 뜻에 따라 이어져요.</p><p id="scene-write-error" className="palace-write-note" role="status">{state.error}</p>{commit}{rabbit ? <Action rabbit id="clear-draft" onClick={store.clear}>지우고 새로 쓰기</Action> : null}<Action rabbit={rabbit} id={rabbit ? 'cancel-draft' : 'cancel'} onClick={store.cancel}>선택으로 돌아가기</Action></> : <><Choices scene={scene} store={store} rabbit={rabbit} /><p id="scene-write-error" role="status">{state.error}</p><div className="palace-answer-actions"><div className="palace-compose-tools">{selected && !selected.action ? <Action rabbit={rabbit} id={rabbit ? 'edit-speech' : 'edit'} edit onClick={store.edit}>{scene.hasOwn ? '쓰던 말로 돌아가기' : '내 말로 고쳐 쓰기'}</Action> : null}</div>{scene.choices.length ? commit : null}</div></>}
    </form>{scene.enter ? <Action rabbit={rabbit} id="enter" onClick={store.enter}>용왕 앞으로 →</Action> : null}
  </>}</section>;
}
function Dialog({ state, store, dialog }: { state: LegacySceneState; store: LegacySceneStore; dialog: HTMLDialogElement }) {
  const scene = state.screen, editing = scene.kind === 'conversation' && scene.editing, open = scene.kind === 'conversation' && (editing || state.dialog !== null);
  useLayoutEffect(() => {
    dialog.className = editing ? 'conversation-writing-dialog' : 'conversation-tools-dialog' + (state.dialog === 'own' ? ' conversation-own-dialog' : '');
    dialog.setAttribute('aria-label', editing ? '내 말로 고쳐 쓰기' : state.dialog === 'own' ? '방금 내가 한 말·행동' : '장면과 지난 대화');
    if (open && !dialog.open) dialog.showModal(); else if (!open && dialog.open) dialog.close();
  }, [dialog, open, editing, state.dialog]);
  useLayoutEffect(() => {
    const cancel = (event: Event) => { event.preventDefault(); if (editing) store.cancel(); else store.close(); };
    dialog.addEventListener('cancel', cancel); return () => dialog.removeEventListener('cancel', cancel);
  }, [dialog, editing, store]);
  if (scene.kind !== 'conversation' || !open) return null;
  return createPortal(editing ? <Actions state={state} store={store} /> : <><button type="button" className="story-button" data-conversation={state.dialog === 'own' ? 'close-own' : 'close-tools'} onClick={() => store.close()}>닫기</button>{state.dialog === 'own' ? <><span className="conversation-self-name">{scene.mine?.action ? '내 행동' : `나 · ${scene.role}`}</span><p className="palace-spoken">{scene.mine?.text}</p></> : <div className="palace-tools"><Action rabbit={state.rabbit} id={state.rabbit ? 'opening' : 'context'} onClick={store.context}>처음 상황 다시 읽기</Action><FirstMemory scene={scene} />{scene.observation ? <details><summary>주위를 살피기</summary><p>{scene.observation}</p></details> : null}<details className="palace-memory"><summary>내 말·행동 되짚기</summary><ol>{scene.history.map((h,i) => <li key={i}><p>{h.action ? '내가 한 행동' : h.authored ? '내가 쓴 말' : '나'}: {h.speech}</p><p>{h.authored ? `이야기에 전한 뜻: ${h.gist}` : null}</p>{h.transition ? <p>{h.transition}</p> : null}<p><strong>{h.speaker}</strong> {h.response}</p>{h.origin ? <details className="character-origin"><summary>이 대답의 바탕</summary><p>{state.rabbit ? h.origin.kind === 'adapted' ? '원작을 바꾼 대사' : '새로 만든 대사' : text(object(sourceRelationLabels)[h.origin.kind] ?? '대답의 바탕')}</p>{h.origin.note ? <p>{editorialText(h.origin.note)}</p> : null}{h.origin.scene ? <p>{editorialText(h.origin.scene)}</p> : null}</details> : null}{h.meaningDriven ? <small>고른 뜻에 따른 장면</small> : null}</li>)}</ol></details></div>}</>, dialog);
}
export function LegacyScene({ container, store, utility, notice, dialog, readingDialogs, onSynopsis, onPerspective }: { container: HTMLElement; store: LegacySceneStore; utility: HTMLElement; notice: HTMLElement; dialog: HTMLDialogElement; readingDialogs: ReadingDialogShells; onSynopsis(): void; onPerspective(work: string, role: string, button: HTMLButtonElement): void }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), scene = state.screen;
  const attachUtility = useCallback((node: HTMLSpanElement | null) => { if (node && utility.parentNode !== node) node.append(utility); }, [utility]);
  const attachNotice = useCallback((node: HTMLDivElement | null) => { if (node && notice.parentNode !== node) node.append(notice); }, [notice]);
  useLayoutEffect(() => { container.classList.toggle('conversation-experience', scene.kind === 'conversation'); });
  useLayoutEffect(() => { if (state.focus.revision) (state.focus.selector === '#conversation-current' ? container.querySelector<HTMLElement>('.conversation-mine') ?? document.querySelector<HTMLElement>(state.focus.selector) : document.querySelector<HTMLElement>(state.focus.selector))?.focus({ preventScroll: true }); }, [state.focus]);
  return <><ChapterNav to="shelf" href="#solo" title={`${state.workTitle} · 인물 체험`} navAttributes={{ 'data-react-legacy-nav': '' }} actionsRef={attachUtility}><Button variant="quiet" data-action="read-synopsis" onClick={onSynopsis}>줄거리 읽기</Button></ChapterNav><div className="book-status-slot" ref={attachNotice} /><div className="book-spread book-plain"><div className="book-copy"><SceneBody state={state} store={store} onPerspective={onPerspective} /></div></div><Dialog state={state} store={store} dialog={dialog} /><ReadingDialogs state={state} store={store} shells={readingDialogs} /></>;
}

export function SceneBody({state,store,onPerspective}:{state:LegacySceneState;store:LegacySceneStore;onPerspective(work:string,role:string,button:HTMLButtonElement):void}) {
  const scene=state.screen;
  const page = scene.kind === 'conversation' ? scene.page : scene.kind === 'reflection' ? 'finish' : scene.kind;
  const frame = scene.kind === 'conversation' ? scene.frames[state.index] : undefined, choosing = scene.kind === 'conversation' && state.index >= scene.frames.length - 1;
  const mine = scene.kind === 'conversation' && scene.mine && (state.index === 0 || frame?.kind === 'speech');
  const canExplore = scene.kind === 'conversation' && !scene.opening && !scene.enter && !scene.ending && !scene.editing;
  return <article className={`palace-sheet${state.rabbit ? '' : ' character-work'}`} data-react-legacy-scene data-character-work={state.rabbit ? undefined : state.work} data-character-version={state.rabbit ? undefined : state.version} data-character-page={state.rabbit ? undefined : page} data-palace-page={state.rabbit ? page : undefined} data-conversation-mounted="true" data-conversation-editing={scene.kind === 'conversation' && scene.editing} data-character-revision={!state.rabbit && scene.kind === 'conversation' ? scene.revision : undefined} data-palace-revision={state.rabbit && scene.kind === 'conversation' ? scene.revision : undefined}>
    {state.warning ? <div className="experience-save-status" data-experience-save="warning"><p role="status">{state.warning}</p>{!state.saved ? <button type="button" className="story-button" data-record-action="download-text" onClick={store.download}>글 내려받기</button> : null}</div> : null}
    {scene.kind !== 'conversation' && scene.kind !== 'first-reading' ? <ReadingCycle state={state} store={store} onPerspective={onPerspective} /> : scene.kind === 'first-reading' ? <EntryReading config={scene.config} reading={scene.reading} briefing={scene.briefing} legacyReading={false} onNote={store.firstNote} onBegin={store.firstBegin} /> : <div className="paper-book paper-book--scene">
      <PaperEdges />
      <div className="conversation-stage paper-spread" data-step={choosing ? 'act' : 'read'} data-opening={scene.opening}>
        <div className="conversation-art paper-leaf paper-illustration">
          <p className="paper-work-title">{scene.workTitle}</p>
          <Illustration value={frame?.kind === 'speech' && scene.previousArt ? scene.previousArt : scene.art} />
          {canExplore && <SceneListening frames={scene.frames} index={state.index} move={store.frame} />}
        </div>
        <div className="paper-leaf paper-copy" role="region" aria-label="장면 본문" tabIndex={0}>
          <header className="conversation-heading">
            <div className="conversation-title">
              <header className="palace-status"><span>내가 바꾸는 장면 · 가상 체험</span><span>나 · {scene.role}</span></header>
              <h1 id="chapter-title" tabIndex={-1}>{scene.title}</h1>
            </div>
            <nav className="conversation-footer" aria-label="대화 다시 보기">
              {frame && !scene.editing && <ReadAloud text={frame.kind === "introduction" ? frame.paragraphs.join(" ") : frame.text}/>}
              {state.index ? <button type="button" className="story-button" data-conversation="previous" onClick={() => store.frame(-1)}>← 앞의 말</button> : null}
              {scene.mine && !mine ? <button type="button" className="story-button" data-conversation="own-line" aria-haspopup="dialog" onClick={() => store.open('own')}>
                {scene.mine.action ? '방금 내가 한 행동 보기' : '방금 내가 한 말 보기'}
              </button> : null}
              {!scene.opening && !scene.ending ? <button type="button" className="story-button conversation-tools-button" data-conversation="tools" aria-haspopup="dialog" onClick={() => store.open('tools')}>장면·지난 대화</button> : null}
            </nav>
          </header>
          <div className="conversation-lower">
            <div className="conversation-reading" id="conversation-current" tabIndex={-1}>
              {mine && scene.mine ? <section className="conversation-mine" tabIndex={-1} aria-label={scene.mine.action ? '내가 한 행동' : '내가 보낸 말'}>
                <span className="conversation-self-name">{scene.mine.action ? '내 행동' : `나 · ${scene.role}`}</span>
                <p className="palace-spoken">{scene.mine.text}</p>
              </section> : null}
              {frame ? <section className={frame.kind === 'speech' ? 'conversation-other' : 'conversation-narration'}
                data-offscreen={frame.kind === 'speech' && frame.portrait ? 'true' : undefined}
                aria-label={frame.kind === 'speech' ? '상대의 말' : '지금 내 앞의 상황'}>
                <FrameContent frame={frame} />
              </section> : null}
            </div>
            {choosing && !scene.editing ? <Actions state={state} store={store} /> : null}
            {!choosing ? <nav className="conversation-navigation" aria-label="대화 읽기">
              <button type="button" className="story-button" data-conversation="next" onClick={() => store.frame(1)}>계속 읽기 →</button>
              {canExplore && scene.choices.length > 0 && <button type="button" className="story-button" data-conversation="act-now" onClick={() => store.frame(scene.frames.length - 1 - state.index)}>지금 행동 고르기</button>}
            </nav> : null}
          </div>
        </div>
      </div>
    </div>}
  </article>;
}
