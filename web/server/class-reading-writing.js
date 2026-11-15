import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { RoomError } from './room-store.js';
import { getEpisode, roleFor } from '../dist/episode-registry.js';
import { activityVersion, choiceScene } from '../dist/discussion-engine.js';
import { readingActivity, manuscriptForReading, readingContent } from '../dist/reading-activity.js';
import { readerSequence } from '../dist/literary-reader-state.js';
import { isExcluded } from './class-roster.js';
import { stageNames } from '../dist/class-roster-ui.js';

const manuscript = JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json', import.meta.url), 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');
const need = (ok, message, status = 400) => { if (!ok) throw new RoomError(status, message); };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fields = (value, keys) => need(object(value) && Object.keys(value).every(key => keys.includes(key)), '제출 형식을 확인해 주세요.');

export function readingWritingDefinition(value) {
  const episode = getEpisode(value.episode), role = value.sharedRole || value.role;
  if (!episode || !roleFor(episode, role)) return null;
  if (value.activityVersion === readingActivity && episode.id === 'happy-prince-v1' && role === 'prince-swallow') {
    const data = manuscriptForReading(manuscript, readingActivity);
    return { kind: 'deep', episode, role, data, digest: hash(readingContent(manuscript, readingActivity)) };
  }
  if ((value.activityVersion || activityVersion) !== activityVersion || !choiceScene(episode.id, role)) return null;
  return { kind: 'short', episode, role, digest: hash(JSON.stringify(episode)) };
}

// The client names a page and offsets, never a trusted quotation or source label.
function markedSource(value, state, data, stage) {
  fields(value, ['page', 'start', 'end']);
  const page = data.pages.find(p => p.id === value.page);
  need(page && readerSequence(state).includes(page.id), '실제로 읽을 수 있는 쪽을 골라 주세요.');
  need(!page.id.startsWith('o') || ['original', 'wrap'].includes(stage), '원작 읽기를 연 뒤 대목을 제출해 주세요.', 409);
  const length = page.blocks.reduce((n, block) => n + block.text.length, 0);
  need(Number.isInteger(value.start) && Number.isInteger(value.end) && value.start >= 0 && value.end > value.start && value.end <= length, '표시한 대목의 범위를 확인해 주세요.');
  let offset = 0;
  const blocks = page.blocks.flatMap(block => {
    const start = offset; offset += block.text.length;
    const text = block.text.slice(Math.max(0, value.start - start), Math.min(block.text.length, value.end - start));
    return value.start < offset && value.end > start && text ? [{ kind: block.kind, label: data.labels[block.kind], text }] : [];
  });
  return { page: page.id, start: value.start, end: value.end, title: page.title, blocks };
}

export function normalizeReadingWriting(room, player, input, definition) {
  need(Array.isArray(input.speeches) && input.speeches.length === 0, '이 활동에서는 감상 글만 제출해 주세요.');
  need(object(input.reflections), '제출할 감상을 확인해 주세요.');
  const stage = isExcluded(room, player.id) ? room.excluded[player.id].stage : room.stage;
  need(definition.kind === 'short' ? Boolean(room.submissions[player.id]?.final) : Boolean(room.readers?.[player.id]?.choices.initial), '내 판단을 마친 뒤 제출해 주세요.', 409);
  const reflections = Object.entries(input.reflections).map(([id, value]) => {
    fields(value, definition.kind === 'short' ? ['text', 'interpretation'] : ['text', 'anchor']);
    need(typeof value.text === 'string' && [...value.text].length <= (definition.kind === 'short' ? 2000 : 500), '감상 글 길이를 확인해 주세요.');
    if (definition.kind === 'short') {
      need(['branch', 'compare', 'wrap'].includes(stage) && room.submissions[player.id]?.final, '내 이야기를 읽은 뒤 제출해 주세요.', 409);
      const passage = definition.episode.passages.find(p => p.id === id && !p.readingOnly);
      need(passage, '원작 대목을 확인해 주세요.');
      need(value.interpretation === undefined || passage.interpretations.includes(value.interpretation), '고른 해석을 확인해 주세요.');
      return { passage: id, title: passage.title, text: value.text, ...(value.interpretation !== undefined ? { interpretation: value.interpretation } : {}),
        source: { title: passage.title, label: passage.readingLabel ? `원작 대목 · ${passage.readingLabel}` : '원작 대목', text: passage.reading, location: passage.location } };
    }
    const state = room.readers?.[player.id], prompt = definition.data.reflection.prompts.find(p => `reflection:${p.id}` === id);
    need(state && (id === 'decision' || prompt), '읽기 질문을 확인해 주세요.');
    need(id === 'decision' ? Boolean(state.choices.initial) : ['original', 'wrap'].includes(stage), '해당 활동을 읽은 뒤 제출해 주세요.', 409);
    const source = value.anchor === undefined ? null : markedSource(value.anchor, state, definition.data, stage);
    return { passage: id, title: prompt?.text || '판단할 때 남긴 생각', text: value.text, source };
  });
  return { speeches: [], reflections };
}

