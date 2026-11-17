import { array, object, text, numeric } from './common.ts';

export type Frame = { kind: 'narration'; text: string; label: string; transition: boolean } | { kind: 'speech'; text: string; speaker: string; portrait: string | null } | { kind: 'introduction'; paragraphs: string[] };
export function art(value: unknown) {
  const a = object(value);
  if (Array.isArray(a.senses)) return { kind: 'senses', senses: array(a.senses, value => { const pair = array(value, text); return { label: text(pair[0]), text: text(pair[1]) }; }), note: text(a.note) } satisfies { kind: 'senses'; senses: { label: string; text: string }[]; note: string };
  return { kind: 'image', src: text(a.src), alt: text(a.alt), width: numeric(a.width), height: numeric(a.height), portrait: a.portrait === true } satisfies { kind: 'image'; src: string; alt: string; width: number; height: number; portrait: boolean };
}
export type SceneArt = ReturnType<typeof art>;
export function choice(value: unknown) { const c = object(value); return { id: text(c.id), speech: text(c.speech), label: text(c.label), gist: text(c.gist ?? c.label), action: c.kind === 'action' }; }
export type Choice = ReturnType<typeof choice>;
export function heard(value: unknown) {
  const h = object(value), origin = h.origin == null ? null : object(h.origin);
  return { unknown: h.source === 'unknown', speech: text(h.speech), response: text(h.response), speaker: text(h.speaker), action: h.kind === 'action', authored: h.authored === true, gist: text(h.gist ?? ''), transition: text(h.transition ?? ''), meaningDriven: h.meaningDriven === true, origin: origin ? { kind: text(origin.kind), note: text(origin.note ?? ''), scene: text(origin.scene ?? origin.location ?? '') } : null };
}
export function presentation(value: unknown) { if (value == null) return null; const p = object(value); return p.position === 'outside' ? text(p.src) : null; }
