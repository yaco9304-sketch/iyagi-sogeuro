import { newLocalId } from './local-id.js';

function currentExchange(record) {
  const exchanges = record.exchanges ?? [];
  return exchanges.find(e => e.id === record.feedback?.exchange?.id)?.id ?? exchanges[0]?.id;
}
export class TeacherFeedback {
  constructor({ context, records, request, render, focus = (_selector) => {} }) {
    Object.assign(this, { context, records, request, render, focus });
    this.scope = ''; this.drafts = new Map(); this.composing = false;
  }
  sync() {
    const scope = this.context()?.key || '';
    if (scope !== this.scope) { this.scope = scope; this.drafts.clear(); this.composing = false; }
  }
  write(key, text) { const draft = this.drafts.get(key); if (draft) { draft.text = text; draft.dirty = true; } }
  selectExchange(key, id) { const draft = this.drafts.get(key); if (draft) { draft.exchangeId = id; draft.dirty = true; this.render(); } }
  changed(draft, record) {
    return draft.writingRevision !== record.revision || draft.base !== (record.feedback?.revision || 0);
  }
  review(key) {
    this.sync();
    const draft = this.drafts.get(key), record = this.records().find(r => `${r.round}:${r.participant}` === key);
    if (!draft || !record || draft.busy || draft.pending || this.composing) return;
    draft.writingRevision = record.revision; draft.base = record.feedback?.revision || 0;
    if (!record.exchanges?.some(e => e.id === draft.exchangeId)) draft.exchangeId = record.exchanges?.[0]?.id;
    draft.message = '작성하던 의견을 유지했습니다. 새로 확인한 글에 맞게 고친 뒤 보내세요.';
    this.render();
    this.focus(`#feedback-${record.round}-${record.participant}`);
  }
  entry(record) {
    this.sync();
    const key = `${record.round}:${record.participant}`;
    let draft = this.drafts.get(key);
    if (!draft) { draft = { exchangeId: currentExchange(record), text: record.feedback?.text || '', base: record.feedback?.revision || 0, writingRevision: record.revision, dirty: false }; this.drafts.set(key, draft); }
    const current = record.feedback?.revision || 0;
    if (!this.composing && !draft.pending && !draft.busy && this.changed(draft, record) && !draft.dirty) {
      draft.exchangeId = currentExchange(record); draft.text = record.feedback?.text || ''; draft.base = current; draft.writingRevision = record.revision;
    }
    return draft;
  }
  async send(key) {
    this.sync();
    const context = this.context(), draft = this.drafts.get(key), record = this.records().find(r => `${r.round}:${r.participant}` === key);
    if (!context || !draft || draft.busy || !record || this.composing) return;
    if (!draft.pending && this.changed(draft, record)) {
      draft.message = '아직 보내지 않았습니다. 최신 글·의견을 확인하고 이어 쓰기를 눌러 주세요.';
      this.render();
      this.focus(`[data-feedback-review="${key}"]`);
      return;
    }
    draft.pending ||= { requestId: newLocalId(), round: record.round, participant: record.participant, writingRevision: draft.writingRevision, expectedRevision: draft.base, ...(draft.exchangeId ? {exchangeId: draft.exchangeId} : {}), text: draft.text };
    const sent = draft.pending;
    draft.busy = true; draft.message = '학생에게 보내고 있습니다.'; this.render();
    try {
      const result = await this.request(`/api/classes/${context.code}/feedback`, sent);
      if (this.context()?.key !== context.key) return;
      const latest = this.records().find(r => `${r.round}:${r.participant}` === key);
      if (latest) latest.feedback = result.feedback;
      draft.pending = null; draft.base = result.acceptedRevision; draft.dirty = draft.text !== sent.text || draft.exchangeId !== sent.exchangeId;
      draft.message = result.acceptedRevision !== result.feedback?.revision ? '요청은 처리됐지만 이후 의견이 바뀌었습니다. 앞서 보낸 의견을 확인해 주세요.' : sent.text.trim() ? '학생에게 보냈습니다.' : '보낸 피드백을 지웠습니다.';
      if (draft.dirty) draft.message += ' 그 뒤에 고친 글은 아직 보내지 않았습니다.';
    } catch (e) {
      if (this.context()?.key !== context.key) return;
      if (e.status && e.status < 500) draft.pending = null;
      draft.dirty = true;
      draft.message = e.status ? e.message : '전송을 확인하지 못했습니다. 같은 피드백 다시 보내기를 눌러 주세요.';
    } finally {
      draft.busy = false;
      if (this.context()?.key === context.key) {
        this.render();
      }
    }
  }
}