export function readingWritingText(store, c, records, participation) {
  const definition = readingWritingDefinition(c), episode = definition.episode;
  const role = roleFor(episode, c.role), label = action => choiceScene(c.episode, c.role)?.choices.find(v => v.id === action)?.label || '고르지 않음';
  const lines = [`${episode.title} · ${role.name} · 학생이 제출한 글`, `수업 코드 ${c.code} · 서버 보관 종료 ${new Date(c.retentionUntil).toISOString()}`,
    '학생이 제출한 글을 읽는 자료입니다. 점수나 문학 성취 판정이 아닙니다.',
    `출처: ${episode.source?.title || episode.title} · ${episode.source?.edition || ''}`,
    '개인 메모는 자동 수집하지 않습니다. 학생이 제출을 선택한 글만 담습니다. 대목과 출처 표지는 서버의 해당 판본에서 확인했습니다.'];
  if (participation) for (const group of participation) lines.push(`${group.group}모둠 · ${group.started ? `${group.startedWith?.count ?? '?'}명으로 시작` : '시작 전'}${group.excluded.length ? ` · 빠짐: ${group.excluded.map(p => `${p.nickname}(${stageNames[p.stage] || p.stage} 단계에서)`).join(', ')}` : ''}`);
  if (c.writingDeleted) lines.push('서버 수집 글은 선생님이 지웠어요.');
  else if (!records.length) lines.push('아직 제출된 글이 없어요.');
  for (const record of records) {
    lines.push('', `${record.group}모둠 · ${record.nickname} · 제출 ${record.revision}회`);
    if (definition.kind === 'deep') {
      const choices = record.readingChoices, data = definition.data;
      const name = (n, id) => data.decisions[n].options.find(o => o.id === id)?.label || '고르지 않음';
      lines.push(`첫 부탁: ${name(0, choices.first)}`, `두 번째 부탁: ${name(1, choices.initial)} → ${name(1, choices.final)}`);
    } else lines.push(`첫 판단: ${label(record.first)} · 다시 판단: ${label(record.final)}`);
    const show = reflections => {
      for (const r of reflections) {
        lines.push(`- ${r.title || r.passage}`, `  감상: ${r.text || '비워서 제출함'}`);
        if (r.interpretation !== undefined) lines.push(`  고른 해석: ${r.interpretation}`);
        if (r.source?.blocks) for (const block of r.source.blocks) lines.push(`  ${r.source.title} · ${block.label}`, block.text);
        else if (r.source) lines.push(`  ${r.source.title} · ${r.source.label}`, r.source.text, `  위치: ${r.source.location}`);
        else lines.push('  학생이 근거 대목을 따로 지정하지 않았어요.');
      }
    };
    show(record.reflections);
    if(record.feedback?.text)lines.push(`교사 피드백 · ${record.feedback.writingRevision}회째 제출 글에 대한 의견`,record.feedback.text);
    for (const earlier of record.history) { lines.push(`앞서 제출한 글 · ${earlier.revision}회`); show(earlier.reflections); }
  }
  return { filename: `수업-${c.code}-학생글.txt`, text: lines.join('\n') + '\n' };
}
