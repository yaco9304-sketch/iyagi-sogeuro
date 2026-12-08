import { array, object, text, numeric } from './common.ts';
import { getEpisode } from '../../dist/episode-registry.js';
import { friendHostRecoveryVersion, normalizeHostKey } from '../../dist/friend-host-key.js';
import { isEnsemble } from '../../dist/ensemble-content.js';
const optionalText=(v:unknown)=>v==null?undefined:text(v);
export function classInformation(value:unknown) {
  const c=object(value),episode=text(c.episode),work=object(getEpisode(episode));
  if(work.id!==episode)throw new Error('수업의 작품을 확인하지 못했어요.');
  const role=text(c.role),roles=array(work.roles,r=>{const x=object(r);return{id:text(x.id),name:text(x.name)};}),person=roles.find(r=>r.id===role);
  if(!person)throw new Error('수업의 인물을 확인하지 못했어요.');
  const code=text(c.code);if(!/^\d{6}$/.test(code))throw new Error('수업 코드를 확인하지 못했어요.');
  return {code,episode,role,title:text(work.title),roleName:person.name,ensemble:isEnsemble(c),activityVersion:optionalText(c.activityVersion),writingVersion:optionalText(c.writingVersion),rosterVersion:optionalText(c.rosterVersion),assigned:c.assigned===true,groups:array(c.groups,item=>{const g=object(item),number=numeric(g.number),count=numeric(g.count);if(!Number.isInteger(number)||number<1||!Number.isInteger(count)||count<0||typeof g.open!=='boolean')throw new Error('모둠 정보를 확인하지 못했어요.');return{number,count,open:g.open};})};
}
export type ClassInformation=ReturnType<typeof classInformation>;
export function entryRoom(value:unknown) {
 const r=object(value),session=r.session==null?null:object(r.session),s=r.snapshot==null?null:object(r.snapshot),p=r.pending==null?null:object(r.pending),body=p?.body==null?null:object(p.body);
 const hostAway=Boolean(s?.activityVersion&&!s.contentChanged&&s.phase==='playing'&&s.paused&&!s.host&&array(s.players,object).find(p=>p.host===true)?.connected===false);
 return {hostKey:s?.host&&s.hostRecoveryVersion===friendHostRecoveryVersion?normalizeHostKey(session?.hostKey)||'':'',recoveryCode:typeof r.recoveryCode==='string'?r.recoveryCode:'',session:session?{code:text(session.code)}:null,busy:r.busy===true,pending:p!==null,pendingEntry:p?.kind==='entry'?{kind:text(p.entry),code:typeof p.code==='string'?p.code:'',work:typeof body?.episode==='string'?body.episode:'',nickname:typeof body?.nickname==='string'?body.nickname:'',hostKey:typeof body?.hostKey==='string'?body.hostKey:''}:null,error:typeof r.error==='string'?r.error:'',warning:typeof r.storageWarning==='string'?r.storageWarning:'',unavailable:r.unavailable===true,leaveBlocked:Boolean((s?.classroom&&s.phase==='playing')||r.busy||(!hostAway&&(p||(!s&&!r.unavailable)))),classPlaying:Boolean(s?.classroom&&s.phase==='playing'),closedFeedback:Boolean(s?.classroom && s.phase==='closed' && s.teacherFeedback)};
}
export type EntryRoom=ReturnType<typeof entryRoom>;
