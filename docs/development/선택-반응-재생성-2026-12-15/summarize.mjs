// Read the local saved evidence after the browser suites finish.
// Run from the repository root, with stdout redirected to 검증수치.json.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import '../../../web/server/room-store.js';
import {ensembleDigest} from '../../../web/server/ensemble-flow.js';
import {settledReactions} from '../../../web/tests/fixtures/settled-reactions.js';

const dir = 'output/development/flow-kling-20261215/';
const text = file => readFileSync(file,'utf8');
const json = file => JSON.parse(text(file));
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const sum = (rows,read) => rows.reduce((total,row,index) => total + read(row,index),0);
const before = json(dir+'before.json'), after = json(dir+'after.json');
const audit = json(dir+'continuity.json');
const paths = json(dir+'routes.json');
const media = json('evidence/media/reaction-refresh-20261215.json');
const old = json('docs/development/선택의-여파-2026-12-14/검증수치.json');
const edition = 'ensemble-v18';
assert.equal(paths.edition,edition);
assert.equal(media.edition,edition);
assert.equal(after.length,5);
assert.equal(hash(dir+'before.json'),old.surveySHA256,'use the preserved v18 survey');
const structure = books=>JSON.stringify(books.map(b=>b.cases),(key,value)=>
  ['src','video'].includes(key)?undefined:value);
const condensed=structure(before).replace(
  '임금은 베틀을 다시 보지 않고 행진 날을 맞았다. 이제 거리에 선 사람들과 마주하게 됐다.',
  '임금은 베틀에 들르지 않고 거리의 사람들 앞에 나섰다.');
assert.equal(hashOfText(structure(after)),hashOfText(condensed),'check the changed story, response or action');
function hashOfText(s) {return createHash('sha256').update(s).digest('hex')}

const art=Object.values(media.stills), films=Object.values(media.clips);
const production=[...art,...films];
const inventory=new Map(json('evidence/media/inventory.json').files.map(v=>[v.path,v]));
for (const asset of [...Object.values(media.flow), ...Object.values(media.kling), ...production]) {
  assert.equal(hash(asset.path),asset.sha256,asset.path);
  const row=inventory.get(asset.path);
  assert.equal(row?.sha256,asset.sha256,'inventory '+asset.path);
  assert(!['unresolved','capture_candidate'].includes(row.category),asset.path);
  if(asset.original) assert.equal(hash(asset.original),asset.source_sha256);
}
for (const f of films) {
  assert.equal(f.video.codec_name,'h264');
  assert(+f.video.duration < 3);
}
assert.equal(new Set(production.map(a=>a.sha256)).size,production.length);
assert.equal(new Set(settledReactions.map(row=>row[0])).size,settledReactions.length);
assert.equal(settledReactions.length*2,art.length);
const filmCues=settledReactions.flatMap(r=>r[5]?[r[5]]:[]).sort();
assert.equal(filmCues.length,films.length);
for (const [name,,,,,cue] of settledReactions) {
  for (const suffix of ['','-640']) assert(media.stills['web/dist/assets/scenes/'+name+'-v18'+suffix+'.webp']);
  if(cue) assert(media.clips['web/dist/assets/reactions/cue-'+cue+'.mp4']);
}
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
  const visuals=settledReactions.filter(row=>row[1]===episode);
  assert.equal(s.own,prior.own);
  assert.equal(s.sameFields,followups.length);
  assert.equal(s.sameFields,s.laterDifference);
  assert.equal(s.artAndClipSame,s.sameFields+s.visualSameResponseDifferent);
  for (const row of cases) for (const choice of row.choices) assert.notEqual(row.src,choice.src);
  return {episode,title,digest,
    decisions:s.decisions, actions:sum(cases,c=>c.choices.length),changed,pairs:s.pairs,
    comparable:s.own,visibleBefore:prior.own-prior.artAndClipSame,visibleNow:s.own-s.artAndClipSame,
    otherImmediate:s.visualSameResponseDifferent,
    deferred:followups.map(q=>({node:q.node,actions:q.ids,continued:q.probe.continued,fields:q.probe.fields})),
    states:sum(rows,r=>r.states),solo:sum(rows.filter(r=>r.solo),r=>r.checks),
    withPeer:sum(rows.filter(r=>!r.solo),r=>r.checks),sameImage:0,
    endings:Object.keys(branches.endings).length,early:branches.early,
    plates:visuals.length,clips:visuals.filter(r=>r[5]).length};
});
const total = Object.fromEntries(Object.keys(books[0]).filter(k=>typeof books[0][k]==='number')
  .map(k=>[k,sum(books,r=>r[k])]));
