import { ensembleExtraReadings } from './ensemble-extra-readings.js';
import { characterWorkFor } from './character-experience-data.js';
import { getEpisode } from './episode-registry.js';
import { originalPages } from './tokki-experience-data-v5r2.js';
import { ensembleWork, ensembleVersion, supportsEnsembleEvidence, hasDeepEnsemble } from './ensemble-content.js';
import { ensembleLiteraryReadings, ensembleDeepReadings } from './ensemble-literary-data.js';
const roles={'honggildong-v3':'gildong','happy-prince-v1':'prince-statue','everlasting-shirt-v1':'shirt-changnam','emperor-clothes-v1':'emperor-minister'};
export function ensembleReadings(id, edition=ensembleVersion){
 const work=ensembleWork(id, edition),episode=getEpisode(id);
 const summaries=work.scenes.map(s=>({title:s.title,label:'원작 요약',text:s.original,source:s.source}));
 const readings=id==='palace-draft-v4'?originalPages.map(p=>({title:p.title,pages:[p.blocks||[{text:p.text}]],source:p.location})):characterWorkFor(id,roles[id]).readings.map(r=>({...episode.passages.find(p=>p.id===r.passage),...r}));
 const passages=readings.flatMap(r=>(r.pages?.length?r.pages:[r.blocks||[{text:r.reading||r.text||''}]]).map(blocks=>({title:r.title||'원작의 대목',label:(r.readingLabel||r.label||'원작 · 쉬운 말로 옮김').replace(/제작진\s*/g,''),text:blocks.map(b=>`${b.speaker?b.speaker+': ':''}${b.text||''}`).join('\n\n'),source:(r.source?.title||r.location||(typeof r.source==='string'?r.source:'')||episode.source?.title||episode.title).replace(/제작진\s*/g,'')}))).filter(p=>p.text);
 return [...summaries,...passages,...(ensembleExtraReadings[id]||[]),...(supportsEnsembleEvidence(edition)?ensembleLiteraryReadings[id]||[]:[]),...(hasDeepEnsemble(edition)?ensembleDeepReadings[id]||[]:[])];
}
