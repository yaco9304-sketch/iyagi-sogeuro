import { princeEvidenceLine } from './prince-reading-evidence.js';
import { thoughtChanges } from '../dist/reading-support.js';
import {restorePreview} from './prince-preview-state.js';
import {princeEntryReading} from './prince-entry-reading.js';
export const princeStorageKey='iyagi-prince-three-nights-v1';
export function princeRecordSummary(storage) {
 try {
  const raw=storage?.getItem(princeStorageKey);
  if(!raw)return null;
  const value=restorePreview(JSON.parse(raw));
  return value ? {count:value.attempts.length,finished:value.attempts.filter(e=>e.ui.completed).length} : {unreadable:true};
 } catch {return {unreadable:true};}
}

// Read only: opening the classroom picker must never save or migrate solo records.
export function princeThoughts(storage) {
 try {
  const raw=storage?.getItem(princeStorageKey);
  if(!raw)return {items:[],unreadable:false};
  const value=restorePreview(JSON.parse(raw));
  if(!value)return {items:[],unreadable:true};
  return {items:value.attempts.flatMap((entry,index)=>[
   {label:'체험 전 생각',text:entry.ui.entryReading?.note},
   {label:'원작을 읽고 남긴 생각',text:entry.ui.reflection},
  ].filter(item=>item.text?.trim()).map(item=>({...item,role:'prince-statue',roleName:'왕자',edition:entry.record.edition,attempt:index+1}))),unreadable:false};
 }catch{return {items:[],unreadable:true};}
}

export function princeMemories(storage) {
 try {
  const raw=storage?.getItem(princeStorageKey);
  if(!raw)return {items:[],unreadable:false};
  const value=restorePreview(JSON.parse(raw));
  if(!value)return {items:[],unreadable:true};
  const targets={seamstress:'어머니와 아이',writer:'청년',matchgirl:'성냥팔이 아이'};
  return {unreadable:false,items:value.attempts.map((entry,index)=>({
   role:'prince-statue',roleName:'왕자',title:'세 밤의 부탁',attempt:index+1,
   lines:entry.record.state.history.map(turn=>({label:`${turn.night}번째 밤 · 내가 고른 행동`,text:
    (turn.action==='F'?'오늘 부탁을 마쳤다':turn.action==='K'?`${targets[turn.target]}에게 전하는 부탁을 거두었다`:`${targets[turn.target]}에게 보석을 전했다`)+
    (turn.authored?.trim()?`\n내가 쓴 말: ${turn.authored}`:'')})),
   readings:[
    ...(entry.ui.entryReading?.note?.trim()?[{title:'체험 전 생각',response:entry.ui.entryReading.note,label:princeEntryReading.label,
     text:princeEntryReading.pages.map(p=>[p.title,...p.paragraphs].join('\n')).join('\n\n')}]:[]),
    ...(entry.ui.reflection?.trim() || entry.ui.evidence!==null || thoughtChanges[entry.ui.thoughtChange] ?[{title:'원작을 읽고 남긴 생각',response:entry.ui.reflection,label:'내가 쓴 해석',text:'',
     ...(thoughtChanges[entry.ui.thoughtChange]?{thoughtChange:thoughtChanges[entry.ui.thoughtChange]}:{}),
     ...(princeEvidenceLine(entry.ui.evidenceMark)?{marked:`${princeEvidenceLine(entry.ui.evidenceMark).label} · ${princeEvidenceLine(entry.ui.evidenceMark).title} · “${princeEvidenceLine(entry.ui.evidenceMark).text}”`}:entry.ui.evidence!==null?{marked:`당시 원작 읽기 화면의 ${entry.ui.evidence+1}번째 대목을 골랐어요. 원전의 쪽 번호는 아니에요.`}:{})}]:[]),
   ],
  }))};
 }catch{return {items:[],unreadable:true};}
}
