import { reflectionForm } from '../dist/reading-support.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { randomUUID } from 'node:crypto';
import { dialogueDefinitions, dialogueForRole, dialogueNextIds, rosterVersion } from '../dist/dialogue-activity.js';
import { RoomStore } from '../server/room-store.js';
import {createClassroom,joinClassroom,classroomCommand,getClassroom} from '../server/classroom-store.js';
import {ensembleVersion,ensembleWritingVersion,ensembleReflectionForm} from '../dist/ensemble-content.js';
import {getTeacherWriting,readingSupport} from '../server/class-writing-store.js';
export const roles={'palace-draft-v4':'rabbit','honggildong-v3':'gildong','happy-prince-v1':'prince-statue','everlasting-shirt-v1':'shirt-changnam','emperor-clothes-v1':'emperor-minister'};
export const sharedRoles=[
 ...Object.values(dialogueDefinitions).filter(d=>dialogueForRole(d.episode,d.role)===d),
 ...['turtle','minister'].map(role=>({episode:'palace-draft-v4',role,short:true}))
];
export function sharedLesson(d=dialogueForRole('emperor-clothes-v1','emperor-minister')) {
 return readingLesson(d.episode,new RoomStore(),d);
}
export function readingLesson(episode='emperor-clothes-v1', store=new RoomStore(),d=null) {
 const protocol=d?8:9;
 const settings=!d ? {role:roles[episode],activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,reflectionForm:ensembleReflectionForm}
  : d.short ? {role:d.role,rosterVersion,writingVersion:readingWritingVersion}
  : {role:d.role,activityVersion:d.activityVersion,writingVersion:'class-writing-v1',rosterVersion,...(d.roleLearning?{reflectionForm}:{})};
 const teacher=createClassroom(store,{episode,groups:1,...settings,requestId:randomUUID()});
 const code=teacher.snapshot.code;
 const seats=['푸름','별빛','여름','햇살'].map(nickname=>joinClassroom(store,code,{group:1,nickname,protocol,requestId:randomUUID()}));
 const room=seats[0].snapshot.code;
 const state=i=>store.get(room,seats[i].token,protocol);
 function cmd(i,body) {
  const s=state(i);
  store.command(room,seats[i].token,{protocol,requestId:randomUUID(),version:s.version,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,round:s.round,beat:s.beat,configEpoch:s.configEpoch,...body});
 }
 const manage=type=>classroomCommand(store,code,teacher.token,{type,requestId:randomUUID()});
 seats.forEach((_,i)=>cmd(i,{type:'ready',ready:true}));
 manage('start');
 const round=state(0).round;
 const pupil=(i,body)=>readingSupport(store,room,seats[i].token,false,body && {...body,round});
 const teach=(i,body)=>readingSupport(store,code,teacher.token,true,{participant:state(i).me,round,...body});
 const monitor=()=>getClassroom(store,code,teacher.token).groups[0].liveReading;
 const writing=()=>getTeacherWriting(store,code,teacher.token);
 function finish(){
  if(d?.short) {
   const action=choiceScene(episode,d.role).choices[0].id;
   for(const body of [{type:'first',action},{type:'discussion-done'}]) seats.forEach((_,i)=>cmd(i,body));
   cmd(0,{type:'open-final'});
   for(const body of [{type:'final',action},{type:'read'}]) seats.forEach((_,i)=>cmd(i,body));
   return;
  }
  if(d) {
   const action=d.work.nodes[d.work.start].choices[0].id;
   for(const body of [{type:'first',action},{type:'discussion-done'},{type:'final',action}])
    seats.forEach((_,i)=>cmd(i,body));
   seats.forEach((_,i)=>{
    while(!state(i).current.dialogue.ended) {
     const {actions}=state(i).current.dialogue;
     if(actions.length>40) throw Error('dialogue did not end');
     cmd(i,{type:'dialogue-action',action:dialogueNextIds(actions,d)[0],dialogueRevision:actions.length});
    }
    cmd(i,{type:'read'});
   });
   return;
  }
  for (const pair of [0,2]) {
   for(let n=0;state(pair).current.node!=='end';n++){
    if(n>60)throw Error('ending not reached');
    const i=pair+state(pair).current.actor,view=state(i).current,choice=view.choices[0];
    cmd(i,{type:'ensemble-action',action:choice.id,speech:choice.label,ensembleRevision:view.revision});
   }
  }
 }
 return {cmd,protocol,store,teacher,code,room,seats,state,manage,pupil,teach,monitor,writing,finish,round};
}
