// Research inventory only. Reading this file never writes application or student data.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { episodes, getEpisode } from '../web/dist/episode-registry.js';
import { characterWorkFor } from '../web/dist/character-experience-data.js';
import { characterScript } from '../web/dist/character-script.js';
import { contentDigest } from '../web/dist/content-digest.js';
import { dialogueDefinitions, dialogueDefinitionFor } from '../web/dist/dialogue-activity.js';
import * as courtEditions from '../web/dist/tokki-court-class.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'output/development/passage-selection-rationale-2026-11-09');
const exists = async path => { try { await access(path); return true; } catch { return false; } };
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);
const annotations = JSON.parse(await readFile(resolve(output, 'selection-annotations.json'), 'utf8'));
const records = new Map();
const routes = [];
const app = await readFile(resolve(root, 'web/dist/tokki-experience.js'), 'utf8');
const modulePath = app.match(/import\s+\*\s+as\s+tokkiData\s+from\s+['"](.+?)['"]/u)?.[1];
if (!modulePath) throw Error('Cannot identify the actual tokkiData import; update inventory against the current entry module.');
const tokkiCurrent = await import(pathToFileURL(resolve(root, 'web/dist', modulePath)));

function add(episodeId, reading, route) {
  const episode = getEpisode(episodeId);
  const passage = episode.passages.find(p => p.id === reading.passage);
  const shown = { ...passage, ...reading, title: reading.title || passage?.title, context: reading.context || passage?.context };
  const id = shown.id || shown.passage;
  if (!id) throw Error(`Reading without id: ${route.id}`);
  const displayed = {
    title: shown.title ?? null, label: shown.readingLabel ?? null,
    context: shown.context ?? null, location: shown.location ?? passage?.location ?? null,
    time: shown.time ?? null, pages: shown.pages ?? null, blocks: shown.blocks ?? null,
    reading: shown.reading ?? shown.text ?? null, before: shown.before ?? null, after: shown.after ?? null,
    compare_before: shown.compareBefore ?? null, topic_id: shown.topicId ?? null,
    question: shown.question ?? null, help: shown.help ?? null,
  };
  const key = `${episodeId}/${id}/${hash(displayed)}`;
  if (!records.has(key)) {
    const supplied = annotations.readings[`${episodeId}/${id}`] || [];
    const candidates = Array.isArray(supplied) ? supplied : [supplied];
    const review = candidates.find(value =>
      (value.when_pages === undefined || value.when_pages === (displayed.pages?.length || 0)) &&
      (!value.when_contains || JSON.stringify(displayed).includes(value.when_contains))) || {};
    records.set(key, {
      key, episode: episodeId, work_title: episode.title, passage_id: id,
      source: { ...episode.source }, displayed,
      source_anchor: { quote: shown.quote ?? null, quote_label: shown.quoteLabel ?? null, scan_page: shown.scanPage ?? null, location: shown.location ?? null },
      criteria_ids: review.criteria_ids || [],
      selection_reason: review.selection_reason || null,
      context_limit: review.context_limit || null,
      interpretation_action: review.interpretation_action || null,
      decision: review.decision || '미판정',
      collation_status: review.collation_status || '코드 목록만',
      reading_confidence: review.reading_confidence || '미확인',
      evidence_paths: review.evidence_paths || [],
      review_scope: review.review_scope || 'This output inventories code; it does not establish source fidelity or actual UI exposure.',
      routes: [],
    });
  }
  const refs = records.get(key).routes;
  if (!refs.some(r => r.id === route.id)) refs.push(route);
  return key;
}

function collectWork(work, route) {
  return work.readings.map(reading => add(work.episode, reading, route));
}

function collectTokki(data, route) {
  return data.originalPages.map(page => add('palace-draft-v4', {
    ...page.passage,
    ...page, passage: page.passage?.id || `tokki-summary-${page.id}`,
    id: page.passage?.id || `tokki-summary-${page.id}`,
    readingLabel: page.passage ? (page.passage.readingLabel || '현대어 옮김 · 개별 표기 확인') : '제작진 줄거리 요약',
    context: page.before,
    reading: page.text,
  }, route));
}

for (const episode of episodes) for (const role of episode.roles) {
  const work = characterWorkFor(episode.id, role.id);
  const route = { id: `solo/${episode.id}/${role.id}`, kind: 'current solo role', episode: episode.id, role: role.id, role_name: role.name };
  let keys;
  if (work) { route.manuscript = work.version; keys = collectWork(work, route); }
  else if (episode.id === 'palace-draft-v4' && role.id === 'rabbit') {
    route.manuscript = tokkiCurrent.version;
    route.reading_edition = tokkiCurrent.originalReadingEdition || null;
    route.module = `web/dist/${modulePath.replace(/^\.\//u, '')}`;
    keys = collectTokki(tokkiCurrent, route);
  } else {
    // These roles use the episode UI, not characterWorkFor. Do not infer exact binding from sceneId.
    route.kind = 'legacy episode role; exact exposure needs UI/source tracing';
    route.manuscript = episode.id;
    route.binding_verified = false;
    keys = episode.passages.map(p => add(episode.id, { ...p, passage: p.id }, route));
  }
  routes.push({ ...route, reading_keys: keys });
}

for (const definition of Object.values(dialogueDefinitions)) {
  const work = definition.work;
  const route = { id: `class/${definition.activityVersion}`, kind: 'registered classroom edition; may be legacy', episode: work.episode, role: work.role, manuscript: work.version, activity_version: definition.activityVersion, digest: definition.digest };
  routes.push({ ...route, reading_keys: collectWork(work, route) });
}

// Saved rooms may pin a registered digest variant without making it a new-room option.
for (const work of Object.values(courtEditions).filter(value => Array.isArray(value?.readings))) {
  if (Object.values(dialogueDefinitions).some(definition => definition.work === work)) continue;
  const primary = Object.values(dialogueDefinitions).find(definition => definition.work.version === work.version && definition.episode === work.episode && definition.role === work.role);
  if (!primary) continue;
  const digest = characterScript(work);
  const resolved = dialogueDefinitionFor({ activityVersion: primary.activityVersion, episode: work.episode, sharedRole: work.role, contentDigest: digest });
  if (resolved?.work !== work) throw Error(`Exported saved edition is not resolved by its digest: ${work.version}`);
  const route = { id: `class-saved/${primary.activityVersion}/${digest}`, kind: 'registered saved classroom digest variant; not a new-room option', episode: work.episode, role: work.role, manuscript: work.version, activity_version: primary.activityVersion, digest };
  routes.push({ ...route, reading_keys: collectWork(work, route) });
}

// Pin archived solo reading modules separately even when their content is inherited by the current edition.
for (const file of ['tokki-experience-data.js', 'tokki-experience-data-v5.js', 'tokki-experience-data-v5r2.js', 'tokki-experience-data-v5r2-interim.js']) {
  if (!await exists(resolve(root, 'web/dist', file))) continue;
  const data = await import(pathToFileURL(resolve(root, 'web/dist', file)));
  const route = { id: `solo-reading-module/${file}`, kind: 'available manuscript module; not proof of UI restoration', episode: 'palace-draft-v4', role: 'rabbit', manuscript: data.version, reading_edition: data.originalReadingEdition || null, script: `${data.version}#${contentDigest({ ...data })}`, module: `web/dist/${file}` };
  routes.push({ ...route, reading_keys: collectTokki(data, route) });
}

const criteria = new Set(Object.keys(annotations.criteria));
for (const entry of records.values()) for (const id of entry.criteria_ids) {
  if (!criteria.has(id)) throw Error(`Unknown selection criterion ${id}`);
}
const roleCount = routes.filter(r => r.id.startsWith('solo/')).length;
if (roleCount !== 20) throw Error(`Expected the fixed 20 role catalogue, got ${roleCount}`);
const data = {
  generated_at: new Date().toISOString(), generator: 'tools/selection_inventory.mjs',
  scope: 'Code inventory and explicitly attributed manual source judgments; not a live 20-role UI audit.',
  criteria: annotations.criteria, current_role_count: roleCount,
  all_20_routes_verified: false,
  limits: [
    'Current turtle/minister solo routes use character manuscripts. This generator inventories their readings but does not prove every source passage or every branch in the live UI.',
    'A manuscript may be registered but not selectable for a new class. Classroom selection policy needs separate tracing.',
    'A source judgment for one reading does not validate every variant, virtual branch or student outcome.',
  ],
  routes, records: [...records.values()],
};
await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'selection-records.json'), JSON.stringify(data, null, 2) + '\n');
const cell = value => String(value ?? '미확인').replace(/\|/gu, '\\|').replace(/\n/gu, ' ');
const lines = [
  '# 수록 대목 선정 기록', '',
  '`node tools/selection_inventory.mjs`로 현재 코드의 경로와 대목을 다시 수집한다. 수기 판단은 selection-annotations.json에서 대목 ID로 합친다.', '',
  `현재 역할 ${roleCount}개, 등록·보존 경로 ${routes.length}개, 표시 내용이 구별되는 대목 ${records.size}개. 목록 수집이며 전체 20역할 실행·원전 교감 완료가 아니다.`, '',
  '**all_20_routes_verified: false**. 자라·대신도 현재 새 혼자하기의 인물 대화 원고를 수집한다. 20역할의 첫 체험 화면 확인은 별도 증빙이며, 모든 분기·원작 대목의 교감과 선정 적합성 확인을 뜻하지 않는다. 구판·신판의 내용이 다르면 별도 행으로 남긴다. 코드 목록만인 행에 선정 적합 판정을 부여하지 않는다.', '',
  '[기준과 연구의 관계](selection-criteria.md) · [메인·Cursor 대조](main-decision.md) · [Claude 협의](final-application/claude/design-review.md)', '',
  '| 작품·대목 | 사용 경로/판본 | 원작 위치 | 선정 이유·기준 | 판단·대조 상태 |',
  '|---|---|---|---|---|',
];
for (const entry of records.values()) lines.push(`| ${cell(`${entry.work_title} · ${entry.displayed.title || entry.passage_id}`)} | ${cell(entry.routes.map(r => `${r.role || ''}/${r.manuscript || r.activity_version || r.id}`).join('; '))} | ${cell(entry.displayed.location)} | ${cell(`${entry.selection_reason || '개별 원작 대조 후 판단'} [${entry.criteria_ids.join(', ')}]`)} | ${cell(`${entry.decision} · ${entry.collation_status} · ${entry.reading_confidence}`)} |`);
await writeFile(resolve(output, 'selection-records.md'), lines.join('\n') + '\n');
console.log(`Inventoried ${roleCount} current roles, ${routes.length} routes, ${records.size} distinct reading displays. all_20_routes_verified=false.`);
