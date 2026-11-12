// How much of the first spoken line the comparison's source pane shows without scrolling, from the rendered lines.
export function firstSpeechVisibility(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('[data-comparison-panel=source]'), box = panel.getBoundingClientRect();
    const speech = panel.querySelector('[data-original-kind=speech], blockquote');
    if (!speech) return { lines: 0, whole: false, total: 0 };
    const range = document.createRange(); range.selectNodeContents(speech);
    const seen = new Map(), bottom = Math.min(box.bottom, innerHeight);
    for (const rect of range.getClientRects()) {
      if (rect.height < 8) continue;
      // Inside the pane is not enough: something pinned over the line, such as page turns, hides it too.
      const key = Math.round((rect.top + rect.bottom) / 2 / 6), inside = rect.top >= box.top - 1 && rect.bottom <= bottom + 1 && speech.contains(document.elementFromPoint(rect.left + 4, rect.bottom - 4));
      seen.set(key, (seen.get(key) ?? true) && inside);
    }
    const rows = [...seen.values()], lines = rows.filter(Boolean).length;
    return { lines, total: rows.length, whole: rows.length > 0 && lines === rows.length };
  });
}
