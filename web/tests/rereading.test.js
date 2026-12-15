import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { books } from '../src/contracts/books.ts';
import { catalog, shelfHistory } from '../src/services/rereading.ts';
import { compareChoice } from '../src/books/choice-comparison.ts';
import { ReadingNotes } from '../dist/reading-notes.js';
import { ensembleVersion, ensembleWorks, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { ensembleReadings } from '../dist/ensemble-readings.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep, ensembleEnding } from '../dist/ensemble-engine.js';
import { classDiscoveries } from '../server/class-discoveries.js';
import { characterChoices, createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { dialogueActivity, dialogueDefinitions, dialogueNextIds, dialogueEnded } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { characterScript } from '../dist/character-script.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { RoomStore } from '../server/room-store.js';
import { classroomInfo, createClassroom, joinClassroom } from '../server/classroom-store.js';

function disk() {
  const values = new Map();
  return {get length(){return values.size;}, key:i=>[...values.keys()][i] ?? null,
    getItem:key=>values.get(key) ?? null, setItem:(key,value)=>values.set(key,value), removeItem:key=>values.delete(key)};
}
function advance(world) {
  const node=ensembleNode(world), actor=node.paired ? 0 : node.actor;
  return ensembleStep(world,actor,ensembleChoices(world,actor)[0].id);
}
test('every current decision links to text in its own book and distinguishes invented scenes', () => {
  const examples = [
    ['palace-draft-v4','shore','육지에서 토끼가 한 말','토끼:'],
    ['honggildong-v3','den','힘을 쓴 두 모습','길동은 공부하러 왔다며'],
    ['happy-prince-v1','last-answer','보석을 받은 작가와 소녀','왕자는 성냥을 망가뜨린 소녀에게'],
    ['everlasting-shirt-v1','mother-sight','두 벌 남았다는 거짓말과 어머니의 눈','창남: “저의 어머니는'],
    ['emperor-clothes-v1','king-final-word','아이의 말 뒤에도 계속한 행진','‘이제 이 행진을'],
  ];
  for (const [episode,example,title,start] of examples) {
    const script=ensembleWorks[episode], pages=ensembleReadings(episode,ensembleVersion);
    for(const [node,turn] of Object.entries(script.nodes)) {
      if(turn.kind==='bridge' || turn.choices.length<2) continue;
      const picked=turn.choices[0], speech='내가 고쳐 쓴 말';
      const result=compareChoice(episode,ensembleVersion,{node,action:picked.id,label:picked.label,speech},script.scenes[turn.scene].title);
      assert.equal(result.mine,'“'+speech+'”');
      assert(pages.some(p=>p.title===result.title && p.text.includes(result.original)),episode+'/'+node);
      if (node === example) {
        assert.equal(result.title,title);
        assert(result.original.startsWith(start));
        assert.equal(result.nearby,false);
      }
      if (['palace-rabbit','household-evening','spring-answer','after-class','exposed-king'].includes(node)) assert.equal(result.nearby,true);
    }
  }
});
test('a newer original and its archive produce one rereading trail regardless of enumeration order', () => {
  const storage=disk(), book=books[0], id=randomUUID(), current='iyagi-ensemble-solo-v1:'+book.id+':seat0', archive='iyagi-ensemble-archive:'+id;
  let world=createEnsembleWorld(book.id,['me','peer']);
  while(world.node!=='end') world=advance(world);
  const saved=(savedAt)=>JSON.stringify({id,world,savedAt});
  storage.setItem(current,saved(200));storage.setItem(archive,saved(100));
  assert.deepEqual(shelfHistory(storage).trails.map(t=>[t.record.updatedAt,t.record.current]),[[200,true]]);
  storage.removeItem(current);storage.setItem(current,saved(100));
  assert.deepEqual(shelfHistory(storage).trails.map(t=>[t.record.updatedAt,t.record.current]),[[100,true]]);
});
for (const book of books) {
  test(book.title+' aggregates completed pairs once and keeps classroom map separate from student data', () => {
    const episode=book.id, room={episode,activityVersion:ensembleVersion};
    let world=createEnsembleWorld(episode,['a','b']);
    while (world.node!=='end') world=advance(world);
    const actual=ensembleEnding(world);
    const players=world.members.map(id=>({id,nickname:'학생이 쓴 이름'}));
    const map=classDiscoveries(room,[{...room,players,worlds:[world]},{...room,players,worlds:[world]}]);
    assert.deepEqual(map.endings,[{id:actual.id,title:actual.title}]);
    assert.equal(map.total,ensembleWorks[episode].endings.length);
    assert.deepEqual(new Set(map.roles),new Set(ensembleWorks[episode].roles));
    assert(!JSON.stringify(map).includes('학생이 쓴 이름'));
    const testRoom={...room,players:players.map(p=>({...p,test:true})),worlds:[world]};
    assert.deepEqual(classDiscoveries(room,[testRoom]).endings,[]);
    assert.deepEqual(classDiscoveries(room,[testRoom]).roles,[]);
    assert.deepEqual(classDiscoveries(room,[{...testRoom,players:[players[0],testRoom.players[1]]}]).endings,[]);
    assert.deepEqual(classDiscoveries(room,[{...room,players,worlds:[advance(createEnsembleWorld(episode,['a','b']))]}]).endings,[]);
    const server=new RoomStore();
    const teacher=createClassroom(server,{episode,role:book.roles.find(r=>r.connected).id,groups:1,activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,requestId:randomUUID()});
    const code=teacher.snapshot.code;
    assert.equal(teacher.snapshot.discoveries.total,map.total);
    assert(!('discoveries' in classroomInfo(server,code)));
    const student=joinClassroom(server,code,{group:1,nickname:'학생',protocol:9,requestId:randomUUID()});
    assert(!('discoveries' in server.get(student.snapshot.code,student.token,9)));
  });
}
test('reading a second scene reveals it without awarding an ending or stamp', () => {
  const book=books[0], storage=disk(), key='iyagi-ensemble-solo-v1:'+book.id+':seat0';
  let world=createEnsembleWorld(book.id,['me','other']);
  while (ensembleNode(world).scene===0) world=advance(world);
  storage.setItem(key,JSON.stringify({id:'first-read',world}));
  const history=shelfHistory(storage);
  assert.deepEqual(history.trails,[]);
  assert(history.visited.get(book.id).has(catalog(book).scenes[1]));
  storage.removeItem(key);
  assert.equal(shelfHistory(storage).visited.size,0);
});
test('solo source notebook separates source sentences, simulated narration and classroom notes', () => {
  const storage=disk(), notes=new ReadingNotes(()=>storage);
  const save=(scope,kind,text) => notes.update(scope,'read',{memo:'생각',passage:{page:'p',title:'대목',start:0,end:1,text,blocks:[{kind,label:'문장',text}]}});
  save('solo:literary-class-v3:mine','original','선택한 원작 문장');
  save('class:round/participant','original','수업에서만 읽은 문장');
  save('bookshelf:happy-prince-v1','source-based-fiction','체험용 장면');
  const result=shelfHistory(storage).notes;
  assert.deepEqual(result.filter(n=>n.quote).map(n=>n.quote),['선택한 원작 문장']);
  assert(!JSON.stringify(result).includes('수업에서만'));
});
test('both authored king endings have distinct slots and older unmatched text survives without earning a current ending', () => {
  const book=books.find(b=>b.id==='palace-draft-v4'), work=characterWorkFor(book.id,'king'), found=new Map();
  function walk(attempt) {
    if(attempt.state.place==='ended') {
      const {end}=attempt.state;
      found.set(end,attempt);return;
    }
    for(const choice of characterChoices(work,attempt)) walk(speakAsCharacter(work,attempt,choice.id));
  }
  walk(createCharacterAttempt(work));
  assert.deepEqual([...found.keys()].sort(),Object.keys(work.endings).sort());
  const rows=[...found].map(([id,attempt])=>({id:randomUUID(),kind:'character-experience',role:'king',work:book.id,script:characterScript(work),parentId:null,status:'finished',createdAt:1,updatedAt:2,attempt,ui:{},responses:{},snapshot:{workTitle:book.title,title:work.title,roleName:work.roleName,lines:[],readings:[],drafts:[],ending:work.endings[id].title+' '+work.endings[id].text}}));
  const old={...rows[0],id:'old-edition',script:'previous-edition',snapshot:{...rows[0].snapshot,ending:'저장돼 있던 결말 문장.'}};
  const storage=disk(), raw=JSON.stringify({version:1,records:[...rows,old]});storage.setItem(experienceStorageKey,raw);
  const {trails}=shelfHistory(storage);
  assert.equal(trails.filter(t=>catalog(book).keys.includes(t.key)).length,2);
  assert.deepEqual(trails[0].stops.map(s=>s.action),rows[0].attempt.state.history.map(turn=>'“'+turn.speech+'”'));
  assert(trails[0].stops.every((s,i)=>s.comparison?.original && new URL(s.href,'http://local/').searchParams.get('turn')===String(i)));
  assert(trails.find(t=>t.record.id===old.id).stops.every(s=>!s.href));
  assert.equal(trails.find(t=>t.record.id===old.id).record.snapshot.ending,old.snapshot.ending);
  assert.equal(storage.getItem(experienceStorageKey),raw);
});

test('historical dialogue, short discussion and deep-reading classrooms count their own kind of result', () => {
  const definition=dialogueDefinitions[dialogueActivity];
  const room={episode:definition.episode,role:definition.role,activityVersion:dialogueActivity,players:[{id:'a'},{id:'b'}]};
  const actions=[];
  while(!dialogueEnded(actions,definition)) actions.push({action:dialogueNextIds(actions,definition)[0]});
  const dialogue=classDiscoveries(room,[{...room,dialogue:{a:{actions},b:{actions:[{action:'unavailable'}]}}}]);
  assert.equal(dialogue.kind,'ending');
  assert.equal(dialogue.endings.length,1);
  const rd={episode:'happy-prince-v1',role:'prince-swallow',activityVersion:'literary-class-v3',players:room.players,readers:{a:{choices:{first:'a',final:'take'}}},acks:{read:{a:true}}};
  const deep=classDiscoveries(rd,[rd]);
  assert.equal(deep.kind,'route');
  assert.equal(deep.total,9);
  assert.equal(deep.endings.length,1);
  const short={episode:'palace-draft-v4',role:'rabbit',players:room.players,acks:{read:{a:true}}};
  const choice=choiceScene(short.episode,short.role).choices[0];
  const paths=classDiscoveries(short,[{...short,submissions:{a:{first:{action:choice.id},final:{action:choice.id}}}}]);
  assert.equal(paths.kind,'route');
  assert.deepEqual(paths.endings,[{id:choice.id,title:choice.label}]);
});
