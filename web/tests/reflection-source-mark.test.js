import {recordContentMarkup} from './render-record-content.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterExperience } from '../dist/character-experience.js';
import { characterChoices, speakAsCharacter, characterResult } from '../dist/character-experience-engine.js';
import { characterScript } from '../dist/character-script.js';
import { validExperienceRecord, recordText } from '../dist/experience-records.js';

const roles = [['honggildong-v3', 'gildong'], ['everlasting-shirt-v1', 'shirt-changnam'], ['emperor-clothes-v1', 'emperor-minister'], ['happy-prince-v1', 'prince-swallow']];
for (const [episode, role] of roles) {
  test(`${role}: original evidence and thought change survive restore/export without changing the edition`, () => {
    const ui = new CharacterExperience(); ui.configure(episode, role);
    const script = characterScript(ui.work), work = JSON.stringify(ui.work);
    for (let i = 0; !characterResult(ui.work, ui.attempt) && i < 12; i++) {
      ui.attempt = speakAsCharacter(ui.work, ui.attempt, characterChoices(ui.work, ui.attempt)[0].id);
    }
    assert(characterResult(ui.work, ui.attempt));
    ui.page = 'finish';
    const passage = ui.passage();
    const page = passage.pages.findIndex(blocks => blocks.some(b => ['speech', 'narration'].includes(b.kind)));
    const block = passage.pages[page].findIndex(b => ['speech', 'narration'].includes(b.kind));
    ui.responses[passage.id] = '이 말의 앞뒤를 읽으니 생각이 달라졌다.';
    ui.annotations[passage.id] = { change: 'changed', mark: { turn: 0, part: 'said' } };
    const older = ui.record('active'), frozen = JSON.stringify(older);
    assert.match(ui.selectedReadingMark().label, /가상 체험/);
    assert.equal(ui.markSourceLine({ page, block }), true);
    assert.equal(ui.markNotice, '앞서 짚은 말을 새 말로 바꿨어요.');
    assert.equal(ui.markSourceLine({ page: 999, block: 0 }), false);
    assert.equal(ui.markSourceLine({ turn: 0, part: 'said' }), false);
    assert(ui.reflectionMeaning());
    assert(ui.reflectionLegend().includes(`‘${ui.reflectionMeaning()}’를 고를 때 한 생각`));
    const record = ui.record('active'); assert(validExperienceRecord(record));
    const restored = new CharacterExperience({ chain: () => [record] });
    restored.configure(episode, role); restored.restore(record);
    assert.deepEqual(restored.annotations[passage.id], { change: 'changed', mark: { page, block } });
    assert.match(restored.selectedReadingMark().label, /원작 대목/);
    assert.equal(restored.responses[passage.id], ui.responses[passage.id]);
    const output = recordText(record);
    assert(output.includes(`원작 대목 · ${restored.selectedReadingMark().text}`));
    assert(output.includes('생각이 달라졌어요'));
    assert(output.includes(`생각을 비교한 기준: 체험에서 ‘${ui.reflectionMeaning()}’를 고를 때 한 생각`));
    assert(recordContentMarkup(record, { restorable: true }).includes(`‘${ui.reflectionMeaning()}’를 고를 때 한 생각`));
    const legacy = structuredClone(record);
    legacy.snapshot.readings.forEach(reading => delete reading.thoughtBasis);
    assert(validExperienceRecord(legacy));
    assert(!recordText(legacy).includes('생각을 비교한 기준:'));
    assert(recordText(older).includes('가상 체험 ·'));
    assert.equal(JSON.stringify(older), frozen);
    assert.equal(characterScript(ui.work), script); assert.equal(JSON.stringify(ui.work), work);
    assert(ui.markSourceLine(null));
    assert.equal(ui.selectedReadingMark(), null);
    assert.equal(ui.annotations[passage.id].change, 'changed');
    ui.attempt.state.history.forEach(item => { delete item.gist; });
    assert.equal(ui.reflectionMeaning(), '');
    assert.equal(ui.reflectionLegend(), '원작을 읽고 나니');
    assert(!ui.record('active').snapshot.readings.some(reading => reading.thoughtBasis));
  });
}
