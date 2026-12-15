import { teacherSupport, pupilSupport, teacherGuide, sharedDialogue, submissionTag } from './reading-coach.js';
import { containsQuote } from '../dist/feedback-exchange.js';
import { ensembleWritingVersion } from '../dist/ensemble-content.js';
import { ensembleWritingRecords } from './ensemble-flow.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { readingMark, thoughtChanges, discussionChanges, choiceLenses, reflectionForm } from '../dist/reading-support.js';
import { validReflectionParts } from '../dist/ensemble-engine.js';
import { readingWritingDefinition, normalizeReadingWriting, readingWritingText } from './class-reading-writing.js';
import { createHash } from 'node:crypto';
import { RoomError, requestId } from './room-store.js';
import { dialogueDefinitionFor, replayDialogue } from '../dist/dialogue-activity.js';
import { getEpisode } from '../dist/episode-registry.js';
import { isExcluded } from './class-roster.js';
import { flagTestRecords, flagTestText } from './teacher-test.js';
export const writingVersion = 'class-writing-v1';
export const writingRetentionMs = 30 * 24 * 60 * 60 * 1000;
export const expiresAt = (value, ttl) => value.retentionUntil ?? value.createdAt + ttl;
const need = (ok, message, status = 409) => { if (!ok) throw new RoomError(status, message); };
const plain = value => value && typeof value === 'object' && !Array.isArray(value);
const fields = (value, keys) => need(plain(value) && Object.keys(value).every(k => keys.includes(k)), '제출 형식을 확인해 주세요.', 400);
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const historyLimit = 10;
const words = (speeches, reflections) => JSON.stringify([speeches.map(v => [v.requestId, v.text]).sort(), reflections.map(v => [
 v.passage, v.text, v.interpretation ?? null, v.source ?? null, v.mark ?? null, v.change ?? null,
 v.discussionChange ?? null, v.discussionReason ?? null, v.meaning ?? null, v.lens ?? null, v.extra ?? null
]).sort()]);
const sameWords = (old, speeches, reflections) => words(old.speeches, old.reflections) === words(speeches, reflections);
function lesson(store, code) {
 const c = store.classrooms[code]; need(c && store.clock() < expiresAt(c, store.ttlMs), '수업 기록을 찾을 수 없어요.', 404);
 need([writingVersion, readingWritingVersion, ensembleWritingVersion].includes(c.writingVersion), '이 수업은 글을 서버에 모으지 않아요.', 409); return c;
}
function student(store, code, token) {
 const room = store.seatRoom(code, token), player = store.auth(room, token), c = lesson(store, room.classroom);
 need(!c.writingDeleted, '선생님이 이 수업의 수집 글을 지웠어요.', 410);
 return { room, player, c, key: `${room.round}:${player.id}` };
}
const withFeedback = (c, r) => r && c.feedback?.[`${r.round}:${r.participant}`]
 ? { ...r, feedback: structuredClone(c.feedback[`${r.round}:${r.participant}`]) } : r;
