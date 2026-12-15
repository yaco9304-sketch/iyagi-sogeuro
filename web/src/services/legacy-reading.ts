import { CharacterExperience } from '../../dist/character-experience.js';
import { TokkiExperience } from '../../dist/tokki-experience.js';
import { characterMoment } from '../../dist/character-experience-engine.js';
import { comparisonFor } from '../../dist/tokki-experience-engine.js';
import { readingSupport, readingMark, markedConversationLine, passageVocabulary, displayReadingText } from '../../dist/reading-support.js';
import { retryComparisonFor } from '../../dist/tokki-retry-comparison.js';
import { characterRetrySituation, rabbitRetrySituation } from '../../dist/retry-situation.js';
import { branchBasisFor } from '../../dist/branch-basis.js';
import { getEpisode } from '../../dist/episode-registry.js';
import { introduction, sceneArt, sharedClaimHelp } from '../../dist/tokki-experience-data-v5.js';
import { editorialData, editorialText } from '../../dist/editorial-copy.js';
import { rolePaths } from '../../dist/role-paths.js';
import { workReadingRoutes } from '../../dist/work-reading-route.js';
import { array, object, text, numeric } from '../contracts/common.ts';
import { art, heard } from '../contracts/legacy.ts';
import type { LegacyOwner } from './legacy-scene-store.ts';