total.deferred=sum(books,r=>r.deferred.length);
assert.equal(total.visibleNow+total.otherImmediate+total.deferred,total.comparable);
function browser(engine) {
  const path = (suite,file='log') => dir+'qa/'+suite+'-'+engine+'/'+file;
  const lines=suite=>text(path(suite)).trim().split('\n');
  const pages=json(path('choice-passage','pages.json'));
  const spreads=json(path('spreads','ratings.json'));
  const choices=json(path('illustrated-choices','targets.json'));
  for (const issues of [pages.errors,spreads.issues,choices.errors]) assert.deepEqual(issues,[]);
  const gallery=text(dir+'qa/preview/log');
  assert(gallery.includes((engine==='chrome'?'chromium':engine)+' 39 spreads x 4 sizes, 7 films [] [] []'));
  assert.equal(new Set(spreads.results.map(t=>t.id+'/'+t.width)).size,total.decisions*4);
  const photos=lines('choice-art');
  assert(photos.every(t=>t.endsWith(' ok')));
  assert.equal(new Set(photos).size,220);
  const video=lines('choice-clips');
  assert(video.every(t=>t.endsWith(' ok')));
  const videoModes=Object.fromEntries(['play','saving','slow','interrupt','failure','reduced'].map(m=>
    [m,video.filter(l=>l.split(' ')[2]===m).length]));
  for(const width of [568,640,667,844,1024,1366]) assert(video.includes('minister '+width+' play king-rumor ok'));
  assert.equal(videoModes.play,132);
  for(const mode of ['saving','slow','interrupt','failure','reduced']) assert.equal(videoModes[mode],4);
  const picture=lines('picture-scenes'), together=picture.filter(t=>t.startsWith('pair '));
  assert.equal(together.length,filmCues.length*3);
  assert(together.every(t=>t.endsWith(' ok')));
  const realRoutes=json(path('journey','routes.json'));
  assert.equal(realRoutes.length,9);
  assert.deepEqual([...new Set(realRoutes.map(r=>r.cue))].sort(),filmCues);
  for(const r of realRoutes) {
    assert.equal(r.steps[0],'혼자 하기');
    assert(r.clips.includes('cue-'+r.cue+'.mp4'));
    assert(lines('journey').includes([r.episode,r.role,r.cue,r.result,'ok'].join(' ')));
  }
  const echoes=Number(/^(\d+) readings \[\]$/m.exec(text(path('choice-echoes')))?.[1]);
  assert.equal(echoes,168);
  return {fullJourney:realRoutes.length,cues:filmCues.length,interactiveSpreads:spreads.results.length,
    plates:photos.length,passages:pages.checks.length,echoes,pictureActions:sum(choices.checks,r=>r.results.length),
    videoModes,pairedClips:together.length,pictureScenes:picture.length,preview:39*4};
}
const chrome=browser('chrome'),webkit=browser('webkit');
assert.deepEqual(chrome,webkit);
const unit=text(dir+'qa/unit.log');
const count=key=>Number(new RegExp('ℹ '+key+' (\\d+)').exec(unit)?.[1]);
assert.equal(count('tests'),count('pass'));
assert.equal(count('fail')+count('skipped')+count('cancelled')+count('todo'),0);
const history = {date:'2026-12-15',edition,baseline:'local v18 prior to this illustration refresh',
  sha256:Object.fromEntries(['before.json','after.json','continuity.json','routes.json','선택-반응-미리보기.html'].map(f=>[f,hash(dir+f)])),
  total,books,unitTests:count('pass'),browsers:['Chrome','WebKit'],perBrowser:chrome,
  flow:{generated:Object.keys(media.flow).length,selected:Object.values(media.flow).filter(r=>r.selected).length},
  kling:{generated:Object.keys(media.kling).length,selected:films.length},
  files:{still:art.length,stillBytes:sum(art,a=>a.bytes),clip:films.length,clipBytes:sum(films,f=>f.bytes)},
  scope:'Local synthetic sessions and landscape browser viewports. Deferred means a difference exists on a subsequent path. No classroom trial or production deployment.'};
console.log(JSON.stringify(history,null,2));
