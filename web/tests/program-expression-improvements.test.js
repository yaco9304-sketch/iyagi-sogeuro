import { renderLegacy } from './render-legacy-scene.mjs';
import {renderDeepWriting} from './render-deep-reading.mjs';
import {renderClassDialogue} from './render-class-dialogue.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClassReadingWriting } from '../dist/class-reading-writing.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';
import { readingSupport, displayReadingText, passageVocabulary } from '../dist/reading-support.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { characterScript } from '../dist/character-script.js';
import { getEpisode } from '../dist/episode-registry.js';
import { princeReading, ministerReading, shirtReading } from '../dist/representative-readings.js';

const memory = () => {
  const map = new Map();
  return { getItem: k => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
};

test('신규 1: 정상 마침 경로(실패 전)에서도 제출하지 않고 마치기 선택권을 제공한다', () => {
  const room = {
    snapshot: { writingVersion: readingWritingVersion, classroom: true, code: '123456', instanceId: 'i1', round: 1, me: 'p1', contentDigest: 'd1', paused: false },
    session: { code: '123456', token: 't1' },
    connected: true, busy: false, pending: null,
    async request() { return { revision: 0, record: null }; },
  };
  const rw = new ClassReadingWriting(room, () => memory());
  const toolsHtml = renderDeepWriting(rw);
  assert.match(toolsHtml, /data-class-writing-skip/);
  assert.match(toolsHtml, /제출하지 않고 마치기/);
  assert.match(toolsHtml, /제출 칸만 비우기/);

  // ClassroomDialogue without learningSupport also offers done-unsent before failure.
  const dialogueWork = characterWorkFor('honggildong-v3', 'gildong');
  const cd = new ClassroomDialogue({
    snapshot: {
      writingVersion: 'class-writing-v1',
      activityVersion: 'gildong-dialogue-v1',
      episode: 'honggildong-v3',
      sharedRole: 'gildong',
      classroom: true,
      code: '123456',
      instanceId: 'i2',
      round: 1,
      me: 'p1',
      phase: 'playing',
      stage: 'wrap',
      paused: false,
      current: { acknowledged: {}, dialogue: { actions: [] }, done: false },
    },
    connected: true, busy: false, pending: null,
  }, memory());
  cd.work = { ...dialogueWork, learningSupport: false };
  cd.attempt = createCharacterAttempt(dialogueWork);
  assert.match(renderClassDialogue(cd, 'finish'), /data-dialogue="done-unsent"/);
});

test('신규 2 + E11: 신하 속마음과 직공의 주장을 분리하고, 적삼·직공 낱말 풀이를 표시 계층에서 제공한다', () => {
  const ministerWork = characterWorkFor('emperor-clothes-v1', 'emperor-minister');
  const beforeDigest = characterScript(ministerWork);
  const support = readingSupport(ministerWork, createCharacterAttempt(ministerWork), { passage: 'emperor-fear' });
  assert.doesNotMatch(support.reader, /두려움이 사실이라는 뜻은 아니에요/);
  assert.match(support.reader, /직공의 말이 사실인 것은 아니에요/);

  const polishedHelp = displayReadingText(ministerReading.help);
  assert.doesNotMatch(polishedHelp, /신하의 걱정이 사실이라는 뜻은 아니에요/);
  assert.match(polishedHelp, /직공의 말이 사실인 것은 아니에요/);

  const shirtVocab = passageVocabulary(shirtReading.reading);
  assert.deepEqual(shirtVocab.map(v => v.word), ['적삼']);
  const ministerVocab = passageVocabulary(ministerReading.reading);
  assert.deepEqual(ministerVocab.map(v => v.word), ['직공']);

  // UI renders vocabulary note while keeping frozen script digest intact.
  const ui = new CharacterExperience();
  ui.configure('emperor-clothes-v1', 'emperor-minister');
  ui.page = 'finish';
  const html = renderLegacy(ui, 'view');
  assert.match(html, /data-vocabulary-note="직공"/);
  assert.match(renderLegacy(ui, 'support'), /직공의 말이 사실인 것은 아니에요/);
  assert.equal(characterScript(ministerWork), beforeDigest);
});

test('E9 + E10 + E11 + E12 + 신규 3·4·5: UI/안내 문구 정비 및 개발·저장·진입 표현 확인', async () => {
  const indexHtml = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(indexHtml, /혼자 하기/);
  assert.match(indexHtml, /함께 하기/);
  assert.doesNotMatch(indexHtml, /싱글플레이|멀티플레이/);
  assert.doesNotMatch(indexHtml, /나만 보는 짧은 생각/);

  const storyApp = await readFile(new URL('../dist/story-app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(storyApp, /제비로 길게 읽기 · 시안/);
  assert.doesNotMatch(storyApp, /나만 볼 수 있어요/);
  // Character return is exercised through the live React book journey.
  assert.doesNotMatch(storyApp, /같은 일을 다른 인물로 체험하기/);
  assert.doesNotMatch(storyApp, /'멀티플레이'/);

  const guideHtml = await readFile(new URL('../dist/teacher-guide.html', import.meta.url), 'utf8');
  assert.doesNotMatch(guideHtml, /멀티플레이/);
  assert.match(guideHtml, /href="sources\.html"/);

  const reflectionJs = await readFile(new URL('../src/legacy/ReadingCycle.tsx', import.meta.url), 'utf8');
  assert.match(reflectionJs, /내 말과 비교하기/);
  assert.doesNotMatch(reflectionJs, /내 말과 견주기/);

  const princeSource = await readFile(new URL('../src/prince/Prince.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(princeSource, /원작·생략·생성 이력/);
  assert.doesNotMatch(princeSource, /원작과 출처|제작·이미지 참고/);

  const princeBundle = await readFile(new URL('../dist/prince-three-nights/prince-preview.js', import.meta.url), 'utf8');
  assert.ok(!princeBundle.includes('\\uC6D0\\uC791\\xB7\\uC0DD\\uB7B5\\xB7\\uC0DD\\uC131 \\uC774\\uB825'));
  assert.ok(!princeBundle.includes('\\uC6D0\\uC791\\uACFC \\uCD9C\\uCC98'));

  // TokkiExperience display layer uses 해요체 without modifying frozen digests.
  const tokki = new TokkiExperience();
  assert.match(renderLegacy(tokki), /건네 보아요/);
  tokki.page = 'play';
  assert.match(renderLegacy(tokki), /상상해 보아요/);
  tokki.page = 'finish';
  assert.match(renderLegacy(tokki, 'writing'), /내 느낌과 그 까닭/);

  // The student view keeps story context separate from the teacher's editorial notes.
  const gildong = characterWorkFor('honggildong-v3', 'gildong');
  const a = speakAsCharacter(gildong, createCharacterAttempt(gildong), 'g-hard');
  const basisUi=new CharacterExperience();basisUi.configure(gildong);basisUi.attempt=a;const markup=renderLegacy(basisUi,'sources');
  assert.doesNotMatch(markup, /교사용 참고|문학 검수 전|data-branch-basis/);
});
