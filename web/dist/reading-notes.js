export const readingNotePrefix = 'iyagi-reading-note-v1:';
const valid = note => note?.version === 1 && typeof note.memo === 'string' && note.memo.length <= 500 && (note.passage === null || (typeof note.passage?.page === 'string' && typeof note.passage.text === 'string' && typeof note.passage.title === 'string' && Number.isInteger(note.passage.start) && Number.isInteger(note.passage.end) && (note.passage.blocks === undefined || (Array.isArray(note.passage.blocks) && note.passage.blocks.every(b => typeof b.kind === 'string' && typeof b.label === 'string' && typeof b.text === 'string')))));
export const noteBlocks = passage => passage.blocks || [{ label: '이전 기록 · 출처 구분 미기록', text: passage.text }];

export class ReadingNotes {
  /** @param {(() => Storage) | null} [storage] */
  constructor(storage = null) { this.storage = storage; this.entries = new Map(); }
  key(scope, slot) { return readingNotePrefix + encodeURIComponent(JSON.stringify([scope, slot])); }
  entry(scope, slot) {
    const key = this.key(scope, slot);
    if (!this.entries.has(key)) {
      const entry = { note: { version: 1, memo: '', passage: null }, warning: '', preserve: false, raw: null };
      try {
        const raw = this.storage ? this.storage().getItem(key) : null; entry.raw = raw;
        if (raw !== null) { const note = JSON.parse(raw); if (!valid(note)) throw Error('invalid note'); entry.note = note; }
      } catch { entry.preserve = true; entry.warning = '이 기기의 메모를 열지 못했어요. 기존 자료는 보존했어요. 지금 적는 내용은 창을 닫기 전에 따로 옮겨 주세요.'; }
      this.entries.set(key, entry);
    }
    return this.entries.get(key);
  }
  update(scope, slot, patch) {
    const entry = this.entry(scope, slot), note = { ...entry.note, ...patch };
    if (!valid(note)) return false;
    entry.note = note;
    if (!this.storage) return true;
    if (entry.preserve) return false;
    try {
      if (this.storage().getItem(this.key(scope, slot)) !== entry.raw) { entry.warning = '다른 창에서 메모가 바뀌었어요. 지금 쓴 글을 따로 옮긴 뒤 새로고침해 주세요.'; return false; }
      const raw = JSON.stringify(note); this.storage().setItem(this.key(scope, slot), raw); entry.raw = raw; entry.warning = ''; return true;
    } catch { entry.warning = '기기에 보관하지 못했어요. 창을 닫기 전에 메모를 따로 옮겨 주세요.'; return false; }
  }
  clear(scope, slot) {
    const entry = this.entry(scope, slot);
    try {
      if (this.storage && this.storage().getItem(this.key(scope, slot)) !== entry.raw) { entry.warning = '다른 창에서 메모가 바뀌었어요. 새로고침해서 확인한 뒤 지워 주세요.'; return false; }
      this.storage?.().removeItem(this.key(scope, slot)); this.entries.delete(this.key(scope, slot)); return true;
    }
    catch { entry.warning = '기기에서 지우지 못했어요. 저장 설정을 확인해 주세요.'; return false; }
  }
  clearDevice() {
    try {
      const disk = this.storage();
      const keys = Array.from({ length: disk.length }, (_, i) => disk.key(i)).filter(k => k?.startsWith(readingNotePrefix));
      for (const key of keys) { disk.removeItem(key); this.entries.delete(key); }
      this.entries.clear(); return true;
    } catch { return false; }
  }
}
