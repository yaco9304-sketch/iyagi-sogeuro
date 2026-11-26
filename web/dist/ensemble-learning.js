import { ensembleWork, supportsEnsembleEvidence, hasPartnerResponses } from './ensemble-content.js';
import { ensembleReadings } from './ensemble-readings.js';
import { ensembleLiteraryLinks } from './ensemble-literary-data.js';

export function ensembleSourcePages(episode, edition, scene) {
 if(!supportsEnsembleEvidence(edition))return [];
 const link=ensembleLiteraryLinks[episode]?.[scene];
 if(!link)return [];
 const pages=ensembleReadings(episode,edition);
 return link.titles.flatMap(title=>pages.flatMap((page,index)=>page.title===title
  ? [{...page,index,blocks:page.text.split(/\n\s*\n/).filter(Boolean)}] : []));
}

// Resolve the quotation at the boundary; clients cannot submit an invented quote.
export function ensembleEvidence(episode, edition, scene, mark) {
 if(!mark || typeof mark!=='object' || Array.isArray(mark) ||
  Object.keys(mark).some(key=>!['page','block'].includes(key)) ||
  !Number.isInteger(mark.page) || !Number.isInteger(mark.block) || mark.block<0)return null;
 const page=ensembleSourcePages(episode,edition,scene).find(page=>page.index===mark.page);
 const text=page?.blocks[mark.block];
 if(!text || text==='……' || text.startsWith('‘……’은'))return null;
 return {title:page.title,label:page.label,text,location:page.source,page:mark.page,block:mark.block};
}

function princeAftermath(view, last) {
 if(view.node!=='end' || view.edition!=='ensemble-v5' || view.episode!=='happy-prince-v1')return '';
 const isPrince=view.seat===0;
 if(last?.node==='ruby-no-request' && last.action==='leave')return isPrince
  ? '나는 루비를 건네지 않았다. 제비가 지붕 너머로 날아가는 모습이 보였다. 원작에서는 떠나려는 제비에게 왕자가 다시 말을 건다.'
  : '나는 루비를 옮기지 않고 지붕 너머로 날아갔다. 왕자는 받침대 위에 남았다. 원작에서는 떠나려던 제비가 왕자의 말을 더 듣는다.';
 if(last?.node==='ruby-no-request' && last.action==='rest')return isPrince
  ? '나는 루비를 건네지 않았다. 제비는 내 발치에 앉아 날개를 접었다. 원작에서는 제비가 왕자 곁에 머물며 하기로 한 일이 나온다.'
  : '나는 왕자 발치에서 날개를 접고 잠시 쉬었다. 칼자루에 루비가 그대로 보였다. 원작에서는 제비가 머물겠다는 말에 심부름 이야기도 덧붙인다.';
 if(last?.node==='ruby-decline-reply' && last.action==='release')return isPrince
  ? '제비가 루비를 맡지 않겠다고 했다. 나는 제비를 보내 주었고 루비는 칼자루에 남았다. 원작에서는 왕자가 제비를 다시 부르는 말이 나온다.'
  : '나는 루비를 맡지 않겠다고 답했다. 왕자는 나를 보내 주었고 루비는 칼자루에 남았다. 원작에서는 여행 이야기를 한 제비가 어떤 답을 하는지 읽을 수 있다.';
 if(last?.node==='ruby-deliver' && last.action==='return')return isPrince
  ? '내가 부탁한 루비 심부름을 제비가 맡기로 했다. 하지만 제비는 보석을 전하기 전에 돌아와 맡을 수 없다고 알렸다. 원작에는 심부름을 마치고 돌아온 제비가 왕자에게 한 말이 나온다.'
  : '나는 루비를 맡기로 했지만 그 집에 전하기 전에 왕자에게 돌아왔다. 왕자에게 맡을 수 없다고 알렸다. 원작에서는 심부름을 마치고 돌아온 제비가 자기 몸에 어떤 변화가 있었는지 말한다.';
 return '';
}