const own = (c, key) => ({ revision: c.writings?.[key]?.revision || 0, record: withFeedback(c, c.writings?.[key]) || null, expiresAt: c.retentionUntil });
export function getStudentWriting(store, code, token) { const { c, key } = student(store, code, token); return own(c, key); }
export function putStudentWriting(store, code, token, input) {
 fields(input, ['requestId', 'round', 'contentDigest', 'expectedRevision', 'speeches', 'reflections']); requestId(input.requestId);
 const { room, player, c, key } = student(store, code, token), reading = c.writingVersion === readingWritingVersion, definition = reading ? readingWritingDefinition(room) : dialogueDefinitionFor(room);
 need(definition && input.round === room.round && input.contentDigest === definition.digest && room.contentDigest === definition.digest, '이야기 판본을 확인한 뒤 다시 제출해 주세요.');
 const signature = digest(input), prior = c.writingReceipts?.[input.requestId];
 if (prior) { need(prior.key === key && prior.signature === signature, '같은 요청으로 다른 글을 보낼 수 없어요.', 400); return { ...own(c, key), acceptedRevision: prior.revision }; }
 need(['playing','closed'].includes(room.phase), '활동을 시작한 뒤 글을 제출할 수 있어요.');
 need(Number.isInteger(input.expectedRevision) && input.expectedRevision === (c.writings?.[key]?.revision || 0), '다른 화면에서 제출한 글이 있어요. 제출본을 확인해 주세요.');
 need(Array.isArray(input.speeches) && input.speeches.length <= 50 && plain(input.reflections), '제출할 글을 확인해 주세요.', 400);
 let speeches, reflections;
 if (reading) ({ speeches, reflections } = normalizeReadingWriting(room, player, input, definition));
 else {
 const actions = room.dialogue?.[player.id]?.actions || [], history = replayDialogue(actions, undefined, definition).state.history, seen = new Set();
 speeches = input.speeches.map(value => {
  fields(value, ['requestId', 'text']); need(typeof value.text === 'string' && value.text.trim().length > 0 && [...value.text].length <= 100, '대사는 100자 안으로 제출해 주세요.', 400);
  const index = actions.findIndex(a => a.requestId === value.requestId); need(index >= 0 && !seen.has(value.requestId), '실제로 전한 대사인지 확인해 주세요.', 400); seen.add(value.requestId);
  const h = history[index]; need(h.kind !== 'action', '물건 행동에는 대사를 제출할 수 없어요.', 400); return { requestId: value.requestId, sequence: index, text: value.text, action: h.action, meaning: h.gist, speaker: h.speaker, response: h.response, origin: h.origin };
 });
 const evidenceForm = room.reflectionForm === reflectionForm && definition.roleLearning;
 reflections = Object.entries(input.reflections).map(([id, value]) => {
  if (evidenceForm) need(typeof value !== 'string', '작품에서 말을 짚고, 그 말에서 알 수 있는 것과 내 생각을 모두 적어 주세요.', 400);
  if (typeof value !== 'string') { need(definition.learningSupport, '이 판본은 글만 제출할 수 있어요.', 400); fields(value, ['text', 'mark', 'change', 'discussionChange', ...(definition.roleLearning ? ['discussionReason'] : []), ...(evidenceForm ? ['meaning', 'lens', 'extra'] : [])]); }
  const text = typeof value === 'string' ? value : value.text;
  const reading = definition.work.readings.find(r => (r.id || r.passage) === id); need(reading && typeof text === 'string' && [...text].length <= 1000, '감상 대목과 글 길이를 확인해 주세요.', 400);
  // A student excluded before reading their own story has no reading to reflect on.
  need(['branch', 'compare', 'wrap'].includes(isExcluded(room, player.id) ? room.excluded[player.id].stage : room.stage), '이야기를 읽은 뒤 감상을 제출해 주세요.');
  let mark = null, change = null, discussionChange = null, discussionReason = '';
  if (typeof value !== 'string') {
   if (value.mark != null) {
    fields(value.mark, value.mark.turn === undefined ? ['page', 'block'] : ['turn', 'part']);
    const p = { ...getEpisode(room.episode).passages.find(p => p.id === reading.passage), ...reading };
    const submittedHistory = history.map((h, index) => ({ ...h, speech: speeches.find(v => v.sequence === index)?.text || h.speech }));
    mark = readingMark(definition.work, { state: { history: submittedHistory } }, p, value.mark); need(mark, '표시한 말의 위치를 확인해 주세요.', 400);
   }
   if (value.discussionReason !== undefined) { need(typeof value.discussionReason === 'string' && value.discussionReason.length <= 1000, '토의 뒤 판단한 까닭은 1000자 안으로 남겨 주세요.', 400); discussionReason = value.discussionReason; }
   if (value.discussionChange != null) { need(Object.hasOwn(discussionChanges, value.discussionChange), '토의 뒤 생각 선택을 확인해 주세요.', 400); discussionChange = value.discussionChange; }
   if (value.change != null) { need(Object.hasOwn(thoughtChanges, value.change), '생각 변화 선택을 확인해 주세요.', 400); change = value.change; }
  }
  // evidence-v1: a written thought needs its marked line and what that line shows; choices alone may be sent.
  let evidence = {};
  if (evidenceForm && typeof value !== 'string') {
   need(value.lens == null || Object.hasOwn(choiceLenses, value.lens), '행동을 고른 까닭을 다시 골라 주세요.', 400);
   const parts = { ...(value.meaning ? { meaning: value.meaning } : {}), ...(value.extra != null ? { extra: value.extra } : {}) };
   need((value.meaning === undefined || value.meaning === '' || typeof value.meaning === 'string') && validReflectionParts(parts), '짧은 글은 500자, 더 생각해 본 글은 1,000자 안으로 적어 주세요.', 400);
   const meaning = parts.meaning?.trim() || '';
   need(!(text.trim() || meaning || parts.extra) || (text.trim() && meaning && value.mark?.page !== undefined), '작품에서 말을 짚고, 그 말에서 알 수 있는 것과 내 생각을 모두 적어 주세요.', 400);
   evidence = { meaning, lens: value.lens ?? null, extra: parts.extra ? { kind: parts.extra.kind, text: parts.extra.text.trim() } : null };
  }
  return { passage: id, text, title: reading.title || id, ...(definition.learningSupport ? { mark, change, discussionChange, ...(definition.roleLearning ? { discussionReason } : {}) } : {}), ...evidence };
 });
 }
 const next = structuredClone(c), old = c.writings?.[key];
 // Reading editions: a passage the request does not name keeps its submitted text, so a device that never
 // saw it cannot erase it. An explicit empty text still clears it, and the earlier text stays in history.
 if (reading && old) {
  const named = new Map(reflections.map(r => [r.passage, r]));
  reflections = [...old.reflections.map(r => named.get(r.passage) || r), ...reflections.filter(r => !old.reflections.some(o => o.passage === r.passage))];
 }
 // Sending the same words again under a new request keeps the revision; nothing new was written.
 const readingChoices = reading && definition.kind === 'deep' ? structuredClone(room.readers[player.id].choices) : null;
 if (old && sameWords(old, speeches, reflections) && (!readingChoices || JSON.stringify(old.readingChoices) === JSON.stringify(readingChoices))) {
  next.writingReceipts = { ...next.writingReceipts, [input.requestId]: { key, signature, revision: old.revision } };
  store.commitClassrooms(store.rooms, { ...store.classrooms, [c.code]: next }); return { ...own(next, key), acceptedRevision: old.revision };
 }
 // Earlier submissions stay as history, so a changed interpretation can be read next to the first one.
 const earlier = old ? [...(old.history || []), { revision: old.revision, submittedAt: old.submittedAt, speeches: old.speeches.map(v => ({ requestId: v.requestId, text: v.text })), reflections: reading || definition.learningSupport ? structuredClone(old.reflections) : old.reflections.map(v => ({ passage: v.passage, text: v.text })) }].slice(-historyLimit) : [];
 const record = { participant: player.id, nickname: player.nickname, group: room.group, round: room.round, episode: room.episode, role: room.sharedRole, script: definition.digest,
  ...(reading ? { activityVersion: room.activityVersion, ...(definition.kind === 'deep' ? { readingChoices } : {}) } : {}),
  revision: (old?.revision || 0) + 1, submittedAt: store.clock(), speeches, reflections, first: readingChoices?.initial || room.submissions[player.id]?.first?.action || null, final: readingChoices?.final || room.submissions[player.id]?.final?.action || null, history: earlier };
 next.writings = { ...next.writings, [key]: record }; next.writingReceipts = { ...next.writingReceipts, [input.requestId]: { key, signature, revision: record.revision } };
 const ids = Object.keys(next.writingReceipts); for (const id of ids.slice(0, Math.max(0, ids.length - 1000))) delete next.writingReceipts[id];
 store.commitClassrooms(store.rooms, { ...store.classrooms, [c.code]: next }); return { ...own(next, key), acceptedRevision: record.revision };
}
// Who took part, as the server recorded it (roster edition only). Steps are named, choices are not.
const stageNames = { lobby: '시작 전', first: '첫 판단', discuss: '함께 이야기', final: '다시 판단', branch: '내 결과 읽기', compare: '결과 비교', wrap: '원작과 내 생각' };
function groupParticipation(store, c) {
 if (!c.rosterVersion) return null;
 return c.groups.map(code => store.rooms[code]).filter(Boolean).map(room => ({ group: room.group, started: room.roster.length > 0, startedWith: room.startedWith || null,
  excluded: room.roster.filter(p => isExcluded(room, p.id)).map(p => ({ participant: p.id, nickname: p.nickname, stage: room.excluded[p.id].stage, at: room.excluded[p.id].at })) }));
}
function recordParticipation(store, c, r) {
 if (!c.rosterVersion) return undefined;
 const room = c.groups.map(code => store.rooms[code]).find(item => item?.group === r.group);
 if (!room || room.round !== r.round) return undefined;
 return isExcluded(room, r.participant) ? { status: 'excluded', stage: room.excluded[r.participant].stage, at: room.excluded[r.participant].at } : { status: 'active' };
}
export function readingSupport(store, code, token, teacherMode, body) {
 if (teacherMode) {
  const c=teacher(store,code,token);
  const result=teacherSupport(store,c,body);
  if (body.type==='updates') {
   // teacherSupport has checked this classroom, round and every seat. Limit
   // text to active, requested seats, even if a roster changed mid-request.
   const requested=new Set(body.seats.filter(s=>s.submitted===true).map(s=>s.round+':'+s.participant));
   const seats=new Set(result.updates.map(s=>s.round+':'+s.participant).filter(key=>requested.has(key)));
   if (seats.size) result.writing=teacherWriting(store,c,seats);
  }
  return result;
 }
 return pupilSupport(store,student(store,code,token),body);
}
function teacher(store, code, token) { const c = lesson(store, code); need(token && token === c.token, '교사 수업 화면에서 다시 열어 주세요.', 401); return c; }
const lessonRooms = (store, c) => c.groups.map(code => store.rooms[code]).filter(Boolean);
export function getTeacherWriting(store, code, token) {
 const c = teacher(store, code, token);
 return { ...teacherWriting(store, c), ...(lessonRooms(store, c).some(r => r.players.some(p => p.test)) ? { includesTest: true } : {}) };
}
function dialogueExchanges(store, c, r) {
 const room = lessonRooms(store, c).find(group => group.group === r.group && group.round === r.round);
 const definition = room && dialogueDefinitionFor(room);
 const speeches = new Map(r.speeches.map(s => [s.requestId, s]));
 const actions = room?.dialogue?.[r.participant]?.actions || [];
 const history = definition?.digest === r.script ? replayDialogue(actions, undefined, definition).state.history : [];
 const exchanges = history.map((turn, index) => {
  const id = actions[index].requestId, spoken = speeches.get(id);
  return {id, title: turn.gist, lines: [
   {speaker: spoken ? '내가 전한 말' : '내가 고른 행동', text: spoken?.text || turn.gist},
   {speaker: definition.work.speakers?.[turn.speaker] || turn.speaker, text: turn.response}
  ]};
 });
 if (!exchanges.length) for (const speech of r.speeches) {
  exchanges.push({id: speech.requestId, title: speech.meaning, lines: [
   {speaker: '내가 전한 말', text: speech.text}, {speaker: speech.speaker, text: speech.response}
  ]});
 }
 return exchanges;
}
function writingRecords(store, c, selected) {
 if (c.writingDeleted) return [];
 if (c.writingVersion === ensembleWritingVersion) return ensembleWritingRecords(store, c, selected);
 return Object.values(c.writings || {}).filter(r=>!selected || selected.has(r.round+':'+r.participant)).map(r => ({
  ...r, exchanges: [
   ...(c.writingVersion === writingVersion ? dialogueExchanges(store, c, r) : []),
   ...r.reflections.filter(v => v.mark?.text).map(v => ({
    id: 'mark-' + v.passage, title: v.title, lines: [{speaker: '내가 짚은 구절', text: v.mark.text}]
   }))
  ]
 }));
}
function sharedSupportRows(store,c,selected) {
 return lessonRooms(store,c).flatMap(room=>(room.roster ?? []).filter(p=>!selected || selected.has(room.round+':'+p.id)).map(p=>({
  submissionTag:submissionTag(c,room,p.id),
  round:room.round, group:room.group, participant:p.id, nickname:p.nickname,
  test:room.players.some(q=>q.id===p.id && q.test), excluded:isExcluded(room,p.id),
  aid:structuredClone(c.readingSupport?.[room.round+':'+p.id] ?? {})
 })));
}
function teacherWriting(store, c, selected) {
 const rooms=new Map(lessonRooms(store,c).map(room=>[room.round,room]));
 const records = flagTestRecords(writingRecords(store, c, selected).map(r => {
  if (c.writingVersion===ensembleWritingVersion) r={...r,submissionTag:submissionTag(c,rooms.get(r.round),r.participant)};
  const aid = c.readingSupport?.[r.round + ':' + r.participant];
  if (aid && !c.rosterVersion) r = {...r, aid:structuredClone(aid)};
  const marks = c.observations?.[`${r.round}:${r.participant}`];
  if (!marks) return withFeedback(c, r);
  return { ...withFeedback(c, r), observationMask: marks[r.revision] || 0,
   earlierObservations: Object.entries(marks).filter(([revision]) => Number(revision) < r.revision)
    .map(([revision, mask]) => ({revision:Number(revision), mask})) };
 }), lessonRooms(store, c));
 if (!c.rosterVersion) return { guide:teacherGuide(c), version: c.writingVersion, expiresAt: c.retentionUntil, deleted: Boolean(c.writingDeleted), records };
 return { ...(sharedDialogue(c) ? {guide:teacherGuide(c),support:sharedSupportRows(store,c,selected)} : {}), version: c.writingVersion, rosterVersion: c.rosterVersion, expiresAt: c.retentionUntil, deleted: Boolean(c.writingDeleted), participation: groupParticipation(store, c), records: records.map(r => ({ ...r, participation: recordParticipation(store, c, r) || null })) };
}
export function putWritingObservation(store, code, token, input) {
 const c = teacher(store, code, token);
 need(!c.writingDeleted, '선생님이 이 수업의 수집 글을 지웠어요.', 410);
 fields(input, ['round', 'participant', 'writingRevision', 'index', 'checked']);
 need(Number.isInteger(input.index) && input.index >= 0 && input.index < 4 && typeof input.checked === 'boolean', '표시할 항목을 확인해 주세요.', 400);
 const record = writingRecords(store, c).find(r => r.round === input.round && r.participant === input.participant);
 need(record?.reflections.length && record.revision === input.writingRevision, '학생 글을 새로 불러온 뒤 표시해 주세요.');
 const key = `${record.round}:${record.participant}`, revision = record.revision;
 const versions = { ...c.observations?.[key] }, old = versions[revision] || 0, bit = 1 << input.index;
 const mask = input.checked ? old | bit : old & ~bit;
 if (mask !== old) {
  if (mask) versions[revision] = mask; else delete versions[revision];
  const observations = { ...c.observations };
  for (const v of Object.keys(versions)) if (Number(v) < revision - historyLimit) delete versions[v];
  if (Object.keys(versions).length) observations[key] = versions; else delete observations[key];
  store.commitClassrooms(store.rooms, { ...store.classrooms, [code]: { ...c, observations } });
 }
 return {observationMask: mask};
}
export function putTeacherFeedback(store, code, token, input) {
 fields(input, ['requestId', 'round', 'participant', 'writingRevision', 'expectedRevision', 'text', 'exchangeId']);
 requestId(input.requestId);
 const c = teacher(store, code, token);
 need(!c.writingDeleted, '선생님이 이 수업의 수집 글을 지웠어요.', 410);
 need(typeof input.round === 'string' && typeof input.participant === 'string' && input.round.length <= 100 && input.participant.length <= 100, '제출한 학생 글을 확인해 주세요.', 400);
 need(typeof input.text === 'string' && input.text.length <= 1000, '피드백은 1000자 안으로 작성해 주세요.', 400);
 const key = `${input.round}:${input.participant}`, signature = digest(input), receipt = c.feedbackReceipts?.[input.requestId];
 if (receipt) {
  need(receipt.signature === signature, '같은 요청으로 다른 피드백을 보낼 수 없어요.', 400);
  return { feedback: c.feedback?.[key] || null, acceptedRevision: receipt.revision };
 }
 const record = writingRecords(store, c).find(r => r.round === input.round && r.participant === input.participant);
 need(record && (c.writingVersion !== ensembleWritingVersion || record.reflections.length) && Number.isInteger(input.writingRevision) && record.revision === input.writingRevision, '학생이 글을 다시 제출했어요. 학생 글을 새로 불러온 뒤 확인해 주세요.');
 const old = c.feedback?.[key];
 need(Number.isInteger(input.expectedRevision) && input.expectedRevision === (old?.revision || 0), '다른 화면에서 피드백이 바뀌었어요. 학생 글을 새로 불러와 주세요.');
 const exchange = input.exchangeId === undefined ? record.exchanges?.[0] : record.exchanges?.find(e => e.id === input.exchangeId);
 need(input.exchangeId === undefined || exchange, '이 학생이 실제로 읽은 장면을 골라 주세요.', 400);
 const reflection = record.reflections.find(r => r.text && exchange?.id === 'mark-' + r.passage) || record.reflections.find(r => r.text);
 const thought = reflection?.text;
 const text = input.text.trim();
 const responses = text ? old?.responses : old?.responses?.map(r => r.feedbackRevision === old.revision ? {...r, question: ''} : r);
 const feedback = { ...(text && exchange ? {exchange} : {}), ...(text && thought ? {thought, ...(reflection.reasonMode === 'quoted' ? {thoughtIsQuote: true} : {})} : {}),
  ...(responses?.length ? {responses} : {}), revision: (old?.revision || 0) + 1, writingRevision: record.revision, text, updatedAt: store.clock() };
 const receipts = { ...c.feedbackReceipts, [input.requestId]: { signature, revision: feedback.revision } };
 for (const id of Object.keys(receipts).slice(0, Math.max(0, Object.keys(receipts).length - 1000))) delete receipts[id];
 const next = { ...c, feedback: { ...c.feedback, [key]: feedback }, feedbackReceipts: receipts };
 store.commitClassrooms(store.rooms, { ...store.classrooms, [code]: next });
 return { feedback, acceptedRevision: feedback.revision };
}
export function getFeedbackNote(store, code, token) {
 const {c, key} = student(store, code, token);
 const note = c.feedback?.[key];
 return {feedback: note?.text || note?.responses?.length ? structuredClone(note) : null};
}
export function putFeedbackResponse(store, code, token, input) {
 fields(input, ['requestId', 'round', 'feedbackRevision', 'quote', 'text', 'keep']);
 requestId(input.requestId);
 const {room, c, key} = student(store, code, token);
 need(input.round === room.round && Number.isInteger(input.feedbackRevision), '이 수업의 답장을 다시 열어 주세요.');
 need(typeof input.quote === 'string' && typeof input.text === 'string' && input.text.length <= 500 && typeof input.keep === 'boolean', '덧붙이는 생각은 500자 안으로 적어 주세요.', 400);
 const note = c.feedback?.[key], responses = note?.responses || [];
 const signature = digest([input.round, input.feedbackRevision, input.quote, input.text, input.keep]);
 const previous = responses.find(r => r.requestId === input.requestId);
 if (previous) {
  need(previous.signature === signature, '이미 보낸 응답을 확인해 주세요.', 409);
  return {saved: true};
 }
 need(note?.text && note.revision === input.feedbackRevision, '선생님 답장이 바뀌었어요. 새 답장을 읽어 주세요.');
 need(!responses.some(r => r.feedbackRevision === note.revision), '이 답장에 이미 생각을 남겼어요.');
 const text = input.text.trim(), quote = input.quote;
 need(!quote || containsQuote(note.exchange, quote), '그때 대화에 나온 구절을 골라 주세요.', 400);
 need(input.keep ? !text && !quote : text || quote, '남길 구절이나 생각을 골라 주세요.', 400);
 const response = {requestId: input.requestId, signature, feedbackRevision: note.revision, writingRevision: note.writingRevision,
  question: note.text, quote, text, keep: input.keep, updatedAt: store.clock()};
 const next = {...c, feedback: {...c.feedback, [key]: {...note, responses: [...responses, response]}}};
 store.commitClassrooms(store.rooms, {...store.classrooms, [c.code]: next});
 return {saved: true};
}
function appendFeedbackContext(lines, note) {
 if (note?.text && note.exchange) {
  lines.push('함께 다시 본 대목 · ' + note.exchange.title);
  for (const line of note.exchange.lines) lines.push(line.speaker + ' · ' + line.text);
 }

 for (const response of note?.responses || []) {
  if (response.question && response.feedbackRevision !== note.revision) lines.push('선생님 답장 · ' + response.question);
  if (response.quote) lines.push('다시 짚은 구절 · ' + response.quote);
  if (response.text) lines.push('덧붙인 생각 · ' + response.text);
  if (response.keep) lines.push('처음 생각을 그대로 둠');
 }
}
export function deleteTeacherWriting(store, code, token, input) {
 fields(input, ['requestId']); requestId(input.requestId); const c = teacher(store, code, token);
 need(c.closed, '수업을 마친 뒤 수집 글을 지울 수 있어요.');
 const next = { ...c, writings: {}, writingReceipts: {}, observations: {}, readingSupport: {}, feedback: {}, feedbackReceipts: {}, writingDeleted: true };
 const rooms = c.writingVersion === ensembleWritingVersion ? structuredClone(store.rooms) : store.rooms;
 if (c.writingVersion === ensembleWritingVersion) for (const id of c.groups) for (const world of rooms[id]?.worlds || []) { world.reflections = {}; for (const event of world.events) delete event.speech; }
 store.commitClassrooms(rooms, { ...store.classrooms, [code]: next }); return { deleted: true };
}

