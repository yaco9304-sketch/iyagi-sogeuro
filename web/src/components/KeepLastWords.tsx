/** Keep a short final word with its neighbor without changing the copied text. */
export function lastWordsRange(text: string) {
  const tail = /\S+[^\S\r\n]+[가-힣]{1,3}\p{P}*(?=\s*$)/u.exec(text);
  if (!tail || tail.index === 0) return null;
  let start = tail.index;
  // A phrase such as “안 벗나?” still needs its preceding word.
  if (tail[0].replace(/[\s\p{P}]/gu, '').length <= 3) {
    const previous = /\S+[^\S\r\n]+$/u.exec(text.slice(0, start));
    if (previous) start = previous.index;
  }
  return { start, end: tail.index + tail[0].length };
}
export function KeepLastWords({ text }: { text: string }) {
  const tail = lastWordsRange(text);
  if (!tail) return text;
  const {start, end} = tail;
  return <>{text.slice(0, start)}<span className="reading-last-words">{text.slice(start, end)}</span>{text.slice(end)}</>;
}
