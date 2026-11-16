import { ensembleWork } from './ensemble-content.js';
import { ensembleReadings } from './ensemble-readings.js';
import { ensembleLiteraryLinks } from './ensemble-literary-data.js';

export function ensembleSourcePages(episode, edition, scene) {
 if(edition!=='ensemble-v3')return [];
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

export function ensembleLearning(view) {
 if(view?.edition!=='ensemble-v3')return null;
 const work=ensembleWork(view.episode,view.edition);
 const events=(view.events||[]).filter(event=>!event.private && work.nodes[event.node]?.kind!=='bridge');
 let own,reply;
 for(let index=events.length-1;index>=0;index--){
  if(events[index].actor!==view.seat)continue;
  const answer=events.slice(index+1).find(event=>event.actor!==view.seat && event.scene===events[index].scene);
  if(answer){own=events[index];reply=answer;break;}
 }
 own ||= events.findLast(event=>event.actor===view.seat);
 const received=!own ? events.findLast(event=>event.actor!==view.seat) : null;
 const scene=own?.scene??received?.scene??view.scene;
 const link=ensembleLiteraryLinks[view.episode]?.[scene];
 return {scene,own:own||null,reply:reply||null,received:received||null,
  question:link?.question||work.question,pages:ensembleSourcePages(view.episode,view.edition,scene)};
}
