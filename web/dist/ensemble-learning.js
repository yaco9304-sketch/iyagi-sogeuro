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
