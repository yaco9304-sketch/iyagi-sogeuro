import { renderLegacy,renderRetryPair } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, speakAsCharacter, retryCharacter } from '../dist/character-experience-engine.js';
import { createExperience, enterCourt, applyAction, retryExperience } from '../dist/tokki-experience-engine.js';
import { characterRetrySituation, rabbitRetrySituation } from '../dist/retry-situation.js';
import { CharacterExperience } from '../dist/character-experience.js';

const walk = (work, actions) => actions.reduce((a,id) => speakAsCharacter(work,a,id),createCharacterAttempt(work));
const cases = [
  ['honggildong-v3','gildong',['g-name','g-why','g-sorrow','gd-pause'],3,'gd-leave','떠날 뜻'],
  ['everlasting-shirt-v1','shirt-changnam',['s-private','s-wait-alone'],1,'s-short-truth','셔츠'],
  ['emperor-clothes-v1','emperor-minister',['e-detail','e-leave','e-report-praise'],2,'e-report-seen',''],
  ['happy-prince-v1','prince-swallow',['sw-task','sw-agree','sw-carry-eye','sw-place-eye'],3,'sw-hold-eye',''],
];
for (const [episode,role,actions,index,changed] of cases) test(`${role}: compare one turn with an identical prefix, preserve the parent, and show the actual next possibilities`,()=>{
  const work=characterWorkFor(episode,role), parent=walk(work,actions);
  assert.equal(parent.state.place,'ended');
  const saved=JSON.stringify(parent), retry=speakAsCharacter(work,retryCharacter(work,parent,index),changed);
  const comparison=characterRetrySituation(work,retry,parent);
  assert(comparison);assert.equal(comparison.index,index);
  assert.deepEqual(comparison.start.state.history,parent.state.history.slice(0,index));
  assert.equal(comparison.before.state.history.length,index+1);
  assert.equal(comparison.after.state.history.length,index+1);
  assert.equal(comparison.context,work.nodes[parent.state.history[index].node].observation);
  assert.notDeepEqual(comparison.left,comparison.right);
  assert.equal(JSON.stringify(parent),saved);
  const ui=new CharacterExperience();ui.configure(work);ui.attempt=retry;ui.completed=[{attempt:parent,responses:{}}];
  assert.match(renderLegacy(ui, 'compare'),/바꾸기 직전 · 같은 상황/);
  assert.match(renderLegacy(ui, 'compare'),/이후의 선택으로 생긴 일은 이 비교에 넣지 않았어요/);
  assert(renderLegacy(ui, 'compare').includes(comparison.right.text));
});

test('taking an eye is not undone by withholding delivery; the comparison starts with one eye and the carried gem',()=>{
  const work=characterWorkFor('happy-prince-v1','prince-swallow');
  const parent=walk(work,['sw-task','sw-agree','sw-carry-eye','sw-place-eye']);
  const retry=speakAsCharacter(work,retryCharacter(work,parent,3),'sw-hold-eye');
  const c=characterRetrySituation(work,retry,parent);
  assert.deepEqual(c.start.state.facts,{eyes:1,carryingEye:true,deliveredEye:false});
  assert.equal(c.left.facts.eyes,1);assert.equal(c.right.facts.eyes,1);
  assert.equal(c.left.facts.deliveredEye,true);assert.equal(c.right.facts.deliveredEye,false);
  assert.equal(c.right.facts.carryingEye,true);
});

test('an earlier retry compares only its immediate consequence, not the later departure',()=>{
  const work=characterWorkFor('honggildong-v3','gildong');
  const parent=walk(work,['g-name','g-why','g-sorrow','gd-pause']);
  const retry=speakAsCharacter(work,retryCharacter(work,parent,0),'g-hard');
  const c=characterRetrySituation(work,retry,parent);
  assert.equal(c.before.state.place,'encounter');assert.equal(c.after.state.place,'encounter');
  assert(!c.left.text.includes('떠날 뜻을 말하지 않은 채'));
  assert(c.left.choices.length);assert(c.right.choices.length);
});

test('rabbit: the common foyer knowledge and court prefix are replayed, without importing either final agreement',()=>{
  let parent=enterCourt(applyAction(createExperience(),'protest'));
  for(const action of ['claim','clarify','search'])parent=applyAction(parent,action);
  let retry=retryExperience(parent);
  for(const action of ['claim','persist','escort'])retry=applyAction(retry,action);
  const c=rabbitRetrySituation(retry,parent);
  assert(c);assert.equal(c.index,2);
  assert.deepEqual(c.start.state.heard.turtle,['inside','mountain']);
  assert.deepEqual(c.start.state.heard.king,['mountain']);
  assert.equal(c.before.state.place,'court');assert.equal(c.after.state.place,'court');
  assert.notEqual(c.left.text,c.right.text);assert.notDeepEqual(c.left.choices,c.right.choices);
  assert.equal(c.prior,parent.state.history[1].speech);
});

test('unrelated checkpoints and changed prefixes do not claim the same starting conditions',()=>{
  const work=characterWorkFor('happy-prince-v1','prince-swallow');
  const parent=walk(work,['sw-task','sw-agree','sw-carry-eye','sw-place-eye']);
  const retry=speakAsCharacter(work,retryCharacter(work,parent,3),'sw-hold-eye');
  retry.state.history[0].speech='別の前提';assert.equal(characterRetrySituation(work,retry,parent),null);
  assert.equal(characterRetrySituation(work,parent,parent),null);
});

test('comparison context and choices escape student input and reveal secondary detail only on request',()=>{
  const html=renderRetryPair({kind:'wording',context:'<img src=x>',prior:'<script>alert(1)</script>',left:{text:'<svg>',choices:['<b>私の言葉</b>']},right:null,before:null,after:null,sameScene:false,sameChoices:false});
  assert(!html.includes('<img'));assert(!html.includes('<script>'));assert(!html.includes('<svg>'));assert(!html.includes('<b>'));
  assert.match(html,/&lt;script&gt;/);assert(!html.includes('<details open'));
});
