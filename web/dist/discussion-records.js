import { validAttempt } from './story-engine.js';
import { activityVersion, choiceScene, replayDiscussion } from './discussion-engine.js';
export const discussionStorageKey = 'iyagi-discussion-records-v2';
export function validDiscussionRecord(value) {
  const d = value?.discussion, scene = choiceScene(value?.episode, value?.role);
  if (!value || value.activityVersion !== activityVersion || !d || typeof value.id !== 'string' || !value.id || value.mode !== 'group' ||
      !(value.parentId === null || typeof value.parentId === 'string') || typeof d.round !== 'string' || typeof d.participant !== 'string' || typeof d.aborted !== 'boolean' || typeof d.branchReached !== 'boolean' ||
      !scene?.choices.some(choice => choice.id === d.first) || !(d.final === null || scene.choices.some(choice => choice.id === d.final)) ||
      !['memo', 'reflection', 'stance'].every(key => typeof value[key] === 'string') || value.memo.length > 2000 || value.reflection.length > 2000 || !['', '유지', '수정', '확장'].includes(value.stance)) return false;
  if (d.branchReached) return Boolean(d.final && validAttempt(value) && JSON.stringify(value.actions) === JSON.stringify(replayDiscussion(value.episode, value.role, d.final).actions));
  return value.actions?.length === 0 && value.stage === 'scene' && !value.reading;
}
const validCollection = value => value?.version === 2 && Array.isArray(value.attempts) && value.attempts.every(validDiscussionRecord) &&
  new Set(value.attempts.map(item => item.id)).size === value.attempts.length &&
  (value.activeId === null || value.attempts.some(item => item.id === value.activeId)) &&
  value.attempts.every(item => !item.parentId || value.attempts.some(parent => parent.id === item.parentId && parent.episode === item.episode));
export class DiscussionRecords {
  constructor(storage) {
    this.storage = storage; this.attempts = []; this.activeId = null; this.blocked = false; this.preserve = false; this.dirty = false; this.warning = '';
    let original = null, value;
    try {
      original = storage.getItem(discussionStorageKey);
      if (original === null) return;
      value = JSON.parse(original);
      if (value?.version !== 2) {
        this.preserve = true; this.blocked = true; this.warning = '지원하지 않는 모둠 기록이에요. 원본을 보존했어요. 새 글은 보관하지 못해요. 따로 옮겨 주세요.'; return;
      }
      if (!validCollection(value)) throw Error('invalid');
      this.attempts = value.attempts; this.activeId = value.activeId;
    } catch {
      this.blocked = true;
      try {
        if (original !== null) storage.setItem(`${discussionStorageKey}-recovery-${crypto.randomUUID()}`, original);
        const seen = new Set();
        this.attempts = (value?.version === 2 && Array.isArray(value.attempts) ? value.attempts : []).filter(item => { if (!validDiscussionRecord(item) || seen.has(item.id)) return false; seen.add(item.id); return true; });
        this.attempts = this.attempts.map(item => ({ ...item, parentId: this.attempts.some(parent => parent.id === item.parentId && parent.episode === item.episode) ? item.parentId : null }));
        this.activeId = this.attempts.some(item => item.id === value?.activeId) ? value.activeId : null;
        this.dirty = true; this.warning = '일부 모둠 기록을 열지 못했어요. 읽을 수 있는 기록을 남겼어요.';
      } catch { this.preserve = true; this.warning = '모둠 기록을 보관하지 못해요. 메모를 따로 옮겨 주세요.'; }
    }
  }
  find(id) { return this.attempts.find(item => item.id === id); }
  save(attempts = this.attempts, activeId = this.activeId) {
    this.attempts = attempts; this.activeId = activeId; this.dirty = true;
    if (this.preserve) return false;
    if (!validCollection({ version: 2, attempts, activeId })) throw Error('모둠 기록을 확인해 주세요.');
    try {
      this.storage.setItem(discussionStorageKey, JSON.stringify({ version: 2, activeId, attempts }));
      this.blocked = false; this.dirty = false; this.warning = ''; return true;
    } catch { this.blocked = true; this.warning = '모둠 기록을 보관하지 못했어요. 새로고침 전에 메모를 따로 옮겨 주세요.'; return false; }
  }
  retry() { return this.dirty ? this.save() : !this.blocked; }
  update(value) {
    const existing = this.find(value.id);
    if (!existing || !validDiscussionRecord(value)) return false;
    // Completion belongs to the server merge, never to a local button or hash route.
    const next = { ...value, stage: existing.stage, discussion: existing.discussion };
    return this.save(this.attempts.map(item => item.id === next.id ? next : item));
  }
  merge(snapshot) {
    if (snapshot.contentChanged || snapshot.activityVersion !== activityVersion) return this.attempts;
    let attempts = [...this.attempts], previous = null;
    for (const record of snapshot.records || []) {
      if (!record.first) continue;
      const id = `${record.round}-${snapshot.me}`, existing = attempts.find(item => item.id === id);
      const value = { ...(record.attempt || { actions: [], stage: 'scene' }), id, episode: record.episode, mode: 'group', role: record.role,
        parentId: existing?.parentId || (previous?.episode === record.episode ? previous.id : null), activityVersion,
        memo: existing?.memo || '', reflection: existing?.reflection || '', stance: existing?.stance || '', ...(existing?.reading ? { reading: existing.reading } : {}),
        stage: record.done ? 'finish' : record.branchReached ? 'compare' : 'scene',
        discussion: { round: record.round, participant: snapshot.me, first: record.first, final: record.final, branchReached: record.branchReached, aborted: record.aborted } };
      if (!validDiscussionRecord(value)) continue;
      attempts = [...attempts.filter(item => item.id !== id), value]; previous = value;
    }
    if (JSON.stringify(attempts) !== JSON.stringify(this.attempts)) this.save(attempts);
    else this.retry();
    return this.attempts;
  }
}
