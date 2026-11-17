import { LiteraryReader } from './literary-reader.js';
import { isReadingActivity } from './reading-activity.js';

const recordKey = 'iyagi-literary-class-records-v1';

export class ReadingRoom {
  constructor(room, writing = null) {
    this.writing = writing;
    this.room = room; this.noteNotice = ''; this.warning = ''; this.records = []; this.preserve = false;
    try {
      const raw = localStorage.getItem(recordKey);
      if (raw !== null) {
        const saved = JSON.parse(raw);
        if (saved.version !== 1 || !Array.isArray(saved.records) || !saved.records.every(r => typeof r.id === 'string' && isReadingActivity(r) && r.choices && typeof r.done === 'boolean')) throw Error('records');
        this.records = saved.records;
      }
    } catch { this.preserve = true; this.warning = '기존 읽기 기록을 열지 못했어요. 원본은 보존했어요. 이번 기록은 내려받아 주세요.'; }
    this.reader = new LiteraryReader({ active: () => (location.hash === '#room' && isReadingActivity(room.snapshot)) || location.hash === '#reading-records', onAction: (action, target) => this.act(action, target), verifyContent: true });
  }
  sync() {
    const s = this.room.snapshot;
    if (!isReadingActivity(s) || s.contentChanged || !s.current?.reader) return;
    this.reader.activityVersion = s.activityVersion;
    this.reader.noteScope = `${s.contentDigest}:${s.instanceId}:${s.round}:${s.me}`;
    const current = s.current.reader, key = `${s.instanceId}-${s.round}-${s.me}-${current.position}`;
    const candidate = this.selectionKey === key ? this.reader.state.candidate : null;
    this.selectionKey = key;
    this.reader.state = { ...structuredClone(current), candidate };
    this.reader.reviewReturn = current.reviewReturn;
    if (!this.reader.data || this.reader.contentDigest !== s.contentDigest) return;
    const value = { id: `${s.round}-${s.me}`, activityVersion: s.activityVersion, edition: s.current.edition, contentDigest: s.contentDigest,
      noteScope: this.reader.noteScope, title: '행복한 왕자', role: '제비', choices: current.choices,
      labels: { first: this.label(current.choices.first, 0), initial: this.label(current.choices.initial), final: this.label(current.choices.final) },
      question: current.question, questionText: this.reader.data.reflection.prompts.find(p => p.id === current.question)?.text || null,
      done: s.current.acknowledged.done, closed: s.phase === 'closed' };
    const records = [...this.records.filter(r => r.id !== value.id), value];
    const changed = JSON.stringify(records) !== JSON.stringify(this.records); this.records = records;
    if (!this.preserve && (changed || this.warning)) {
      try { localStorage.setItem(recordKey, JSON.stringify({ version: 1, records })); this.warning = ''; }
      catch { this.warning = '이 기기에 보관하지 못했어요. 기록을 내려받아 주세요.'; }
    }
  }
  blocked() { return this.room.busy || this.room.pending || !this.room.connected || this.room.snapshot?.paused || this.room.snapshot?.phase !== 'playing' || Boolean(this.writing?.entry()?.busy) || this.reader.contentDigest !== this.room.snapshot?.contentDigest; }
  async act(action, target, { skipWriting = false } = {}) {
    if (this.blocked()) return;
    if (action === 'next' && this.reader.state.position === 'reflection' && !this.reader.state.reviewReturn && this.writing?.enabled && !skipWriting) {
      const context = this.writing.context().id;
      if (!await this.writing.submit() || this.writing.context()?.id !== context) return;
    }
    const fields = { action, capacity: this.reader.capacity(), readingRevision: this.room.snapshot.current.reader.revision };
    if (action === 'commit') fields.value = this.reader.state.candidate || (this.reader.state.position === 'd2-final' ? this.reader.state.choices.initial : null);
    if (action === 'question') fields.value = target.dataset.question;
    if (action === 'reread') fields.page = target.dataset.page;
    await this.room.command('reading-action', fields);
  }
  label(value, decision = 1) { return this.reader.data?.decisions[decision].options.find(o => o.id === value)?.label || '아직 고르지 않음'; }
  ownsNotes(record) {
    const s = this.room.snapshot;
    return isReadingActivity(s) && !this.room.unavailable && !s.contentChanged && this.room.session?.code === s.code && record.id === `${s.round}-${s.me}` && record.noteScope === `${s.contentDigest}:${s.instanceId}:${s.round}:${s.me}`;
  }
  download() {
    const records = this.records.map(record => {
      const { noteScope, ...value } = record;
      if (this.ownsNotes(record)) value.privateNotes = Object.fromEntries(['decision', ...this.reader.data.reflection.prompts.map(p => `reflection:${p.id}`)].map(slot => [slot, this.reader.notes.entry(noteScope, slot).note]));
      return value;
    });
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, records }, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = '행복한왕자-내읽기기록.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