export function ensembleLearning(view) {
 if(!supportsEnsembleEvidence(view?.edition))return null;
 const work=ensembleWork(view.episode,view.edition);
 const events=(view.events||[]).filter(event=>!event.private && work.nodes[event.node]?.kind!=='bridge');
 const isNew=hasPartnerResponses(view.edition);
 const actionQuestion=event=>event && work.nodes[event.node]?.readingQuestions?.[event.action];
 const latestOwn=events.findLast(event=>event.actor===view.seat);
 let own,reply;
 for(let index=events.length-1;index>=0;index--){
  if(events[index].actor!==view.seat || (isNew && events[index].scene!==latestOwn?.scene))continue;
  const answer=events.slice(index+1).find(event=>event.actor!==view.seat && event.scene===events[index].scene);
  if(answer || (isNew && actionQuestion(events[index]))){
   own=events[index];reply=answer;break;
  }
 }
 own ||= latestOwn;
 const received=!own ? events.findLast(event=>event.actor!==view.seat) : null;
 const scene=own?.scene??received?.scene??view.scene;
 const link=ensembleLiteraryLinks[view.episode]?.[scene];
 let question=actionQuestion(own)||actionQuestion(reply)||actionQuestion(received)||link?.question||work.question;
 if(view.edition==='ensemble-v5' && view.episode==='happy-prince-v1' && own?.action==='withdraw' && reply?.node==='ruby-no-request'){
  if(reply.action==='leave')question='네 장면에서 제비는 지붕 너머로 날아갔어요. 원작에서 왕자가 떠나려는 제비에게 “하룻밤만”이라고 한 말은 어떻게 들리나요?';
  if(reply.action==='rest')question='네 장면에서 제비는 왕자 발치에 앉아 날개를 접었어요. 원작에서 제비가 “하룻밤은 머물면서”라고 답할 때, 그 하룻밤에는 어떤 뜻이 담겨 있을까요?';
 }
 const aftermath=princeAftermath(view,events.at(-1));
 return {scene,own:own||null,reply:reply||null,received:received||null,
  question,pages:ensembleSourcePages(view.episode,view.edition,scene),...(aftermath?{aftermath}:{})};
}

function princeBranchContext(view, markedScene) {
 const events=view?.events||[];
 const has=(node,action)=>events.some(event=>event.node===node&&(!action||event.action===action));
 const experienced=events.some(event=>event.scene===markedScene);
 if(!experienced)return '체험에서는 아직 겪지 않은 대목을 원작에서 골랐어요.';
 const isPrince=view.seat===0;
 if(markedScene===0){
  const noRequest=events.find(event=>event.node==='ruby-no-request');
  if(noRequest?.action==='leave')return isPrince
   ? '체험에서 왕자는 부탁하지 않았고, 제비는 지붕 너머로 날아갔어요.'
   : '체험에서 제비는 루비를 옮기지 않고 지붕 너머로 날아갔어요.';
  if(noRequest?.action==='rest')return isPrince
   ? '체험에서 왕자는 부탁하지 않았고, 제비는 왕자 발치에 앉아 잠시 쉬었어요.'
   : '체험에서 제비는 루비를 옮기지 않고 왕자 발치에 앉아 잠시 쉬었어요.';
  if(has('ruby-decline-reply','release'))return '체험에서 제비가 거절하자 왕자는 제비를 보내 주었어요.';
  if(has('ruby-deliver','return'))return '체험에서 제비는 루비를 맡기로 했다가 전하기 전에 돌아왔어요.';
  if(has('ruby-deliver','deliver'))return '체험에서 루비는 바느질하는 어머니의 집에 전해졌어요.';
  return '체험에서 루비는 왕자의 칼자루에 그대로 남았어요.';
 }
 if(markedScene===1){
  if(has('eye-answer','deliver')||has('eye-final','deliver'))return '체험에서 왕자의 한쪽 눈 보석이 작가에게 전해졌어요.';
  if(has('eye-request','stop'))return '체험에서 왕자는 한쪽 눈을 남겨 두기로 했어요.';
  if(has('eye-answer','leave')||has('eye-final','decline')||has('eye-capacity','leave'))return '체험에서 제비는 눈의 보석을 떼지 않고 여행을 이어 가기로 했어요.';
  return '체험에서 둘째 밤의 선택을 마쳤어요.';
 }
 if(markedScene===2){
  if(has('last-answer','deliver'))return '체험에서 남은 눈의 보석까지 전해졌고, 제비는 왕자 곁에 남기로 했어요.';
  if(has('last-request','keep'))return '체험에서 왕자는 남은 한쪽 눈을 지키기로 했어요.';
  if(has('last-answer','decline'))return '체험에서 제비는 남은 눈을 떼지 않기로 했어요.';
  return '체험에서 셋째 밤의 선택을 마쳤어요.';
 }
 if(markedScene===3){
  if(has('gold-answer','give'))return '체험에서 왕자의 금박이 거리의 사람들에게 나누어졌어요.';
  if(has('gold','stop')||has('gold-request','rest')||has('gold-answer','rest'))return '체험에서 왕자와 제비는 금박을 나누지 않고 멈추었어요.';
  return '체험에서 보이지 않는 도시의 장면을 마쳤어요.';
 }
 return '';
}

