import {parseSharedNotice} from './reading-coach.ts';
import {array,object,text,numeric} from './common.ts';
import {entryRoom} from './entry.ts';
import {getEpisode} from '../../dist/episode-registry.js';
import {historyOf,connectionText} from '../../dist/story-engine.js';
import {choiceScene,comparisonGroups} from '../../dist/discussion-engine.js';
import {discussionLocation,discussionPage} from '../../dist/discussion-ui.js';
import {isDialogueActivity} from '../../dist/dialogue-activity.js';
import {isReadingActivity} from '../../dist/reading-activity.js';
import {isEnsemble} from '../../dist/ensemble-content.js';
import {roleActivityInfo} from '../../dist/role-activity-info.js';
import {literatureFor} from '../../dist/literature.js';
import {editorialText} from '../../dist/editorial-copy.js';
import {sceneArtAt,sceneArtFor} from '../../dist/scene-art.js';
import {event,oldAttempt} from './records.ts';
const optional=(v:unknown)=>typeof v==='string'?v:'';
const number=(v:unknown,fallback=0)=>v==null?fallback:numeric(v);
const display=(v:unknown)=>text(editorialText(optional(v)));
function illustration(value:unknown){if(value==null)return null;const a=object(value);return{src:text(a.src),width:numeric(a.width),height:numeric(a.height)};}
export const supportsRoom=(value:unknown)=>value==null||(!isDialogueActivity(value)&&!isReadingActivity(value)&&!isEnsemble(value));
function choices(value:unknown){return array(value,v=>{const c=object(v);return{id:text(c.id),label:display(c.label),response:display(c.response)};});}
function scene(value:unknown){const s=object(value);return{id:text(s.id),title:display(s.title),actor:text(s.actor),text:display(s.text),prompt:display(s.prompt),choices:choices(s.choices)};}
function history(value:unknown){return value==null?[]:array(historyOf(value),v=>{const h=object(v);return{...event(v),scene:scene(h.scene)};});}
export function attemptReading(value:unknown){
 if(value==null)return null;
 const a=object(value),e=object(getEpisode(a.episode)),lit=literatureFor(value),reading=a.reading==null?null:object(a.reading),support=e.readingSupport==null?null:object(e.readingSupport),help=support?object(support.help):null;
 return{record:oldAttempt(value,[value],[]),roleId:text(a.role),reading:reading?{id:text(reading.passageId),interpretation:text(reading.interpretation)}:null,
  support:support&&help?{reasonQuestion:display(support.reasonQuestion),thoughtLabel:display(support.thoughtLabel),help:{expression:display(help.expression),reason:display(help.reason)}}:null,
  source:lit?(()=>{const s=object(lit.source);return{title:text(s.title),edition:text(s.edition),license:display(s.license),url:text(s.url)};})():null,
  passages:lit?array(lit.passages,v=>{const p=object(v);return{id:text(p.id),sceneId:text(p.sceneId),title:display(p.title),reading:display(p.reading),label:display(p.readingLabel||'현대어로 옮김'),location:display(p.location),context:display(p.context),wordHelp:display(p.wordHelp),question:display(p.question),readingOnly:p.readingOnly===true,preceding:optional(p.precedingPassageId),interpretations:array(p.interpretations??[],display),examples:array(p.examples??[],display)};}):[],
  experienced:history(value),
 };
}
export function roomModel(value:unknown){
 const input=object(value),r=object(input.room),pending=r.pending==null?null:object(r.pending),pendingBody=pending?.body==null?null:object(pending.body),base={feedback:entryRoom(r),pendingCommand:optional(pendingBody?.type),errorKind:optional(r.errorKind),connected:r.connected===true,attempt:attemptReading(input.attempt),warning:optional(input.warning),canRetrySave:input.canRetrySave===true,canCompare:input.canCompare===true,compareLabel:optional(input.compareLabel)};
 if(r.snapshot==null)return{...base,screen:{kind:'loading'} satisfies{kind:'loading'}};
 const s=object(r.snapshot);
 if(s.contentChanged)return{...base,screen:{kind:'stale'} satisfies{kind:'stale'}};
 const rawWork=getEpisode(s.episode);if(!rawWork)return{...base,screen:{kind:'unknown'} satisfies{kind:'unknown'}};
 const e=object(rawWork),roles=array(e.roles,v=>{const p=object(v);return{id:text(p.id),name:text(p.name),situation:display(p.situation)};}),scenes=array(e.scenes,scene),me=text(s.me),players=array(s.players,v=>{const p=object(v);return{id:text(p.id),nickname:text(p.nickname),role:optional(p.role),ready:p.ready===true,connected:p.connected===true,host:p.host===true,npc:p.npc===true,done:p.done===true};}),person=players.find(p=>p.id===me)??null;
 const participation=s.participation==null?null:object(s.participation),phase=text(s.phase),current=s.current==null?null:object(s.current),counts=object(current?.counts??{}),waiting=object(current?.waiting??{}),ack=object(current?.acknowledged??{}),work={id:text(e.id),title:text(e.title),presentation:text(e.presentation),roles,scenes};
 const room={work,code:text(s.code),instance:optional(s.instanceId),round:text(s.round),coaching:parseSharedNotice(s.readingNotice),phase,stage:optional(s.stage),host:s.host===true,classroom:Boolean(s.classroom),group:number(s.group),paused:s.paused===true,pauseReason:optional(s.pauseReason),hostRecovery:Boolean(s.hostRecoveryVersion),players,me:person,discussion:Boolean(s.activityVersion),role:roles.find(p=>p.id===s.sharedRole)??roles.find(p=>p.id===person?.role)??roles[0]??null,
  needed:number(participation?.count,4),excluded:participation?.me==='excluded',excludedAt:optional(participation?.excludedAt),readmittable:participation?.readmittable===true,absent:array(participation?.absent??[],v=>{const a=object(v);return{nickname:text(a.nickname),stage:text(a.stage)};}),roster:Boolean(s.rosterVersion),
  counts:Object.fromEntries(['first','final','discussed','read','compared','done'].map(k=>[k,number(counts[k])])),waiting:Object.fromEntries(['first','final','discussed','read','compared','done'].map(k=>[k,array(waiting[k]??[],text)])),ack:{read:ack.read===true,discussed:ack.discussed===true,compared:ack.compared===true,done:ack.done===true},
  first:optional(current?.first),final:optional(current?.final),firstChoices:array(current?.firstChoices??[],v=>{const p=object(v);return{nickname:text(p.nickname),action:text(p.action)};}),writing:Boolean(s.writingVersion),done:current?.done===true||person?.done===true,
 };
 if(phase==='closed')return{...base,screen:{kind:'closed',room} satisfies{kind:'closed';room:typeof room}};
 if(room.excluded)return{...base,screen:{kind:'excluded',room} satisfies{kind:'excluded';room:typeof room}};
 const ownRole=room.role;
 if(!ownRole)return{...base,screen:{kind:'unknown'} satisfies{kind:'unknown'}};
 if(phase==='lobby'){
  const last=Array.isArray(s.rounds)?s.rounds.at(-1):null,previous=last?optional(object(object(last).roles)[me]):'';
  return{...base,screen:{kind:'lobby',room,situation:room.discussion?display(roleActivityInfo(work.id,ownRole.id,{shared:true}).situation||ownRole.situation):ownRole.situation,previous:roles.find(p=>p.id===previous)?.name??'',again:Boolean(last)} satisfies{kind:'lobby';room:typeof room;situation:string;previous:string;again:boolean}};
 }
 if(!room.discussion){
  const a=object(s.attempt),events=history(s.attempt),index=a.stage==='response'?array(a.actions,v=>v).length-1:array(a.actions,v=>v).length;
  if(a.stage==='compare')return{...base,screen:{kind:'wrap',room,review:false} satisfies{kind:'wrap';room:typeof room;review:boolean}};
  const active=scenes[index];if(!active)throw new Error('진행 중인 장면을 확인하지 못했어요.');
  return{...base,screen:{kind:'classic',room,index,scene:active,event:events.at(-1)??null,response:a.stage==='response',connection:index>0?display(connectionText(s.attempt,index)):'',art:illustration(sceneArtFor(work.id,s.attempt))} satisfies{kind:'classic';room:typeof room;index:number;scene:typeof active;event:ReturnType<typeof history>[number]|null;response:boolean;connection:string;art:ReturnType<typeof illustration>}};
 }
 const rawChoice=choiceScene(work.id,ownRole.id),choice=scene(rawChoice),start=scenes.findIndex(p=>p.id===choice.id),loc=object(discussionLocation(s)),page=discussionPage(),artIndex=loc.sceneIndex;
 const support=e.readingSupport==null?null:object(object(e.readingSupport).discussion);
 const discussion={choice,start,page,location:{screen:text(loc.screen),page:number(loc.page),last:number(loc.last),comparePage:number(loc.comparePage,start),reviewing:loc.reviewing===true},support:support?{reason:display(support.reason),uptake:display(support.uptake),same:display(support.same)}:null,art:typeof artIndex==='number'?illustration(sceneArtAt(work.id,artIndex)):null};
 if(room.stage==='wrap'&&loc.screen!=='compare')return{...base,screen:{kind:'wrap',room,review:true} satisfies{kind:'wrap';room:typeof room;review:boolean}};
 if(loc.screen==='compare'){
  const paths=array(current?.paths??[],v=>{const p=object(v);return{nickname:text(p.nickname),first:text(p.first),final:text(p.final),history:history(p.attempt).slice(start)};}),comparePage=number(loc.comparePage,start);
  return{...base,screen:{kind:'compare',room,discussion,groups:array(comparisonGroups(current?.paths??[],comparePage),v=>{const g=object(v);return{names:array(g.names,text),event:event(g.item)};}),paths,same:new Set(paths.map(p=>JSON.stringify(p.history.map(h=>[h.action,h.response])))).size===1,title:scenes[comparePage]?.title??''} satisfies{kind:'compare';room:typeof room;discussion:typeof discussion;groups:{names:string[];event:ReturnType<typeof event>}[];paths:typeof paths;same:boolean;title:string}};
 }
 const events=room.stage==='first'?history(s.prelude):room.stage==='branch'?history(current?.attempt):[],active=typeof artIndex==='number'?events[artIndex]??null:null;
 return{...base,screen:{kind:'discussion',room,discussion,event:active} satisfies{kind:'discussion';room:typeof room;discussion:typeof discussion;event:typeof active}};
}
export type RoomModel=ReturnType<typeof roomModel>;
export type RoomInfo=Extract<RoomModel['screen'],{room:unknown}>['room'];
export type AttemptReading=NonNullable<ReturnType<typeof attemptReading>>;
export function writingModel(value:unknown,cleared:unknown){
 if(value==null)return null;
 const e=object(value),context=object(e.context),own=e.own==null?null:object(e.own),feedback=own?.feedback==null?null:object(own.feedback);
 return{id:text(context.id),status:optional(e.status),warning:optional(e.warning),busy:e.busy===true,failed:e.failed===true,pending:e.pending!=null,held:e.held===true,cleared:array(cleared,v=>v).length>0,own:own?{revision:numeric(own.revision),feedback:feedback?{text:text(feedback.text),writingRevision:numeric(feedback.writingRevision)}:null,reflections:array(own.reflections,v=>{const r=object(v);return{title:text(r.title),text:text(r.text)};})}:null};
}
