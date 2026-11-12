import { roleDepthWorks } from './role-depth-data.js';
import { shirtFriendWork } from './shirt-friend-experience-data.js';
import { groundedShortWorks } from './branch-grounding-short-data.js';

// New editions after the branch-grounding review (phase K, case A). Each copies the previous edition and changes one
// reply whose reaction went beyond what the source supports. The previous editions stay unchanged for saved rooms
// and records. The grounding table is output/development/revision-2026-11-07/phase-k-branch-grounding/implementation/claude/grounding.json.
const edition = (work, version) => Object.assign(structuredClone(work), { version });
const reply = (choice, first, text) => { choice.after[first] = { ...choice.after[first], text }; };

// After a rebuke and then an invitation, Gildong does not know how far he may speak. The source shows him silenced by
// the rebuke; it does not show him turning his father's words back on him.
export const fatherGroundedWork = edition(roleDepthWorks.find(work => work.role === 'father'), 'father-perspective-v3');
reply(fatherGroundedWork.nodes.answer.choices.find(choice => choice.id === 'hf-hear'), 'hf-rule',
  '아까 법도를 넘는 말은 삼가라 하셨습니다. 어디까지 여쭈어도 되는지 몰라… 말씀을 고르기 어렵습니다.');

// Changnam coined the nickname and stays unruffled when laughed at; he keeps his public cover even with a friend who asked about the cold.
export const shirtFriendGroundedWork = edition(shirtFriendWork, 'shirt-friend-conversation-v2');
reply(shirtFriendGroundedWork.nodes.answer.choices.find(choice => choice.id === 'cf-name'), 'cf-cold',
  '춥냐고 묻더니 이제는 이름 이야기구나. 좋아, 불러. 내가 지은 이름이니까. 그래도 오늘하고 내일까지만이야.');

// Step B adds one-turn manuscripts for the brother and the mayor; the step A objects above are unchanged.
export const groundedWorks = [fatherGroundedWork, shirtFriendGroundedWork, ...groundedShortWorks];
