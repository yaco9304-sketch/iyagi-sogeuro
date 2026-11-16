import { editorialText } from './editorial-copy.js';
import { playEffect } from './sound-effects.js';
import { createReaderState, readerSequence, decideReader, readingParts } from './literary-reader-state.js';
import { readingContent, readingVersions, readingActivity, legacyReadingActivity, manuscriptForReading, decisionRereads } from './reading-activity.js';
import { ReadingNotes, noteBlocks, readingNotePrefix } from './reading-notes.js';

const safe = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const control = (action, text, style = 'quiet', extra = '') => `<button type="button" class="story-button ${style}" data-reader="${action}" ${extra}>${text}</button>`;
const heading = (eyebrow, text) => `<header class="reader-heading"><p class="chapter-eyebrow">${eyebrow}</p><h1 id="chapter-title" tabindex="-1">${text}</h1></header>`;
const openingScenes = {
  r01: {
    title: '왕자의 발치에서', label: '제비의 눈으로 · 체험 각색',
    image: 'prince-pov-v2', alt: '발치에서 올려다본 금빛 왕자. 구름 없는 밤하늘에 달이 떴다. 사파이어 두 눈에서 눈물이 흐르고 칼자루에는 붉은 루비가 있다.',
    lines: ['긴 비행 끝에 왕자의 발치에 내려앉았다. 친구들은 따뜻한 이집트로 먼저 떠났다.', '머리 위로 물방울이 떨어진다. 고개를 드니 왕자가 울고 있다.'],
    passages: ['r01', 'r02', 'r03'],
  },
  r04: {
    title: '왕자의 부탁', label: '왕자에게 들은 말 · 각색',
    image: 'prince-distant-window-v2', alt: '왕자의 발치에서 내려다본 밤의 도시. 여러 지붕 너머 멀리 창 하나에 불이 켜져 있다.',
    detail: { image: 'seamstress-interior-flow-v1', alt: '왕자가 들려준 집 안을 옮긴 삽화. 마른 어머니가 등잔 아래에서 흰 천에 시계꽃을 수놓는다. 구석 침대에는 열이 나는 아이가 누워 있고 옆에 물컵이 있다.' },
    lines: ['“먼 골목, 가난한 집의 열린 창을 봐. 아이가 아픈데 오렌지 살 돈이 없어. 내 루비를 전해 주겠니?”', '추워진다. 이집트로 떠난 친구들이 떠오른다.'],
    passages: ['r04'],
  },
};
const sheet = document.createElement('link'); sheet.rel = 'stylesheet'; sheet.href = new URL('./literary-reader.css', import.meta.url).href; document.head.append(sheet);

export class LiteraryReader {
  state = createReaderState();
  manuscripts = null;
  loading = false;
  error = false;
  root = null;
  redraw = null;
  reviewReturn = null;
  width = '';

