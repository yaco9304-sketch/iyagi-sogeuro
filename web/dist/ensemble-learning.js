import { hasClassroomDialogue, hasSpringEdition } from './ensemble-content.js';
import { ensembleWork, supportsEnsembleEvidence, hasPartnerResponses, asksLensAtEnding, hasDeepEnsemble } from './ensemble-content.js';
import { ensembleReadings } from './ensemble-readings.js';
import { ensembleLiteraryLinksFor } from './ensemble-literary-data.js';
import princeStory from './full-story/prince.js';
import { studentWording } from './ensemble-v12-editorial.js';

export function ensembleSourcePages(episode, edition, scene) {
 if(!supportsEnsembleEvidence(edition))return [];
 const link=ensembleLiteraryLinksFor(episode,edition)?.[scene];
 if(!link)return [];
 const pages=ensembleReadings(episode,edition);
 return link.titles.flatMap(title=>pages.flatMap((page,index)=>{
  if(page.title!==title)return [];
  const text=hasSpringEdition(edition) && episode==='palace-draft-v4' && title==='용왕은 곧바로 믿었을까?'
   ? `용왕: ${page.text}` : page.text;
  return [{...page,text,index,blocks:text.split(/\n\s*\n/).filter(Boolean)}];
 }));
}

export function ensembleEndingPassage(episode, edition, ending) {
 if(!hasSpringEdition(edition) || !ending)return undefined;
 let title;
 switch(episode){
  case 'palace-draft-v4':
   title=ending.startsWith('held-') ? '은인이라 믿은 용왕과 의심한 신하' : '육지에서 토끼가 한 말';
   break;
  case 'honggildong-v3':
   title=ending.startsWith('home-') ? '아버지와 어머니에게 하직하는 길동' : '힘을 쓴 두 모습';
   break;
  case 'happy-prince-v1': {
   if(ending==='blind'){title='떠나라는 말과 머무르겠다는 말';break;}
   const chapter=princeStory.find(([name])=>name==='가장 귀한 두 가지');
   if(!chapter)return undefined;
   const paragraphs=chapter[1].split('\n\n');
   const first=paragraphs.findIndex(paragraph=>paragraph.startsWith('마침내 제비는 오래 버티지 못할 것을 알았습니다.'));
   const last=paragraphs.findIndex(paragraph=>paragraph.startsWith('제비는 왕자에게 입을 맞추고'));
   if(first<0 || last<first)return undefined;
   return {title:'제비의 마지막 인사와 납 심장',text:paragraphs.slice(first,last+1).join('\n\n')};
  }
  case 'everlasting-shirt-v1':
   title='사정을 들은 교실의 침묵';
   break;
  case 'emperor-clothes-v1':
   title=['spoke-plainly','quiet-close','weavers-seized'].includes(ending)
    ? '임금의 속생각과 입에서 입으로 퍼진 칭찬' : '아이의 말 뒤에도 계속한 행진';
   break;
  default:
   return undefined;
 }
 const page=ensembleReadings(episode,edition).find(page=>page.title===title);
 if(!page)return undefined;
 const text=title==='은인이라 믿은 용왕과 의심한 신하'
  ? page.text.replace('용왕: “토공은 나의 은인이로다.”','용왕: 토공은 나의 은인이로다.\n\n토공은 토끼를 높여 부른 말이에요.')
  : page.text;
 return {title:page.title,text};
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

// These pages interleave an editor's summary with translated passages in the v15 manuscript.
const quotedBlocksOnMixedPages = {
 'palace-draft-v4': {7: [1]},
 'honggildong-v3': {9: [0, 2], 10: [0], 11: [1], 13: [1]},
 'happy-prince-v1': {12: [0, 2]},
};
export function ensembleSourceExcerpt(episode, edition, scene, mark) {
 const passage = ensembleEvidence(episode, edition, scene, mark);
 if (!passage || !hasClassroomDialogue(edition) || passage.text.startsWith('중간 생략 ·')) return null;
 if (!passage.label.includes('요약')) return passage;
 if (!quotedBlocksOnMixedPages[episode]?.[mark.page]?.includes(mark.block)) return null;
 const headingEnd = passage.text.indexOf('\n');
 return headingEnd < 0 ? passage : {...passage, text: passage.text.slice(headingEnd + 1)};
}

function princeAftermath(view, last) {
 if(view.node!=='end' || !asksLensAtEnding(view.edition) || view.episode!=='happy-prince-v1')return '';
 const isPrince=view.seat===0;
 if(last?.node==='match-departure' && last.action==='leave')return isPrince
  ? '나는 제비가 이집트 쪽으로 떠나는 날갯소리를 들었다. 몸에 붙은 금박은 남아 있다. 원작에서는 제비가 내 곁에 남는다.'
  : '나는 마지막 보석을 전한 뒤 왕자에게 인사하고 도시를 떠났다. 원작에서 제비는 앞을 보지 못하는 왕자 곁에 남는다.';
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

function otherWorkAftermath(view, last) {
 if(view.node!=='end' || !hasDeepEnsemble(view.edition))return '';
 if(view.episode==='palace-draft-v4' && last?.node==='refusal' && last.action==='relay')return view.seat===0
  ? '나는 간을 내주겠다는 약속을 하지 않았고, 자라는 그 말을 용왕에게 전했다. 원작에서 토끼가 위기를 벗어나려 어떤 말을 꺼냈는지 읽는다.'
  : '토끼가 약속하지 않았기에 나는 들은 말을 그대로 용왕에게 전했다. 원작에서 토끼와 용왕 사이에 어떤 문답이 오가는지 읽는다.';
 if(view.episode==='emperor-clothes-v1' && ['king','after-question','king-verification','king-plan-response','king-pressure','inspection','inspection-decision'].includes(last?.node) && ['delay','hold'].includes(last?.action))return view.seat===0
  ? '내 보고 뒤에 임금은 행진 준비를 멈추고 더 확인하기로 했다. 원작에서는 신하와 임금이 빈 베틀 앞에서 어떻게 말하고 행진까지 이어 가는지 읽는다.'
  : '나는 옷감이 확인되기 전에 행진 준비를 멈추었다. 원작에서 임금이 속마음과 다른 칭찬을 하고 행진에 나서는 대목을 읽는다.';
 return '';
}

export function ensembleLearning(view) {
 if(!supportsEnsembleEvidence(view?.edition))return null;
 const work=ensembleWork(view.episode,view.edition);
 const ownWinter=hasSpringEdition(view.edition) && view.episode==='happy-prince-v1';
 const events=(view.events||[]).filter(event=>
  (!event.private || (ownWinter && event.actor===view.seat)) && work.nodes[event.node]?.kind!=='bridge');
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
 const link=ensembleLiteraryLinksFor(view.episode,view.edition)?.[scene];
 let question=actionQuestion(own)||actionQuestion(reply)||actionQuestion(received)||link?.question||work.question;
 if(asksLensAtEnding(view.edition) && view.episode==='happy-prince-v1' && own?.action==='withdraw' && reply?.node==='ruby-no-request'){
  if(reply.action==='leave')question='네 장면에서 제비는 지붕 너머로 날아갔어요. 원작에서 왕자가 떠나려는 제비에게 “하룻밤만”이라고 한 말은 어떻게 들리나요?';
  if(reply.action==='rest')question='네 장면에서 제비는 왕자 발치에 앉아 날개를 접었어요. 원작에서 제비가 “하룻밤은 머물면서”라고 답할 때, 그 하룻밤에는 어떤 뜻이 담겨 있을까요?';
 }
 const aftermath=princeAftermath(view,events.at(-1))||otherWorkAftermath(view,events.at(-1));
 return {scene,own:own||null,reply:reply||null,received:received||null,
  question:studentWording(view.edition,view.episode,question),pages:ensembleSourcePages(view.episode,view.edition,scene),...(aftermath?{aftermath}:{})};
}

function princeBranchContext(view, markedScene) {
 const events=view?.events||[];
 const has=(node,action)=>events.some(event=>event.node===node&&(!action||event.action===action));
 const experienced=events.some(event=>event.scene===markedScene);
 if(!experienced)return '체험에서는 아직 겪지 않은 대목을 원작에서 골랐어요.';
 const isPrince=view.seat===0;
 if(hasSpringEdition(view.edition)){
  const farewell=`farewell-${markedScene}`;
  if(has(farewell,'leave'))return '체험에서 왕자는 제비에게 가도 좋다고 말했고, 제비는 인사한 뒤 직접 떠날 길을 골랐어요.';
  if(has(farewell,'stay'))return '체험에서 왕자는 제비에게 가도 좋다고 말했어요. 제비는 그 말을 듣고 하루 더 머물기로 했어요.';
  if(markedScene===3 && view.ending?.id==='spring-return')return '체험에서 제비는 따뜻한 곳으로 떠났다가 봄에 돌아와 왕자와 다시 이야기를 나눴어요.';
  if(markedScene===3 && view.ending?.id==='spring-apart')return '체험에서 제비는 친구들과 다른 강가로 갔고, 왕자는 제비를 만나지 못한 채 광장에서 봄을 맞았어요.';
 }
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
  if(has('match-departure','leave'))return '체험에서 제비는 남은 눈의 보석을 전한 뒤 도시를 떠났어요.';
  if(has('last-answer','deliver')){
   if(has('match-look','detail')||has('match-return','detail'))return '체험에서 남은 눈의 보석이 전해졌고, 소녀가 “예쁜 유리 조각”이라 말한 일까지 왕자에게 전해졌어요.';
   return '체험에서 남은 눈의 보석까지 전해졌고, 제비는 왕자 곁에 남기로 했어요.';
  }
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
 if(title==='담장 안의 기쁨과 납 심장의 눈물'){
  if(text.includes('행복한 왕자는 무엇을 달라고'))return '짚은 대목에서 도시 사람들이 생각한 ‘행복한 왕자’의 모습과 실제 동상의 모습은 어떻게 다른가요?';
  if(text.includes('슬픔이 들어올 수 없는 궁전'))return '짚은 왕자의 말에서 살아 있을 때 알던 ‘즐거움’과 지금 왕자가 생각하는 ‘행복’은 어떻게 다른가요?';
  if(text.includes('납으로 만들어졌지만'))return '짚은 왕자의 말에서 순금이 아닌 ‘납 심장’인데도 눈물을 흘린다는 표현은 어떤 뜻으로 다가오나요?';
  if(text.includes('속까지 순금이 아니란'))return '짚은 제비의 속생각과 결말에서 끝내 녹지 않고 남은 ‘납 심장’을 함께 떠올리면 무엇이 보이나요?';
  return '짚은 대목에서 ‘행복한 왕자’라는 이름과 왕자의 눈물이 나란히 놓일 때 어떤 생각이 드나요?';
 }
 if(title==='신기한 먼 나라와 가장 큰 신비'){
  if(text.includes('붉은 따오기')||text.includes('스핑크스'))return '짚은 대목에서 제비가 먼 나라의 신기한 이야기를 들려준 까닭은 무엇일까요?';
  if(text.includes('사람들의 고통'))return '짚은 왕자의 말에서 먼 나라의 신기한 일보다 ‘사람들의 고통’이 더 큰 신비라고 한 까닭은 어떻게 들리나요?';
  return '짚은 대목에서 앞을 볼 수 없는 왕자와 어깨에 앉은 제비는 각각 무엇을 바라보고 있나요?';
 }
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

function otherWorkContext(view, markedScene) {
 const events=view?.events||[];
 if(!events.some(event=>event.scene===markedScene))return '체험에서는 아직 겪지 않은 대목을 원작에서 골랐어요.';
 const endingTitle=view.ending?.title ? `체험은 〈${view.ending.title}〉 결말에 닿았어요.` : '';
 return endingTitle;
}

function otherWorkQuotePrompt(episode, evidence) {
 const title=evidence?.title||'', text=evidence?.text||'';
 if(episode==='palace-draft-v4'){
  if(title==='은인이라 믿은 용왕과 의심한 신하'){
   if(text.includes('은인이로다'))return '짚은 용왕의 말에서 병을 고치고 싶은 용왕이 토끼의 장담을 어떻게 받아들였는지 무엇이 보이나요?';
   if(text.includes('자가사리'))return '짚은 대목에서 신하 자가사리가 걱정한 일과 용왕의 결정은 왜 갈렸을까요?';
   return '짚은 요약 대목에서 토끼의 청을 들은 용왕이 기뻐하는 모습과 신하 자가사리의 의심을 함께 떠올리면 무엇이 보이나요?';
  }
  if(text.includes('분명합니다'))return '짚은 토끼의 장담에서 위기를 벗어나려는 토끼의 꾀와 태도는 어떻게 드러나나요?';
  if(text.includes('무슨 증거가'))return '짚은 용왕의 되물음에서 토끼의 말을 곧바로 믿지 못하는 까닭은 무엇인가요?';
  if(text.includes('두 동강'))return '짚은 자라의 애원에서 빈손으로 돌아가야 하는 자라의 처지는 어떻게 느껴지나요?';
  if(text.includes('요술인 줄'))return '짚은 토끼의 말에서 용궁에 있을 때와 육지에 닿은 뒤 달라진 말투는 어떻게 들리나요?';
 }
 if(episode==='honggildong-v3'){
  if(title==='책상을 밀친 탄식과 돌아온 뒤의 눈물'){
   if(text.includes('대장부가'))return '짚은 길동의 탄식에서 호칭을 부르지 못하는 서러움과 세상에 뜻을 펴고 싶은 마음은 어떻게 이어지나요?';
   if(text.includes('속으로 가엾게'))return '짚은 서술에서 아버지의 속마음과 입 밖으로 나온 꾸지람이 다른 까닭은 무엇인가요?';
   return '짚은 대목에서 책상을 밀치며 탄식하던 길동의 모습과 꾸지람 뒤 흘린 눈물은 어떻게 이어지나요?';
  }
  if(text.includes('아버지를 아버지라'))return '짚은 길동의 말에서 거듭되는 호칭 표현은 길동의 처지를 어떻게 들려주나요?';
  if(text.includes('가엾었다')||text.includes('종에게서 태어난'))return '짚은 대목에서 집안의 법도와 아버지의 마음이 부딪히는 지점은 어디인가요?';
  if(text.includes('활빈당'))return '짚은 원작 서술과 앞뒤 사건을 함께 보면 집 밖에서 힘을 쓰는 길동은 어떻게 보이나요?';
 }
 if(episode==='everlasting-shirt-v1'){
  if(title==='두 벌 남았다는 거짓말과 어머니의 눈'){
   if(text.includes('거짓말쟁이가'))return '짚은 창남이의 말에서 스스로를 “거짓말쟁이”라고 부르는 마음은 어떻게 다가오나요?';
   if(text.includes('보시고 아실'))return '짚은 선생님의 물음에서 선생님이 아직 알지 못한 채 짐작한 것은 무엇이었나요?';
   if(text.includes('눈이 멀으셔서'))return '짚은 창남이의 대답을 들은 뒤 앞서 한 ‘두 벌 남았다’는 말은 처음과 어떻게 다르게 들리나요?';
   return '짚은 대목에서 어머니를 향한 창남이의 거짓말과 교실의 눈물은 어떻게 다가오나요?';
  }
  if(text.includes('만년 샤쓰'))return '짚은 대목에서 창남이가 맨몸을 “만년 샤쓰”라고 부른 까닭과 그때의 마음은 어떻게 느껴지나요?';
  if(text.includes('죽은 듯이 고요하고')||text.includes('눈물이 흘렀다'))return '짚은 교실의 반응에서 처음의 웃음이 침묵과 눈물로 바뀐 까닭은 무엇인가요?';
 }
 if(episode==='emperor-clothes-v1'){
  if(title==='임금의 속생각과 입에서 입으로 퍼진 칭찬'){
   if(text.includes('임금의 속생각'))return '짚은 임금의 속생각에서 빈 베틀을 보고도 사실대로 말하지 못한 가장 큰 두려움은 무엇인가요?';
   if(text.includes('입에서 입으로'))return '짚은 대목에서 아무도 옷감을 보지 못했는데 칭찬이 입에서 입으로 번진 까닭은 무엇일까요?';
   return '짚은 대목에서 다른 사람들에게는 옷감이 보일 것이라 여긴 관리들과 임금의 칭찬은 어떻게 맞물려 있나요?';
  }
  if(text.includes('신하의 속생각'))return '짚은 신하의 속생각과 곧이어 나오는 칭찬을 나란히 읽으면 어떤 마음이 보이나요?';
  if(text.includes('행진을 끝까지')||text.includes('없는 옷자락'))return '짚은 결말 대목에서 진실이 드러난 뒤에도 행진을 멈추지 않는 임금과 시종은 무엇을 지키려 하나요?';
 }
 return '짚은 말에서 인물의 처지나 가치관이 드러나는 표현을 찾아 내 생각을 써 보세요.';
}

export function princeReflectionQuestion(view, learning, evidence, markedScene) {
 if(!view || !asksLensAtEnding(view.edition) || view.episode!=='happy-prince-v1')return learning?.question||'';
 if(!evidence)return learning?.question||'';
 const context=princeBranchContext(view, markedScene);
 const prompt=princeQuotePrompt(evidence);
 return context ? `${context} ${prompt}` : prompt;
}

export function workReflectionQuestion(view, learning, evidence, markedScene) {
 if(!view)return learning?.question||'';
 if(view.episode==='happy-prince-v1' && asksLensAtEnding(view.edition))return princeReflectionQuestion(view, learning, evidence, markedScene);
 if(!hasDeepEnsemble(view.edition) || !evidence)return learning?.question||'';
 const context=otherWorkContext(view, markedScene);
 const prompt=otherWorkQuotePrompt(view.episode, evidence);
 return context ? `${context} ${prompt}` : prompt;
}
