const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function studentFeedback(record, { closed = false } = {}) {
  const note = record?.feedback;
  if (!note?.text) return '';
  return `<section class="teacher-feedback-received" data-teacher-feedback-received aria-label="선생님 의견"><h3>선생님이 남긴 의견</h3><p class="small-note">${note.writingRevision === record.revision ? '지금 제출한 글' : `앞서 ${note.writingRevision}회째 제출한 글`}에 대한 의견이에요.</p><p class="user-text">${escape(note.text)}</p><p class="small-note">작품의 말과 내 생각을 다시 살펴봐요. ${closed ? '마친 수업의 제출 글과 함께 다시 읽어 보세요.' : '글을 고쳤다면 다시 제출해야 선생님께 전해져요.'}</p></section>`;
}

export class TeacherFeedback {
  constructor({ root, context, records, request, render }) {
    Object.assign(this, { root, context, records, request, render });
    this.scope = ''; this.drafts = new Map(); this.composing = false;
    root.addEventListener('compositionstart', e => { if (e.target.matches('[data-feedback-text]')) this.composing = true; });
    root.addEventListener('compositionend', e => { if (e.target.matches('[data-feedback-text]')) { this.composing = false; this.capture(e.target); queueMicrotask(render); } });
    root.addEventListener('input', e => { if (e.target.matches('[data-feedback-text]')) this.capture(e.target); });
    root.addEventListener('click', e => {
      const button = e.target.closest('[data-feedback-review]');
      if (button) this.review(button.dataset.feedbackReview);
    });
    root.addEventListener('submit', e => {
      if (!e.target.matches('[data-teacher-feedback]')) return;
      e.preventDefault(); this.send(e.target.dataset.teacherFeedback);
    });
  }
  sync() {
    const scope = this.context()?.key || '';
    if (scope !== this.scope) { this.scope = scope; this.drafts.clear(); this.composing = false; }
  }
  capture(input) {
    const key = input.form?.dataset.teacherFeedback, draft = this.drafts.get(key);
    if (draft) { draft.text = input.value; draft.dirty = true; }
  }
  changed(draft, record) {
    return draft.writingRevision !== record.revision || draft.base !== (record.feedback?.revision || 0);
  }
  review(key) {
    this.sync();
    const draft = this.drafts.get(key), record = this.records().find(r => `${r.round}:${r.participant}` === key);
    if (!draft || !record || draft.busy || draft.pending || this.composing) return;
    draft.writingRevision = record.revision; draft.base = record.feedback?.revision || 0;
    draft.message = '작성하던 의견을 유지했습니다. 새로 확인한 글에 맞게 고친 뒤 보내세요.';
    this.render();
    document.getElementById(`feedback-${record.round}-${record.participant}`)?.focus({ preventScroll: true });
  }
  form(record) {
    this.sync();
    const key = `${record.round}:${record.participant}`, id = `feedback-${record.round}-${record.participant}`;
    let draft = this.drafts.get(key);
    if (!draft) { draft = { text: record.feedback?.text || '', base: record.feedback?.revision || 0, writingRevision: record.revision, dirty: false }; this.drafts.set(key, draft); }
    const current = record.feedback?.revision || 0;
    if (!draft.pending && !draft.busy && this.changed(draft, record) && !draft.dirty) {
      draft.text = record.feedback?.text || ''; draft.base = current; draft.writingRevision = record.revision;
    }
    const changed = !draft.pending && !draft.busy && this.changed(draft, record);
    const notice = changed ? `<div id="${id}-changed" data-feedback-changed><p>${draft.writingRevision !== record.revision ? `의견을 쓰기 시작한 뒤 학생이 ${record.revision}회째 글을 제출했습니다.` : '다른 화면에서 보낸 피드백이 바뀌었습니다.'} 위에 표시된 최신 글과 의견을 확인해 주세요. 작성 중인 의견은 그대로 남아 있습니다.</p><button type="button" data-feedback-review="${escape(key)}">최신 글·의견 확인 후 이어 쓰기</button></div>` : '';
    return `<form data-teacher-feedback="${escape(key)}" class="teacher-feedback-form" method="post" aria-labelledby="${id}-label"><label id="${id}-label" for="${id}">${escape(record.nickname)}에게 피드백 쓰기</label><p id="${id}-help" class="small">${draft.writingRevision}회째 제출한 글을 읽고 남기는 의견입니다. 이 학생에게만 보입니다. 예: 어느 말이 그 생각을 뒷받침하나요?</p>${record.feedback?.text ? `<p class="small">앞서 보낸 의견 · ${record.feedback.writingRevision}회째 글에 대한 의견</p><blockquote class="user-text">${escape(record.feedback.text)}</blockquote>` : ''}${notice}<textarea id="${id}" name="feedback" data-feedback-text rows="3" maxlength="1000" aria-describedby="${id}-help${changed ? ' '+id+'-changed' : ''}">${escape(draft.text)}</textarea><p class="small">작성 중인 글은 이 탭에만 남습니다. 빈칸으로 보내면 이전 피드백을 지웁니다.</p><button id="${id}-send" type="submit" aria-disabled="${Boolean(draft.busy)}">${draft.busy ? '보내는 중' : draft.pending ? '같은 피드백 다시 보내기' : '피드백 보내기'}</button><p role="status" data-feedback-status>${escape(draft.message || '')}</p></form>`;
  }
  async send(key) {
    this.sync();
    const context = this.context(), draft = this.drafts.get(key), record = this.records().find(r => `${r.round}:${r.participant}` === key);
    if (!context || !draft || draft.busy || !record || this.composing) return;
    if (!draft.pending && this.changed(draft, record)) {
      draft.message = '아직 보내지 않았습니다. 최신 글·의견을 확인하고 이어 쓰기를 눌러 주세요.';
      this.render();
      this.root.querySelector(`[data-feedback-review="${key}"]`)?.focus({ preventScroll: true });
      return;
    }
    draft.pending ||= { requestId: crypto.randomUUID(), round: record.round, participant: record.participant, writingRevision: draft.writingRevision, expectedRevision: draft.base, text: draft.text };
    const sent = draft.pending;
    const restoreFocus = document.activeElement?.form?.dataset.teacherFeedback === key && document.activeElement.matches('button[type="submit"]');
    draft.busy = true; draft.message = '학생에게 보내고 있습니다.'; this.render();
    try {
      const result = await this.request(`/api/classes/${context.code}/feedback`, sent);
      if (this.context()?.key !== context.key) return;
      const latest = this.records().find(r => `${r.round}:${r.participant}` === key);
      if (latest) latest.feedback = result.feedback;
      draft.pending = null; draft.base = result.acceptedRevision; draft.dirty = draft.text !== sent.text;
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
        if (restoreFocus && document.activeElement === document.body) document.getElementById(`feedback-${record.round}-${record.participant}-send`)?.focus({ preventScroll: true });
      }
    }
  }
}
