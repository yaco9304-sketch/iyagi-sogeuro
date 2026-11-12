import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createExperience, enterCourt, availableActions, applyAction, outcome } from '../dist/tokki-experience-engine.js';
import { TokkiExperience } from '../dist/tokki-experience.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'IYAGI_QA_OUTPUT must identify the evidence folder');
await mkdir(out, { recursive: true });
const rows = [], ui = new TokkiExperience();
function count(a, page, selected = '', originalIndex = 0) {
  ui.attempt = a; ui.page = page; ui.selected = selected; ui.originalIndex = originalIndex;
  const text = ui.view().replace(/<details\b[\s\S]*?<\/details>/g, '')
    .replace(/<[^>]*>/g, '').replace(/&quot;|&#39;|&amp;|&lt;|&gt;/g, 'x').replace(/\s/g, '');
  return [...text].length;
}
function visit(a, path, counts) {
  if (outcome(a)) {
    const screens = [...counts, count(a, 'ending'), count(a, 'original', '', 0), count(a, 'original', '', 1), count(a, 'original', '', 2), count(a, 'finish')];
    rows.push({ path, outcome: outcome(a).id, totalActions: a.state.history.length, screens: screens.length,
      visibleCharacters: screens.reduce((x,y) => x+y, 0), largestScreenCharacters: Math.max(...screens), perScreenCharacters: screens,
      history: a.state.history, heard: a.state.heard });
    return;
  }
  if (a.state.place === 'foyer') {
    const prepared = a.state.history.length > 0;
    visit(enterCourt(a), [...path, 'enter'], prepared ? counts : [...counts, count(a, 'play')]);
  }
  for (const action of availableActions(a)) {
    const next = applyAction(a, action);
    visit(next, [...path, action], [...counts, count(a, 'play', action)]);
  }
}
const first = createExperience();
visit(first, [], [count(first, 'cover'), count(first, 'opening')]);
const report = {
  version: first.version, generatedAt: new Date().toISOString(), paths: rows.length,
  outcomes: Object.fromEntries(['escort','search','hold'].map(id => [id, rows.filter(r => r.outcome === id).length])),
  mandatoryScreens: { min: Math.min(...rows.map(r => r.screens)), max: Math.max(...rows.map(r => r.screens)) },
  visibleCharacters: { min: Math.min(...rows.map(r => r.visibleCharacters)), max: Math.max(...rows.map(r => r.visibleCharacters)) },
  largestScreenCharacters: Math.max(...rows.map(r => r.largestScreenCharacters)),
  countingScope: '한 정상 경로의 체험 내부 기본 화면·선택한 발화·버튼·표시를 공백 제외 Unicode code point로 합산. 같은 반응을 다음 화면에 다시 보여 주면 중복 집계. 닫힌 details의 설명/summary·공통 내비·선택적으로 쓴 감상·재시도는 제외. 읽기 시간·교육 효과 또는 원작 분량 측정이 아님.',
  checks: { allFiniteWithoutRepeats: rows.every(r => new Set(r.history.map(h => h.action)).size === r.totalActions), allOutcomesReachable: ['escort','search','hold'].every(id => rows.some(r => r.outcome === id)) },
  rows,
};
assert(report.checks.allFiniteWithoutRepeats && report.checks.allOutcomesReachable);
await writeFile(`${out}/paths-and-reading-budget.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, rows: undefined }, null, 2));
