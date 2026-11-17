import { readingWritingVersion } from './class-writing-policy.js';

export const readingWritingPrefix = 'iyagi-class-reading-writing-v1:';
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validDraft = value => object(value) && typeof value.text === 'string' && value.text.length <= 2000 && Object.keys(value).every(k => ['text', 'interpretation', 'anchor'].includes(k)) && (value.interpretation === undefined || typeof value.interpretation === 'string') && (value.anchor === undefined || (object(value.anchor) && typeof value.anchor.page === 'string' && Number.isInteger(value.anchor.start) && Number.isInteger(value.anchor.end)));

export class ClassReadingWriting {
  constructor(room, storage = () => localStorage) {
    this.room = room; this.storage = storage; this.entries = new Map();
  }
  detach() { this.composing=false; this.deferredRender=null; this.deferredRoomSnapshot=false; this.redraw = null; }
  connectReact(redraw) { this.detach(); this.redraw = redraw; return () => { if (this.redraw === redraw) this.redraw = null; }; }
  get enabled() { const s = this.room.snapshot; return s?.writingVersion === readingWritingVersion && !s.contentChanged && s.classroom && this.room.session?.code === s.code; }
  context() {
    if (!this.enabled) return null;
    const s = this.room.snapshot;
    return { id: JSON.stringify([s.code, s.instanceId, s.round, s.me, s.contentDigest]), code: s.code, round: s.round, contentDigest: s.contentDigest };
  }
  entry() {
    const context = this.context(); if (!context) return null;
    if (!this.entries.has(context.id)) {
      const entry = { context, drafts: {}, pending: null, held: false, raw: null, preserve: false, warning: '', status: '', failed: false, busy: false, own: null, loaded: false };
      try {
        entry.raw = this.storage().getItem(readingWritingPrefix + context.id);
        if (entry.raw !== null) {
          const value = JSON.parse(entry.raw);
          if (value.version !== 1 || !object(value.drafts) || !Object.values(value.drafts).every(validDraft) || (value.pending !== null && (!object(value.pending) || typeof value.pending.requestId !== 'string' || value.pending.round !== context.round || value.pending.contentDigest !== context.contentDigest))) throw Error('format');
          entry.drafts = value.drafts; entry.pending = value.pending; entry.held = value.held === true;
        }
      } catch { entry.preserve = true; entry.warning = '이 기기의 제출 글을 열지 못했어요. 기존 자료는 보존했어요. 새 글은 내려받아 주세요.'; }
      this.entries.set(context.id, entry);
    }
    return this.entries.get(context.id);
  }
  persist(entry = this.entry()) {
    if (!entry || entry.preserve) return false;
    try {
      const key = readingWritingPrefix + entry.context.id, disk = this.storage();
      if (disk.getItem(key) !== entry.raw) { entry.warning = '다른 창에서 제출 글이 바뀌었어요. 지금 글을 내려받고 새로고침해 주세요.'; return false; }
      const raw = JSON.stringify({ version: 1, drafts: entry.drafts, pending: entry.pending, ...(entry.held ? { held: true } : {}) });
      disk.setItem(key, raw); entry.raw = raw; entry.warning = ''; return true;
    } catch { entry.warning = '기기에 보관하지 못했어요. 새로고침 전에 글을 내려받아 주세요.'; return false; }
  }
  change(id, value) {
    const e = this.entry(); if (!e || !validDraft(value)) return;
    e.drafts = { ...e.drafts, [id]: value }; this.persist(e);
  }
  short(attempt, touched = false) {
    if (!this.enabled || !attempt?.reading?.passageId) return;
    // The short screen has one thought field. When its passage changes, the old passage's device draft moves with it:
    // it is dropped, or explicitly emptied when that passage already holds submitted text.
    const e = this.entry(), id = attempt.reading.passageId, others = Object.keys(e?.drafts || {}).filter(k => k !== id);
    if (others.length) {
      const drafts = { ...e.drafts };
      for (const k of others) { if (e.own?.reflections.some(r => r.passage === k && r.text)) drafts[k] = { text: '' }; else delete drafts[k]; }
      e.drafts = drafts; this.persist(e);
    }
    if (touched || attempt.reflection.trim()) this.change(attempt.reading.passageId, { text: attempt.reflection, ...(attempt.reading.interpretation ? { interpretation: attempt.reading.interpretation } : {}) });
  }
  value(id) { return this.entry()?.drafts[id]?.text || ''; }
  refresh() { if (!this.composing) this.redraw?.(); else this.deferredRender ||= () => this.redraw?.(); }
  async load() {
    const e = this.entry(), session = this.room.session; if (!e || e.busy) return;
    try {
      const value = await this.room.request(`/api/rooms/${e.context.code}/writing`, { token: session.token });
      e.own = value.record;
      e.status = value.record ? `선생님께 제출했어요 · ${value.record.revision}회 제출. 고친 글은 다시 제출해야 전해져요.` : '아직 제출한 글이 없어요.';
      if (e.pending) e.status += ' 보내지 못한 글이 이 기기에 있어요.';
    } catch (error) { e.status = error.status ? error.message : '제출한 글을 확인하지 못했어요. 다시 눌러 주세요.'; }
    if (this.entry() === e) this.refresh();
  }
  async submit({ resendOnly = false } = {}) {
    const e = this.entry(), session = this.room.session; if (!e || e.busy || this.composing) return false;
    const submitted = structuredClone(e.drafts);
    if (!resendOnly) e.held = false;
    e.busy = true; e.status = '선생님께 보내고 있어요.'; this.refresh();
    const post = body => this.room.request(`/api/rooms/${e.context.code}/writing`, { method: 'POST', token: session.token, body });
    const accepted = value => { e.pending = null; e.held = false; e.own = value.record; e.failed = false; e.status = `선생님께 제출했어요 · ${value.record.revision}회 제출.`; if (JSON.stringify(e.drafts) !== JSON.stringify(submitted)) e.status += ' 그 뒤에 고친 글은 다시 제출해야 전해져요.'; this.persist(e); };
    try {
      if (e.pending) accepted(await post(e.pending));
      if (resendOnly) return this.entry() === e;
      const current = await this.room.request(`/api/rooms/${e.context.code}/writing`, { token: session.token });
      if (this.entry() !== e || this.room.session !== session) return false;
      // Only fields the student deliberately wrote or cleared on this device. Missing fields are kept by the server.
      e.pending = { requestId: crypto.randomUUID(), round: e.context.round, contentDigest: e.context.contentDigest, expectedRevision: current.revision, speeches: [], reflections: submitted };
      this.persist(e);
      accepted(await post(e.pending));
      return this.entry() === e && this.room.session === session;
    } catch (error) {
      if (error.status && error.status < 500) { e.pending = null; this.persist(e); }
      e.failed = true;
      e.status = error.status ? `제출하지 못했어요. ${error.message}` : '선생님께 보내지 못했어요. 글은 이 칸에 그대로 있어요. 다시 보내면 같은 글을 보내요.';
      return false;
    } finally { e.busy = false; if (this.entry() === e) this.refresh(); }
  }
  clear({ mirrored = false } = {}) {
    const e = this.entry(); if (!e || e.busy) return false;
    try {
      const disk = this.storage(), key = readingWritingPrefix + e.context.id;
      if (e.preserve || disk.getItem(key) !== e.raw) throw Error('changed');
      disk.removeItem(key); e.raw = null; e.drafts = {}; e.pending = null; e.held = false;
      e.status = mirrored ? '보내지 못한 제출을 이 기기에서 지웠어요. 생각 칸의 글은 이 기기 기록에 그대로 있어요. 선생님 제출본도 그대로예요.' : '이 기기의 제출 칸과 보내지 못한 제출을 지웠어요. 선생님 제출본과 개인 메모는 그대로예요.'; e.warning = ''; return true;
    } catch { e.warning = '기기의 글을 지우지 못했어요. 글을 내려받고 다시 시도해 주세요.'; return false; }
  }
  download() {
    const e = this.entry(); if (!e) return;
    const text = JSON.stringify({ version: 1, context: e.context, drafts: e.drafts, pending: e.pending, submitted: e.own }, null, 2);
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json;charset=utf-8' })), a = document.createElement('a');
    a.href = url; a.download = '선생님께-제출할-내글.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  cleared(e = this.entry()) { return (e?.own?.reflections || []).filter(r => r.text && Object.hasOwn(e.drafts, r.passage) && !e.drafts[r.passage].text.trim()); }
  holdPending() { const e = this.entry(); if (e?.pending) { e.held = true; this.persist(e); } }
  finishLabel() { const e = this.entry(); return e?.busy ? '제출 중' : e?.failed ? '다시 제출하고 마치기' : '제출하고 활동 마치기'; }

}
