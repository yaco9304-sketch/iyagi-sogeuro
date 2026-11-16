import test from 'node:test';
import assert from 'node:assert/strict';
import { discussionView } from './render-room-content.mjs';
import { episodes } from '../dist/episode-registry.js';
import { discussionPrelude, replayDiscussion } from '../dist/discussion-engine.js';
import { discussionLocation, turnDiscussion, toggleDiscussionReview } from '../dist/discussion-ui.js';
import { sceneArtAt } from '../dist/scene-art.js';
const helpers={title:(a,b)=>`<h1>${a}${b}</h1>`,button:(a,b)=>`<button data-action="${a}">${b}</button>`,roomButton:(a,b)=>`<button data-command="${a}">${b}</button>`,escape:String,feedback:'',wrap:()=>'<div>wrap</div>'};
test('display metadata splits prelude and branch event/response pages, keeps final art and never mutates snapshots',()=>{
 for(const episode of episodes)for(const role of episode.roles){
  const index=episode.scenes.findIndex(s=>s.actor===role.id),action=episode.scenes[index].choices[0].id;
  const base={instanceId:crypto.randomUUID(),round:'round',phase:'playing',stage:'first',episode:episode.id,sharedRole:role.id,host:false,players:[],prelude:discussionPrelude(episode.id,role.id),current:{counts:{},waiting:{},acknowledged:{},first:null}};
  for(let page=0;page<=index*2;page++){const loc=discussionLocation(base);assert.equal(loc.sceneIndex,Math.floor(page/2));assert.equal(loc.screen,page===index*2?'choice':page%2?'response':'scene');discussionView(base,helpers);turnDiscussion(1);}
  const final={...base,stage:'final',current:{...base.current,first:action}};const art=sceneArtAt(episode.id,discussionLocation(final).sceneIndex);
  const branch={...base,stage:'branch',current:{...base.current,attempt:replayDiscussion(episode.id,role.id,action)}};assert.deepEqual(sceneArtAt(episode.id,discussionLocation(branch).sceneIndex),art);
  assert.equal(discussionLocation(branch).screen,'response');
  for(let page=0;page<=(4-index)*2-2;page++){assert.equal(discussionLocation(branch).sceneIndex,index+Math.ceil(page/2));discussionView(branch,helpers);turnDiscussion(1);}
  const compare={...base,stage:'wrap',current:{...base.current,page:index,paths:[{nickname:'학생',first:action,final:action,attempt:replayDiscussion(episode.id,role.id,action)}]}};
  discussionView(compare,helpers);toggleDiscussionReview();const before=structuredClone(compare);discussionView(compare,helpers);turnDiscussion(1);discussionView(compare,helpers);assert.deepEqual(compare,before);assert.equal(discussionLocation(compare).sceneIndex,null);
 }
});

test('branch read limit reveals only already displayed actions and read acknowledgement releases it', async () => {
 const { discussionReadLimit } = await import('../dist/discussion-ui.js');
 assert.equal(discussionReadLimit(null), Infinity);
 for (const episode of episodes) for (const role of episode.roles) {
  const start = episode.scenes.findIndex(s => s.actor === role.id);
  const state = { activityVersion: 'shared-character-v2', instanceId: crypto.randomUUID(), round: 'read', phase: 'playing', stage: 'branch', episode: episode.id, sharedRole: role.id, current: { acknowledged: {} } };
  const before = structuredClone(state);
  const last = (episode.scenes.length - start) * 2 - 2;
  for (let page = 0; page <= last; page++) { assert.equal(discussionReadLimit(state), start + 1 + Math.floor(page / 2)); turnDiscussion(1); }
  assert.deepEqual(state, before);
  assert.equal(discussionReadLimit({ ...state, current: { acknowledged: { read: true } } }), Infinity);
  assert.equal(discussionReadLimit({ ...state, stage: 'compare' }), Infinity);
  assert.equal(discussionReadLimit({ ...state, activityVersion: undefined }), Infinity);
 }
});

test('waiting messages identify the completed action and host names without changing page metadata', () => {
 const episode = episodes[0], role = episode.roles[0], action = episode.scenes[0].choices[0].id;
 for (const [stage, kind] of [['first','first'],['final','final'],['discuss','discussed'],['branch','read'],['compare','compared']]) {
  const state = { instanceId: crypto.randomUUID(), round: 'waiting', phase: 'playing', stage, episode: episode.id, sharedRole: role.id, host: true, players: [], prelude: discussionPrelude(episode.id,role.id), current: { first: action, final: action, counts: { [kind]: 2 }, waiting: { [kind]: ['친구'] }, acknowledged: { discussed:true, read:true, compared:true }, firstChoices: [], paths: [{nickname:'학생',first:action,final:action,attempt:replayDiscussion(episode.id,role.id,action)}], page: 0, attempt: replayDiscussion(episode.id,role.id,action) } };
  if(stage === 'branch'){ discussionLocation(state); for(let i=0;i<6;i++)turnDiscussion(1); }
  if (stage === 'discuss') { discussionView(state,helpers); turnDiscussion(1); }
  const before=structuredClone(state), html=discussionView(state,helpers);
  assert.match(html, new RegExp(`4명 중 2명이 ${['first','final'].includes(kind)?'전했어요':'마쳤어요'}`));
  assert.match(html,/친구 기다려요/); assert.match(html,/id="discussion-waiting"[^>]*tabindex="-1"/);
  assert.deepEqual(state,before);
 }
});
