import { renderTurn, renderLegacy, legacyStore } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { characterWorkFor, characterWorks } from '../dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, characterMoment } from '../dist/character-experience-engine.js';
import { characterRecordRestorable } from '../dist/character-script.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, experienceStorageKey } from '../dist/experience-records.js';
import { sourceRelationLabels } from '../dist/gildong-reading.js';
const work = characterWorkFor('honggildong-v3');
function paths(attempt = createCharacterAttempt(work)) {
  return characterResult(work, attempt) ? [attempt] : characterChoices(work, attempt).flatMap(c => paths(speakAsCharacter(work, attempt, c.id)));
}
const memory = () => { const data = new Map(); return new ExperienceRecords({getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v)}); };

test('every Gildong route starts comparison with an actual father exchange, including routes without a name request', () => {
  const ends = paths(); assert.equal(ends.length, 39);
  for (const attempt of ends) {
    const moment = characterMoment(work, attempt, work.readings[0].passage);
    assert(moment); assert.equal(moment.speaker, 'father'); assert(attempt.state.history.includes(moment));
    const ui = new CharacterExperience(); ui.configure(work); ui.attempt = attempt; ui.page = 'finish';
    assert(!renderLegacy(ui, 'comparison').includes('이 대목의 사건을 겪지 않았어요'));
    assert(renderLegacy(ui, 'comparison').includes(moment.response));
  }
});

test('the continuous original keeps speech, tears, narrated father feelings, rebuke and departure on three short pages', () => {
  const ui = new CharacterExperience(); ui.configure(work);
  const p = ui.passage(0); assert.equal(p.pages.length, 3);
  assert.match(p.reading, /아버지를 아버지라/); assert.match(p.reading, /눈물을 흘려 옷을 적셨다/);
  assert.match(p.reading, /가엾었다/); assert.match(p.reading, /제멋대로 될까/);
  assert.match(p.reading, /내 앞에 나오지 못할/); assert.match(p.reading, /땅에 엎드려/); assert.match(p.reading, /자기 방/);
  for (let i=0;i<3;i++) { ui.page='original';ui.sourcePage=i; const html=renderLegacy(ui, 'source'); assert.match(html,new RegExp(`data-source-page="${i+1}"`)); assert(html.includes(p.pages[i][0].text)); }
  assert(p.pages[1].some(t => t.kind==='narration' && t.text.includes('가엾었다')));
  assert(p.pages[1].some(t => t.kind==='speech' && t.speaker==='아버지'));
});

test('every heard reply variant retains its source relation and never presents invented dialogue as a source quote', () => {
  const heard=new Set();
  for(const a of paths()) for(const item of a.state.history){
    assert(sourceRelationLabels[item.origin.kind]);
    if(item.origin.kind!=='new') assert(item.origin.location);
    heard.add(item.response);
    const ui=new CharacterExperience();ui.configure(work);ui.attempt=a;
    assert(renderTurn(ui,item).includes(sourceRelationLabels[item.origin.kind]));
    assert(!renderTurn(ui,item).includes('전사본'));
  }
  assert.equal(heard.size,15);
  assert.equal(work.nodes.courtyard.line.origin.kind,'adapted');
  assert.equal(work.nodes.mother.choices.find(c=>c.id==='g-share').reply.origin.kind,'adapted');
});

test('writing state and page survive the same-version record boundary, while the former Gildong version stays read-only', () => {
  const store=memory(), ui=new CharacterExperience(store);ui.configure(work);
  ui.selected='g-hard';ui.editing=true;ui.writeDraft('');ui.page='play';ui.persist();
  const again=new CharacterExperience(store);again.configure(work);again.restore(store.get(ui.attempt.id));
  assert.equal(again.draft,'');assert(again.draftEdited);assert(again.editing);assert.equal(again.selected,'g-hard');
  ui.attempt=paths()[0];ui.page='original';ui.sourcePage=2;ui.persist();
  again.restore(store.get(ui.attempt.id));assert.equal(again.sourcePage,2);
  const old=JSON.parse(readFileSync(new URL('../../output/development/n2-gildong-2026-11-07/before/old-records.json',import.meta.url)))[experienceStorageKey];
  const record=JSON.parse(old).records[0];assert(!characterRecordRestorable(record));assert(record.snapshot.lines.some(l=>l.text==='N2이전기록_내말'));
});

test('the published Gildong linear editions remain unchanged through later representative refinements',async()=>{
  const before=JSON.parse(readFileSync(new URL('../../output/development/n2-gildong-2026-11-07/before.json',import.meta.url)));
  const {createHash}=await import('node:crypto');
  for(const name of ['honggildong-data.js','honggildong-v2-data.js','honggildong-v3-data.js'].filter(n=>before['web/dist/'+n]))assert.equal(createHash('sha256').update(readFileSync(new URL('../dist/'+name,import.meta.url))).digest('hex'),before['web/dist/'+name]);
});

