import { supportsEnsembleEvidence, isRevisedEdition } from './ensemble-content.js';
import { ensembleArtCatalog as art } from './ensemble-art-catalog.js';

// This takes the same filtered view as the reader, never the world's private facts.
export function ensembleArt(view) {
 if(!view)return null;
 const events=view.events||[],has=(node,action)=>events.some(e=>e.node===node&&(!action||e.action===action));
 const last=events.at(-1), pick=key=>art[key];
 const hasSceneMotion=view.edition==='ensemble-v8'||view.edition==='ensemble-v9'||isRevisedEdition(view.edition);
 switch(view.episode){
  case 'palace-draft-v4':
   // ensemble-v11: the rabbit kept in the palace never reaches the shore.
   if(view.node?.startsWith('palace-')||has('palace-kept'))return pick('t03b');
   if(view.scene===2){
    if(has('plea','plead'))return pick('t04');
    const shore=pick('shore');
    return hasSceneMotion ? {...shore,motion:'assets/reactions/tokki-shore-motion.mp4'} : shore;
   }
   if(has('escort','delay')||has('turtle-condition','hold'))return pick('t03b');
   if(has('claim','stop')&&!has('answer'))return pick('t01b');
   if(has('relay','check'))return pick('t02b');
   return pick(view.seat===0?'court':'rabbit');
  case 'honggildong-v3':
   if(view.edition==='ensemble-v12' && view.node==='end') {
    if(view.ending?.id==='home-study')return {src:'assets/full-story/gildong-annex.webp',width:1200,height:800,alt:'별채 밖의 아버지와 창 안에서 글을 읽는 길동.'};
    if(view.ending?.id==='home-mother')return pick(view.seat===0?'mother':'gildong-mother');
    if(view.seat===1)return pick('father');
    if(view.scene===3)return {src:'assets/full-story/gildong-stone-gate.webp',width:1200,height:800,alt:'길동이 산속 돌문 앞에 서 있다.'};
   }
   if(view.scene===3)return null; // Original-reading bridge; no invented outside outcome.
   if(view.scene===1)return pick(view.seat===0?'mother':'gildong-mother');
   if(view.scene===0){
    const reply=events.find(e=>e.node==='father');
    if(reply&&view.seat===0)return pick({listen:'h01',rule:'h02',comfort:'h03'}[reply.action]||'father');
    if(!reply&&view.seat===0&&hasSceneMotion)return {...pick('father'),motion:'assets/reactions/gildong-moon-motion.mp4'};
   }
   return pick(view.seat===0?'father':'gildong');
  case 'happy-prince-v1': {
   if (view.edition === 'ensemble-v12') {
    const winter = ['prince-winter', 'winter-memory'].includes(view.node);
    const nile = ['egypt', 'nile-memory', 'spring-choice'].includes(view.node);
    if (winter || nile) {
     if (view.seat === 0) return winter || has('prince-winter') ? pick('prince-winter') : pick('statue');
     return nile || has('egypt') ? pick('prince-nile') : pick('statue');
    }
   }
   // ensemble-v11: after the swallow leaves, both seats see the statue alone.
   if(['egypt','prince-winter','spring-choice','spring-meeting','spring-alone'].includes(view.node)||has('egypt'))return pick('statue');
   // Only the observing swallow sees these moments before reporting them.
   if (supportsEnsembleEvidence(view.edition) && view.seat === 1) {
    if (view.node === 'writer-look') return pick('prince-writer-look');
    if (view.node === 'match-look') return pick('prince-match-look');
    if (view.node === 'gold-observe') return pick('prince-gold-observe');
   }
   if(has('gold-answer','give'))return pick('p04');
   if(has('last-answer','deliver'))return pick('p05');
   if(has('eye-answer','deliver')||has('eye-final','deliver'))return pick('p03b');
   // The room and sleeping mother are only in the swallow's own observed view.
   if(view.seat===1&&(view.node==='ruby-observe'||view.node==='ruby-report'))return pick('ruby-room');
   if(has('ruby-report'))return pick(view.seat===0?'ruby-returned':'statue');
   if(has('ruby-deliver','deliver'))return pick(view.seat===0?'ruby-away':'statue');
   const decision=events.findLast(event=>['ruby-answer','ruby-reanswer','ruby-scope-answer','ruby-alternative','ruby-decline-reply','ruby-scope'].includes(event.node)&&['accept','decline','release','withdraw','leave'].includes(event.action));
   if(decision)return pick(decision.action==='accept'?'p01':'p02');
   return pick(view.seat===0?'ruby-before':'statue');
  }
  case 'everlasting-shirt-v1':
   if(view.scene===2)return pick('s05');
   if(view.scene===1){
    const reply=events.find(e=>e.node==='teacher');
    if(reply&&view.seat===0)return pick({allow:'s01',listen:'s02',question:'s03'}[reply.action]||'teacher');
   }
   return pick(view.seat===0?'teacher':'s04');
  case 'emperor-clothes-v1':
   // ensemble-v11: after the empty loom is named there is no procession, so the palace image stays.
   if(view.node?.startsWith('exposed-')||has('exposed-weavers'))return pick('e03b');
   if(view.scene===2)return pick(has('last','pause')||has('king-final-word','pause')?'e04d':'procession');
   if((has('king','delay')||has('after-question','delay')||has('inspection','delay')))return pick('e03b');
   if(['inspection','truth-response','inspection-check','minister-witness','inspection-decision'].includes(view.node))return pick('loom');
   if(has('king','question')&&!has('after-question'))return pick('e02');
   if(last?.node==='report'&&last.action==='truth'&&view.seat===1)return pick('e01');
   if(view.scene===0)return pick(view.seat===0?'loom':'king');
   return pick(view.seat===0?'king':'minister');
  default:return null;
 }
}
