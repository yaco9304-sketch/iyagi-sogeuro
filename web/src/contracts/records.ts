import { parseNotice } from './writing-feedback.ts';
import { validExperienceRecord, validClassroomDialogueRecord } from '../../dist/experience-records.js';
import { validAttempt, historyOf, episodeFor } from '../../dist/story-engine.js';
import { literatureFor } from '../../dist/literature.js';
import { editorialText } from '../../dist/editorial-copy.js';
import { array, object, text, numeric } from './common.ts';

export const display = (value: unknown) => text(editorialText(text(value ?? '')));
export function savedReading(value: unknown) {
  const r = object(value);
  return { title: text(r.title), label: display(r.label), text: display(r.text), response: text(r.response), marked: text(r.marked ?? ''), thoughtChange: text(r.thoughtChange ?? ''), thoughtBasis: text(r.thoughtBasis ?? ''), discussionChange: text(r.discussionChange ?? ''), discussionReason: text(r.discussionReason ?? '') };
}
export function experience(value: unknown, currentIds: string[]) {
  if (!validExperienceRecord(value) && !validClassroomDialogueRecord(value)) throw new Error('기록의 보관 형식을 확인해 주세요.');
  const r = object(value), s = object(r.snapshot), c = r.classroom == null ? null : object(r.classroom), kind = r.kind;
  if (kind !== 'tokki-experience' && kind !== 'character-experience' && kind !== 'classroom-dialogue') throw new Error('기록 종류를 확인해 주세요.');
  return { id: text(r.id), kind, work: text(r.work), role: text(r.role), parentId: r.parentId == null ? null : text(r.parentId), status: text(r.status), current: currentIds.includes(text(r.id)), updatedAt: numeric(r.updatedAt), moved: Boolean(c?.moved), count: Array.isArray(object(r.attempt).state && object(object(r.attempt).state).history) ? array(object(object(r.attempt).state).history, object).length : 0,
    snapshot: { workTitle: text(s.workTitle), title: display(s.title), roleName: text(s.roleName), ending: s.ending == null ? '' : display(s.ending), lines: array(s.lines, value => { const line = object(value); return { kind: text(line.kind), label: text(line.label), text: text(line.text) }; }), readings: array(s.readings, savedReading), drafts: array(s.drafts ?? [], text) } };
}
export type SavedExperience = ReturnType<typeof experience>;
export function event(value: unknown) {
  const h = object(value), scene = object(h.scene), role = object(h.role), choice = object(h.choice);
  return { title: display(scene.title), role: text(role.name), action: display(choice.label), response: display(choice.response) };
}
export function oldAttempt(value: unknown, all: unknown[], blockedIds: string[]) {
  if (!validAttempt(value)) throw new Error('지난 이야기 기록의 판본을 확인해 주세요.');
  const r = object(value), episode = object(episodeFor(value)), role = array(episode.roles, object).find(role => role.id === r.role), literature = literatureFor(value), source = literature ? object(literature.source) : null;
  const reading = r.reading == null ? null : object(r.reading), passage = reading && literature ? array(literature.passages, object).find(p => p.id === reading.passageId) : null;
  const same = all.map(object).filter(a => Boolean(a.activityVersion) === Boolean(r.activityVersion)), index = same.findIndex(a => a.id === r.id);
  const discussion = r.discussion == null ? null : object(r.discussion), scene = discussion ? array(episode.scenes, object).find(s => s.actor === r.role) : null, choices = scene ? array(scene.choices, object) : [];
  const label = (id: unknown) => display(choices.find(c => c.id === id)?.label ?? '아직 고르지 않음');
  return { id: text(r.id), episode: text(r.episode), parentId: r.parentId == null ? null : text(r.parentId), workTitle: text(episode.title), role: text(role?.name ?? ''), preview: r.mode === 'preview', group: r.mode === 'group', activity: Boolean(r.activityVersion), number: index + 1, total: same.length, stage: text(r.stage), aborted: Boolean(discussion?.aborted), blocked: blockedIds.includes(text(r.id)), events: array(historyOf(value), event), memo: text(r.memo), reflection: text(r.reflection), stance: text(r.stance ?? ''),
    trace: discussion ? { finished: r.stage === 'finish', aborted: Boolean(discussion.aborted), first: label(discussion.first), final: label(discussion.final) } : null,
    anchor: passage && source ? { title: display(passage.title), reading: display(passage.reading), location: display(passage.location), label: display(passage.readingLabel ?? ''), interpretation: text(reading?.interpretation ?? ''), support: Boolean(episode.readingSupport), source: { title: text(source.title), edition: text(source.edition), license: display(source.license), url: text(source.url) } } : null,
    showReflection: Boolean(r.reflection) && (!episode.readingSupport || (!passage && text(r.reflection).trim())), support: Boolean(episode.readingSupport) };
}
export type SavedAttempt = ReturnType<typeof oldAttempt>;
export function recordInput(value: unknown) {
  const input = object(value), currentIds = array(input.currentIds, text), attempts = array(input.attempts, v => v), blockedIds = array(input.blockedIds, text), prince = input.prince == null ? null : object(input.prince);
  const box = input.inbox == null ? null : object(input.inbox), notice = parseNotice(box?.notice);
  const inbox = box && notice ? {notice, title: text(box.title), round: text(box.round), participant: text(box.participant), recordId: typeof box.recordId === 'string' ? box.recordId : null} : null;
  return { inbox, experiences: array(input.experiences, v => experience(v,currentIds)).sort((a,b) => b.updatedAt - a.updatedAt), attempts: attempts.map(v => oldAttempt(v,attempts,blockedIds)), rawAttempts: attempts, warning: text(input.warning), discussionWarning: text(input.discussionWarning), canRetry: input.canRetry === true, prince: prince ? { count: numeric(prince.count ?? 0), unreadable: prince.unreadable === true } : null };
}
export type RecordInput = ReturnType<typeof recordInput>;
