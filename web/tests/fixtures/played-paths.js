import assert from 'node:assert/strict';
import {createEnsembleWorld, ensembleNode, ensembleStep, ensembleChoices, ensemblePartnerChoice} from '../../dist/ensemble-engine.js';
import {soloDialogueSpeech} from '../../dist/ensemble-content-v13.js';

const family='honggildong-v3', prince='happy-prince-v1', rabbit='palace-draft-v4', emperor='emperor-clothes-v1', school='everlasting-shirt-v1';

export function finish(id,seat,route,edition) {
 let w=createEnsembleWorld(id,seat===0?['me','peer']:['peer','me'],edition);
 const queue=route.split(' ');
 while (w.node!=='end') {
  assert(w.revision<80);
  const n=ensembleNode(w), actor=n.paired?seat:n.actor;
  const action=queue.shift() ?? (actor===seat ? ensembleChoices(w,seat)[0].id : ensemblePartnerChoice(w));
  w=ensembleStep(w,actor,action,soloDialogueSpeech(w,action));
 }
 assert.deepEqual(queue,[]);
 return w;
}

export const scenarios=[
 [family,0,'wish rule','reason','leave',/다른 집 아이들/,/길동아/],
 [rabbit,1,'liver separate-evidence claim','both','quote',/직접 확인/,/토끼의 말/],
 [prince,1,'request accept deliver fan','brief','report',/작은 방/,/잠이/],
 [school,1,'greet fire private','listen','question',/물러선/,/딱 한마디/],
 [emperor,1,'separate-notes both compare inspect praise to-crowd follow','ask','continue',/가까이/,/먼저 입/]
];