const composer=(id='g-name',store)=>{const ui=new CharacterExperience(store);ui.configure(work);ui.selected=id;ui.page='play';ui.openComposer();return ui;};
const example=id=>work.nodes.courtyard.choices.find(c=>c.id===id).speech;
const commit=ui=>speakAsCharacter(work,ui.attempt,ui.selected,ui.authoredSpeech());

test('the original keeps the forms of address, pride and sharp status words, and glosses them in the existing help',()=>{
  const p=work.readings[0],speech=p.pages[0].find(t=>t.kind==='speech').text,rebuke=p.pages[1].find(t=>t.kind==='speech').text;
  assert.match(speech,/^소인이/);assert.match(speech,/대감의 기운/);assert.match(speech,/당당한 사내/);assert(!speech.includes('아버지의 자식'));
  assert.match(rebuke,/종에게서 태어난 사람/);assert.match(rebuke,/제멋대로/);
  for(const word of ['대감은','소인은','종은'])assert(p.help.includes(word));
  assert.match(p.help,/작품이 밝힌/);assert.match(p.help,/내 짐작/);assert.match(p.help,/옳다고 받아들일 필요는 없어요/);
  assert.match(p.context,/짐작하고도 일부러/);assert.equal(p.readingLabel,'제작진 현대어 옮김');
});

test('all 39 routes compare the name call first, and no heard rebuke is dropped from the first comparison',()=>{
  const ends=paths();let named=0,rebuked=0;
  for(const a of ends){
    const history=a.state.history,moment=characterMoment(work,a,work.readings[0].passage);
    assert(history.includes(moment));assert.equal(moment.speaker,'father');assert.notEqual(moment.action,'g-quiet');
    if(history.some(h=>h.action==='g-name')){named++;assert.equal(moment.action,'g-name');}
    if(history.some(h=>h.speaker==='father'&&h.origin.kind==='adapted')){rebuked++;assert.equal(moment.origin.kind,'adapted');}
  }
  assert.equal(named,13);assert.equal(rebuked,17);
});

test('Gildong primary comparison keeps its priority while its optional passages use the latest match',()=>{
  assert.deepEqual(work.readings.filter(r=>r.momentPriority).map(r=>r.passage),['honggildong-name']);
  const route=paths().find(a=>a.state.history.map(h=>h.action).join()==='g-name,g-why,g-sorrow');
  assert.equal(characterMoment(work,route,'honggildong-father').action,'g-sorrow');
  const leaving=paths().find(a=>a.state.history.some(h=>h.action==='g-outside'));
  assert.equal(characterMoment(work,leaving,'honggildong-mother').action,'g-outside');
});

test('an untouched example follows the meaning and is recorded as the example, not as student writing',()=>{
  const ui=composer();assert.equal(ui.draft,example('g-name'));
  ui.chooseMeaning('g-hard');assert.equal(ui.draft,example('g-hard'));assert.equal(ui.authoredSpeech(),undefined);
  const item=commit(ui).state.history[0];assert.equal(item.authored,false);assert.equal(item.speech,example('g-hard'));assert.equal(item.action,'g-hard');
  assert(!item.facts.calledFather);
  ui.editing=false;ui.chooseMeaning('g-chance');ui.openComposer();assert.equal(ui.draft,example('g-chance'));
  assert.deepEqual(ui.snapshot().drafts,[]);
});

test('text that was really typed stays student writing even when it equals an example, through meaning, cancel and reload',()=>{
  const store=memory(),ui=composer('g-name',store);ui.writeDraft(example('g-name'));
  ui.chooseMeaning('g-hard');assert.equal(ui.draft,example('g-name'));assert.equal(ui.authoredSpeech(),example('g-name'));
  ui.editing=false;assert.equal(ui.authoredSpeech(),undefined);ui.chooseMeaning('g-chance');ui.openComposer();assert.equal(ui.draft,example('g-name'));
  ui.persist();const again=new CharacterExperience(store);again.configure(work);again.restore(store.get(ui.attempt.id));
  assert(again.draftEdited);assert.equal(again.selected,'g-chance');assert.equal(again.authoredSpeech(),example('g-name'));
  const item=commit(again).state.history[0];assert.equal(item.authored,true);assert.equal(item.speech,example('g-name'));assert.equal(item.action,'g-chance');
  assert.deepEqual(again.snapshot().drafts,[example('g-name')]);
});

