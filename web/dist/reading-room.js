import { LiteraryReader } from './literary-reader.js';
import { isReadingActivity, readingActivity, comparisonCapacity, readingComparisons } from './reading-activity.js';
import { noteBlocks } from './reading-notes.js';
import { readingParts } from './literary-reader-state.js';
import { absentNotice, excludedNotice, excludedTitle, lobbyCount } from './class-roster-ui.js';

const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const button = (action, label, extra = '') => `<button type="button" class="story-button primary" data-reading-room="${action}" ${extra}>${label}</button>`;
const heading = (label, title) => `<header class="reader-heading"><p class="chapter-eyebrow">${label}</p><h1 id="chapter-title" tabindex="-1">${title}</h1></header>`;
const recordKey = 'iyagi-literary-class-records-v1';

export class ReadingRoom {
  constructor(room, writing = null) {
    this.writing = writing;
    this.room = room; this.warning = ''; this.records = []; this.preserve = false;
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
    if (action === 'question' && location.hash === '#room') this.root.querySelector(`[data-question="${CSS.escape(fields.value)}"]`)?.focus({ preventScroll: true });
  }
  mount(root, redraw) {
    this.reader.mount(root, redraw);
    if (this.root !== root) {
      this.root = root;
      root.addEventListener('click', event => {
        const b = event.target.closest('[data-reading-room]'); if (!b || b.disabled) return;
        const action = b.dataset.readingRoom;
        if (action === 'clear-record-note') {
          if (!this.records.some(r => this.ownsNotes(r) && r.noteScope === b.dataset.scope) || !window.confirm('이 쪽 표시와 메모를 지울까요?')) return;
          this.reader.notes.clear(b.dataset.scope, b.dataset.slot); redraw(false); return;
        }
        if (action === 'clear-device-notes') {
          if (!window.confirm('이 기기에 저장된 읽기 메모를 모두 지울까요? 지금 열려 있는 다른 창의 혼자 읽기 메모는 그 창을 닫으면 사라져요.')) return;
          this.noteNotice = this.reader.notes.clearDevice() ? '기기에 저장된 읽기 메모를 지웠어요.' : '일부 메모를 지우지 못했어요. 저장 설정을 확인하고 다시 지워 주세요.';
          redraw(false); return;
        }
        if (action === 'download') { this.download(); return; }
        if (action === 'ready') { if (!this.room.busy && !this.room.pending) this.room.command('ready', { ready: b.dataset.ready === 'true' }); return; }
        if (action.startsWith('compare-')) this.act(action, b);
      });
    }
    root.querySelectorAll('[data-reader]:not([data-reader="retry"]):not([data-reader="mark-passage"]):not([data-reader="clear-note"])').forEach(b => { if (this.blocked()) b.disabled = true; });
    root.querySelectorAll('[name="reader-choice"]').forEach(input => { if (this.blocked()) input.disabled = true; });
  }
  label(value, decision = 1) { return this.reader.data?.decisions[decision].options.find(o => o.id === value)?.label || '아직 고르지 않음'; }
  view(feedback) {
    this.sync();
    const s = this.room.snapshot, c = s.current, state = c?.reader;
    let content;
    const wait = text => `<p class="reader-waiting" role="status">${text}</p>`;
    if (s.contentChanged) return heading('심화 읽기', '작품 자료가 바뀌었어요') + '<p>선생님에게 알려 주세요.</p>';
    if (this.reader.data && this.reader.contentDigest !== s.contentDigest) return heading('심화 읽기', '작품 판본을 확인해 주세요') + '<p>새로고침한 뒤에도 이 화면이면 선생님에게 알려 주세요.</p>';
    if (s.phase === 'lobby') {
      const me = s.players.find(p => p.id === s.me);
      content = heading(`${s.group}모둠 · 행복한 왕자`, '우리는 제비가 돼요') + `<div class="reader-body">${s.rosterVersion ? `<p>${safe(lobbyCount(s))}</p>` : ''}<ul class="reader-members">${s.players.map(p => `<li>${safe(p.nickname)}${p.id === s.me ? ' · 나' : ''}<span>${!p.connected ? '연결 끊김' : p.ready ? '준비됨' : '준비 전'}</span></li>`).join('')}</ul><p>선생님이 시작하면 각자 읽어요.</p></div><footer class="reader-turns">${button('ready', me.ready ? '준비 취소' : '준비됐어요', `data-ready="${!me.ready}" ${this.room.busy || this.room.pending || !this.room.connected ? 'disabled' : ''}`)}</footer>`;
    } else if (s.phase === 'closed') {
      content = heading('행복한 왕자', c?.acknowledged.done ? '수업을 마쳤어요' : '수업이 끝났어요') + `<p>${c?.acknowledged.done ? '내 선택을 확인하거나 내려받을 수 있어요.' : '여기까지 고른 행동을 남겼어요. 읽기 완료로 기록하지 않아요.'}</p><a class="story-button" href="#reading-records">내 읽기 기록</a>${button('download','기록 내려받기')}`;
    } else if (s.participation?.me === 'excluded') {
      content = heading('행복한 왕자', excludedTitle) + `<div class="reader-body">${excludedNotice(s, safe)}</div><a class="story-button" href="#reading-records">내 읽기 기록</a>`;
    } else if (!state || !this.reader.data) return feedback + this.reader.view();
    else if (!state.reviewReturn && state.position === 'reconsider' && ['reading','discuss'].includes(s.stage)) {
      const own = this.label(state.choices.initial);
      content = heading('두 번째 부탁 · 함께 이야기', s.stage === 'reading' ? '내 생각을 먼저 골랐어요' : '무엇을 보고 골랐나요?') + `<div class="reader-body"><div class="reader-discussion-choices">${c.firstChoices ? c.firstChoices.map(p => `<p><strong>${safe(p.nickname)}${p.id === s.me ? ' · 나' : ''}</strong><span>${safe(this.label(p.action))}</span></p>`).join('') : `<p>${safe(own)}</p>`}</div>${s.stage === 'reading' ? wait(`내 선택은 아직 나만 볼 수 있어요. 친구들이 읽고 있어요.`) : `<p class="reader-instruction">${this.reader.refined ? this.reader.improved ? this.reader.data.decisions[1].discussion[0] : '어느 장면 때문에 골랐는지, 한 사람씩 말해 보아요.' : '고른 까닭을 나누고, 친구가 본 근거를 물어보아요.'}</p>`}<div class="reader-reread"><button class="story-button quiet" data-reader="reread" data-page="r02">제비의 사정</button><button class="story-button quiet" data-reader="reread" data-page="${state.choices.first}2">왕자의 부탁</button></div>${this.reader.improved ? '<p class="reader-other-idea">다른 방법이 떠오르면 말하거나 적어 보아요.</p>' : ''}${this.reader.refined ? `<div class="reader-discussion-tools">${this.reader.noteView('decision')}${this.reader.discussionHelp()}</div>` : ''}</div><footer class="reader-turns">${s.stage === 'discuss' ? c.acknowledged.discussed ? wait(`이야기를 마쳤어요. 선생님이 다시 고르기를 열어요.`) : '<button class="story-button primary" data-reader="next">이야기를 마쳤어요</button>' : ''}</footer>`;
    } else if (s.stage === 'compare') {
      const comparison = state.comparison || { index: 0, anchor: 0 };
      const groups = readingComparisons(c.paths, this.reader.data, s.activityVersion), group = groups[comparison.index], path = group.paths[0];
      const result = group.page;
      const parts = readingParts(result, comparisonCapacity(this.reader.capacity())), part = Math.max(0, parts.findIndex(p => comparison.anchor < p.end));
      const last = comparison.index === groups.length - 1 && part === parts.length - 1;
      content = heading('함께 읽는 결과 · 가상 이야기', `${group.paths.map(p => safe(p.nickname)).join(' · ')}의 제비`) + `<div class="reader-body reader-prose"><p class="reader-chosen">${safe(this.label(path.final))}</p><details class="reader-choice-history"><summary>${group.paths.length > 1 ? '각자의 선택 돌아보기' : '이 친구의 선택 돌아보기'}</summary>${group.paths.map(p => `<p><strong>${safe(p.nickname)}</strong><br>첫 부탁: ${safe(this.label(p.first, 0))}<br>두 번째 부탁: ${safe(this.label(p.initial))} → ${safe(this.label(p.final))}</p>`).join('')}</details>${parts[part].blocks.map(b => `<p>${safe(b.text)}</p>`).join('')}${this.reader.refined && part === parts.length - 1 ? `<details class="reader-dialogue-help"><summary>도움</summary><p>${group.paths.length > 1 ? '같은 행동을 골랐는데 까닭도 같았니?' : path.final === 'seek' ? '젊은이의 문제가 해결됐다고 말할 수 있을까?' : '이 결과에서 실제로 일어난 일은 무엇이니?'}</p></details>` : ''}</div><footer class="reader-turns"><button class="story-button quiet" data-reading-room="compare-previous" ${this.blocked() || (comparison.index === 0 && part === 0) ? 'disabled' : ''}>← 이전</button><span class="reader-folio"><small>${comparison.index + 1}/${groups.length}${this.reader.refined ? '가지 결과' : '명'}</small>${part + 1}/${parts.length}쪽</span><button class="story-button quiet" data-reading-room="compare-next" ${this.blocked() || last ? 'disabled' : ''}>다음 →</button></footer>${c.acknowledged.compared ? wait(`비교를 마쳤어요. 선생님이 원작을 열어요.`) : last ? button('compare-done','함께 비교를 마쳤어요',this.blocked() ? 'disabled' : '') : ''}`;
    } else {
      content = this.reader.view();
      if (state.position === 'd2-first') content = content.replace('이유 돌아보기', '내 생각 정하기');
      if (s.stage === 'final' && state.position.endsWith('-result') && !state.reviewReturn) {
        const parts = this.reader.parts();
        if (this.reader.partIndex() === parts.length - 1) content = content.replace(/<button[^>]+data-reader="next"[^>]*>[^<]*<\/button>/, c.acknowledged.read ? wait(`내 결과를 읽었어요. 친구들이 읽고 있어요.`) : '<button class="story-button primary" data-reader="next">내 결과를 읽었어요</button>');
      }
      if (state.position === 'finish') content = content.replace('<a href="#solo" class="story-button primary">책장으로</a>', '<a href="#reading-records" class="story-button primary">내 읽기 기록</a>');
    }
    if (this.writing?.enabled) {
      if (s.phase === 'lobby') content += '<p class="reader-draft-note">마칠 때 제출한 글은 선생님만 읽어요. 개인 메모와 쓰는 중인 글은 보내지 않아요. 수업을 연 날부터 30일 보관해요.</p>';
      else if (s.phase === 'closed' || s.participation?.me === 'excluded' || ['reflection', 'finish'].includes(state?.position)) {
        const slot = state?.question ? `reflection:${state.question}` : state?.position === 'finish' ? 'decision' : null;
        const note = slot ? this.reader.notes.entry(this.reader.noteScope, slot).note : null;
        const tools = this.writing.tools({ field: s.phase === 'playing' && s.participation?.me !== 'excluded' ? slot : null, label: '선생님께 낼 생각 · 선택', note, finishable: state?.position === 'reflection' && !state.reviewReturn && s.phase === 'playing' && s.participation?.me !== 'excluded' });
        if (content.includes('<footer class="reader-turns">')) content = content.replace('<footer class="reader-turns">', tools + '<footer class="reader-turns">');
        else content += tools;
        if (state?.position === 'reflection' && !state.reviewReturn) content = content.replace(/(<button[^>]*data-reader="next"[^>]*>)[^<]*(<\/button>)/, (_, begin, end) => begin + this.writing.finishLabel() + end);
      }
    }
    const notice = s.paused && s.phase !== 'closed' ? wait('잠시 멈췄어요. 선생님이 다시 열어요.') : '';
    return `${feedback}${this.warning ? `<p role="alert">${safe(this.warning)}</p>` : ''}${notice}${s.phase === 'playing' ? absentNotice(s, safe) : ''}${content.includes('class="reader-sheet"') ? content : `<section class="reader-sheet">${content}</section>`}`;
  }
  ownsNotes(record) {
    const s = this.room.snapshot;
    return isReadingActivity(s) && !this.room.unavailable && !s.contentChanged && this.room.session?.code === s.code && record.id === `${s.round}-${s.me}` && record.noteScope === `${s.contentDigest}:${s.instanceId}:${s.round}:${s.me}`;
  }
  recordNotes(record) {
    if (!this.ownsNotes(record)) return '';
    return ['decision', ...this.reader.data.reflection.prompts.map(p => `reflection:${p.id}`)].map(slot => {
      const { note, warning } = this.reader.notes.entry(record.noteScope, slot);
      if (!note.passage && !note.memo && !warning) return '';
      return `<section class="reader-personal-record"><h2>${slot === 'decision' ? '판단할 때 남긴 대목' : safe(this.reader.data.reflection.prompts.find(p => `reflection:${p.id}` === slot).text.split('?')[0] + '?')}</h2>${note.passage ? `<blockquote>${noteBlocks(note.passage).map(b => `<p class="reader-source-label">${safe(b.label)}</p><p data-saved-block>${safe(b.text)}</p>`).join('')}</blockquote>` : ''}<p>${safe(note.memo)}</p>${warning ? `<p role="alert">${safe(warning)}</p>` : ''}<button class="story-button quiet" data-reading-room="clear-record-note" data-scope="${safe(record.noteScope)}" data-slot="${slot}">이 대목·메모 지우기</button></section>`;
    }).join('');
  }
  recordsView() {
    if (!this.reader.data) return this.reader.view();
    return heading('이 기기의 기록', '심화 읽기 기록') + `<p class="reader-draft-note">메모는 현재 참가한 활동에서만 열려요. 공용 기기에서는 마친 뒤 메모를 지워 주세요.</p>${this.noteNotice ? `<p role="status">${safe(this.noteNotice)}</p>` : ''}` + `${this.warning ? `<p role="alert">${safe(this.warning)}</p>` : ''}${this.records.length ? this.records.map(r => `<details class="reader-record"><summary>행복한 왕자 · ${r.done ? '마침' : r.closed ? '중단' : '진행 중'}</summary><p>첫 부탁: ${safe(r.labels?.first || r.choices.first || '아직 고르지 않음')}</p><p>두 번째 부탁: ${safe(r.labels?.initial || r.choices.initial || '아직 고르지 않음')} → ${safe(r.labels?.final || r.choices.final || '아직 고르지 않음')}</p>${r.question ? `<p>남은 질문: ${safe(r.questionText || r.question)}</p>` : ''}${this.recordNotes(r)}</details>`).join('') : '<p>아직 기록이 없어요.</p>'}<footer class="reader-turns"><a href="#records">다른 활동 기록</a>${button('download','기록 내려받기')}</footer><div class="reader-device-cleanup">${button('clear-device-notes','기기에 저장된 메모 지우기')}</div>`;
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
