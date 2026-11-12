export function createReaderState() {
  return { position: 'cover', anchor: 0, choices: { first: null, initial: null, final: null }, candidate: null, question: null };
}

export function readerSequence(state) {
  const { first, final } = state.choices;
  const pages = ['cover', 'r01', 'r04', 'd1'];
  if (!first) return pages;
  pages.push(`${first}1`, `${first}2`, 'd2-first', 'reconsider', 'd2-final');
  if (!final) return pages;
  return [...pages, `${final}-result`, 'original', ...Array.from({ length: 7 }, (_, i) => `o0${i + 1}`), 'reflection', 'finish'];
}

export function decideReader(state, value) {
  if (state.position === 'd1' && !state.choices.first && ['a', 'b', 'c'].includes(value)) {
    return { ...state, choices: { ...state.choices, first: value }, candidate: null, position: `${value}1`, anchor: 0 };
  }
  if (state.position === 'd2-first' && !state.choices.initial && ['take', 'seek', 'leave'].includes(value)) {
    return { ...state, choices: { ...state.choices, initial: value }, candidate: null, position: 'reconsider', anchor: 0 };
  }
  if (state.position === 'd2-final' && state.choices.initial && !state.choices.final && ['take', 'seek', 'leave'].includes(value)) {
    return { ...state, choices: { ...state.choices, final: value }, candidate: null, position: `${value}-result`, anchor: 0 };
  }
  return state;
}

// Preserve every character; split a long paragraph only after a complete sentence.
export function readingParts(page, capacity = Infinity) {
  const pieces = [];
  let offset = 0;
  for (const block of page.blocks) {
    let text = block.text;
    while (text.length > capacity) {
      const stops = [...text.slice(0, capacity).matchAll(/[.!?]["”]?\s+/g)];
      const last = stops.at(-1);
      if (!last || last.index < capacity * .35) break;
      const end = last.index + last[0].length;
      pieces.push({ ...block, text: text.slice(0, end), start: offset, end: offset + end });
      text = text.slice(end); offset += end;
    }
    pieces.push({ ...block, text, start: offset, end: offset + text.length });
    offset += text.length;
  }
  const parts = [];
  for (const piece of pieces) {
    let current = parts.at(-1);
    if (!current || current.end - current.start + piece.text.length > capacity) {
      current = { start: piece.start, end: piece.start, blocks: [] }; parts.push(current);
    }
    current.blocks.push(piece); current.end = piece.end;
  }
  return parts;
}
