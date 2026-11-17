import { array, object, text, numeric } from "./common.ts";
import { editorialText } from "../../dist/editorial-copy.js";
const optional = (v: unknown) => (v == null ? "" : text(v));
export function readerBlock(value: unknown) {
  const b = object(value);
  return { kind: text(b.kind), text: text(b.text) };
}
export function readerPage(value: unknown) {
  const p = object(value);
  return {
    id: text(p.id),
    title: text(p.title),
    blocks: array(p.blocks, readerBlock),
  };
}
export function readerManuscript(value: unknown) {
  const d = object(value),
    reflection = object(d.reflection),
    boundary = object(d.originalBoundary);
  return {
    pages: array(d.pages, readerPage),
    labels: Object.fromEntries(
      Object.entries(object(d.labels)).map(([k, v]) => [
        k,
        editorialText(text(v)),
      ]),
    ),
    decisions: array(d.decisions, (v) => {
      const a = object(v);
      return {
        title: text(a.title),
        options: array(a.options, (v) => {
          const o = object(v);
          return { id: text(o.id), label: text(o.label) };
        }),
        support: text(a.support),
        discussion: array(a.discussion ?? [], text),
        reselectInstruction: optional(a.reselectInstruction),
      };
    }),
    reflection: array(reflection.prompts, (v) => {
      const p = object(v);
      return {
        id: text(p.id),
        text: text(p.text),
        reread: array(p.reread, text),
      };
    }),
    boundary: text(boundary.text),
  };
}
export type ReaderManuscript = ReturnType<typeof readerManuscript>;
export function readerState(value: unknown) {
  const s = object(value),
    c = object(s.choices);
  return {
    position: text(s.position),
    anchor: numeric(s.anchor),
    candidate: optional(s.candidate),
    question: optional(s.question),
    choices: {
      first: optional(c.first),
      initial: optional(c.initial),
      final: optional(c.final),
    },
  };
}
export function readerNote(value: unknown) {
  const n = object(value),
    entry = object(n.note),
    p = entry.passage == null ? null : object(entry.passage);
  return {
    memo: text(entry.memo),
    warning: text(n.warning),
    passage: p
      ? {
          title: text(p.title),
          blocks:
            p.blocks == null
              ? [{ label: "이전 기록 · 출처 구분 미기록", text: text(p.text) }]
              : array(p.blocks, (v) => {
                  const b = object(v);
                  return { label: text(b.label), text: text(b.text) };
                }),
        }
      : null,
  };
}
export function deepRoom(value: unknown) {
  if (value == null) return null;
  const r = object(value),
    current = r.current == null ? null : object(r.current),
    ack = object(current?.acknowledged ?? {}),
    p = object(r.participation ?? {});
  return {
    code: optional(r.code),
    instance: optional(r.instanceId),
    round: optional(r.round),
    me: optional(r.me),
    group: typeof r.group === "number" ? r.group : 0,
    phase: optional(r.phase),
    stage: optional(r.stage),
    paused: r.paused === true,
    changed: r.contentChanged === true,
    roster: Boolean(r.rosterVersion),
    excluded: p.me === "excluded",
    excludedAt: optional(p.excludedAt),
    readmittable: p.readmittable === true,
    count: typeof p.count === "number" ? p.count : 4,
    absent: array(p.absent ?? [], (v) => {
      const a = object(v);
      return { nickname: text(a.nickname), stage: text(a.stage) };
    }),
    players: array(r.players ?? [], (v) => {
      const a = object(v);
      return {
        id: text(a.id),
        nickname: text(a.nickname),
        connected: a.connected === true,
        ready: a.ready === true,
      };
    }),
    ack: {
      done: ack.done === true,
      compared: ack.compared === true,
      read: ack.read === true,
      discussed: ack.discussed === true,
    },
    firstChoices:
      current?.firstChoices == null
        ? null
        : array(current.firstChoices, (v) => {
            const a = object(v);
            return {
              id: text(a.id),
              nickname: text(a.nickname),
              action: text(a.action),
            };
          }),
    comparison:
      current?.reader == null
        ? null
        : (() => {
            const s = object(current.reader),
              c = s.comparison == null ? null : object(s.comparison);
            return c
              ? { index: numeric(c.index), anchor: numeric(c.anchor) }
              : null;
          })(),
  };
}
