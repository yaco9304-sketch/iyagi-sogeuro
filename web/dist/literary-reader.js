import { newLocalId } from './local-id.js';
import { playEffect } from './sound-effects.js';
import { createReaderState, readingParts } from './literary-reader-state.js';
import { readingContent, readingVersions, readingActivity, legacyReadingActivity, manuscriptForReading } from './reading-activity.js';
import { ReadingNotes } from './reading-notes.js';

export const openingScenes = {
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
const sheet = typeof document === 'undefined' ? null : document.createElement('link'); if (sheet) { sheet.rel = 'stylesheet'; sheet.href = new URL('./literary-reader.css', import.meta.url).href; document.head.append(sheet); }

export class LiteraryReader {
  /** @type {Omit<ReturnType<typeof createReaderState>, 'candidate'|'question'|'choices'> & {candidate: string|null, question: string|null, choices: {first:string|null, initial:string|null, final:string|null}}} */
  state = createReaderState();
  /** @type {Record<string, ReturnType<typeof manuscriptForReading>>|null} */
  manuscripts = null;
  loading = false;
  error = false;
  /** @type {((focus?:boolean)=>void)|null} */
  redraw = null;
  /** @type {{position:string,anchor:number}|null} */
  reviewReturn = null;

  constructor({ active = () => location.hash === '#reading-preview', onAction = null, verifyContent = false } = {}) {
    this.activityVersion = readingActivity;
    this.notes = new ReadingNotes(onAction ? () => localStorage : null);
    this.noteScope = `solo:${readingActivity}:${newLocalId()}`;
    this.active = active; this.onAction = onAction; this.verifyContent = verifyContent;
  }
  resetSolo() {
    this.state = createReaderState(); this.reviewReturn = null;
    this.notes.entries.clear(); this.noteScope = `solo:${readingActivity}:${newLocalId()}`;
  }
  get data() { return this.manuscripts?.[this.activityVersion] || null; }
  get improved() { return this.activityVersion === readingActivity; }
  get contentDigest() { return this.contentDigests?.[this.activityVersion]; }
  get refined() { return this.activityVersion !== legacyReadingActivity; }
  noteSlot() {
    const position = this.reviewReturn?.position || this.state.position;
    return position === 'reflection' ? `reflection:${this.state.question}` : 'decision';
  }
  capacity() { return innerWidth < 390 ? 180 : innerWidth < 700 ? 210 : innerWidth < 1000 || innerHeight < 800 ? 270 : 320; }
  page() { return this.data?.pages.find(page => page.id === this.state.position); }
  parts() { const page = this.page(); return page && (!openingScenes[page.id] || (this.improved && this.reviewReturn)) ? readingParts(page, this.capacity()) : []; }
  partIndex() { const parts = this.parts(); return Math.max(0, parts.findIndex(part => this.state.anchor < part.end)); }
  lockedChoice() {
    return this.state.position === 'd1' ? this.state.choices.first : this.state.position === 'd2-first' ? this.state.choices.initial : this.state.choices.final;
  }
  move(position, anchor = 0) { if (position !== this.state.position || anchor !== this.state.anchor) playEffect('page'); this.state = { ...this.state, position, anchor, candidate: null }; this.redraw?.(); }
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

}
