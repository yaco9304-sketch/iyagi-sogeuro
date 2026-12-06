import {renderRoleArt} from './render-legacy-scene.mjs';
// Every solo role plays in first person, and the display layer never shows a picture from the wrong place or time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { episodes } from '../dist/episode-registry.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { characterScript, characterRecordRestorable, replayCharacterAttempt } from '../dist/character-script.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, characterMoment } from '../dist/character-experience-engine.js';
import { dialogueDefinitions, dialogueForRole, isDialogueActivity } from '../dist/dialogue-activity.js';
import { roleSceneArt } from '../dist/role-scene-art.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';

const walk = (work, attempt = createCharacterAttempt(work), seen = []) => {
  const choices = characterChoices(work, attempt);
  if (!choices.length) return [...seen, attempt];
  return choices.flatMap(choice => walk(work, speakAsCharacter(work, attempt, choice.id), seen));
};
const shown = (work, nodeId) => roleSceneArt(work, work.nodes[nodeId].image || work.art);
const works = { turtle: characterWorkFor('palace-draft-v4', 'turtle'), minister: characterWorkFor('palace-draft-v4', 'minister') };

test('every current solo role except the rabbit stage has a character manuscript; the rabbit keeps its own experience', () => {
  for (const episode of episodes) for (const role of episode.roles) {
    if (role.id === 'rabbit') continue;
    assert.ok(characterWorkFor(episode.id, role.id), `${episode.id}/${role.id}`);
  }
});

for (const [role, work] of Object.entries(works)) {
  test(`${role}: the student speaks on every turn and every path reaches an ending with an answer it can read`, () => {
    const ends = walk(work);
    assert.ok(ends.length >= 9, String(ends.length));
    for (const attempt of ends) {
      assert.ok(characterResult(work, attempt), 'ended');
      assert.ok(attempt.state.history.length >= 2);
      for (const item of attempt.state.history) {
        assert.ok(item.speech.length > 0);
        assert.ok(work.speakers[item.speaker], item.speaker);
      }
      assert.ok(characterMoment(work, attempt, work.readings[0].passage), 'the first reading compares a moment of my own');
    }
  });

  test(`${role}: a saved attempt resumes by its digest and an altered digest does not`, () => {
    let attempt = createCharacterAttempt(work);
    attempt = speakAsCharacter(work, attempt, work.nodes[work.start].choices[0].id);
    const record = { kind: 'character-experience', work: work.episode, role, script: characterScript(work), attempt };
    assert.ok(characterRecordRestorable(record));
    assert.equal(characterRecordRestorable({ ...record, script: `${work.version}#00000000` }), false);
    assert.deepEqual(replayCharacterAttempt(work, attempt).state, attempt.state);
  });

  test(`${role}: the speaker never claims the outcome the source leaves open and no room can open on it`, () => {
    const text = [...work.opening, ...Object.values(work.endings).map(e => e.text)].join(' ');
    assert.doesNotMatch(text, /간을 (얻|가져왔)|돌아오지 않았다|속았다/);
    assert.equal(dialogueForRole(work.episode, role), undefined);
    assert.ok(!Object.values(dialogueDefinitions).some(d => d.work === work));
    assert.ok(!isDialogueActivity({ activityVersion: work.version }));
  });

  test(`${role}: rooms keep the short-scene card while new solo starts get the dialogue card`, () => {
    assert.equal(roleActivityInfo(work.episode, role).label, '인물이 되어 대화해요. 마친 뒤 원작과 견주어 봐요.');
    assert.match(roleActivityInfo(work.episode, role, { shared: true }).label, /짧은 각색/);
  });
}

test('the minister does not present a source comparison the scan reading cannot support', () => {
  const w = works.minister;
  assert.notEqual(w.readingPrompt, undefined);
  assert.match(w.sourceExplanation, /제작진이 만든 자리/);
  assert.match(w.readings[0].help, /견줄 수 없어요/);
});

test('each scene belongs to the place the node is in', () => {
  const gildong = characterWorkFor('honggildong-v3', 'gildong');
  assert.equal(shown(gildong, 'courtyard').src, 'assets/scenes/gildong-father-pov-v2.webp');
  assert.equal(shown(gildong, 'leaving-day').src, 'assets/scenes/gildong-mother-pov-v1.webp');
  assert.equal(shown(characterWorkFor('honggildong-v3', 'father'), 'start').src, 'assets/scenes/father-gildong-pov-v1.webp');
  assert.equal(shown(characterWorkFor('honggildong-v3', 'brother'), 'start').src, 'assets/scenes/brother-gildong-pov-v2.webp');
  assert.equal(shown(characterWorkFor('emperor-clothes-v1', 'emperor-parent'), 'start').src, 'assets/scenes/parent-child-pov-v1.webp');
  assert.equal(shown(characterWorkFor('happy-prince-v1', 'prince-statue'), 'ledge').src, 'assets/scenes/prince-swallow-pov-v1.webp');
  assert.equal(roleSceneArt(works.turtle, works.turtle.art).src, 'assets/scenes/turtle-court-pov-v1.webp');
  assert.equal(roleSceneArt(works.minister, works.minister.art).src, 'assets/scenes/minister-court-pov-v1.webp');
});

