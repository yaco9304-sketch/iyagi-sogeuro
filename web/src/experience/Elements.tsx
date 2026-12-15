import { canAddChoiceSource } from '../contracts/ensemble.js';
import { Fragment, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Art, Current, Reading, SourceMark } from '../contracts/ensemble.js';
import { array } from '../contracts/common.ts';
import { linkedPage } from '../contracts/ensemble.ts';
import { ensembleSourcePages, ensembleEvidence, ensembleSourceExcerpt } from '../../dist/ensemble-learning.js';
import type { EnsembleStore, Scene } from '../services/ensemble-store.js';
import { FullStoryButton } from '../books/FullStory.js';

export type Action = 'ready' | 'leave' | 'forget' | 'reading' | 'history' | 'scene' | 'read' | 'npc' | 'download' | 'restart' | 'clear-source-mark';
export function Button({ action, store, children, primary = false, disabled = false, id }: { action: Action; store: EnsembleStore; children: ReactNode; primary?: boolean; disabled?: boolean; id?: string }) {
  const commands = { ready: store.ready, leave: store.leave, forget: store.forget, reading: () => store.open('reading'), history: () => store.open('history'), scene: () => store.open('scene'), read: store.readOriginal, npc: store.npc, download: store.download, restart: store.restart, 'clear-source-mark': store.clearMark };
  const target = id ?? (action === 'reading' ? 'open-reading' : action === 'history' ? 'open-history' : undefined);
  return <button id={target} type="button" className={primary ? 'primary' : undefined} data-do={action} aria-haspopup={['reading', 'history', 'scene'].includes(action) ? 'dialog' : undefined} aria-controls={['reading', 'history', 'scene'].includes(action) ? 'reading' : undefined} disabled={disabled} onClick={() => { void commands[action](); }}>{children}</button>;
}
let lastLoadedArt: { scopeKey: string; art: Art } | null = null;
export function SceneImage({ art, role = '', store, scopeKey = '', cue }: { cue?: ReactNode; art: Art | null; role?: string; store: EnsembleStore; scopeKey?: string }) {
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState<{ scopeKey: string; art: Art } | null>(() => {
    if (!art) return null;
    if (scopeKey && lastLoadedArt?.scopeKey === scopeKey) return lastLoadedArt;
    return { scopeKey, art };
  });
  useEffect(() => {
    setFailed(false);
    if (!art) {
      setShown(null);
      return;
    }
    setShown(current => {
      if (current && current.scopeKey === scopeKey && current.art.src === art.src) return current;
      if (scopeKey && current && current.scopeKey === scopeKey) return current;
      if (scopeKey && lastLoadedArt?.scopeKey === scopeKey) return lastLoadedArt;
      return { scopeKey, art };
    });
  }, [art, scopeKey]);
  if (!art) return null;
  const active = shown && shown.scopeKey === scopeKey ? shown.art : art;
  const pending = active.src !== art.src ? art : null;
  return <figure className="scene-figure">
    <button id="open-scene" type="button" className="scene-open" data-do="scene" aria-label={`장면 크게 보기: ${active.alt}`} aria-haspopup="dialog" disabled={failed} onClick={() => store.open('scene', active)}>
      <img data-scene-image data-plate={active.frameGesture ? (active.width / active.height > 1.5 ? 'wide' : 'standard') : undefined} data-whole-composition={active.keepTogether || undefined} style={active.focus ? { objectPosition: active.focus } : undefined} src={active.small ?? active.src} srcSet={active.small ? `${active.small} 640w, ${active.src} ${active.width}w` : undefined} sizes={active.small ? '(min-width: 1000px) 46vw, 90vw' : undefined} width={active.width} height={active.height} alt={active.alt} fetchPriority="high" hidden={failed}
        onLoad={() => { if (scopeKey) lastLoadedArt = { scopeKey, art: active }; setShown({ scopeKey, art: active }); }}
        onError={() => setFailed(true)} />
      {pending ? <img key={pending.src} className="scene-image-preload" src={pending.small ?? pending.src} srcSet={pending.small ? `${pending.small} 640w, ${pending.src} ${pending.width}w` : undefined} sizes={pending.small ? '(min-width: 1000px) 46vw, 90vw' : undefined} alt="" aria-hidden="true"
        onLoad={() => { if (scopeKey) lastLoadedArt = { scopeKey, art: pending }; setFailed(false); setShown({ scopeKey, art: pending }); }}
        onError={() => { setShown({ scopeKey, art: pending }); setFailed(true); }} /> : null}
      {cue}
      <span className="scene-image-fallback" hidden={!failed}>장면 그림을 불러오지 못했어요.</span>
      <span className="scene-expand" aria-hidden="true" hidden={failed}>⤢</span>
    </button>
    {role ? <figcaption>나, {role}</figcaption> : null}
  </figure>;
}
export function Heading({ scene, inBook = false }: { scene: Scene; inBook?: boolean }) {
  const { view, work, solo, group, closed } = scene;
  const mode = solo ? '혼자 하기' : `${group}모둠 ${view.world}쌍`;
  const showMode = !solo || view.episode !== 'happy-prince-v1' || view.node === 'end';
  const progress = view.node === 'end' ? '체험 마침' : `${view.scene + 1} / ${work.scenes.length} 사건`;
  const heading = <h1 id="stage-title" tabIndex={-1}>{view.title}</h1>;
  return <>
    {inBook ? <header className="paper-scene-heading">
      <div className="paper-page-meta"><p className="progress">나, {view.role}{!solo && ` · ${mode}`}</p><FullStoryButton work={view.episode} title={work.title} personal={solo} /></div>
      {heading}
      <p className="paper-progress">{progress} · 가상 체험</p>
    </header> : <div className="stage-head">
      <div><p className="eyebrow">{work.title}{showMode && ` · ${mode}`} · 가상 체험</p>{heading}</div>
      <p className="progress">{progress} · 나, {view.role}</p>
    </div>}
    {closed ? <p className="waiting">선생님이 수업을 마쳤어요. 지금까지의 기록을 읽거나 내려받을 수 있어요.</p> : null}
  </>;
}
export function SourceBlocks({ view, page, index, sourceScene, sourceMark, sceneCount, store, prefix = 'inline', focusAfterMark, afterMark }: { view: Current; page: Reading; index: number; sourceScene: number; sourceMark: SourceMark | null; sceneCount: number; store: EnsembleStore; prefix?: string; focusAfterMark?: string; afterMark?(): void }) {
  const linked = (scene: number) => array(ensembleSourcePages(view.episode, view.edition, scene), linkedPage).some(p => p.index === index);
  const linkedScene = linked(sourceScene) ? sourceScene : Array.from({ length: sceneCount }, (_, i) => i).find(linked);
  return <>{page.text.split(/\n\s*\n/).filter(Boolean).map((text, block) => {
    const mark = { page: index, block }, allowed = (!view.reflection || canAddChoiceSource(view)) && linkedScene !== undefined && Boolean((view.reflection ? ensembleSourceExcerpt : ensembleEvidence)(view.episode, view.edition, linkedScene, mark)), picked = sourceMark?.page === index && sourceMark.block === block;
    const id = `${prefix}-pick-${index}-${block}`;
    return <Fragment key={block}><p id={`${prefix}-source-${index}-${block}`} className="prose">{text}</p>{allowed && linkedScene !== undefined ? <button id={id} type="button" className="source-pick" data-source-pick={`${index}:${block}`} data-source-scene={linkedScene} aria-pressed={picked} aria-describedby={`${prefix}-source-${index}-${block}`} onClick={() => { store.pickSource(linkedScene, mark, focusAfterMark ?? '#' + id); afterMark?.(); }}>{picked ? '짚은 말' : '이 말 짚기'}</button> : null}</Fragment>;
  })}</>;
}
