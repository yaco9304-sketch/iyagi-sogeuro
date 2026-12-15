import { books } from '../contracts/books.js';
import type { Book, BookActions, BookStartMode, BookConfig, Role } from '../contracts/books.js';
import { isShelfReady, subscribeShelfReady } from '../../dist/book-selection.js';
import { playEffect } from '../../dist/sound-effects.js';
type Phase = { kind: 'pick' } | { kind: 'opening'; lift: number } | { kind: 'details'; entry: 'recap' | 'roles' | 'scene-briefing' };
export type BookState = { phase: Phase; work: Book; role: Role; parent: BookConfig['parent']; resume: BookConfig['resume']; shelfReady: boolean; started: boolean; error: string; focus: { revision: number; selector: string } };

function selected(config: Pick<BookConfig, 'work' | 'role'>) {
  const work = books.find(book => book.id === config.work), role = work?.roles.find(role => role.id === config.role);
  if (!work || !role) throw new Error('책과 인물 정보를 확인해 주세요.');
  return { work, role };
}
export function createBookStore({ config, actions }: { config: BookConfig; actions: BookActions }) {
  let state: BookState = { ...selected(config), phase: config.parent ? { kind: 'details', entry: 'roles' } : { kind: 'pick' }, parent: config.parent, resume: config.resume, shelfReady: isShelfReady(), started: false, error: '', focus: { revision: 1, selector: '#chapter-title' } };
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach(listener => listener());
  function update(patch: Partial<BookState>) { state = { ...state, ...patch }; emit(); }
  const focus = (selector: string) => ({ revision: state.focus.revision + 1, selector });
  const shelfUnsubscribe = subscribeShelfReady(() => update({ shelfReady: isShelfReady() }));
  const available = (role: Role) => Boolean(state.parent) || role.activity;
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    configure(config: BookConfig) {
      const parentChanged = state.parent?.id !== config.parent?.id;
      const resumeChanged = state.resume?.id !== config.resume?.id || state.resume?.kind !== config.resume?.kind;
      if (parentChanged) update({ ...selected(config), parent: config.parent, resume: config.resume, phase: config.parent ? { kind: 'details', entry: 'roles' } : { kind: 'pick' }, started: false, focus: focus('#chapter-title') });
      else if (resumeChanged) update({ resume: config.resume });
    },
    open(id: string, lift: number) {
      if (state.phase.kind === 'opening' && state.work.id === id) return;
      const work = books.find(book => book.id === id); if (!work) return;
      const same = state.work.id === id, role = same && available(state.role) ? state.role : work.roles.find(role => role.activity);
      if (!role) return;
      playEffect('stop'); playEffect('lift');
      update({ work, role, parent: same ? state.parent : null, phase: { kind: 'opening', lift }, started: false, error: '' });
      actions.select(work.id, role.id);
    },
    settle(takeFocus = true) { if (state.phase.kind === 'opening') update({ phase: { kind: 'details', entry: 'roles' }, ...(takeFocus ? { focus: focus('#chapter-title') } : {}) }); },
    pick() { playEffect('stop'); update({ phase: { kind: 'pick' }, started: false, focus: focus(`[data-book="${state.work.id}"]`) }); },
    entry(entry: Extract<Phase, { kind: 'details' }>['entry']) {
      if (state.phase.kind !== 'details') return;
      update({ phase: { kind: 'details', entry }, started: false, focus: focus(entry === 'roles' ? `[name="role"][value="${state.role.id}"]` : '#chapter-title') });
    },
    chooseRole(id: string) {
      const role = state.work.roles.find(role => role.id === id && available(role)); if (!role) return;
      playEffect('confirm'); update({ role }); actions.select(state.work.id, role.id);
      const announcement = document.querySelector('#role-announcement'); if (announcement) announcement.textContent = `${role.name} 선택`;
    },
    start(mode: BookStartMode, replayOf?: string) {
      if (state.phase.kind !== 'details' || state.phase.entry !== 'roles' && state.phase.entry !== 'scene-briefing' || state.started) return;
      update({ started: true });
      try { actions.start(state.work.id, state.role.id, mode, replayOf); }
      catch (error) { update({ started: false, error: error instanceof Error ? error.message : '다시 시작해 주세요.' }); }
    },
    resume() { if (state.resume) actions.resume(state.resume.kind, state.resume.id); },
    cancelRetry: actions.cancelRetry,
    dispose() { shelfUnsubscribe(); listeners.clear(); },
  };
}
export type BookStore = ReturnType<typeof createBookStore>;