test('the blind mother is shown no picture of a room, a son or herself', () => {
  const work = characterWorkFor('everlasting-shirt-v1', 'shirt-mother');
  for (const id of Object.keys(work.nodes)) {
    const art = shown(work, id);
    assert.equal(art.src, undefined);
    assert.equal(art.senses.length, 2);
    assert.match(art.senses.map(s => s.join(' ')).join(' '), /목소리/);
    assert.match(art.senses.map(s => s.join(' ')).join(' '), /손끝/);
  }
});

test('the seamstress sees the ruby in the beak at the opening and on the table from the first turn', async () => {
  const work = characterWorkFor('happy-prince-v1', 'prince-mother');
  assert.equal(roleSceneArt(work, work.art, 'opening').src, 'assets/scenes/seamstress-arrival-pov-v6.webp');
  assert.equal(roleSceneArt(work, work.art, 'play').src, 'assets/scenes/seamstress-table-pov-v6.webp');
  assert.equal(roleSceneArt(work, work.art).src, 'assets/scenes/seamstress-table-pov-v6.webp');
  assert.equal(roleSceneArt(work, work.art, 'bedside').src, 'assets/scenes/seamstress-table-pov-v6.webp', 'the swallow is still in the room');
  for (const end of ['message', 'needle']) assert.equal(roleSceneArt(work, work.art, end).src, 'assets/scenes/seamstress-departed-pov-v3.webp', end);
  assert.deepEqual(Object.keys(work.endings).sort(), ['bedside', 'message', 'needle']);
  assert.equal(work.art.src, 'assets/scenes/prince-listen-v1.webp', 'the manuscript keeps its own picture');
  const { ClassroomDialogue } = await import('../dist/classroom-dialogue.js');
  const view = new ClassroomDialogue({ snapshot: null });
  view.work = work;
  assert.match(renderRoleArt(view,work.art,'opening'), /seamstress-arrival-pov-v6\.webp/);
  assert.match(renderRoleArt(view,work.art), /seamstress-table-pov-v6\.webp/);
  assert.match(renderRoleArt(view,work.art,'needle'), /seamstress-departed-pov-v3\.webp/);
});

test('a one-picture role shows the same picture at either moment', () => {
  const father = characterWorkFor('honggildong-v3', 'father');
  assert.equal(roleSceneArt(father, father.art, 'opening'), roleSceneArt(father, father.art, 'play'));
  const mother = characterWorkFor('everlasting-shirt-v1', 'shirt-mother');
  assert.equal(roleSceneArt(mother, mother.art, 'opening'), roleSceneArt(mother, mother.art, 'play'));
});

test('a class that uses the shared character view gets the same pictures without changing its manuscript', async () => {
  const { ClassroomDialogue } = await import('../dist/classroom-dialogue.js');
  const view = new ClassroomDialogue({ snapshot: null });
  view.work = characterWorkFor('honggildong-v3', 'gildong');
  assert.match(renderRoleArt(view,view.work.nodes['leaving-day'].image), /gildong-mother-pov-v1\.webp/);
  assert.match(renderRoleArt(view,view.work.art), /gildong-father-pov-v2\.webp/);
  view.work = characterWorkFor('everlasting-shirt-v1', 'shirt-mother');
  assert.match(renderRoleArt(view,view.work.art), /data-role-senses/);
  assert.doesNotMatch(renderRoleArt(view,view.work.art), /<img/);
});

test('a role never loses its manuscript picture to a replacement meant for another picture', () => {
  const gildong = characterWorkFor('honggildong-v3', 'gildong');
  const other = { src: 'assets/scenes/other.webp', alt: 'x' };
  assert.equal(roleSceneArt(gildong, other), other);
});

test('short role scenes change the plate on each spoken action and preserve the nonvisual role', async () => {
  const { characterTurnIllustration } = await import('../dist/role-scene-art.js');
  const { rolePaths } = await import('../dist/role-paths.js');
  for (const [workId, roles] of Object.entries(rolePaths)) {
    for (const role of [roles.main, ...roles.contrast, ...roles.reading]) {
      const work = characterWorkFor(workId, role);
      if (!work) continue;
      const shot = state => characterTurnIllustration(work, state.node, state.end, state.history);
      function walk(attempt) {
        const before = shot(attempt.state).current;
        for (const choice of characterChoices(work, attempt)) {
          const next = speakAsCharacter(work, attempt, choice.id);
          const { current, previous } = shot(next.state);
          if (before.senses) assert.deepEqual(current.senses, before.senses);
          else {
            assert(current.src);
            assert.notEqual(current.src, before.src, role + '/' + choice.id);
            if (previous) assert.notEqual(previous.src, before.src);
          }
          walk(next);
        }
      }
      walk(createCharacterAttempt(work));
    }
  }
});