function princeQuotePrompt(evidence) {
 const title=evidence?.title||'', text=evidence?.text||'';
 if(title==='하룻밤을 부탁하는 왕자'){
  if(text.startsWith('왕자:')&&text.includes('받침대에 붙어'))return '짚은 왕자의 말에서 왕자가 직접 갈 수 없는 처지와 부탁하는 까닭이 어떻게 드러나나요?';
  if(text.startsWith('제비:')&&text.includes('이집트에서'))return '짚은 제비의 말에서 제비가 지금 가장 먼저 떠올리는 일은 무엇인가요?';
  if(text.startsWith('왕자:')&&text.includes('하룻밤만'))return '짚은 왕자의 말에서 제비를 거듭 부르며 “하룻밤만”이라고 부탁하는 까닭은 어떻게 들리나요?';
  if(text.startsWith('제비:')&&text.includes('하룻밤은 머물면서'))return '짚은 제비의 답에서 춥다고 말하면서도 “하룻밤은 머물면서” 심부름하겠다는 뜻은 어떻게 들리나요?';
  if(text.startsWith('왕자:')&&text.includes('고맙구나'))return '짚은 왕자의 말에서 제비의 대답을 들은 왕자의 마음은 어떻게 느껴지나요?';
  return '짚은 대목에서 제비가 왕자의 모습을 보고 마음이 움직이는 까닭은 무엇인가요?';
 }
 if(title==='추운 밤에 따뜻하다는 말'){
  if(text.startsWith('제비:'))return '짚은 제비의 말에서 추운데도 몸이 따뜻하다고 느낀 까닭을 제비는 어떻게 받아들이고 있나요?';
  if(text.startsWith('왕자:'))return '짚은 왕자의 말에서 왕자는 제비가 느낀 따뜻함을 무엇 때문이라고 말하나요?';
  return '짚은 대목에서 첫 심부름을 마치고 돌아온 제비의 모습은 어떻게 보이나요?';
 }
 if(title==='눈의 보석을 부탁받은 제비'){
  if(text.includes('제비가 말했다'))return '짚은 제비의 말에서 제비가 하룻밤 더 남으려 하며 먼저 떠올린 방법은 무엇인가요?';
  if(text.includes('왕자가 말했다'))return '짚은 왕자의 말에서 왕자가 눈의 보석까지 내주려 하는 까닭은 어떻게 드러나나요?';
  if(text.includes('그럴 수 없어요'))return '짚은 제비의 말과 행동에서 제비가 왕자의 부탁을 쉽게 따를 수 없는 까닭은 무엇인가요?';
  if(text.includes('시키는 대로'))return '짚은 왕자의 말에서 제비가 울며 거절하는데도 거듭 부탁하는 왕자는 어떻게 보이나요?';
  return '짚은 대목에서 결국 눈을 떼어 날아간 제비의 선택은 어떻게 보이나요?';
 }
 if(title==='보석을 받은 작가와 소녀'){
  if(text.includes('작가의 말'))return '짚은 작가의 말에서 작가가 보석의 출처를 짐작하는 모습과 우리가 아는 사실은 어떻게 다른가요?';
  if(text.includes('소녀의 말'))return '짚은 소녀의 말에서 소녀가 보석을 보고 기뻐하는 모습과 그 보석에 담긴 사정은 어떻게 다른가요?';
  return '짚은 요약 대목에서 남은 눈마저 내주는 왕자와 그 부탁을 따르는 제비는 어떻게 보이나요?';
 }
 if(title==='떠나라는 말과 머무르겠다는 말'){
  if(text.includes('앞을 볼 수 없으시니'))return '짚은 제비의 말에서 이제 늘 곁에 있겠다고 말하는 까닭은 무엇인가요?';
  if(text.includes('이집트로 떠나야 해'))return '짚은 왕자의 말에서 앞을 보지 못하면서도 제비에게 떠나라고 하는 마음은 어떻게 들리나요?';
  if(text.includes('발치에서 잠들었다'))return '짚은 제비의 말과 행동에서 끝까지 왕자 곁에 남으려는 뜻은 어떻게 드러나나요?';
  return '짚은 대목에서 마지막 심부름을 마치고 돌아온 제비가 다시 왕자 곁에 선 모습은 어떻게 보이나요?';
 }
 if(title==='금박을 나누고 달라진 거리'){
  if(text.includes('무엇이 보이는지'))return '짚은 왕자의 말에서 앞을 보지 못하는 왕자가 제비에게 도시를 살펴 달라고 하는 까닭은 무엇인가요?';
  if(text.includes('순금으로 덮여'))return '짚은 왕자의 말에서 왕자가 금박을 나누어 주자고 하며 덧붙인 생각은 어떻게 들리나요?';
  if(text.includes('우리에게 빵이 있어'))return '짚은 아이들의 말에서 금박을 나누어 받은 거리의 변화가 어떻게 드러나나요?';
  if(text.includes('부자들은'))return '짚은 대목에서 제비가 도시를 날며 본 두 모습은 어떻게 다르게 그려지나요?';
  if(text.includes('자기가 본 것을'))return '짚은 대목에서 제비가 보고 돌아와 전하는 일이 왕자에게 왜 중요할까요?';
  return '짚은 대목에서 왕자의 모습이 달라지는 일과 거리의 아이들이 달라지는 일은 어떻게 맞물려 있나요?';
 }
 if(title==='왕자를 두고 한 말들'){
  if(text.startsWith('왕자:'))return '짚은 왕자의 말에서 왕자가 몸의 금을 한 잎씩 나누어 주려 하는 까닭은 어떻게 들리나요?';
  if(text.startsWith('아이들:'))return '짚은 아이들의 말에서 금박이 아이들에게 어떤 변화로 다가왔는지 어떻게 드러나나요?';
  if(text.startsWith('시장:')||text.startsWith('시의원들:'))return '짚은 시장과 시의원들의 말에서 이들은 왕자 동상의 무엇을 보고 판단하고 있나요?';
  if(text.startsWith('미술 교수:'))return '짚은 미술 교수의 말에서 아름답지 않으니 쓸모가 없다는 판단은 무엇을 보지 못한 말인가요?';
  if(text.startsWith('하느님:')||text.includes('천사가 납 심장')||text.includes('줄거리 요약:'))return '짚은 대목에서 납 심장과 죽은 새를 가장 귀한 것으로 꼽는 시선은 사람들의 판단과 어떻게 다른가요?';
  if(text.includes('칙칙한 잿빛'))return '짚은 대목에서 왕자가 빛을 잃는 모습과 아이들이 웃는 모습은 어떻게 대비되나요?';
  return '짚은 대목에서 사람들의 행동은 왕자와 제비가 한 일을 얼마나 알고 한 일인가요?';
 }
 return '짚은 말에서 인물의 처지나 마음이 드러나는 낱말을 찾아 써 보세요.';
}

export function princeReflectionQuestion(view, learning, evidence, markedScene) {
 if(!view || view.edition!=='ensemble-v5' || view.episode!=='happy-prince-v1')return learning?.question||'';
 if(!evidence)return learning?.question||'';
 const context=princeBranchContext(view, markedScene);
 const prompt=princeQuotePrompt(evidence);
 return context ? `${context} ${prompt}` : prompt;
}
