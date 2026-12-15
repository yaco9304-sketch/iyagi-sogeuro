// Read the local saved evidence after the browser suites finish.
// Run from the repository root, with stdout redirected to 검증수치.json.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import '../../../web/server/room-store.js';
import {ensembleDigest} from '../../../web/server/ensemble-flow.js';
import {gestures,gesturePlates,gestureStills} from '../../../web/tests/fixtures/choice-gestures.js';
const arrivals=[...gesturePlates,...gestureStills];
const dir = 'output/development/choice-sound-20261215/';
const text = file => readFileSync(file,'utf8');
const json = file => JSON.parse(text(file));
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const sum = (rows,read) => rows.reduce((total,row,index) => total + read(row,index),0);
const before = json(dir+'before.json'), after = json(dir+'after.json');
const audit = json(dir+'continuity.json');
const paths = json(dir+'routes.json');
const media = json('evidence/media/choice-sound-20261215.json');
const old = json('docs/development/선택의-여파-2026-12-14/검증수치.json');
const edition = 'ensemble-v18';
assert.equal(paths.edition,edition);
assert.equal(media.edition,edition);
assert.equal(after.length,5);
const baseline=json('docs/development/선택-반응-재생성-2026-12-15/검증수치.json');
assert.equal(hash(dir+'before.json'),baseline.sha256['after.json']);
const heard=json(dir+'heard.json');
const audio=Object.values(media.sounds.results);
assert.equal(audio.length,11);
const structure = books=>books.map(b=>b.cases.map(c=>({
  node:c.node,seat:c.seat,prefix:c.prefix,choices:c.choices.map(({id,label,partner,prompt,at,target,phase,next})=>
    ({id,label,partner,prompt,at,target,phase,next}))
})));
assert.deepEqual(structure(before),structure(after),'The action menu, partner responses or paths changed.');
const art=Object.values(media.stills), films=Object.values(media.clips);
const production=[...art,...films,...audio];
const inventory=new Map(json('evidence/media/inventory.json').files.map(v=>[v.path,v]));
for (const asset of [...Object.values(media.flow), ...Object.values(media.kling), ...production]) {
  assert.equal(hash(asset.path),asset.sha256,asset.path);
  const row=inventory.get(asset.path);
  assert.equal(row?.sha256,asset.sha256,'inventory '+asset.path);
  assert(!['unresolved','capture_candidate'].includes(row.category),asset.path);
  if (typeof asset.original==='string') assert.equal(hash(asset.original),asset.source_sha256);
  else if(asset.original)assert.equal(hash(asset.original.path),asset.original.sha256);
}
for (const f of films) {
  assert.equal(f.video.codec_name,'h264');
  assert(+f.video.duration < 3);
}
assert.equal(new Set(production.map(a=>a.sha256)).size,production.length);
assert.equal(new Set(arrivals.map(row=>row[0])).size,arrivals.length);
assert.equal(arrivals.length*2,art.length);
const filmCues=arrivals.flatMap(r=>r[5]?[r[5]]:[]).sort();
assert.equal(filmCues.length,films.length);
for (const [name,,,,,cue] of arrivals) {
  for (const suffix of ['','-640']) assert(media.stills['web/dist/assets/scenes/'+name+'-v18'+suffix+'.webp']);
  if(cue) assert(media.clips['web/dist/assets/reactions/cue-'+cue+'.mp4']);
}
for(const a of audio)assert.equal(hash(a.path),a.sha256);
const books=after.map(({episode,title,cases,summary:s,followups})=>{
  const baseline=before.find(b=>b.episode===episode);
  const prior=baseline.summary;
  const changed=sum(cases,(row,i)=>row.choices.filter((a,j)=>{
    const oldChoice=baseline.cases[i].choices[j];
    return a.src!==oldChoice.src || a.video!==oldChoice.video;
  }).length);
  const digest=ensembleDigest(episode,edition);
  assert.equal(digest,old.v18[episode]);
  const rows=audit.filter(r=>r.episode===episode);
  assert.equal(rows.length,4);
  for(const row of rows)assert.deepEqual(row.failures,[]);
  const branches=paths.books.find(b=>b.episode===episode);
  assert.deepEqual(branches.failures,[]);
  assert.equal(branches.early,0);
  const visuals=arrivals.filter(row=>row[1]===episode);
  const samples=heard.find(b=>b.episode===episode).samples;
  assert.equal(visuals.filter(r=>r[5]).length,1);
  assert.equal(s.artSame,0);
  assert.equal(s.delayed,0);
  assert.equal(s.artAndClipSame,0);
  assert.equal(followups.length,0);
  assert.equal(s.own,prior.own);
  for(const delayed of baseline.followups) {
    const row=cases.find(c=>c.node===delayed.node && c.seat===delayed.seat);
    const pair=delayed.ids.map(id=>row.choices.find(a=>a.id===id));
    assert(pair.every(c=>c.consequence));
    assert.notEqual(pair[0].consequence,pair[1].consequence);
  }
  for (const row of cases) for (const choice of row.choices) assert.notEqual(row.src,choice.src);
  return {episode,title,digest,
    decisions:s.decisions, actions:sum(cases,c=>c.choices.length),changed,pairs:s.pairs,
    comparable:s.own,visibleBefore:prior.own-prior.artAndClipSame,visibleNow:s.own-s.artAndClipSame,
    artSameBefore:prior.artSame,artSameNow:s.artSame,
    identicalBefore:prior.sameFields,identicalNow:s.sameFields,
    delayedBefore:prior.delayed,delayedNow:s.delayed,
    laterDifferenceBefore:prior.laterDifference,laterDifferenceNow:s.laterDifference,
    withSound:samples.length,
    states:sum(rows,r=>r.states),solo:sum(rows.filter(r=>r.solo),r=>r.checks),
    withPeer:sum(rows.filter(r=>!r.solo),r=>r.checks),sameImage:0,
    endings:Object.keys(branches.endings).length,early:branches.early,
    plates:visuals.length,clips:visuals.filter(r=>r[5]).length};
});
const total = Object.fromEntries(Object.keys(books[0]).filter(k=>typeof books[0][k]==='number')
  .map(k=>[k,sum(books,r=>r[k])]));