const copy = (v: unknown) => text(editorialText(text(v ?? '')));
export const topicOf = (value: unknown) => { const p = object(value); return text(p.topicId ?? p.id); };
export function topicKey(owner: LegacyOwner): string { return owner instanceof CharacterExperience ? text(object(owner.passage()).id) : text(owner.topic); }
export function sourcePage(owner: LegacyOwner, original: boolean) {
  if (owner instanceof CharacterExperience) {
    const p = object(owner.passage(original ? owner.originalIndex : owner.topic)), page = numeric(owner.sourcePage), pages = Array.isArray(p.pages) ? array(p.pages, value => array(value, object)) : null;
    const context = !pages || page === 0 || !original && !owner.readThrough?.has(text(p.id)) ? copy(p.context) : '';
    const blocks = pages?.[page] ?? [{ kind: 'speech', text: p.reading }];
    return { title: text(p.title), label: copy(p.readingLabel), location: copy(p.location), time: copy(p.time), context, after: '', page, position: page, pageCount: pages?.length ?? 1,
      blocks: blocks.map((b, index) => ({ index, kind: text(b.kind ?? 'narration'), text: copy(b.text), speaker: b.speaker == null ? null : text(b.speaker), markable: Boolean(pages && ['speech', 'narration'].includes(text(b.kind))) })),
      vocabulary: array(passageVocabulary([context, ...blocks.map(b => b.text)].join(' ')), value => { const v = object(value); return { word: text(v.word), meaning: text(v.meaning) }; }),
      summary: '', gap: p.passage === 'prince-useful' && text(p.location).includes('생략'), art: null };
  }
  const page = original ? owner.originalIndex : owner.sourcePage, all = array(owner.originalPages, object), p = object(all[page]), group = all.flatMap((entry,index) => topicOf(entry) === topicOf(p) ? [index] : []);
  return { title: text(p.title), label: p.passage ? '원작 대목 · 현대어' : '원작 줄거리', location: text(p.location), time: '', context: copy(original ? p.before : p.compareBefore ?? p.before), after: original ? copy(p.after) : '', page, position: group.indexOf(page), pageCount: group.length,
    blocks: array(owner.sourceBlocks(p), value => { const b = object(value); return { index: 0, kind: text(b.kind ?? 'narration'), text: copy(b.text), speaker: b.speaker == null ? null : text(b.speaker), markable: Boolean(p.passage && b.kind !== 'omission') }; }).map((b,index) => ({ ...b, index })),
    vocabulary: [], gap: false, art: original ? art(object(sceneArt)[text(p.art ?? p.id)]) : null,
    summary: !owner.sourceBlocks(p).length ? copy(p.text) : '' };
}
export type SourcePage = ReturnType<typeof sourcePage>;
export function history(owner: LegacyOwner, attempt: unknown = owner.attempt) {
  const speakers = owner instanceof CharacterExperience ? object(owner.work.speakers) : { king: '용왕', turtle: '자라' };
  return array(object(object(attempt).state).history, value => {
    const h = heard(editorialData(value)), speaker = text(speakers[h.speaker]);
    return { ...h, speaker, hasPartner: Boolean(speaker) && h.speaker !== 'observation' };
  });
}
function mark(value: unknown) {
  if (value == null) return null;
  const m = object(value);
  const label = text(m.label), content = copy(m.text);
  if (m.turn !== undefined) { const part = text(m.part); if (part !== 'said' && part !== 'heard') throw new Error('짚은 말의 위치를 확인해 주세요.'); return { kind: 'conversation', label, text: content, turn: numeric(m.turn), part } satisfies { kind: 'conversation'; label: string; text: string; turn: number; part: 'said' | 'heard' }; }
  return { kind: 'source', label, text: content, page: numeric(m.page), block: numeric(m.block) } satisfies { kind: 'source'; label: string; text: string; page: number; block: number };
}
function retry(owner: LegacyOwner) {
  const old = array(owner.completed, object).find(p => object(p.attempt).id === owner.attempt.parentId)?.attempt;
  if (owner instanceof TokkiExperience && owner.topic !== 'claim') return null;
  const pair = retryComparisonFor(owner.attempt, old); if (!pair) return null;
  const situation = owner instanceof CharacterExperience ? characterRetrySituation(owner.work, owner.attempt, old) : rabbitRetrySituation(owner.attempt, old);
  const next = (value: unknown) => { if (value == null) return null; const s = object(value); return { text: copy(s.text), choices: array(s.choices, text) }; };
  return { kind: text(pair.kind), before: history(owner, { state: { history: [pair.before] } })[0], after: history(owner, { state: { history: [pair.after] } })[0], context: situation ? copy(situation.context) : '', prior: situation?.prior ? text(situation.prior) : '', left: next(situation?.left), right: next(situation?.right), sameScene: situation?.left.text === situation?.right.text, sameChoices: JSON.stringify(situation?.left.choices) === JSON.stringify(situation?.right.choices) };
}
export function sources(owner: LegacyOwner) {
  const episode = object(getEpisode(owner instanceof CharacterExperience ? owner.work.episode : 'palace-draft-v4')), src = object(episode.source), work = owner instanceof CharacterExperience ? object(owner.work) : null;
  const basis = owner instanceof CharacterExperience ? branchBasisFor(owner.work, owner.attempt) : null;
  const grounded = basis && basis.status !== 'stale' ? object(basis) : null, basisData = grounded ? object(grounded.basis) : null;
  return {
    title: text(src.title), edition: text(src.edition), url: text(src.url), rights: copy(work?.sourceNote ?? src.rightsNote),
    passages: owner instanceof CharacterExperience ? Array.from({ length: owner.work.readings.length }, (_, i) => { const p = object(owner.passage(i)); return { title: text(p.title), location: text(p.location), label: copy(p.readingLabel) }; }) : array(owner.originalPages, value => { const p = object(value); return { title: text(p.title), location: text(p.location), label: p.passage ? '원작 대목 · 현대어 풀이' : '직접 인용이 아닌 요약' }; }),
    explanation: owner instanceof CharacterExperience ? copy(work?.sourceExplanation ?? (work?.textOrigins ? '처음 문장과 질문은 원작의 상황을 바탕으로 바꾸었어요. 대답의 바탕에서 원작을 바꾼 말과 새로 만든 말을 구별할 수 있어요. 장면 안내와 마무리는 체험을 위해 쓴 글이에요.' : '선택한 말과 상대의 대답은 체험을 위해 새로 만든 전개예요.')) : '병풍 밖 대화, 다른 약을 찾는 길, 앞말의 충돌을 짚는 반응은 새로 만든 전개예요. 용왕이 증거를 묻고 육지로 보내는 대답은 원작에서 가져와 바꾸었어요. 각 대답의 바탕에서 구별할 수 있어요.',
    origins: [...(owner instanceof CharacterExperience && owner.work.nodes[owner.work.start].line?.origin ? history(owner, { state: { history: [{ ...owner.work.nodes[owner.work.start].line, speech: '', response: owner.work.nodes[owner.work.start].line.text }] } }) : []), ...history(owner)].filter(h => h.origin), basisStale: basis?.status === 'stale',
    basis: grounded && basisData ? { entries: array(grounded.entries, value => { const e = object(value); return { id: text(e.id), change: copy(e.change), anchors: array(e.anchors, id => copy(object(object(basisData.anchors)[text(id)]).fact)), reason: copy(e.reason), preserve: copy(e.preserve), limit: copy(e.limit), question: copy(e.question) }; }), ending: grounded.ending ? { reason: copy(object(grounded.ending).reason), limit: copy(object(grounded.ending).limit) } : null, principles: array(basisData.principles, value => { const p = object(value); return { url: text(p.url), label: text(p.label) }; }) } : null,
  };
}
export function reflection(owner: LegacyOwner) {
  const rabbit = owner instanceof TokkiExperience, p = rabbit ? object(array(owner.originalPages, object).find(page => page.id === owner.topic)) : object(owner.passage()), key = topicKey(owner);
  const annotation = object(object(owner.annotations)[key] ?? {}), rawMoment = rabbit ? comparisonFor(owner.attempt, owner.topic) : characterMoment(owner.work, owner.attempt, key);
  const moment = rawMoment && (rawMoment.speech || rawMoment.source === 'unknown') && rawMoment.response ? history(owner, { state: { history: [rawMoment] } })[0] ?? null : null;
  const h = array(owner.attempt.state.history, object), focusIndex = h.findIndex(item => item.action === rawMoment?.action && item.speech === rawMoment?.speech);
  const turns = rabbit ? h.map((_, i) => i).slice(-2) : [...new Set([focusIndex, h.length - 1])].filter(i => i >= 0);
  const lines = turns.flatMap(turn => ['said', 'heard'].map(part => ({ turn, part })));
  const help = rabbit ? { character: '용궁의 토끼는 용왕의 의심과 자라의 반박을 들어요. 자라가 나중에 육지에서 할 말은 이때 듣지 않았어요.', reader: '독자는 뒤의 육지에서 “요술인 줄 몰랐더냐?”라는 말과, 자라가 토끼의 웃음을 잘못 알아들은 서술까지 읽어요.' } : readingSupport(owner.work, owner.attempt, p);
  return {
    kind: 'reflection', key, title: copy(rabbit ? owner.readingQuestion(p) : owner.readingQuestion()), source: sourcePage(owner, false),
    topics: rabbit ? array(owner.originalPages, object).filter(p => topicOf(p) === p.id).map(p => ({ id: text(p.id), title: p.id === 'doubt' ? '용왕의 말' : p.id === 'claim' ? '토끼의 장담' : '육지에서 한 행동' })) : Array.from({ length: owner.work.readings.length }, (_, i) => ({ id: String(i), title: text(object(owner.passage(i)).title) })),
    topic: rabbit ? text(owner.topic) : String(owner.topic), extraReadingsLabel: rabbit ? '' : text(owner.work.extraReadingsLabel ?? '원작의 다른 대목도 읽기'), response: text(object(owner.responses)[key] ?? ''), change: typeof annotation.change === 'string' ? annotation.change : null,
    marked: mark(owner.selectedReadingMark()), markNotice: copy(owner.markNotice), legend: copy(owner.reflectionLegend()),
    memory: annotation.memory == null ? null : (() => { const m = object(annotation.memory); return { turn: numeric(m.turn), text: text(m.text), saved: m.saved === true }; })(),
    moment, momentContext: copy(rawMoment?.context), momentLabel: copy(rawMoment?.label ?? '내 체험에서 · 가상'), meaning: copy(rawMoment?.gist),
    help: help ? { character: copy(help.character), reader: copy(help.reader) } : null,
    travellingWords: !rabbit && owner.work.episode === 'emperor-clothes-v1' && /parade|voice|parent|child/.test(text(p.passage)),
    supportLines: lines.flatMap(m => { const line = rabbit ? markedConversationLine({ speakers: { king: '용왕', turtle: '자라' } }, owner.attempt, m) : readingMark(owner.work, owner.attempt, p, m); return line ? [{ ...m, text: copy(line.text) }] : []; }),
    hint: rabbit ? copy(displayReadingText(p.id === 'claim' && ['claim', 'persist'].includes(rawMoment?.action) ? sharedClaimHelp : p.help)) : copy(displayReadingText(object(array(owner.work.readings, object)[owner.topic]).help)),
    rereadLabel: rabbit ? '장면 앞뒤 다시 읽기' : text(owner.rereadLabel(p)), retry: retry(owner), history: history(owner),
    retries: array(owner.attempt.state.history, value => text(object(value).speech)), sources: sources(owner), readingRoute: readingRoute(owner),
    past: array(owner.completed, value => { const c = object(value); return { id: text(object(c.attempt).id), history: history(owner, c.attempt), responses: Object.values(object(c.responses)).filter(v => typeof v === 'string' && v.trim()).map(text) }; }),
  } satisfies { kind: 'reflection' } & Record<string, unknown>;
}
export type Reflection = ReturnType<typeof reflection>;
export function original(owner: LegacyOwner) {
  const source = sourcePage(owner, true), count = owner instanceof CharacterExperience ? source.pageCount : owner.originalPages.length, position = owner instanceof CharacterExperience ? owner.sourcePage : owner.originalIndex;
  return { kind: 'original', source, position: numeric(position), count: numeric(count), last: position >= count - 1, returning: owner.readReturn === 'finish', marked: owner instanceof TokkiExperience && owner.marked === topicOf(owner.originalPages[owner.originalIndex]) } satisfies { kind: 'original' } & Record<string, unknown>;
}
export function cover() { return { kind: 'cover', title: copy(displayReadingText(introduction.title)), paragraphs: array(introduction.paragraphs, p => copy(displayReadingText(p))), rule: copy(displayReadingText(introduction.rule)), art: art(sceneArt.journey) } satisfies { kind: 'cover' } & Record<string, unknown>; }
export function afterRoles(owner: LegacyOwner) {
  const workId = owner instanceof CharacterExperience ? owner.work.episode : 'palace-draft-v4', role = owner instanceof CharacterExperience ? owner.work.role : 'rabbit', episode = object(getEpisode(workId)), plan = object(object(rolePaths)[workId]);
  const names = new Map(array(episode.roles, value => { const r = object(value); return [text(r.id), text(r.name)]; }).map(pair => [text(pair[0]), text(pair[1])]));
  return { workId: text(workId), activities: [text(plan.main), ...array(plan.contrast, text)].filter(r => r !== role).map(id => ({ id, name: names.get(id) ?? id, href: id === 'rabbit' ? '#tokki-experience' : `#character-experience:${workId}/${id}` })), readings: array(plan.reading, text).map(id => ({ id, name: names.get(id) ?? id })) };
}
export function readingRoute(owner: LegacyOwner) { const id = owner instanceof CharacterExperience ? owner.work.episode : 'palace-draft-v4', r = object(object(workReadingRoutes)[id]); return { next: text(r.next), book: text(r.book), bookNote: text(r.bookNote), sourceNote: text(r.sourceNote), url: text(r.url), sourceLabel: text(r.sourceLabel) }; }