test('an untouched example restored mid-composer stays an example; a saved flag is not invented',()=>{
  const store=memory(),ui=composer('g-name',store);ui.chooseMeaning('g-hard');ui.persist();
  const again=new CharacterExperience(store);again.configure(work);again.restore(store.get(ui.attempt.id));
  assert.equal(again.draftEdited,false);assert.equal(again.draft,example('g-hard'));assert.equal(again.authoredSpeech(),undefined);
});

test('empty and over-long drafts survive a meaning change and stay blocked until corrected',()=>{
  for(const value of ['','가'.repeat(101)]){
    const ui=composer();ui.writeDraft(value);ui.chooseMeaning('g-chance');assert.equal(ui.draft,value);
    assert.equal(commit(ui),ui.attempt);
    const store=legacyStore(ui),revision=ui.attempt.state.revision; store.commit(revision); assert.equal(ui.attempt.state.revision,revision); assert.match(store.getSnapshot().error,/써 주세요|자 안으로/);
  }
});

test('after cancelling a written draft the two buttons name what each one does',()=>{
  const ui=composer();ui.writeDraft('내가 쓰던 말');ui.editing=false;
  const html=renderLegacy(ui);assert.match(html,/쓰던 말로 돌아가기/);assert.match(html,/예시 문장으로 말하기/);assert(!html.includes('내가 쓰던 말'));
  assert.equal(ui.authoredSpeech(),undefined);
  const plain=composer();plain.editing=false;const view=renderLegacy(plain);assert.match(view,/내 말로 고쳐 쓰기/);assert.match(view,/이렇게 말하기/);
  const other=new CharacterExperience();other.configure('happy-prince-v1');other.selected=characterChoices(other.work,other.attempt)[0].id;other.page='play';other.draftEdited=true;other.draft='x';
  assert.match(renderLegacy(other),/쓰던 말로 돌아가기/);assert.match(renderLegacy(other),/예시 문장으로 말하기/);
});

test('reading screens state context once, the composer states the meaning once, and comparison opens on the father page',()=>{
  const ui=new CharacterExperience();ui.configure(work);const p=ui.passage(0);
  ui.page='original';ui.sourcePage=0;assert(renderLegacy(ui, 'source').includes(p.context));
  for(const page of [1,2]){ui.sourcePage=page;assert(!renderLegacy(ui, 'source').includes(p.context));}
  assert.equal(ui.comparePage(),1);
  const c=composer();assert.equal((renderLegacy(c, 'actions').match(/class="palace-meaning"/g)||[]).length,1);
  const summary=ui.passage(1);assert.equal(summary.readingLabel,'원작 요약');assert.match(summary.title,/요약/);assert(!summary.title.includes('망설임'));
  assert.equal(work.extraReadingsLabel,'요약과 다른 대목 읽기');
});

test('the closing sources name only what this route heard and keep transcript lines out of the student screen',()=>{
  const ui=new CharacterExperience();ui.configure(work);ui.page='finish';
  for(const a of paths()){
    ui.attempt=a;const html=renderLegacy(ui, 'sources');
    assert(!html.includes('전사본'));assert(!html.includes('체험 대사는 제작진이 새로'));
    for(const h of ui.attempt.state.history){assert(html.includes(h.origin.note));assert(html.includes(sourceRelationLabels[h.origin.kind]));}
    for(const h of ui.attempt.state.history)assert(html.includes(h.response));
  }
  assert.match(work.nodes.pause.choices[0].after['g-hear'].text,/들어 보니/);assert.equal(work.nodes.pause.choices[0].after['g-hear'].origin.kind,'adapted');
  const route=paths().find(a=>a.state.history.map(h=>h.action).join()==='g-hard,g-hear,g-sorrow');
  assert(!route.state.history.at(-1).response.includes('계속'));
  assert.equal(work.nodes.mother.choices.find(c=>c.id==='g-outside').reply.origin.kind,'adapted');
});

test('the draft v2 record stays a read-only copy under the v3 manuscript',()=>{
  assert.equal(work.version,'gildong-conversation-v3');
  const store=memory(),ui=new CharacterExperience(store);ui.configure(work);ui.attempt=paths()[0];ui.page='finish';ui.responses={'honggildong-name':'v2_당시생각'};
  const record=structuredClone(ui.record('finished'));assert(characterRecordRestorable(record));
  const old={...record,script:'gildong-conversation-v2#00000000',attempt:{...record.attempt,version:'gildong-conversation-v2'}};
  assert(!characterRecordRestorable(old));assert.equal(old.responses['honggildong-name'],'v2_당시생각');assert(old.snapshot.lines.length>0);
});
