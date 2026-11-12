import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { episodes } from '../dist/episode-registry.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { replayDiscussion } from '../dist/discussion-engine.js';
import { historyOf, validAttempt } from '../dist/story-engine.js';

const out=resolve(process.argv[2]||'output/development/revision-2026-11-07/phase-l-shared-grounding');
await mkdir(out,{recursive:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
const current=await readFile('web/dist/story-app.js','utf8');
// These are current route facts, not a quality judgment or proof of browser entry.
assert(current.includes("selectedEpisodeId === defaultEpisode.id && role === 'rabbit'"));
assert(current.includes("else start('solo', role)"));
const rows=[];
for(const e of episodes) for(const r of e.roles) {
  if(characterWorkFor(e.id,r.id)||e.id==='palace-draft-v4'&&r.id==='rabbit')continue;
  const own=e.scenes.find(s=>s.actor===r.id);
  for(const c of own.choices){
    const attempt=replayDiscussion(e.id,r.id,c.id);
    assert(validAttempt(attempt));
    const history=historyOf(attempt);
    assert.equal(history.find(x=>x.scene.actor===r.id).choice.id,c.id);
    rows.push({episode:e.id,role:r.id,roleName:r.name,choice:c.id,actions:attempt.actions,
      routeScope:'Current solo start fallback and same-character replay model; browser entry not proven by this tool.',
      steps:history.map(({scene,choice})=>({scene:scene.id,actor:scene.actor,situation:scene.text,action:choice.id,label:choice.label,response:choice.response,responseSha256:hash(choice.response)})),
      warrant:'not-reviewed-in-this-audit'});
  }
}
const sources=[['evidence/literature/phase37/happy-prince.txt',[[612,690],[702,750],[785,846],[900,976]]],['evidence/literature/phase37/emperor-wikisource.txt',[[1034,1062]]]];
const anchors=[];
for(const [path,ranges] of sources){const raw=await readFile(path);const lines=raw.toString().split(/\r?\n/);for(const [start,end] of ranges)anchors.push({path,sha256:hash(raw),lines:[start,end],exactText:lines.slice(start-1,end).join('\n'),scope:'Main read this range; not whole anthology or expert Danish collation.'});}
const inputs={};
for(const p of ['web/dist/story-app.js','web/dist/story-engine.js','web/dist/discussion-engine.js','web/dist/episode-registry.js','web/dist/own-reading-data.js','web/dist/happy-prince-data.js','web/dist/emperor-clothes-data.js','web/dist/character-experience-data.js'])inputs[p]=hash(await readFile(p));
await writeFile(resolve(out,'reachable-cases.json'),JSON.stringify({scope:'Current four shared-role default replay paths. Units and paths are not literary approvals. The optional deep-swallow reader is separate.',roles:[...new Set(rows.map(r=>r.role))],paths:rows.length,inputs,cases:rows},null,2)+'\n');
await writeFile(resolve(out,'source-anchors.json'),JSON.stringify({scope:'Existing acquired editions. No new external source or rights verification.',anchors},null,2)+'\n');
console.log(JSON.stringify({roles:[...new Set(rows.map(r=>r.role))],paths:rows.length,sourceRanges:anchors.length,out}));
