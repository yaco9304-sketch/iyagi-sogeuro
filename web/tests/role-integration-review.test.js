// Regression checks for the N5 integration review. They test what a student or teacher reads on the role card and before the first reply.
import test from 'node:test';
import assert from 'node:assert/strict';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { episodes } from '../dist/episode-registry.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { characterWorkFor } from '../dist/character-experience-data.js';

test('every role card leads with the role’s own one-line situation; adapted roles add how the activity differs', () => {
  for (const e of episodes) for (const r of e.roles) {
    const info = roleActivityInfo(e.id, r.id);
    if (r.id === 'emperor-parent') {
      // The saved line says the child “also” could not see; the source never says what the father saw.
      assert.ok(!/아이도|나도/.test(info.situation), info.situation);
      continue;
    }
    // Phase K step B: the brother's and the mayor's new one-turn manuscripts start at a source moment of their own, so their
    // cards lead with that moment. Rooms that still play the shared short scene keep the role's saved line.
    if (['brother', 'prince-mayor', 'emperor-child', 'prince-swallow', 'turtle', 'minister'].includes(r.id)) {
      assert.ok(roleActivityInfo(e.id, r.id, { shared: true }).situation.startsWith(r.situation), r.id);
      assert.match(info.situation, /가상 상황이에요\.$/, r.id);
      continue;
    }
    assert.ok(info.situation.startsWith(r.situation), `${r.id}: ${info.situation}`);
    if (!characterWorkFor(e.id, r.id) && !['rabbit', 'prince-swallow'].includes(r.id)) assert.match(info.situation.slice(r.situation.length), /가상|새로/, r.id);
  }
  // The same label appears on the student card and in the teacher chooser, so it must not point at a link only one of them shows.
  assert.ok(!roleActivityInfo('happy-prince-v1', 'prince-swallow').label.includes('아래'));
});

test('the “answer comes after discussion” note names a speaker only when every first choice is answered by that speaker', () => {
  for (const d of Object.values(dialogueDefinitions)) {
    const w = d.work, names = new Set(w.nodes[w.start].choices.map(c => w.speakers[c.reply.speaker]));
    assert.equal(d.labels.firstSpeaker, names.size === 1 ? [...names][0] : '상대', d.activityVersion);
  }
  assert.equal(dialogueDefinitions['gildong-dialogue-v1'].labels.firstSpeaker, '아버지');
});
