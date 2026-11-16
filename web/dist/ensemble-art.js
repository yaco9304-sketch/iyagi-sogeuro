import { ensembleArtCatalog as art } from './ensemble-art-catalog.js';

// This takes the same filtered view as the reader, never the world's private facts.
export function ensembleArt(view) {
 if(!view)return null;
 const events=view.events||[],has=(node,action)=>events.some(e=>e.node===node&&(!action||e.action===action));
 const last=events.at(-1), pick=key=>art[key];
 switch(view.episode){
  case 'palace-draft-v4':
   if(view.scene===2)return pick(has('plea','plead')?'t04':'shore');
   if(has('escort','delay'))return pick('t03b');
   if(has('claim','stop')&&!has('answer'))return pick('t01b');
   if(has('relay','check'))return pick('t02b');
   return pick(view.seat===0?'court':'rabbit');
  case 'honggildong-v3':
   if(view.scene===3)return null; // Original-reading bridge; no invented outside outcome.
   if(view.scene===1)return pick(view.seat===0?'mother':'gildong-mother');
   if(view.scene===0){
    const reply=events.find(e=>e.node==='father');
    if(reply&&view.seat===0)return pick({listen:'h01',rule:'h02',comfort:'h03'}[reply.action]);
   }
   return pick(view.seat===0?'father':'gildong');
  case 'happy-prince-v1': {
   if(has('gold-answer','give'))return pick('p04');
   if(has('last-answer','deliver'))return pick('p05');
   if(has('eye-answer','deliver')||has('eye-final','deliver'))return pick('p03b');
   // The room and sleeping mother are only in the swallow's own observed view.
   if(view.seat===1&&(view.node==='ruby-observe'||view.node==='ruby-report'))return pick('ruby-room');
   if(has('ruby-report'))return pick(view.seat===0?'ruby-returned':'statue');
   if(has('ruby-deliver','deliver'))return pick(view.seat===0?'ruby-away':'statue');
   if(has('ruby-answer','decline')||has('ruby-reanswer','decline'))return pick('p02');
   if(has('ruby-answer','accept')||has('ruby-reanswer','accept'))return pick('p01');
   return pick(view.seat===0?'ruby-before':'statue');
  }
  case 'everlasting-shirt-v1':
   if(view.scene===2)return pick('s05');
   if(view.scene===1){
    const reply=events.find(e=>e.node==='teacher');
    if(reply&&view.seat===0)return pick({allow:'s01',listen:'s02',question:'s03'}[reply.action]);
   }
   return pick(view.seat===0?'teacher':'s04');
  case 'emperor-clothes-v1':
   if(view.scene===2)return pick(has('last','pause')?'e04d':'procession');
   if((has('king','delay')||has('after-question','delay')||has('inspection','delay')))return pick('e03b');
   if(view.node==='inspection'||view.node==='truth-response')return pick('loom');
   if(has('king','question')&&!has('after-question'))return pick('e02');
   if(last?.node==='report'&&last.action==='truth'&&view.seat===1)return pick('e01');
   if(view.scene===0)return pick(view.seat===0?'loom':'king');
   return pick(view.seat===0?'king':'minister');
  default:return null;
 }
}