assert.equal(total.comparable,264);
assert.equal(total.actions,395);
assert.equal(total.plates,40);
assert.equal(total.identicalBefore,5);
assert.equal(total.identicalNow,0);
function browser(engine) {
  const path = (suite,file='log') => dir+'qa/'+suite+'-'+engine+'/'+file;
  const lines=suite=>text(path(suite)).trim().split('\n');
  const pages=json(path('choice-passage','pages.json'));
  const spreads=json(path('spreads','ratings.json'));
  const choices=json(path('illustrated-choices','targets.json'));
  for (const issues of [pages.errors,spreads.issues,choices.errors]) assert.deepEqual(issues,[]);
  const gallery=text(dir+'qa/preview.log'), comparisons=json(path('played-fork','pair.json'));
  assert.deepEqual(comparisons.issues,[]);
  assert.equal(comparisons.findings.length,36);
  assert(gallery.includes((engine==='chrome'?'chromium':engine)+' 40 spreads x 4 sizes, 5 films [] [] []'));
  assert.equal(new Set(spreads.results.map(t=>t.id+'/'+t.width)).size,total.decisions*4);
  const photos=lines('choice-art');
  assert(photos.every(t=>t.endsWith(' ok')));
  assert.equal(new Set(photos).size,380);
  const video=lines('choice-clips');
  assert(video.every(t=>t.endsWith(' ok')));
  const videoModes=Object.fromEntries(['play','saving','slow','interrupt','failure','reduced','quiet','speaking','late-sound'].map(m=>
    [m,video.filter(l=>l.split(' ')[2]===m).length]));
  for(const width of [568,640,667,844,1024,1366]) assert(video.includes('minister '+width+' play king-rumor ok'));
  assert.equal(videoModes.play,152);
  for(const mode of ['saving','slow','interrupt','failure','reduced'])assert.equal(videoModes[mode],6);
  for(const mode of ['quiet','speaking','late-sound'])assert.equal(videoModes[mode],1);
  const picture=lines('picture-scenes'), together=picture.filter(t=>t.startsWith('pair '));
  assert.equal(together.length,36);
  assert(together.every(t=>t.endsWith(' ok')));
  for (const id of filmCues)assert.equal(together.filter(t=>t.startsWith('pair '+id+' ')).length,3);
  const journeys=[];
  for (const [suite,width,height] of [['phone',844,390],['journey',1024,768],['laptop',1366,768]]) {
    const results=json(path(suite,'routes.json'));
    assert.equal(results.length,gestures.length);
    assert.deepEqual(results.map(r=>r.cue).sort(),filmCues);
    for(const r of results){
      assert.deepEqual(r.viewport,{width,height});
      assert.equal(r.touch,width<1200);
      assert.equal(r.steps[0],'혼자 하기');
      assert(r.steps.some(s=>s.startsWith('전체 원작 둘러보기')));
      assert(r.steps.includes('내 생각 보관하기'));
      assert(r.steps.at(-1).includes('다시 해 보기'));
      assert(r.clips.includes('cue-'+r.cue+'.mp4'));
      assert(r.sounds.length);
      assert(lines(suite).includes([r.episode,r.role,r.cue,r.ending,'ok'].join(' ')));
      journeys.push([width,r.episode,r.ending]);
    }
  }
  const echoes=Number(/^(\d+) readings \[\]$/m.exec(text(path('choice-echoes')))?.[1]);
  assert.equal(echoes,168);
  return {fullJourney:journeys.length,cues:filmCues.length,interactiveSpreads:spreads.results.length,
    plates:photos.length,passages:pages.checks.length,echoes,pictureActions:sum(choices.checks,r=>r.results.length),
    videoModes,pairedClips:together.length,pictureScenes:picture.length,comparisons:comparisons.findings.length,
    preview:arrivals.length*4};
}
const chrome=browser('chrome'),webkit=browser('webkit');
assert.deepEqual(chrome,webkit);
const teacher = {};
for (const [suite,expected] of [['reading-results',25],['shared-reading-roles',20]]) {
  const log=text(dir+'qa/'+suite+'-chrome/log').trim().split('\n');
  assert(log.every(s=>s.startsWith('PASS ')));
  assert.equal(new Set(log).size,expected);
  teacher[suite]=expected;
}
const coach=text(dir+'qa/reading-coach-chain-chrome/log');
for (const mode of ['pair','same']) {
  assert(coach.includes(mode+' live submission and reply, cursor, no full refresh'));
  assert(coach.includes(mode+' five tasks, same goal, teacher confirmation, separate summaries, deletion'));
}
teacher.followupModes=2;
const writing=json(dir+'qa/class-writing-followup-chrome/browser-evidence.json');
assert.deepEqual(writing.errors,[]);
assert.equal(writing.checks.length,4);
assert(writing.checks.every(c=>c.result==='pass'));
teacher.writing=writing.checks.length;
const credits=text(dir+'qa/verify-credits.log');
for(const engine of ['chromium','webkit']) {
  assert(credits.includes(engine+' 85 files and 2 models, 11 sound credits, 5 reading credits ok'));
}
const unit=text(dir+'qa/unit.log');
const count=key=>Number(new RegExp('ℹ '+key+' (\\d+)').exec(unit)?.[1]);
assert(count('tests')>0);
assert.equal(count('tests'),count('pass'));
assert.equal(count('fail')+count('skipped')+count('cancelled')+count('todo'),0);
const history = {date:'2026-12-15',edition,baseline:'local v18 after the first 39 pictures and 7 clips',
  sha256:Object.fromEntries(['before.json','after.json','continuity.json','routes.json','heard.json','선택-반응-보기.html'].map(f=>[f,hash(dir+f)])),
  total,books,unitTests:count('pass'),browsers:['Chrome','WebKit'],perBrowser:chrome,teacherChrome:teacher,
  flow:{generated:Object.keys(media.flow).length,selected:Object.values(media.flow).filter(r=>r.selected).length},
  kling:{generated:Object.keys(media.kling).length,selected:films.length},
  files:{still:art.length,stillBytes:sum(art,a=>a.bytes),clip:films.length,clipBytes:sum(films,f=>f.bytes),
    sound:audio.length,soundBytes:sum(audio,a=>a.bytes)},
  scope:'Local synthetic sessions. Landscape browser viewports only. No observations of actual pupils.'};
console.log(JSON.stringify(history,null,2));
