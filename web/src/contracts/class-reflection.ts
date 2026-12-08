import { array, object, text } from "./common.ts";

const optional = (value: unknown) => value == null ? "" : text(value);

export function parseReflection(value: unknown) {
  const r = object(value),
    source = r.source == null ? null : object(r.source),
    mark = r.mark == null ? null : object(r.mark),
    extra = r.extra == null ? null : object(r.extra);
  return {
    title: text(r.title),
    text: text(r.text),
    meaning: optional(r.meaning),
    choiceLabel: optional(r.choiceLabel),
    reasonMode: optional(r.reasonMode),
    quote: optional(r.quote),
    additionText: optional(r.additionText),
    lens: optional(r.lens),
    extra: extra ? { kind: text(extra.kind), text: text(extra.text) } : null,
    mark: mark ? text(mark.text) : "",
    change: optional(r.change),
    discussionChange: optional(r.discussionChange),
    discussionReason: optional(r.discussionReason),
    source: source
      ? source.blocks == null
        ? [{ label: text(source.label), text: text(source.text) }]
        : array(source.blocks, (v) => {
            const b = object(v);
            return { label: text(b.label), text: text(b.text) };
          })
      : [],
  };
}
