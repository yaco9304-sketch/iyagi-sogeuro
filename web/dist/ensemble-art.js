import { hasPictureScenes } from './ensemble-picture-editions.js';
import { hasSpringEdition } from './ensemble-content.js';
import { supportsEnsembleEvidence, isRevisedEdition } from './ensemble-content.js';
import { ensembleArtCatalog as art } from './ensemble-art-catalog.js';

const endingArt = {
 palaceWait: ['tokki-palace-wait-v1', '토끼가 용궁의 닫힌 문 앞에서 기다린다.'],
 solitaryShore: ['tokki-solitary-shore-v1', '혼자 물가에 닿은 자라.'],
 courtDiscussion: ['tokki-court-discussion-v1', '용왕 앞에서 답을 기다리는 자라.'],
 courtyard: ['gildong-empty-courtyard-v1', '사랑채 마루에서 내려다본 빈 마당.'],
 springSquare: ['prince-spring-square-v1', '봄 햇빛이 드는 광장과 하나씩 열리는 창들.'],
 palaceSteps: ['emperor-palace-steps-v1', '임금이 궁 밖 계단에 서서 길가 사람들에게 말한다.'],
};

export function endingIllustration(key) {
 const [name,alt]=endingArt[key];
 return {src:`assets/scenes/${name}.webp`,small:`assets/scenes/${name}-640.webp`,width:1440,height:811,alt};
}

// This takes the same filtered view as the reader, never the world's private facts.
export function ensembleArt(view) {
 if(!view)return null;
 const events=view.events||[],has=(node,action)=>events.some(e=>e.node===node&&(!action||e.action===action));
 const last=events.at(-1), pick=key=>art[key];
 const revised=hasSpringEdition(view.edition), ending=view.ending?.id;
 const hasSceneMotion=view.edition==='ensemble-v8'||view.edition==='ensemble-v9'||isRevisedEdition(view.edition);
 switch(view.episode){
  case 'palace-draft-v4':
   if(revised && ['escort','travel-condition','turtle-condition'].includes(view.node))return pick('tokki-doorway');
   if(revised && (view.node==='palace-rabbit'||ending?.startsWith('held-'))){
    if(view.seat===0)return endingIllustration('palaceWait');
    if(has('palace-kept','plead-king'))return hasPictureScenes(view.edition)?pick('court'):endingIllustration('courtDiscussion');
    return endingIllustration('solitaryShore');
   }
   // ensemble-v11: the rabbit kept in the palace never reaches the shore.
   if(view.node?.startsWith('palace-')||has('palace-kept'))return pick('t03b');
   if(view.scene===2){
    if(has('plea','plead'))return pick(revised && ending && view.seat===1?'shore':'t04');
    const shore=pick('shore');
    return hasSceneMotion ? {...shore,motion:'assets/reactions/tokki-shore-motion.mp4'} : shore;
   }
   if(has('escort','delay')||has('turtle-condition','hold'))return pick('t03b');
   if(has('claim','stop')&&!has('answer'))return pick('t01b');
   if(has('relay','check'))return pick('t02b');
   return pick(view.seat===0?'court':'rabbit');
  case 'honggildong-v3':
   if(revised && view.node==='end') {
    if(ending==='home-study')return pick('gildong-annex');
    if(ending==='home-mother' && view.seat===0)return pick('mother');
    if(view.seat===1)return endingIllustration('courtyard');
    if(view.scene===3)return pick('gildong-camp');
   }
   if(view.scene===3){
    if(!revised)return null; // Earlier editions use an original-reading bridge here.
    if(view.node?.startsWith('household'))return pick('gildong-annex');
    if(view.seat===1)return endingIllustration('courtyard');
    if(['granary','name'].includes(view.node))return pick('gildong-storehouse');
    return pick('gildong-camp');
   }
   if(view.scene===1)return pick(view.seat===0?'mother':'gildong-mother');
   if(view.scene===0){
    const reply=events.find(e=>e.node==='father');
    if(reply&&view.seat===0)return pick({listen:'h01',rule:'h02',comfort:'h03'}[reply.action]||'father');
    if(!reply&&view.seat===0&&hasSceneMotion)return {...pick('father'),motion:'assets/reactions/gildong-moon-motion.mp4'};
   }
   return pick(view.seat===0?'father':'gildong');
  case 'happy-prince-v1': {
   if (revised) {
    const blind = has('last-answer','deliver') || /아무것도 볼 수 없|앞을 볼 수 없/.test(view.text);
    if(view.node==='departure-witness' && view.seat===0 && !blind)return pick('prince-night-roofs');
    if ((ending==='spring-apart'||view.node==='spring-alone') && view.seat===1) return null;
    if (ending?.startsWith('spring-') || ['spring-meeting','spring-answer','spring-alone'].includes(view.node)) {
     return view.seat===0 && blind ? null : endingIllustration('springSquare');
    }
    if (ending==='blind'||ending==='grey') return view.seat===0 ? null : pick(ending==='grey'?'p04':'p05');
    const winter = ['prince-winter', 'winter-window', 'winter-memory'].includes(view.node);
    const nile = ['egypt', 'nile-memory', 'spring-choice'].includes(view.node);
    if (winter || nile) {
     if (view.seat === 0) {
      if (blind) return null;
      if (winter || has('prince-winter')) return pick('prince-winter');
      return pick(has('eye-answer','deliver')||has('eye-final','deliver')?'p03b':'statue');
     }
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
   if(revised && view.node==='explain' && view.seat===0)return pick('shirt-repaired-shoe');
   if(revised && ['classroom-reply','classroom-practice','after-class'].includes(view.node))return pick(view.seat===0?'s01':'s04');
   if(view.scene===2)return pick('s05');
   if(view.scene===1){
    const reply=events.find(e=>e.node==='teacher');
    if(reply&&view.seat===0)return pick({allow:'s01',listen:'s02',question:'s03'}[reply.action]||'teacher');
   }
   return pick(view.seat===0?'teacher':'s04');
  case 'emperor-clothes-v1':
   if(revised && view.node==='report')return pick(view.seat===0?'king':'minister');
   if(revised && view.seat===0 && ['weavers-press','exposed-weavers'].includes(view.node))return pick('loom');
   if(revised && ending==='spoke-plainly')return endingIllustration('palaceSteps');
   if(revised && ['to-the-end','child-stop','late-stop'].includes(ending))return pick('e04d');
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
