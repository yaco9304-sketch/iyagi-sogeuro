// Local research view. No room server, browser storage, student writing or network.
import { strict as assert } from 'node:assert';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { pictureAt } from '../../../web/dist/ensemble-picture-scenes.js';
import { ensembleEditions } from '../../../web/dist/ensemble-content.js';
import { createEnsembleWorld, ensembleStep, ensembleWorldView, ensembleNode, ensemblePartnerChoice } from '../../../web/dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../../../web/dist/ensemble-content-v13.js';
import { turnIllustration } from '../../../web/dist/ensemble-turn-art.js';
import { choiceClip } from '../../../web/dist/choice-clips.js';
import { princeProseEdition, princeProseText } from '../../../web/dist/prince-pilot-prose.js';
import { ensembleStateKey } from '../../../web/tests/ensemble-state-key.js';

// Preserve the original survey as the default even when the production edition changes.
const version = process.env.SURVEY_EDITION || 'ensemble-v17';
assert.ok(Object.hasOwn(ensembleEditions,version));
const ensembleWorks = ensembleEditions[version];
// Load existing copy and point-of-view helpers without generating any product build files.
async function readHelpers() {
  const pkg = new URL('../../../web/package.json',import.meta.url);
  const { build } = createRequire(pkg)('esbuild');
  const tmp = mkdtempSync(join(tmpdir(),'iyagi-read-'));
  const outfile = join(tmp,'client.mjs');
  try {
    await build({stdin:{contents:[
      "export {choiceMoment, choicePrompt} from './src/experience/ChoiceMoment.tsx'",
      "export {turnLine} from './src/experience/partner-line.ts'",
      "export {simpleChoice} from './src/experience/choice-language.ts'",
    ].join('\n'),resolveDir:fileURLToPath(new URL('.',pkg))},outfile,
      platform:'node',bundle:true,format:'esm',write:true});
    return await import(pathToFileURL(outfile));
  } finally { rmSync(tmp,{force:true,recursive:true}); }
}
const {choiceMoment,choicePrompt,turnLine,simpleChoice} = await readHelpers();
const getView = world => {
  const v = ensembleWorldView(world, 'me');
  return { ...v, text: princeProseText(v, princeProseEdition) };
};
function move(world, actor, action) {
  // No custom speech. Use the supplied line where the manuscript has one.
  return ensembleStep(world, actor, action, soloDialogueSpeech(world, action));
}
function play(world, before, action) {
  // Same batching as createEnsembleStore.act in web/src/services/ensemble-store.ts.
  const partner = 1 - before.seat;
  let next = move(world, before.myTurn ? before.seat : partner, action);
  if (before.myTurn) {
    while (ensembleNode(next)?.actor === partner && !ensembleNode(next).paired) {
      const reply = ensemblePartnerChoice(next);
      assert.ok(reply);
      next = move(next, partner, reply);
      if (before.episode !== 'happy-prince-v1') break;
    }
  }
  return next;
}
const image = (v, prior) => {
  const a = turnIllustration(v, prior);
  assert.ok(a && existsSync(new URL('../../../web/dist/' + a.src, import.meta.url)));
  return a.src;
};
const pairwise = xs => xs.flatMap((a,i) => xs.slice(i+1).map(b=>[a,b]));
function transition(world,v,action,src) {
  const seat=v.seat;
  const next = play(world,v,action.id), after=getView(next);
  const visible = after.events.filter(e => e.id>v.revision);
  const mine = visible.find(e=> e.actor===seat);
  const partner = visible.filter(e=> e.actor!==seat && !e.private).map(e=>turnLine(after,e,true).text);
  const moment=choiceMoment(after,true);
  const controls=pictureAt(after)?.points.filter(p=>after.choices.some(x=>x.id===p.action)).map(p=>p.label);
  const consequence=moment?.consequence || '';
  const prompt=choicePrompt(after,moment);
  const places=after.shorePositions;
  const video = choiceClip(v,after,true);
  if (video) assert.ok(existsSync(new URL('../../../web/dist/'+video.src, import.meta.url)));
  const result = {id:action.id,label:mine?.speech||(action.label && simpleChoice(action.label)),partner,controls,consequence,prompt,places,at:after.node,
    target:after.title, phase:after.node==='end'?'end':after.myTurn?'own':'wait',ending:after.ending?.id,endText:after.ending?.text,
    text:after.text, next:after.choices.map(c=>simpleChoice(c.label)),src:image(after,src),video:video?.src||''};
  return {next,result};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bodyKeys=['target','partner','text','next','consequence','prompt','places','controls'];
const sameResponse=(a,b)=>bodyKeys.every(k=>same(a[k],b[k]));
const identical=(a,b)=>a.phase==='own'&&b.phase==='own'&&a.src===b.src&&a.video===b.video&&sameResponse(a,b);

// Check all common continuations from this prefix, stopping once a difference is witnessed.
// Bound memory with depth-first traversal. Do not collapse histories with different past choices.
function probe(left,right,art) {
  const pending=[{left,right,art,steps:[]}];
  let tried=0, finishes=0, witness;
  while (pending.length) {
    const {left:A,right:B,art,steps}=pending.pop();
    if (witness && steps.length+1>=witness.continued.length) continue;
    assert.ok(steps.length<100);
    const a=getView(A), b=getView(B);
    assert.equal(a.myTurn,b.myTurn);
    const xo=a.myTurn?a.choices:[{id:ensemblePartnerChoice(A)}];
    const yo=b.myTurn?b.choices:[{id:ensemblePartnerChoice(B)}];
    if(a.myTurn)assert.deepEqual(xo.map(c=>c.id),yo.map(c=>c.id));
    assert.ok(xo.length);
    for (const [i,x] of xo.entries()) {
      const y=yo[i];
      const l=transition(A,a,x,art),r=transition(B,b,y,art);
      tried++;
      const fields=['phase','src','video','ending','endText',...bodyKeys].filter(k=>!same(l.result[k],r.result[k]));
      const continued=[...steps,[a.myTurn?'me':'partner',x.id,y.id]];
      if (fields.length){
        witness={continued,fields,targets:[l.result.at,r.result.at]};
        if (steps.length===0) return {tried,finishes,...witness};
        break;
      }
      if(l.result.phase==='end')finishes++;
      else pending.push({left:l.next,right:r.next,art:l.result.src,steps:continued});
    }
  }
  if (!witness) assert.ok(finishes>0);
  return {tried,finishes,...witness};
}
// One reproducible control path per pair. No assumption of equivalence across all other paths.
function follow(edge,a,b) {
  const start=edge.prefix.reduce((w,[actor,id])=>move(w,actor,id),
    createEnsembleWorld(edge.episode,edge.seat ? ['npc','me'] : ['me','npc'],version));
  assert.equal(start.node,edge.node);
  if (process.env.AUDIT_TRACE) console.error(edge.node,a.id,b.id);
  const begin=getView(start);
  let A=play(start,begin,a.id), B=play(start,begin,b.id);
  const changedFacts = [...new Set([...Object.keys(A.facts),...Object.keys(B.facts)])]
    .filter(k=>!same(A.facts[k],B.facts[k]));
  const prefix=[], log={node:edge.node,seat:edge.seat,ids:[a.id,b.id],changedFacts,prefix,probe:probe(A,B,a.src)};
  let src=a.src;
  for (let i=0;i<100;i++){
    const moveNext=w=>{
      const v=getView(w);
      const action=v.myTurn ? v.choices[0] : {id:ensemblePartnerChoice(w)};
      assert.ok(action?.id);
      return {actor:v.myTurn?'me':'partner',...transition(w,v,action,src)};
    };
    const left=moveNext(A), right=moveNext(B);
    const x=left.result,y=right.result;
    const fields=['phase','src','video','ending','endText',...bodyKeys].filter(k=>!same(x[k],y[k]));
    // If controls cease to correspond, do not count dissimilar inputs as delayed effects.
    if (left.actor!==right.actor || left.actor==='me'&&x.id!==y.id) return {...log, stop:'different-input'};
    prefix.push([left.actor,x.id,y.id]);
    if(fields.length)return {...log, stop:'visible',fields,targets:[x.at,y.at]};
    if(x.phase==='end')return {...log,stop:'same-end',end:x.ending};
    A=left.next;B=right.next;src=x.src;
  }
  throw Error('Exceeded control path length');
}
function collect(episode,work,seat) {
  const first = new Map(), seen = new Set(), key = ensembleStateKey(work);
  const queue = [{ world: createEnsembleWorld(episode, seat ? ['npc','me'] : ['me','npc'],version) }];
  // One early, reproducible prefix per reachable decision and role, not a frequency estimate.
  for (const {world, prior} of queue) {
    if (world.node === 'end') continue;
    const last = world.events.at(-1);
    const signature = JSON.stringify([key(world),last?.node,last?.action,prior]);
    if (seen.has(signature)) continue;
    seen.add(signature);
    const v = getView(world), src = image(v,prior);
    const actions = v.myTurn ? v.choices : [{id:ensemblePartnerChoice(world)}];
    const choices = actions.map(action => {
      const {next,result}=transition(world,v,action,src);
      queue.push({world:next, prior:src});
      return result;
    });
    if (v.myTurn && choices.length>1 && !first.has(v.node)) {
      first.set(v.node,{episode,seat,role:v.role,other:v.partnerRole,node:v.node,title:v.title,
        prefix:world.events.map(e=>[e.actor,e.action]),src,choices});
    }
  }
  return [...first.values()];
}
export function sample() {
  return Object.entries(ensembleWorks).map(([episode,work])=>{
    const cases=[0,1].flatMap(seat=>collect(episode,work,seat));
    const pairs = cases.flatMap(q=>pairwise(q.choices));
    const own = pairs.filter(([a,b])=>a.phase==='own'&&b.phase==='own');
    const followups = cases.flatMap(q=>pairwise(q.choices).filter(([a,b])=>identical(a,b)).map(([a,b])=>follow(q,a,b)));
    const count=f=>own.filter(([a,b])=>f(a,b)).length;

    return {episode, title:work.title, summary:{
      decisions:cases.length, pairs:pairs.length, own:own.length,
      artSame:count((a,b)=>a.src===b.src),
      artAndClipSame:count((a,b)=>a.src===b.src&&a.video===b.video),
      visualSameResponseDifferent:count((a,b)=>a.src===b.src&&a.video===b.video&&!sameResponse(a,b)),
      actionMenuDifferent:count((a,b)=>!same(a.next,b.next)),
      partnerDifferent:count((a,b)=>!same(a.partner,b.partner)),
      textDifferent:count((a,b)=>a.text!==b.text),
      sameFields:count(identical),
      delayed:followups.filter(row=>row.stop==='visible').length,
      laterDifference:followups.filter(row=>row.probe.fields).length,
    },cases,followups};
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const books=sample();
  console.error(JSON.stringify(books.map(({title,summary})=>({title,...summary}))));
  console.log(JSON.stringify(books));
}
