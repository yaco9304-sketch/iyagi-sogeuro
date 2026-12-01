import {renderFirstReading} from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { soloRoleBriefing } from '../dist/solo-role-briefing.js';
import { rolePaths } from '../dist/role-paths.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { getEpisode } from '../dist/episode-registry.js';
import { firstReadingFor, newFirstReading } from '../dist/first-reading.js';

test('the teacher enters before learning Changnam’s hidden situation', () => {
  const text = soloRoleBriefing('everlasting-shirt-v1', 'shirt-teacher').lines.join(' ');
  assert.match(text, /왜 웃옷을 벗지 않는지는 아직 듣지 못했다/);
  assert.doesNotMatch(text, /셔츠가 없|사정을 알게|어머니께/);
  const frame = soloRoleBriefing('everlasting-shirt-v1', 'shirt-teacher').frame;
  assert.doesNotMatch(Object.values(frame).join(' '), /어머니께|셔츠가 없|화재|불이 난/);
  assert.match(frame.unknown, /아직 알지 못한다/);
});

test('prince entry keeps the swallow’s travel plan for its actual reply', () => {
  const text = soloRoleBriefing('happy-prince-v1', 'prince-statue').lines.join(' ');
  assert.match(text, /발이 받침대에 붙어/);
  assert.match(text, /루비/);
  assert.doesNotMatch(text, /이집트|따뜻한 나라|떠나려|친구들이/);
  assert.doesNotMatch(Object.values(soloRoleBriefing('happy-prince-v1', 'prince-statue').frame).join(' '), /이집트|떠나려|친구들이/);
});

test('contrasting roles enter at their own source moment', () => {
  const king = soloRoleBriefing('palace-draft-v4', 'king').lines.join(' ');
  assert.match(king, /토끼는 간을 산에 두고 왔다고 한다/);
  assert.doesNotMatch(king, /아직 묻지 않았/);
  const swallow = soloRoleBriefing('happy-prince-v1', 'prince-swallow').lines.join(' ');
  assert.match(swallow, /어젯밤.*루비/);
  assert.match(swallow, /이집트로 떠나려/);
});

test('all exposed solo roles have briefings without changing existing room data', () => {
  let count = 0;
  for (const [id, paths] of Object.entries(rolePaths)) {
    const before = JSON.stringify(getEpisode(id));
    for (const role of [paths.main, ...paths.contrast]) {
      const shared = roleActivityInfo(id, role, { shared: true });
      const briefing = soloRoleBriefing(id, role);
      assert(briefing?.lines.length && briefing.basis, `${id}/${role}`);
      assert.deepEqual(Object.keys(briefing.frame).sort(), ['constraint','known','purpose','unknown']);
      assert(Object.values(briefing.frame).every(v => typeof v === 'string' && v.trim()));
      assert.deepEqual(roleActivityInfo(id, role, { shared: true }), shared);
      count++;
    }
    assert.equal(JSON.stringify(getEpisode(id)), before);
  }
  assert.equal(count, 11);
  assert.equal(soloRoleBriefing('happy-prince-v1', 'unknown'), null);
});

test('reading ahead does not erase the distinction between reader and character knowledge', () => {
  for (const [work, paths] of Object.entries(rolePaths)) for (const role of [paths.main, ...paths.contrast]) {
    const config = firstReadingFor(work, role);
    if (!config) continue; // The statue uses its own production reading screen.
    const state = newFirstReading(config); state.position = config.pages.length;
    const view = renderFirstReading(config, state);
    assert.match(view, /first-reading-role-boundary/);
    assert(view.includes(soloRoleBriefing(work, role).frame.unknown));
    assert.match(view, /원작에서 미리 읽은 다른 인물의 속마음/);
  }
});

test('briefings show accessible context and escape text without turning it into controls', () => {
  const briefing = {lines:['<img src=x onerror=alert(1)>'],frame:{known:'<button>fake</button>',purpose:'원함',constraint:'제약',unknown:'모름'}};
  const config=firstReadingFor('honggildong-v3','gildong'),state=newFirstReading(config);state.position=config.pages.length;const markup = renderFirstReading(config,state,briefing);
  assert.match(markup, /<dl/); assert.match(markup, /내가 아는 일/);
  assert.doesNotMatch(markup, /이 대목의 출처|aria-haspopup="dialog"|<(?:details|dialog)[^>]*\bopen\b|<img|<button>fake/);
  assert.match(markup, /&lt;img/);
});
