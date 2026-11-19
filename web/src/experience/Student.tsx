import { ReactionFilm } from './ReactionFilm.js';
import { PrincePassage, PrinceExchange, PrinceDecision, PrinceComposer } from "./PrincePassage.js";
import { InformationDialog } from "../components/InformationDialog.js";
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { EnsembleStore, Screen, State } from '../services/ensemble-store.js';
import { editorialText, works } from '../services/ensemble-store.js';
import { seat, lensKind } from '../contracts/ensemble.ts';
import type { LensKind } from '../contracts/ensemble.ts';
import { choiceLensButtons } from '../../dist/reading-support.js';
import { Button, Heading, SceneImage, SourceBlocks } from './Elements.js';
import { FirstReading } from './FirstReading.js';
import { Ending } from './Ending.js';

export type ExtractScreen<K extends Screen['kind']> = Extract<Screen, { kind: K }>;
export type ScreenProps<S extends Screen> = { screen: S; store: EnsembleStore; state: State };
const portraits: Record<string, string> = { '토끼': 'rabbit.jpg', '자라': 'turtle.jpg', '길동': 'gildong.jpg', '아버지': 'father-scholar-v2.webp', '어머니': 'mother.jpg', '왕자': 'prince-statue-v1.webp', '제비': 'prince-swallow-v1.webp', '창남': 'shirt-changnam-v1.webp', '선생님': 'shirt-teacher-v1.webp', '신하': 'emperor-minister-v2.webp', '임금': 'emperor-king-v1.webp' };
function Entry({ screen, store, state }: ScreenProps<ExtractScreen<'entry'>>) {
  const [form, setForm] = useState({ code: screen.classCode, group: '1', nickname: '', roomCode: '', recoveryCode: '' });
  return <><p className="eyebrow">이야기를 함께 움직이기</p><h1>서로 다른 인물로 만나기</h1><form id="join" className="form-grid" aria-label="수업 참가" onSubmit={event => { event.preventDefault(); void store.join(form.code, Number(form.group), form.nickname); }}><label htmlFor="code">수업 코드</label><input id="code" name="code" type="text" pattern="[0-9]{6}" inputMode="numeric" required value={form.code} onChange={event => setForm({ ...form, code: event.currentTarget.value })} /><label htmlFor="group">모둠 번호</label><input id="group" name="group" type="number" min="1" max="10" required value={form.group} onChange={event => setForm({ ...form, group: event.currentTarget.value })} /><label htmlFor="nickname">별명</label><input id="nickname" name="nickname" type="text" maxLength={12} autoComplete="nickname" required value={form.nickname} onChange={event => setForm({ ...form, nickname: event.currentTarget.value })} /><button type="submit" className="primary" disabled={state.busy}>참가하기</button></form><details><summary>복구코드로 이어하기</summary><form id="recover" aria-label="자리 복구" onSubmit={event => { event.preventDefault(); void store.recover(form.roomCode, form.recoveryCode); }}><label htmlFor="room-code">모둠 방 코드</label><input id="room-code" name="room-code" type="text" pattern="[0-9]{6}" required value={form.roomCode} onChange={event => setForm({ ...form, roomCode: event.currentTarget.value })} /><label htmlFor="recovery-code">복구코드</label><input id="recovery-code" name="recovery-code" type="text" required value={form.recoveryCode} onChange={event => setForm({ ...form, recoveryCode: event.currentTarget.value })} /><button type="submit" disabled={state.busy}>이어하기</button></form></details><h2>혼자 이어지는 장면 체험하기</h2><div className="books">{works.map(w => <a key={w.id} href={`ensemble.html?solo=${w.id}`}>{w.title}</a>)}</div></>;
}
const lensOptions = Object.entries(choiceLensButtons).filter((entry): entry is [LensKind, string] => lensKind(entry[0]) !== '');
function Turn({ screen, state, store }: ScreenProps<ExtractScreen<'turn'>>) {
  const { scene } = screen, { view, art, solo, closed, paused, upgrade } = scene, { draft, blocked } = state;
  const pilot = solo && view.episode === 'happy-prince-v1', [choosing, setChoosing] = useState(false);
  const last = [...view.events].reverse().find(event => !event.private), image = portraits[view.role], selected = view.choices.find(choice => choice.id === draft.selected);
  const privateAction = selected?.private || (!draft.selected && view.choices.some(choice => choice.private));
  // At a key scene the send button turns into the three lens buttons; choosing one sends the action.
  const [lensFor, setLensFor] = useState(-1), askingLens = screen.askLens && lensFor === view.revision && Boolean(draft.selected);
  useLayoutEffect(() => { if (askingLens) document.getElementById('lens-question')?.focus(); }, [askingLens]);
  return <>{paused ? <p className="waiting">선생님이 잠시 멈췄어요.</p> : null}<div className={`stage${art ? ' scene-stage' : ''}${pilot ? ' prince-pilot' : ''}`} data-prince-phase={pilot ? view.myTurn ? choosing ? 'decision' : 'reading' : 'partner' : undefined}>
    {art ? <aside className="scene-aside"><SceneImage key={art.src} art={art} role={view.role} store={store} /></aside> : <aside className="portrait">{image ? <img src={`assets/portraits/${image}`} alt="" /> : null}<p>나, {view.role}</p></aside>}
    <section>{pilot && view.myTurn ? <nav className="prince-phase-nav" aria-label="지금의 장면"><button type="button" aria-pressed={!choosing} onClick={() => setChoosing(false)}>장면 읽기</button><button type="button" aria-pressed={choosing} onClick={() => setChoosing(true)}>행동 고르기</button></nav> : null}{last ? <PrinceExchange enabled={pilot && view.myTurn} role={last.role}><section className="scene-exchange" data-exchange-kind={last.speech ? 'speech' : 'action'} aria-label="방금 오간 말과 행동"><header><span>{last.actor === view.seat ? '나, ' : ''}{last.role}</span><span>{last.speech ? '전한 말' : '선택한 행동'}</span></header><p className={`prose ${last.speech ? 'exchange-speech' : 'exchange-action'}`}>{last.speech || last.label}</p>{last.speech ? <InformationDialog title="함께 전한 행동"><p>{last.label}</p></InformationDialog> : null}</section></PrinceExchange> : null}{view.myTurn ? pilot ? !choosing ? <PrincePassage text={view.text} onChoose={() => setChoosing(true)} /> : null : <p className="prose">{view.text}</p> : null}
      <PrinceDecision mode={pilot ? view.myTurn ? choosing ? 'decision' : 'reading' : 'partner' : 'standard'}>
        {view.myTurn ? <form id="act" onSubmit={event => { event.preventDefault(); if (screen.askLens) setLensFor(view.revision); else void store.submit(); }}><fieldset className="actions"><legend>어떻게 할까요?</legend>{view.choices.map(choice => <label key={choice.id} htmlFor={`choice-${choice.id}`}><input id={`choice-${choice.id}`} type="radio" name="action" value={choice.id} checked={draft.selected === choice.id} required disabled={blocked} onChange={() => store.select(choice.id)} />{choice.label}</label>)}</fieldset><PrinceComposer enabled={pilot}><label htmlFor="speech">상대에게 전할 말 · 선택</label><textarea id="speech" maxLength={500} aria-describedby="speech-hint" value={draft.text} onChange={event => store.setText(event.currentTarget.value)} /><p id="speech-hint" className="small">선택한 행동으로 이야기가 이어져요. {solo ? '내가 쓴 말은 내 기록에 남아요.' : privateAction ? '혼자 살핀 내용은 상대에게 보내지 않고 선생님과 내 기록에 남아요.' : '내가 쓴 말은 같은 쌍의 상대와 선생님에게 보여요.'}</p></PrinceComposer>{askingLens ? <div className="lens-choice" role="group" aria-labelledby="lens-question"><span id="lens-question" tabIndex={-1}>이 행동을 고른 까닭은?</span>{lensOptions.map(([id, label]) => <button key={id} type="button" data-lens={id} disabled={blocked} onClick={() => { store.setLens(id); void store.submit(); }}>{label}</button>)}<button type="button" className="text-button" onClick={() => setLensFor(-1)}>행동 다시 고르기</button></div> : <button type="submit" className="primary" disabled={blocked}>이 행동 전하기</button>}</form> : <section className="turn-handoff" aria-label="다음 반응"><span className="handoff-person" aria-hidden="true">{portraits[view.partnerRole] ? <img src={`assets/portraits/${portraits[view.partnerRole]}`} width={56} height={56} alt="" /> : view.partnerRole}</span><div className="handoff-copy"><h2>{view.partnerRole}의 차례</h2><p>{solo ? '어떤 반응이 돌아오는지 확인해 보세요.' : scene.partner?.connected === false ? '연결이 끊겼어요. 선생님에게 복구코드를 부탁해요.' : `${scene.partner?.nickname ?? '상대'}의 선택을 기다리고 있어요.`}</p></div>{solo ? <Button action="npc" store={store} primary disabled={blocked}>{view.partnerRole}의 반응 보기</Button> : null}</section>}
      </PrinceDecision>
      <div className="footer-actions">{upgrade ? <Button action="restart" store={store}>확장판으로 새로 시작</Button> : null}<Button action="history" store={store}>지금까지 오간 말</Button><Button action="reading" store={store}>원작 찾아보기</Button>{closed ? <><Button action="download" store={store}>내 기록 내려받기</Button><Button action="forget" store={store}>다른 수업으로</Button></> : null}</div>
    </section>
  </div></>;
}
function Body({ state, store }: { state: State; store: EnsembleStore }) {
  const screen = state.screen;
  switch (screen.kind) {
    case 'entry': return <Entry screen={screen} state={state} store={store} />;
    case 'roles': return <><p className="eyebrow">{screen.work.title} · 혼자 하기</p><h1>누가 되어 볼까요?</h1><p>내 선택으로 다음 사건을 이어 갑니다. 상대 인물은 정해진 반응으로 답합니다.</p><div className="actions">{screen.work.roles.map((name, index) => <button key={index} type="button" data-seat={index} onClick={() => store.chooseSeat(seat(index))}>{name} 되어 보기</button>)}</div></>;
    case 'first-reading': return <FirstReading screen={screen} state={state} store={store} />;
    case 'connecting': return <h1>이야기에 연결하고 있어요</h1>;
    case 'other': return <><h1>다른 활동에 참가 중이에요</h1><a href="index.html#room">하던 활동으로 돌아가기</a></>;
    case 'changed': return <><h1>이 수업의 판본을 확인해 주세요</h1><p>기록을 바꾸지 않고 보관하고 있어요. 선생님에게 알려 주세요.</p></>;
    case 'finished': return <><h1>이 수업을 마쳤어요</h1><Button action="forget" store={store}>다른 수업으로</Button></>;
    case 'lobby': { const { snapshot: s, work } = screen; return <><p className="eyebrow">{work.title} · {s.group}모둠</p><h1>두 명씩 인물이 되어 만나요</h1><p>들어온 순서대로 첫 두 명과 다음 두 명이 짝을 이룹니다. 각 쌍에서 첫 학생은 {work.roles[0]}, 다음 학생은 {work.roles[1]}를 맡아요.</p><ul>{s.players.map((player, i) => <li key={player.id}>{player.nickname}{player.id === s.me ? ' · 나' : ''} · {i < 2 ? '첫째' : '둘째'} 쌍 · {player.ready ? '준비됨' : '준비 전'}</li>)}</ul><p className="small">전한 말은 상대와 선생님에게 보입니다. 마지막 감상은 제출할 때 선생님에게만 보냅니다. 30일 보관하며 선생님이 삭제할 수 있어요.</p><Button action="ready" store={store} primary disabled={state.busy}>{s.players.find(p => p.id === s.me)?.ready ? '준비 취소' : '준비됐어요'}</Button><p>네 명 모두 준비하면 선생님이 시작해요.</p><Button action="leave" store={store}>대기실 나가기</Button></>; }
    case 'role-change': return <><Heading scene={screen.scene} /><p className="eyebrow">시간과 인물이 달라졌어요</p><h2>지금부터 {screen.scene.view.role}가 되어 만나요</h2><p className="prose">{screen.scene.view.text}</p><p>앞의 인물이 했던 행동은 그대로 남아요. 지금 맡은 인물이 들은 말에서 이어 가요.</p><button type="button" className="primary" data-do="confirm-role" data-key={screen.roleKey} data-role={screen.scene.view.role} onClick={() => store.confirmRole(screen.roleKey, screen.scene.view.role)}>이 인물로 이어가기</button></>;
    case 'turn': return <><Heading scene={screen.scene} /><Turn key={screen.scene.solo && screen.scene.view.episode === 'happy-prince-v1' ? screen.scene.view.revision : undefined} screen={screen} state={state} store={store} /></>;
    case 'ending': return <><Heading scene={screen.scene} /><Ending screen={screen} state={state} store={store} /></>;
    default: { const exhaustive: never = screen; return exhaustive; }
  }
}
function DialogBody({ state, store }: { state: State; store: EnsembleStore }) {
  const d = state.dialog;
  if (!d) return null;
  if (d.kind === 'scene') return <><h2 id="reading-title">지금의 장면</h2><img className="scene-large" src={d.art.src} width={d.art.width} height={d.art.height} alt={d.art.alt} /><p>{d.art.alt}</p></>;
  if (d.kind === 'history') return <><h2 id="reading-title">지금까지 오간 말</h2>{d.view.events.length ? d.view.events.map(event => <div key={event.id}><p><strong>{event.role}</strong> · {event.label}{event.private ? ' · 내가 본 일' : ''}</p>{event.speech ? <p>{event.speech}</p> : null}</div>) : <p>아직 전한 말이 없어요.</p>}<button type="button" data-history-download onClick={store.download}>내 기록 내려받기</button></>;
  return <><p className="eyebrow">{editorialText(d.page.label)} · {d.index + 1}/{d.count}쪽</p><h2 id="reading-title">{d.page.title}</h2>{d.view.node === 'end' && d.view.edition === 'ensemble-v3' ? <SourceBlocks view={d.view} page={d.page} index={d.index} sourceScene={d.sourceScene} sourceMark={state.draft.sourceMark} sceneCount={d.sceneCount} store={store} prefix="dialog" /> : <p className="prose">{editorialText(d.page.text)}</p>}<p className="small">{editorialText(d.page.source)}</p><div className="footer-actions"><button type="button" data-page="-1" disabled={d.index === 0} onClick={() => store.page(-1)}>앞 대목</button><button type="button" data-page="1" disabled={d.index === d.count - 1} onClick={() => store.page(1)}>다음 대목</button></div></>;
}
export function Student({ store, dialog, dialogBody, notice, error }: { store: EnsembleStore; dialog: HTMLDialogElement; dialogBody: HTMLElement; notice: HTMLElement; error: HTMLElement }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  useLayoutEffect(() => { document.querySelector('#ensemble')?.removeAttribute('aria-busy'); }, []);
  useLayoutEffect(() => { notice.textContent = state.notice; error.textContent = state.error; }, [notice, error, state.notice, state.error]);
  useLayoutEffect(() => {
    const screen = state.screen;
    if (screen.kind === 'turn' || screen.kind === 'ending' || screen.kind === 'role-change') document.body.dataset.work = screen.scene.view.episode;
    else if (screen.kind === 'roles') document.body.dataset.work = screen.id;
    else if (screen.kind === 'lobby') document.body.dataset.work = screen.snapshot.episode;
    else if (screen.kind === 'first-reading') document.body.dataset.work = screen.config.key.split('/')[0] || '';
  }, [state.screen]);
  useLayoutEffect(() => { if (state.dialog && !dialog.open) dialog.showModal(); else if (!state.dialog && dialog.open) dialog.close(); }, [dialog, state.dialog]);
  useLayoutEffect(() => { if (state.focus.revision) (document.querySelector<HTMLElement>(state.focus.selector) ?? document.querySelector<HTMLElement>('#stage-title'))?.focus({ preventScroll: state.focus.preventScroll }); }, [state.focus]);
  return <><Body state={state} store={store} /><ReactionFilm view={state.screen.kind === 'turn' || state.screen.kind === 'ending' || state.screen.kind === 'role-change' ? state.screen.scene.view : null} />{state.retry ? <button id="retry-room" type="button" onClick={() => { void store.retry(); }}>같은 요청 다시 전하기</button> : null}{createPortal(<DialogBody state={state} store={store} />, dialogBody)}</>;
}