// A readable copy for the teacher. Original passages come from the server's own edition data, never from
// what a device sent. It is a reading aid: no score and no judgement of literary achievement.
const relation = { modern: '원작 대사·서술의 현대어 옮김', adapted: '원작 사건을 바탕으로 한 각색', new: '원작에 없는 새 전개' };
const when = ms => new Date(ms).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
const indent = (text, pad = '   ') => String(text).split('\n').map(line => pad + line).join('\n');
export function teacherWritingText(store, code, token) {
 const c = teacher(store, code, token);
 return flagTestText(writingText(store, c), lessonRooms(store, c));
}
function appendReadingSupport(lines,c,aid) {
   if (aid) {
    const guide = teacherGuide(c);
    for (const flag of Object.values(aid.flags ?? {})) lines.push('교사 확인 · ' + guide.scenes[flag.scene] + ' · ' + flag.status, flag.reason);
    if (aid.first) lines.push(guide.title, guide.question, guide.options[aid.first.choice], guide.discussion, aid.first.text);
    if (aid.latest) lines.push('다시 확인',guide.options[aid.latest.choice],aid.latest.text);
    for (const task of aid.tasks ?? []) {
     const kind={initial:'원작 첫 설명',guided:'도움받아 다시 읽기',baseline:'혼자 읽은 첫 글',fresh:'혼자 읽은 새 글'}[task.mode];
     lines.push(guide.prompts[task.goal][0],kind+' ('+task.id+')',task.passage ?? (task.mode==='fresh' ? guide.fresh : guide.title),task.prompt);
     if (task.previous) lines.push('이어지는 질문 · '+task.previous);
     if (task.before) {
      const prior=aid.tasks.find(t=>t.id===task.sourceId);
      lines.push('첫 설명',...(prior?.answer ? [prior.prompt,prior.answer.quote] : []),task.before);
     }
     if (task.answer) lines.push(task.answer.quote,task.answer.text,task.review ?? '검토 전');
    }
   }
}
function appendSharedSupport(lines,store,c) {
 if (sharedDialogue(c)) for (const r of sharedSupportRows(store,c)) {
  if (!Object.keys(r.aid).length) continue;
  lines.push('', r.group+'모둠 '+r.nickname+' · 읽기 지원');
  appendReadingSupport(lines,c,r.aid);
 }
}
function writingText(store, c) {
 if (c.writingVersion === readingWritingVersion) {
  const file=readingWritingText(c, Object.values(c.writings || {}).map(r => withFeedback(c, r)), groupParticipation(store, c));
  const lines=[];
  appendSharedSupport(lines,store,c);
  if (lines.length) file.text+=lines.join('\n')+'\n';
  return file;
 }
 if (c.writingVersion === ensembleWritingVersion) {
  const records = c.writingDeleted ? [] : ensembleWritingRecords(store, c);
  const lines = [`${getEpisode(c.episode).title} · 역할 분담 활동`, `수업 코드 ${c.code}`, c.writingDeleted ? '서버 수집 글을 삭제했습니다.' : '학생이 전한 대사와 짝에게 전하지 않은 메모, 제출한 감상입니다.'];
  for (const r of records) {
   lines.push('', `${r.group}모둠 ${r.pair}쌍 · ${r.nickname} · ${r.role}`);
   const aid = c.readingSupport?.[r.round + ':' + r.participant];
   appendReadingSupport(lines,c,aid);
   for (const note of r.privateNotes) lines.push(`[짝에게 전하지 않은 메모 · ${note.meaning}]`, note.text);
   for (const speech of r.speeches) lines.push(`[${speech.meaning}]`, speech.text);
   for (const reflection of r.reflections) {
    if (reflection.kind === 'choice') {
     lines.push(`[${reflection.title}] 내 선택을 돌아본 감상`, reflection.choiceLabel, reflection.text);
     if (reflection.quote) lines.push('체험에서 짚은 구절 · ' + reflection.quote);
     if (reflection.reasonMode) lines.push(reflection.reasonMode === 'picked' ? '예시 문장을 고름' : reflection.reasonMode === 'quoted' ? '체험에서 읽은 구절을 짚음' : '자기 말로 씀');
     if (reflection.source) lines.push('나중에 짚은 원작 대목 · ' + reflection.source.title, reflection.source.text);
     if (reflection.additionText) lines.push('다시 읽고 든 생각', reflection.additionText);
     continue;
    }
    if (!reflection.meaning) { lines.push(`[${reflection.title}]`, reflection.text, '함께 읽은 원작 요약', reflection.source.text); continue; }
    lines.push(`[${reflection.title}]`, ...(reflection.lens ? [`행동을 고른 까닭 · ${reflection.lens}`] : []), `짚은 말 · ${reflection.source.label}`, reflection.source.text, '이 말에서 알 수 있는 것', reflection.meaning, '그래서 이 인물을 어떻게 생각하나요', reflection.text);
    if (reflection.extra) lines.push(reflection.extra.kind === 'author' ? '더 생각해 보기 · 작가의 뜻' : '더 생각해 보기 · 내 삶과 견주기', reflection.extra.text);
   }
   const note = c.feedback?.[`${r.round}:${r.participant}`];
   if (note?.text) lines.push('[선생님 답장]', note.text);
   appendFeedbackContext(lines, note);
  }
  return {filename:`수업-${c.code}-학생글.txt`, text:lines.join('\n')+'\n'};
 }
 const definition = dialogueDefinitionFor(store.rooms[c.groups[0]] || c), work = definition.work, episode = getEpisode(c.episode);
 const label = id => work.nodes[work.start].choices.find(x => x.id === id)?.label || '고르지 않음';
 const passage = id => { const reading = work.readings.find(r => (r.id || r.passage) === id); if (!reading) return null; const p = episode.passages.find(x => x.id === reading.passage) || {}; return { ...p, ...reading }; };
 const rooms = new Map(c.groups.map(roomCode => [roomCode, store.rooms[roomCode]]).filter(([, room]) => room).map(([, room]) => [room.group, room]));
 const lines = [`${episode.title} · ${work.roleName} · 학생이 제출한 글`, `수업 코드 ${c.code} · 내려받은 때 ${when(store.clock())} · 서버 보관 종료 ${when(c.retentionUntil)}`,
  '이 문서는 학생이 직접 제출한 글을 읽기 위한 자료예요. 점수나 문학 성취 판정이 아니에요.',
  `대목 글은 서버의 작품 판본(${definition.digest.split('#')[0]}) 자료에서 가져왔고, 원작 옮김인지 원작 요약인지 대목마다 표시했어요. 출처: ${episode.source?.title || episode.title}${episode.source?.edition ? ` · ${episode.source.edition}` : ''}`,
  '‘들은 대답’은 학생이 고른 뜻에 따라 프로그램이 정한 반응이에요. 학생이 쓴 문장을 해석해 바꾼 반응이 아니에요.'];
 const groups = groupParticipation(store, c);
 if (groups) {
  lines.push('', '[모둠 참여 인원 · 서버 기록]', '기본은 4명이에요. 3명 시작은 선생님이 정한 경우에만 있어요. 빠진 학생 대신 프로그램이 고른 것은 없어요.');
  for (const g of groups) lines.push(`- ${g.group}모둠 · ${!g.started ? '시작하지 않음' : `${g.startedWith?.count ?? '?'}명으로 시작${g.startedWith?.decision === 'teacher-three' ? '(선생님이 3명으로 시작)' : ''}`}${g.excluded.length ? ` · 빠짐 ${g.excluded.map(x => `${x.nickname}(${stageNames[x.stage] || x.stage} 단계에서, ${when(x.at)})`).join(', ')}` : ''}`);
 }
 if (c.writingDeleted) return { filename: `수업-${c.code}-학생글.txt`, text: [...lines, '', '서버에 모은 글은 선생님이 지웠어요.'].join('\n') };
 appendSharedSupport(lines,store,c);
 const records = Object.values(c.writings || {}).sort((a, b) => a.group - b.group || a.nickname.localeCompare(b.nickname, 'ko'));
 if (!records.length) lines.push('', '아직 제출된 글이 없어요.');
 for (const r of records) {
  const room = rooms.get(r.group), same = r.script === definition.digest;
  const path = room && room.round === r.round ? replayDialogue(room.dialogue?.[r.participant]?.actions || [], undefined, definition).state.history : [];
  const actions = room && room.round === r.round ? room.dialogue?.[r.participant]?.actions || [] : [];
  const written = new Map(r.speeches.map(v => [v.requestId, v]));
  lines.push('', '='.repeat(40), `${r.group}모둠 · ${r.nickname}`, `처음 고른 행동: ${label(r.first)} · 다시 고른 행동: ${label(r.final)}`,
   `제출 ${r.revision}회 · 마지막 제출 ${when(r.submittedAt)}${room ? ` · 활동 ${room.acks?.done?.[r.participant] ? '마침' : isExcluded(room, r.participant) ? '이번 활동에서 빠짐' : room.phase === 'closed' ? '마치기 전에 수업 종료' : '진행 중'}` : ''}${same ? '' : ' · 제출 당시 판본이 지금 판본과 달라요'}`,
   ...(() => { const part = recordParticipation(store, c, r); return part ? [`참여: ${part.status === 'excluded' ? `${stageNames[part.stage] || part.stage} 단계에서 이번 활동에서 빠짐 (${when(part.at)}). 그 뒤 단계의 글은 없어요.` : '이번 활동 참여자 (빠지지 않음)'}`] : []; })(),
   '', '[내가 한 말과 들은 대답]');
  const steps = path.length ? path.map((h, i) => ({ h, speech: written.get(actions[i]?.requestId) })) : r.speeches.map(v => ({ h: { gist: v.meaning, speaker: v.speaker, response: v.response, origin: v.origin }, speech: v }));
  if (!steps.length) lines.push('   아직 고른 말이 없어요.');
  steps.forEach(({ h, speech }, i) => lines.push(`${i + 1}. 고른 뜻: ${h.gist}`, speech ? `   직접 쓴 말: ${speech.text}` : '   직접 쓴 말: 제출하지 않음 (고른 뜻만 전함)', `   들은 대답 · ${work.speakers?.[h.speaker] || h.speaker} · ${relation[h.origin?.kind] || '체험을 위해 새로 만든 대답'}: ${h.response}`));
  lines.push('', '[원작 대목과 감상]');
  for (const reading of work.readings) {
   const id = reading.id || reading.passage, p = passage(id), mine = r.reflections.find(v => v.passage === id);
   lines.push(`- ${p.title} · ${p.readingLabel || '원작 대목'}`, indent(p.reading || p.quote || '이 판본 자료에 대목 글이 없어요.'), indent(`감상: ${!mine ? '제출하지 않음' : mine.text ? mine.text : '비워서 제출함'}`));
   if (mine?.discussionReason) lines.push(indent(`토의 뒤 판단한 까닭: ${mine.discussionReason}`));
   if (mine?.discussionChange) lines.push(indent(`토의 뒤 내 생각: ${discussionChanges[mine.discussionChange]}`));
   if (mine?.mark) lines.push(indent(`표시한 말: ${mine.mark.text}`));
   if (mine?.change) lines.push(indent(`읽고 난 내 생각: ${thoughtChanges[mine.change]}`));
   if (mine?.lens) lines.push(indent(`처음 행동을 고른 까닭: ${choiceLenses[mine.lens]}`));
   if (mine?.meaning) lines.push(indent(`짚은 말에서 알 수 있는 것: ${mine.meaning}`));
   if (mine?.extra) lines.push(indent(`${mine.extra.kind === 'author' ? '더 생각해 보기 · 작가의 뜻' : '더 생각해 보기 · 내 삶과 견주기'}: ${mine.extra.text}`));
  }
  const teacherNote = c.feedback?.[`${r.round}:${r.participant}`];
  if (teacherNote?.text) lines.push('', `[교사 피드백 · ${teacherNote.writingRevision}회째 제출 글에 대한 의견]`, teacherNote.text);
  appendFeedbackContext(lines, teacherNote);
  if (r.history?.length) {
   lines.push('', '[앞서 제출한 글 · 고친 과정]');
   for (const h of r.history) {
    lines.push(`- ${h.revision}회째 제출 · ${when(h.submittedAt)}`);
    for (const v of h.reflections) lines.push(indent(`${passage(v.passage)?.title || v.passage}: ${v.text || '비워서 제출함'}`), ...(v.mark ? [indent(`표시한 말: ${v.mark.text}`)] : []), ...(v.change ? [indent(`원작을 읽고: ${thoughtChanges[v.change]}`)] : []), ...(v.discussionChange ? [indent(`토의 뒤: ${discussionChanges[v.discussionChange]}`)] : []), ...(v.discussionReason ? [indent(`토의 뒤 판단한 까닭: ${v.discussionReason}`)] : []));
    for (const v of h.speeches) lines.push(indent(`직접 쓴 말: ${v.text}`));
   }
  }
 }
 return { filename: `수업-${c.code}-학생글.txt`, text: lines.join('\n') + '\n' };
}