  constructor({ active = () => location.hash === '#reading-preview', onAction = null, verifyContent = false } = {}) {
    this.activityVersion = readingActivity;
    this.notes = new ReadingNotes(onAction ? () => localStorage : null);
    this.noteScope = `solo:${readingActivity}:${crypto.randomUUID()}`;
    window.addEventListener('storage', event => {
      if (this.notes.storage && (!event.key || (event.key.startsWith(readingNotePrefix) && event.newValue === null))) {
        this.notes.entries.clear();
        if (this.active()) this.redraw?.(false);
      }
    });
    this.active = active; this.onAction = onAction; this.verifyContent = verifyContent;
    window.addEventListener('resize', () => {
      if (!this.active() || this.width === this.layoutKey()) return;
      this.width = this.layoutKey(); this.redraw?.(false);
    });
  }
  resetSolo() {
    this.state = createReaderState(); this.reviewReturn = null;
    this.notes.entries.clear(); this.noteScope = `solo:${readingActivity}:${crypto.randomUUID()}`;
  }
  get data() { return this.manuscripts?.[this.activityVersion] || null; }
  get improved() { return this.activityVersion === readingActivity; }
  get contentDigest() { return this.contentDigests?.[this.activityVersion]; }
  get refined() { return this.activityVersion !== legacyReadingActivity; }
  noteSlot() {
    const position = this.reviewReturn?.position || this.state.position;
    return position === 'reflection' ? `reflection:${this.state.question}` : 'decision';
  }
  noteView(slot = this.noteSlot()) {
    const { note, warning } = this.notes.entry(this.noteScope, slot);
    const id = `reader-note-${slot.replace(':', '-')}`;
    return `<details class="reader-personal-note reader-personal-note-${slot.replace(':', '-')}"><summary>${note.passage ? `다시 볼 쪽 · ${safe(note.passage.title)}` : '내 말로 남기기 · 선택'}</summary>${note.passage ? `<blockquote><small>${safe(note.passage.title)}</small>${noteBlocks(note.passage).map(b => `<p class="reader-source-label">${safe(b.label)}</p><p data-saved-block>${safe(b.text)}</p>`).join('')}</blockquote>` : ''}<label for="${id}">${slot === 'decision' ? '그 대목 때문에 이렇게 생각했어' : '나는 이 장면을 이렇게 읽었어'}</label><textarea id="${id}" data-reading-note="${slot}" rows="2" maxlength="500" aria-describedby="${id}-status">${safe(note.memo)}</textarea><p id="${id}-status" class="reader-note-status" role="status">${safe(warning || (this.onAction ? '이 기기를 쓰는 사람은 볼 수 있어요. 말로 설명해도 좋아요.' : '책장으로 나가거나 창을 닫으면 메모도 사라져요.'))}</p>${control('clear-note', '이 대목·메모 지우기', 'quiet', `data-slot="${slot}"`)}</details>`;
  }
  passageLink(id) { return control('reread', safe(this.data.pages.find(p => p.id === id).title), 'quiet', `data-page="${id}"`); }
  reflectionMain() { return this.state.question === 'value' ? ['o06','o07'] : this.improved ? ['o02','o05'] : ['r02','o05']; }
  reflectionLinks() {
    const pages = this.data.reflection.prompts.find(p => p.id === this.state.question).reread;
    return (this.refined ? this.reflectionMain() : pages).map(id => this.passageLink(id)).join('');
  }
  discussionHelp() {
    const pages = decisionRereads(this.state.choices.first, this.activityVersion).slice(2);
    return `<details class="reader-dialogue-help"><summary>도움</summary>${pages.map(id => this.passageLink(id)).join('')}<p>${safe(this.data.decisions[1].support)}</p><p>“네 말은 ○○ 때문에 그렇게 골랐다는 뜻이야?”</p></details>`;
  }
  reflectionHelp() {
    const pages = this.data.reflection.prompts.find(p => p.id === this.state.question).reread;
    return `<details class="reader-dialogue-help"><summary>도움</summary>${pages.filter(id => !this.reflectionMain().includes(id)).map(id => this.passageLink(id)).join('')}<p>${this.state.question === 'value' ? '두 장면에서 무엇을 다르게 보고 있나요?' : this.improved ? '왕자의 부탁과 제비의 사정을 함께 살펴보아요. 인물을 이해해도 행동에 찬성하지 않을 수 있어요.' : '어떤 말이나 행동 때문에 그렇게 느꼈나요?'}</p></details>`;
  }
  layoutKey() { return `${innerWidth < 390 ? 'small' : innerWidth < 700 ? 'phone' : innerWidth < 1000 ? 'tablet' : 'wide'}-${innerHeight < 800}`; }
  capacity() { return innerWidth < 390 ? 180 : innerWidth < 700 ? 210 : innerWidth < 1000 || innerHeight < 800 ? 270 : 320; }
  page() { return this.data?.pages.find(page => page.id === this.state.position); }
  parts() { const page = this.page(); return page && (!openingScenes[page.id] || (this.improved && this.reviewReturn)) ? readingParts(page, this.capacity()) : []; }
  partIndex() { const parts = this.parts(); return Math.max(0, parts.findIndex(part => this.state.anchor < part.end)); }
  lockedChoice() {
    return this.state.position === 'd1' ? this.state.choices.first : this.state.position === 'd2-first' ? this.state.choices.initial : this.state.choices.final;
  }
  move(position, anchor = 0) { if (position !== this.state.position || anchor !== this.state.anchor) playEffect('page'); this.state = { ...this.state, position, anchor, candidate: null }; this.redraw(); }
  async load() {
    if (this.loading || this.data) return;
    this.loading = true; this.error = false;
    try {
      const response = await fetch(new URL('./literary-reader-data.json', import.meta.url));
      if (!response.ok) throw Error('reader data');
      const data = await response.json();
      if (data.schemaVersion !== 'phase43-manuscript-v1' || !Array.isArray(data.pages) || data.pages.length !== 20) throw Error('reader edition');
      if (this.verifyContent) {
        this.contentDigests = Object.fromEntries(await Promise.all(readingVersions.map(async version => {
          const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(readingContent(data, version)));
          return [version, [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')];
        })));
      }
      this.manuscripts = Object.fromEntries(readingVersions.map(version => [version, manuscriptForReading(data, version)]));
    } catch { this.error = true; }
    this.loading = false;
    if (this.active()) this.redraw?.();
  }
  mount(root, redraw) {
    this.redraw = redraw; this.width = this.layoutKey();
    if (this.root !== root) {
      this.root = root;
      root.addEventListener('click', event => this.click(event));
      root.addEventListener('input', event => {
        if (!this.active() || !this.refined || !event.target.matches('[data-reading-note]')) return;
        const slot = event.target.dataset.readingNote;
        this.notes.update(this.noteScope, slot, { memo: event.target.value.slice(0, 500) });
        root.querySelector(`#${event.target.id}-status`).textContent = this.notes.entry(this.noteScope, slot).warning || (this.onAction ? '이 기기에 남겼어요. 이 기기를 쓰는 사람은 볼 수 있어요.' : '읽는 동안만 남겨요. 새로고침하면 사라져요.');
      });
      root.addEventListener('change', event => {
        if (!this.active() || event.target.name !== 'reader-choice') return;
        this.state.candidate = event.target.value;
        const next = root.querySelector('[data-reader="commit"]'); if (next) next.disabled = false;
      });
    }
    if (!this.data && !this.loading && !this.error) this.load();
  }
  view() {
    if (!this.data) return `${heading('행복한 왕자', this.error ? '책을 불러오지 못했어요' : '책을 펼치고 있어요')}<div class="reader-body">${this.error ? '<p>연결을 확인하고 다시 열어 주세요.</p>' + control('retry','다시 열기','primary') : '<p role="status">잠시만 기다려 주세요.</p>'}</div>`;
    const position = this.state.position;
    const page = this.page();
    const controls = [];
    let content = '';
    const scene = !(this.improved && this.reviewReturn) && openingScenes[position];
    if (scene) {
      content = heading(scene.label, scene.title) + `<div class="reader-scene" data-reader-page="${position}"><figure class="reader-scene-art${scene.detail ? ' has-detail' : ''}"><img class="reader-scene-view" src="assets/reading/${scene.image}.webp" width="1536" height="1024" alt="${safe(scene.alt)}">${scene.detail ? `<details class="reader-scene-detail"><summary>왕자가 들려준 집 안</summary><img src="assets/reading/${scene.detail.image}.webp" width="1376" height="768" alt="${safe(scene.detail.alt)}"></details>` : ''}</figure><div class="reader-scene-copy">${scene.lines.map(text => `<p data-reader-text data-kind="fiction">${safe(text)}</p>`).join('')}<details class="reader-background"><summary>앞이야기 자세히 읽기</summary>${scene.passages.map(id => { const passage = this.data.pages.find(p => p.id === id); return `<h2>${safe(passage.title)}</h2>${passage.blocks.map(block => `<p class="reader-source-label">${safe(editorialText(this.data.labels[block.kind]))}</p><p>${safe(block.text)}</p>`).join('')}`; }).join('')}</details></div></div>`;
    } else if (page) {
      const parts = this.parts(), index = this.partIndex(), part = parts[index];
      const types = [...new Set(part.blocks.map(block => block.kind))];
      const label = types.length === 1 ? editorialText(this.data.labels[types[0]]) : '원작 읽기';
      content = heading(label, safe(page.title)) + `<div class="reader-body reader-prose" data-reader-page="${page.id}" data-reader-part="${index}">${part.blocks.map((block, i) => `${types.length > 1 && (i === 0 || block.kind !== part.blocks[i-1].kind) ? `<p class="reader-source-label">${safe(editorialText(this.data.labels[block.kind]))}</p>` : ''}<p data-reader-text data-kind="${block.kind}">${safe(block.text)}</p>`).join('')}</div>`;
      controls.push(`<span class="reader-folio">${parts.length > 1 ? `${index + 1} / ${parts.length}` : ''}</span>`);
    } else if (position === 'cover') {
      content = `<div class="reader-title-page"><img src="assets/shelf/binding-prince-v1.webp" width="480" height="720" alt="" aria-hidden="true"><div>${heading('오스카 와일드', '행복한 왕자')}<p class="reader-subtitle">제비의 눈으로 읽기</p><p class="reader-intro">제비의 눈으로 왕자를 만나 봐.<br>부탁을 들은 뒤 네 행동을 골라 봐.</p><p class="reader-draft-note">${this.onAction ? '읽던 쪽과 내 선택은 이어서 볼 수 있어요.' : '책장으로 나가거나 새로고침하면 읽던 쪽·선택·메모가 사라져요.'}</p><a class="reader-source-link" href="#reading-records">이 기기에 남은 이전 메모 정리</a></div></div>`;
    } else if (['d1','d2-first','d2-final'].includes(position)) {
      const decision = this.data.decisions[position === 'd1' ? 0 : 1], locked = this.lockedChoice();
      const candidate = locked || this.state.candidate || (position === 'd2-final' ? this.state.choices.initial : null);
      const eyebrow = position === 'd1' ? '제비가 되어 보기' : position === 'd2-first' ? '두 번째 부탁' : '다시 생각한 내 선택';
      const instruction = position === 'd1' ? '친구들은 이집트로 떠났다. 긴 비행으로 지쳤고, 이 도시는 춥다. 움직일 수 없는 왕자는 아픈 아이에게 루비를 전해 달라고 한다.' : position === 'd2-final' ? (this.refined ? '지금은 무엇을 가장 중요하게 생각해? 처음 선택을 유지해도 좋아.' : decision.reselectInstruction) : '이번 부탁에 어떻게 답할지 골라 봐.';
      content = heading(eyebrow, safe(decision.title)) + `<div class="reader-body"><p class="reader-instruction">${safe(instruction)}</p><fieldset class="reader-choices" ${locked ? 'disabled' : ''}><legend class="sr-only">제비의 행동</legend>${decision.options.map(option => `<label><input type="radio" name="reader-choice" value="${option.id}" ${candidate === option.id ? 'checked' : ''}><span>${safe(option.label)}</span></label>`).join('')}</fieldset>${this.refined && position === 'd2-final' ? `<details class="reader-choice-history"><summary>처음 고른 행동</summary><p>${safe(decision.options.find(o => o.id === this.state.choices.initial)?.label || '')}</p></details>${this.noteView('decision')}` : ''}${locked ? '<p class="reader-draft-note">이미 고른 행동이에요. 되읽어도 선택은 바뀌지 않아요.</p>' : ''}</div>`;
      if (!locked) controls.push(control('commit', position === 'd2-first' ? '이유 돌아보기' : '이렇게 해 보기', 'primary', !candidate ? 'disabled' : ''));
    } else if (position === 'reconsider') {
      const chosen = this.data.decisions[1].options.find(option => option.id === this.state.choices.initial);
      content = heading('잠깐 되짚기', '무엇을 보고 골랐니?') + `<div class="reader-body reader-prose"><p class="reader-chosen">${safe(chosen.label)}</p><p>${this.refined ? '어느 장면이 네 선택에 가장 크게 작용했어?' : '그렇게 고른 까닭이 담긴 장면을 다시 읽어 봐. 다른 행동을 고른 제비는 무엇을 중요하게 생각했을까?'}</p><div class="reader-reread">${control('reread', '제비의 사정', 'quiet', 'data-page="r02"')}${control('reread', '왕자의 부탁', 'quiet', `data-page="${this.state.choices.first}2"`)}</div>${this.refined ? this.noteView('decision') + this.discussionHelp() : ''}<p class="reader-draft-note">다른 방법이 떠오르면 말하거나 적어 봐. 처음 선택을 유지해도 좋아.</p></div>`;
    } else if (position === 'original') {
      content = heading('원작으로 돌아가기', '책 속 제비는 어떻게 했을까?') + `<div class="reader-body reader-prose"><p>${safe(this.data.originalBoundary.text)}</p><p class="reader-draft-note">이제 읽을 결말은 네 선택의 결과가 아니라 오스카 와일드가 쓴 이야기야.</p></div>`;
    } else if (position === 'reflection') {
      content = heading('책을 덮기 전에', '마음에 남은 장면은?') + `<div class="reader-body">${this.state.question ? '' : '<p class="reader-instruction">더 이야기하고 싶은 질문을 하나 골라 봐.</p>'}<div class="reader-questions">${this.data.reflection.prompts.filter(prompt => !this.state.question || prompt.id === this.state.question).map(prompt => control('question', safe(prompt.text.split('?')[0] + '?'), 'quiet', `data-question="${prompt.id}" aria-pressed="${this.state.question === prompt.id}"`)).join('')}</div>${this.state.question ? `${this.refined ? '' : `<p class="reader-instruction">${safe(this.data.reflection.prompts.find(prompt => prompt.id === this.state.question).text.split('?').slice(1).join('?').trim())}</p>`}<div class="reader-reread">${this.reflectionLinks()}</div>` : ''}${this.refined && this.state.question ? `${this.noteView()}${this.reflectionHelp()}` : ''}${this.improved && this.onAction ? '<p class="reader-sharing">다 읽은 사람부터, 고른 장면과 생각을 모둠에 말해 봐.</p>' : ''}${this.state.question ? control('question', '다른 질문 고르기', 'quiet', 'data-question=""') : '<p class="reader-draft-note">말로 생각을 정리해도 좋아. 한 가지 정답을 찾는 질문은 아니야.</p>'}</div>`;
    } else {
      content = heading('행복한 왕자', '오늘 읽기는 여기까지') + `<div class="reader-body reader-prose"><p>처음에 보았던 금빛 왕자와 마지막의 납 심장. 네 마음에는 어떤 모습이 남았니?</p><div class="reader-reread">${control('reread','처음 장면 다시 읽기','quiet','data-page="r01"')}${control('reread','마지막 장면 다시 읽기','quiet','data-page="o07"')}</div><p class="reader-draft-note">원작의 줄거리와 일부 대목을 읽었어요. 작품 전체를 읽은 기록으로 남기지 않아요.</p><a class="reader-source-link" href="https://www.gutenberg.org/cache/epub/902/pg902-images.html#chap01" target="_blank" rel="noopener noreferrer">영문 원작과 출처 ↗</a></div>`;
    }
    if (this.refined && !this.onAction && position === 'seek-result' && this.partIndex() === this.parts().length - 1 && !this.reviewReturn) {
      content += '<details class="reader-dialogue-help"><summary>도움</summary><p>젊은이의 문제가 해결됐다고 말할 수 있을까? 글에서 일어난 일과 아직 모르는 일을 나눠 봐.</p></details>';
    }
    if (this.refined && this.reviewReturn && ['reconsider','reflection'].includes(this.reviewReturn.position)) {
      if (this.reviewReturn.position === 'reflection' && this.state.question === 'value') content += `<nav class="reader-paired-passages" aria-label="두 장면 비교">${['o06','o07'].map(id => control('reread', id === 'o06' ? '도시의 판단' : '천사의 선택', 'quiet', `data-page="${id}" aria-pressed="${position === id}"`)).join('')}</nav>`;
      content += `<div class="reader-evidence-action">${control('mark-passage', '이 쪽 표시하기', 'quiet')}<span role="status" data-note-feedback></span></div>`;
    }
    if (this.refined && position === 'finish') {
      content += this.noteView('decision') + this.data.reflection.prompts.filter(prompt => { const { note, warning } = this.notes.entry(this.noteScope, `reflection:${prompt.id}`); return note.passage || note.memo || warning; }).map(prompt => `<p class="reader-draft-note">${safe(prompt.text.split('?')[0] + '?')}</p>${this.noteView(`reflection:${prompt.id}`)}`).join('');
    }
    const next = position === 'cover' ? '첫 장 읽기' : position === 'reconsider' ? '다시 고르기' : position === 'original' ? '원작 읽기' : position === 'reflection' ? '읽기 마치기' : '다음 쪽 →';
    const needsCommit = ['d1','d2-first','d2-final'].includes(position) && !this.lockedChoice();
    const back = position === 'cover' ? '<span></span>' : control('previous', '← 이전 쪽', 'quiet', this.reviewReturn && this.partIndex() === 0 ? 'disabled' : '');
    return `<section class="reader-sheet" data-reader-position="${position}">${content}<footer class="reader-turns">${back}${controls.join('')}${this.reviewReturn ? (this.partIndex() < this.parts().length - 1 ? control('next', '다음 쪽 →', 'primary') : control('return','생각하던 곳으로','primary')) : position === 'finish' ? '<a href="#solo" class="story-button primary">책장으로</a>' : needsCommit ? '' : control('next',next,'primary')}</footer></section>`;
  }
  click(event) {
    if (!this.active()) return;
    const target = event.target.closest('[data-reader]'); if (!target || target.disabled) return;
    const action = target.dataset.reader;
    if (action === 'retry') { this.error = false; this.load(); this.redraw(); return; }
    if (!this.data) return;
    if (this.refined && action === 'mark-passage') {
      const page = this.page(), part = this.parts()[this.partIndex()];
      if (!this.reviewReturn || !page) return;
      const scene = !(this.improved && this.reviewReturn) && openingScenes[page.id];
      const blocks = [...this.root.querySelectorAll('.reader-sheet [data-reader-text]')].map(node => ({ kind: node.dataset.kind, label: scene ? scene.label : editorialText(this.data.labels[node.dataset.kind]), text: node.textContent }));
      const passage = { page: page.id, title: scene ? scene.title : page.title, start: part?.start || 0, end: part?.end || blocks.reduce((n, b) => n + b.text.length, 0), text: blocks.map(b => b.text).join('\n\n'), blocks };
      const saved = this.notes.update(this.noteScope, this.noteSlot(), { passage });
      this.root.querySelector('[data-note-feedback]').textContent = saved ? '다시 볼 쪽을 표시했어요.' : this.notes.entry(this.noteScope, this.noteSlot()).warning;
      return;
    }
    if (this.refined && action === 'clear-note') {
      if (!window.confirm('이 쪽 표시와 메모를 지울까요?')) return;
      this.notes.clear(this.noteScope, target.dataset.slot); this.redraw(false); return;
    }
    if (this.onAction) { this.onAction(action, target); return; }
    if (action === 'commit') {
      const value = this.state.candidate || (this.state.position === 'd2-final' ? this.state.choices.initial : null);
      const next = decideReader(this.state, value);
      if (next === this.state) return;
      this.state = next; playEffect('confirm'); this.redraw(); return;
    }
    if (action === 'question') { this.state.question = target.dataset.question || null; this.redraw(false); return; }
    if (action === 'reread') {
      this.reviewReturn ||= { position: this.state.position, anchor: this.state.anchor };
      this.move(target.dataset.page); return;
    }
    if (action === 'return' && this.reviewReturn) {
      const back = this.reviewReturn; this.reviewReturn = null; this.move(back.position, back.anchor); return;
    }
    const parts = this.parts(), index = this.partIndex();
    if (action === 'next' && index < parts.length - 1) { this.move(this.state.position, parts[index + 1].start); return; }
    if (action === 'previous' && index > 0) { this.move(this.state.position, parts[index - 1].start); return; }
    if (this.reviewReturn) {
      // A review stays within the chosen passage; it never advances the activity.
      if (action === 'previous') return;
    }
    const sequence = readerSequence(this.state), step = sequence.indexOf(this.state.position);
    if (action === 'previous' && step > 0) {
      const prev = sequence[step - 1], page = this.data.pages.find(page => page.id === prev);
      this.move(prev, page ? readingParts(page, this.capacity()).at(-1).start : 0);
    }
    if (action === 'next' && step < sequence.length - 1) this.move(sequence[step + 1]);
  }
}
