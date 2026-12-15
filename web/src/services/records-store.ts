import { shelfHistory } from './rereading.ts';
import type { Reply } from '../contracts/writing-feedback.js';
import { recordInput, event } from '../contracts/records.ts';
import type { SavedAttempt } from '../contracts/records.ts';
import { perspectivePartners, experienceComparisonIds, experienceComparisonHref } from '../../dist/experience-comparison.js';
import { comparisonCandidates, comparisonPartner, compareAttempts, roleComparisonParent } from '../../dist/attempt-comparison.js';
import { array, object, text } from '../contracts/common.ts';

export type RecordBridge = { read(): unknown; readFeedback(round: string): Promise<unknown>; sendFeedback(reply: Reply): Promise<void>; navigate(hash: string, options?: {replace: boolean}): void; resume(id: string): void; remove(id: string): boolean; download(kind: 'experience' | 'attempt', id: string): void; update(id: string, values: { reflection?: string; stance?: string }): boolean; retrySave(): void };
export const recordsRoute = (hash: string) => hash === '#records' || ['#experience-record:', '#experience-compare:', '#record:', '#compare:'].some(prefix => hash.startsWith(prefix));
const label = (r: SavedAttempt) => `시도 ${r.number} · ${r.preview ? '한 기기 미리보기' : `${r.group ? '함께 · ' : ''}${r.role}`}`;
export function createRecordsStore(bridge: RecordBridge, initialHash: string) {
  let data = recordInput(bridge.read()), hash = initialHash, page = 0, selected = experienceComparisonIds(initialHash)[1] ?? '', deleted = false, deletion: 'idle' | 'confirm' | 'failed' = 'idle', focus = { revision: 0, selector: '' };
  const listeners = new Set<() => void>();
  let keepPartnerFocus=false;
  // Only the comparison route needs to read archived solo worlds.
  let projected: ReturnType<typeof shelfHistory>['trails'] | undefined;
  const missing = (message: string) => ({ kind: 'missing', message } satisfies { kind: 'missing'; message: string });
  function listing() {
    const cards = [...data.experiences.map((record,index) => ({ kind: 'experience', record, index, total: data.experiences.length } satisfies { kind: 'experience' } & Record<string, unknown>)), ...data.attempts.slice().reverse().map(record => ({ kind: 'attempt', record } satisfies { kind: 'attempt' } & Record<string, unknown>))];
    page = Math.max(0, Math.min(page,cards.length - 1));
    return { kind: 'list', card: cards[page] ?? null, index: page, count: cards.length, prince: data.prince, deleted } satisfies { kind: 'list' } & Record<string, unknown>;
  }
  function screen() {
    if (hash === '#records') return listing();
    if (hash.startsWith('#experience-record:')) {
      const record = data.experiences.find(r => r.id === hash.slice('#experience-record:'.length));
      return record ? { kind: 'experience', record, children: data.experiences.filter(r => r.parentId === record.id).length, deletion } satisfies { kind: 'experience' } & Record<string, unknown> : listing();
    }
    if (hash.startsWith('#experience-compare:')) {
      projected ??= shelfHistory().trails.filter(t => t.record.id.startsWith('ensemble/'));
      const candidates = [...data.experiences, ...projected.map(t => t.record)];
      const ids = experienceComparisonIds(hash), current = candidates.find(r => r.id === ids[0]);
      if (!current || current.kind === 'classroom-dialogue' || current.status !== 'finished') return missing('함께 읽을 기록이 없어요');
      const partners = array(perspectivePartners(current,candidates), value => { const id = text(object(value).id); const found = candidates.find(r => r.id === id); if (!found) throw new Error('기록을 다시 골라 주세요.'); return found; }), partner = partners.find(r => r.id === ids[1]) ?? null;
      return { kind: 'perspectives', current, partners, partner, selected, missing: Boolean(ids[1] && !partner) } satisfies { kind: 'perspectives' } & Record<string, unknown>;
    }
    const comparing = hash.startsWith('#compare:');
    let ids: string[] = [];
    try { ids = comparing ? hash.slice('#compare:'.length).split(':').map(decodeURIComponent) : [hash.slice('#record:'.length)]; } catch { /* A malformed old link has no readable record. */ }
    const record = data.attempts.find(r => r.id === ids[0]), raw = data.rawAttempts.find(v => object(v).id === record?.id);
    if (!record || !raw) return comparing ? missing('비교할 기록이 없어요') : listing();
    if (record.blocked) return { kind: 'locked' } satisfies { kind: 'locked' };
    const peers = data.rawAttempts.filter(v => { const r = data.attempts.find(a => a.id === object(v).id); return r && r.activity === record.activity && !r.blocked; });
    const candidates = array(comparisonCandidates(raw,peers), value => { const found = data.attempts.find(r => r.id === object(value).id); if (!found) throw new Error('비교할 기록을 확인해 주세요.'); return found; });
    if (!comparing) { page = Math.max(0,Math.min(page,record.events.length - 1)); return { kind: 'attempt', record, page, candidates, roleChange: Boolean(roleComparisonParent(raw,peers)) } satisfies { kind: 'attempt' } & Record<string, unknown>; }
    const previous = comparisonPartner(raw,peers,ids[1]);
    if (!previous) return missing('비교할 기록이 없어요');
    const partner = data.attempts.find(r => r.id === object(previous).id); if (!partner) return missing('비교할 기록이 없어요');
    if (ids[2] === 'thought') return { kind: 'thought', record } satisfies { kind: 'thought'; record: typeof record };
    const rows = array(compareAttempts(raw,previous), value => { const row = object(value), scene = object(row.scene); return { title: text(scene.title), actor: text(scene.actor), before: row.before ? event(row.before) : null, after: row.after ? event(row.after) : null, difference: text(row.difference) }; });
    page = Math.max(0,Math.min(page,rows.length - 1));const row = rows[page]; if (!row) return missing('비교할 기록이 없어요');
    return { kind: 'comparison', record, partner, candidates, currentLabel: label(record), previousLabel: label(partner), roleChange: object(roleComparisonParent(raw,peers) ?? {}).id === partner.id, row, page, count: rows.length } satisfies { kind: 'comparison' } & Record<string, unknown>;
  }
  const snapshot = () => ({ inbox: data.inbox, screen: screen(), warning: data.warning, discussionWarning: data.discussionWarning, canRetry: data.canRetry, focus, hash });
  let state = snapshot();
  function refresh(nextHash = hash) { projected = undefined; data = recordInput(bridge.read()); if(nextHash !== hash) { hash = nextHash; page = 0; deletion = 'idle'; selected = experienceComparisonIds(hash)[1] ?? ''; focusOn(keepPartnerFocus?'[name="comparison-partner"]:checked':'#chapter-title');keepPartnerFocus=false; } state = snapshot(); listeners.forEach(l=>l()); }
  function focusOn(selector: string) { focus = { revision: focus.revision + 1, selector }; }
  return { getSnapshot: () => state, subscribe(listener: () => void) { listeners.add(listener); return ()=>{listeners.delete(listener);}; }, refresh, dispose() { listeners.clear(); },
    turn(delta: number) { const s=state.screen; if (!['list','attempt','comparison'].includes(s.kind)) return;page+=delta;focusOn('#chapter-title');refresh(); },
    partner(id: string) { const s=state.screen;if(s.kind!=='perspectives'||!s.partners.some(r=>r.id===id))return;selected=id;refresh(); },
    comparePartner() { const s=state.screen;if(s.kind==='perspectives'&&s.partners.some(r=>r.id===selected))bridge.navigate(experienceComparisonHref(s.current.id,selected)); },
    compareOld(id: string) { const s=state.screen;if(s.kind==='comparison'&&s.candidates.some(r=>r.id===id)){keepPartnerFocus=true;bridge.navigate(`#compare:${encodeURIComponent(s.record.id)}:${encodeURIComponent(id)}`,{replace:true});} },
    thought() { const s=state.screen;if(s.kind==='comparison')bridge.navigate(`#compare:${encodeURIComponent(s.record.id)}:${encodeURIComponent(s.partner.id)}:thought`); },
    write(values: { reflection?: string; stance?: string }) { const s=state.screen;if(s.kind!=='thought')return;if(values.reflection!==undefined&&values.reflection.length>2000)return;if(values.stance!==undefined&&!['유지','수정','확장'].includes(values.stance))return;bridge.update(s.record.id,values);refresh(); },
    askDelete() { if(state.screen.kind!=='experience')return;deletion='confirm';focusOn('[data-record-action="delete-cancel"]');refresh(); },
    cancelDelete() { deletion='idle';focusOn('[data-record-action="delete-ask"]');refresh(); },
    delete() { const s=state.screen;if(s.kind!=='experience'||deletion==='idle')return;if(bridge.remove(s.record.id)){deleted=true;deletion='idle';bridge.navigate('#records');}else{deletion='failed';focusOn('[data-record-action="delete-cancel"]');refresh();} },
    download() { const s=state.screen;if(s.kind==='experience')bridge.download('experience',s.record.id);else if(s.kind==='attempt')bridge.download('attempt',s.record.id); },
    resume() { const s=state.screen;if(s.kind==='experience'&&s.record.kind!=='classroom-dialogue'&&s.record.status==='active'&&s.record.current)bridge.resume(s.record.id); },
    readFeedback: bridge.readFeedback, sendFeedback: bridge.sendFeedback,
    retrySave() { bridge.retrySave();refresh(); },
  };
}
export type RecordsStore = ReturnType<typeof createRecordsStore>;
export type RecordsState = ReturnType<RecordsStore['getSnapshot']>;
