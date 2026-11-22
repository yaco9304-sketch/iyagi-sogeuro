import { array, object, text, numeric } from "./common.ts";

// The teacher-only choice summary of one group (server/class-insights.js). null before a group starts.
const marks = (r: Record<string, unknown>) => ({ excluded: r.excluded === true, test: r.test === true });
const counts = (v: unknown) => array(v, (item) => { const r = object(item); return { label: text(r.label), count: numeric(r.count) }; });
const label = (v: unknown) => (v == null ? null : text(v));

export function parseClassInsight(value: unknown) {
  if (value == null) return null;
  const v = object(value);
  if (v.kind === "choice")
    return {
      kind: "choice" as const,
      total: numeric(v.total),
      first: numeric(v.first),
      final: numeric(v.final),
      changed: numeric(v.changed),
      options: array(v.options, (item) => { const r = object(item); return { label: text(r.label), first: numeric(r.first), final: numeric(r.final) }; }),
      original: counts(v.original),
      students: array(v.students, (item) => { const r = object(item); return { nickname: text(r.nickname), first: label(r.first), final: label(r.final), ...marks(r) }; }),
    };
  if (v.kind === "ensemble")
    return {
      kind: "ensemble" as const,
      total: numeric(v.total),
      endings: array(v.endings, text),
      original: counts(v.original),
      pairs: array(v.pairs, (item) => {
        const p = object(item);
        return {
          number: numeric(p.number),
          ended: p.ended === true,
          title: text(p.title),
          ending: label(p.ending),
          members: array(p.members, (m) => { const r = object(m); return { nickname: text(r.nickname), role: text(r.role), ...marks(r) }; }),
          meters: array(p.meters, (m) => { const r = object(m); return { label: text(r.label), value: numeric(r.value), min: numeric(r.min), max: numeric(r.max) }; }),
          steps: array(p.steps, (s) => { const r = object(s); return { nickname: text(r.nickname), role: text(r.role), label: text(r.label) }; }),
        };
      }),
    };
  return null;
}
export type ClassInsight = NonNullable<ReturnType<typeof parseClassInsight>>;
export type ChoiceInsight = Extract<ClassInsight, { kind: "choice" }>;
export type EnsembleInsight = Extract<ClassInsight, { kind: "ensemble" }>;
