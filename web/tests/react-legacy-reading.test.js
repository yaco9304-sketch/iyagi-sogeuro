import test from 'node:test';
import assert from 'node:assert/strict';
import { createLegacySceneStore } from '../src/services/legacy-scene-store.ts';
import { CharacterExperience } from '../dist/character-experience.js';
import { TokkiExperience, tokkiScript, tokkiScriptR1, tokkiScriptInterim } from '../dist/tokki-experience.js';
import { characterWorkFor, resumableCharacterEditions } from '../dist/character-experience-data.js';
import { episodes } from '../dist/episode-registry.js';
import { ExperienceRecords, validExperienceRecord, recordText } from '../dist/experience-records.js';
function records() { const map = new Map(); return new ExperienceRecords({ getItem: key => map.get(key) ?? null, setItem: (key,value) => map.set(key,value) }); }
function finishConversation(store, alternate = false) {
  for (let i = 0; i < 50; i++) {
    const s = store.getSnapshot().screen; assert.equal(s.kind,'conversation'); if (s.ending) return;
    if (s.choices.length) { store.select(s.choices[alternate && s.choices.length > 1 ? 1 : 0].id); store.commit(s.revision); } else store.enter();
  }
  assert.fail('conversation did not reach its authored ending');
}
function toReflection(store) { store.original(); for (let i=0; i<30 && store.getSnapshot().screen.kind === 'original'; i++) store.originalNext(); assert.equal(store.getSnapshot().screen.kind,'reflection'); }
const works = episodes.flatMap(e => e.roles.map(r => characterWorkFor(e.id,r.id))).filter(Boolean);
for (const work of [...works,...resumableCharacterEditions]) test(`${work.episode}/${work.role}/${work.version}: read, annotate, reread, retry, finish and delete keep the script`, () => {
  const owner = new CharacterExperience(records()); owner.configure(work); owner.entered = true;
  let fallback = 0; const store = createLegacySceneStore(owner,()=>fallback++); store.begin(); if (owner.firstReading) { store.firstNote('처음 떠오른 생각'); store.firstBegin(); }
  const initialNote = owner.firstReading?.note; finishConversation(store); const script = owner.record('active').script, attempt = structuredClone(owner.attempt);
  toReflection(store); let s=store.getSnapshot().screen; store.response('원작의 말과 내가 고른 행동을 함께 생각했다. <태그도 내 글>');
  const block=s.source.blocks.find(b=>b.markable); if(block) { store.markSource(s.source.page,block.index); assert.equal(store.getSnapshot().screen.marked.text.length>0,true); }
  store.thought('clearer'); assert.equal(store.getSnapshot().screen.change,'clearer');
  store.open('write'); store.sourceTurn(1); store.sourceTurn(-1); assert.deepEqual(store.getSnapshot().dialogs,['write']);
  store.reread({start:4,end:11}); assert.equal(store.getSnapshot().screen.kind,'original'); assert.equal(store.getSnapshot().screen.returning,true); store.returnReading();
  assert.deepEqual(store.getSnapshot().dialogs,['write']); assert.deepEqual(store.getSnapshot().selection,{start:4,end:11}); assert.match(store.getSnapshot().screen.response,/태그도/); assert.equal(store.getSnapshot().screen.change,'clearer');
  store.open('support'); const line=store.getSnapshot().screen.supportLines[0]; if(line) { store.markConversation(line.turn,line.part); assert.equal(store.getSnapshot().screen.marked.kind,'conversation'); }
  store.close('support'); assert.deepEqual(store.getSnapshot().dialogs,['write']); store.clearMark(); assert.equal(store.getSnapshot().screen.marked,null); store.thought(''); assert.equal(store.getSnapshot().screen.change,null);
  assert.deepEqual(owner.attempt,attempt,'reading and writing cannot rewrite the enacted story');
  const previousId=owner.attempt.id; store.retry(0); assert.equal(owner.attempt.parentId,previousId); assert.equal(owner.store.get(previousId).status,'retried');
  finishConversation(store,true); toReflection(store); assert(store.getSnapshot().screen.retry); assert.match(store.getSnapshot().screen.past[0].responses.join(' '),/태그도/);
  assert.equal(owner.firstReading?.note,initialNote); store.response('바꾼 선택 바로 뒤를 읽고 다시 쓴 생각'); store.finish();
  assert.equal(store.getSnapshot().screen.kind,'done'); assert.equal(store.getSnapshot().screen.stored,true); const saved=owner.store.get(owner.attempt.id); assert(validExperienceRecord(saved)); assert.equal(saved.script,script); assert.match(recordText(saved),/바꾼 선택/);
  store.askDelete(); assert(store.getSnapshot().screen.confirm); store.cancelDelete(); assert(!store.getSnapshot().screen.confirm); store.askDelete(); store.delete(); assert(store.getSnapshot().screen.deleted); assert.equal(owner.store.get(previousId),null); assert.equal(fallback,0);
});
for (const script of [tokkiScript,tokkiScriptR1,tokkiScriptInterim]) test(`rabbit ${script.split('#')[1]}: original global pages, topic-local pages, mark and retry preserve the edition`, () => {
  const owner=new TokkiExperience(records()); owner.script=script; owner.entered=true; owner.page='play';
  const store=createLegacySceneStore(owner,()=>assert.fail('legacy boundary used')); finishConversation(store); toReflection(store);
  const topics=store.getSnapshot().screen.topics;
  for(const t of topics){store.topic(t.id); const source=store.getSnapshot().screen.source; assert(source.position>=0 && source.position<source.pageCount); const b=source.blocks.find(b=>b.markable); if(b){store.markSource(source.page,b.index); assert.equal(store.getSnapshot().screen.marked.page,source.page);}store.sourceTurn(1);store.sourceTurn(-1);assert(store.getSnapshot().screen.source.position>=0);}
  store.topic('claim'); store.response('토끼의 장담을 다시 읽고 쓴 글'); store.retry(); finishConversation(store,true); toReflection(store); store.topic('claim'); assert(store.getSnapshot().screen.retry); assert.equal(owner.record('active').script,script); store.finish(); assert.equal(store.getSnapshot().screen.kind,'done');
});
test('native-close stack guards ignore a delayed close from a previously removed dialog', () => {
  const owner=new CharacterExperience(records());owner.configure(works[0]);owner.page='play';const store=createLegacySceneStore(owner,()=>{});finishConversation(store);toReflection(store);
  store.open('resources');store.open('retry');store.close('resources');assert.deepEqual(store.getSnapshot().dialogs,['resources','retry']);store.close('retry');assert.deepEqual(store.getSnapshot().dialogs,['resources']);
});
