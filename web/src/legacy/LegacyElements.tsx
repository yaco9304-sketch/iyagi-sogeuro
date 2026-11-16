import { useState } from 'react';
import type { ReactNode } from 'react';
import type { SceneArt } from '../contracts/legacy.js';
import type { LegacySceneState } from '../services/legacy-scene-store.js';
type Conversation = Extract<LegacySceneState['screen'], { kind: 'conversation' }>;

export function Action({ rabbit, id, children, onClick, disabled = false, edit = false }: { rabbit: boolean; id: string; children: ReactNode; onClick(): void; disabled?: boolean; edit?: boolean }) {
  return <button type="button" className="story-button" {...(rabbit ? { 'data-palace': id } : { 'data-character': id })} data-scene-edit={edit ? '' : undefined} disabled={disabled} onClick={onClick}>{children}</button>;
}
export function Illustration({ value }: { value: SceneArt }) {
  const [failed, setFailed] = useState<string | null>(null);
  return value.kind === 'senses' ? <figure className="palace-figure palace-pov character-senses" data-role-senses aria-label="내 곁의 소리와 손끝의 느낌"><dl>{value.senses.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.text}</dd></div>)}</dl><p>{value.note}</p></figure> : <figure className={`palace-figure palace-pov${value.portrait ? ' character-portrait' : ''}`}><div className="palace-stage character-stage" role="img" aria-label={value.alt}><img className="palace-stage-backdrop" src={value.src} width={value.width} height={value.height} alt="" decoding="async" hidden={failed === value.src} onError={() => setFailed(value.src)} /></div></figure>;
}
export function FirstMemory({ scene }: { scene: Pick<Conversation, 'config' | 'reading'> }) {
  return scene.config && scene.reading?.entered ? <details className="first-reading-memory"><summary>체험 전에 읽은 대목과 내 생각</summary><p className="user-text">{scene.reading.note || '글로 남긴 생각은 없어요.'}</p>{scene.config.pages.map((p,i) => <section className="first-reading-passage" key={i}><p>{p.label}</p><h2>{p.title}</h2>{p.blocks.map((b,j) => b.kind === 'speech' ? <blockquote key={j}><span className="palace-speaker">{b.speaker}</span>{b.text}</blockquote> : <p key={j}>{b.kind === 'summary' ? '앞뒤 상황 · 원작 요약: ' : ''}{b.text}</p>)}<details><summary>이 대목의 출처</summary><p>{p.location}</p></details></section>)}</details> : null;
}
