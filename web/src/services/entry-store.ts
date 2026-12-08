import { classInformation, entryRoom } from '../contracts/entry.ts';
import type { ClassInformation } from '../contracts/entry.ts';
export type FriendMode='choose'|'create'|'join'|'recover'|'host-recover';
export type EntryBridge={read():unknown;hash():string;navigate(hash:string):void;selectWork(id:string):void;preview():{title:string;subtitle:string;roles:{id:string;name:string}[]};startPreview():void;leave():void;forget():void;poll():void;hideRecovery():void;retry():Promise<unknown>;request(path:string):Promise<unknown>;enter(kind:string,nickname:string,code:string,previous:null,work:string|undefined,group?:number,activity?:string,writing?:string,roster?:string):Promise<unknown>;recover(code:string,recovery:string):Promise<unknown>;recoverHost(code:string,key:string):Promise<unknown>};
export const entryRoute=(hash:string)=>/^#group(?::\d{6})?$/.test(hash)||hash==='#lobby'||hash.startsWith('#class');
type Draft={nickname:string;code:string;recoveryCode:string;hostKey:string;classCode:string;className:string;group:string;recoveryRoom:string;classRecovery:string};
export function createEntryStore(bridge:EntryBridge) {
 let hash=bridge.hash(),generation=0,mode:FriendMode='choose',work:string|null=null,info:ClassInformation|null=null,busy=false,error='',ready=false;
 let room=entryRoom(bridge.read());
 const p=room.pendingEntry;
 if(p&&['create','join','student-recover','host-recover'].includes(p.kind))mode=p.kind==='student-recover'?'recover':p.kind==='host-recover'?'host-recover':p.kind==='join'?'join':'create';
 let draft:Draft={nickname:p?.nickname??'',code:p?.code??'',recoveryCode:'',hostKey:p?.hostKey??'',classCode:'',className:p?.kind==='class'?p.nickname:'',group:'',recoveryRoom:'',classRecovery:''};
 const listeners=new Set<()=>void>();
 function snapshot(){const kind=hash==='#lobby'?'preview':room.session?'existing':hash==='#class-recover'?'class-recover':hash.startsWith('#class')?info?'class-join':'class-code':'friend';return{kind,mode,work,info,draft,room,busy:busy||room.busy,locked:busy||room.busy||room.pending,error,ready,preview:bridge.preview()};}
 let state=snapshot();
 function emit(){state=snapshot();listeners.forEach(l=>l());}
 function refresh(){room=entryRoom(bridge.read());emit();}
 let checkedInvite: string | null = null;
 function setInvite(route: string) {
  const invite = route.match(/^#(class|group):(\d{6})$/);
  const code = invite?.[2];
  if (!code || !invite || room.pending || room.session) return;
  if (invite[1] === 'group') {
   mode = 'join';
   draft = {...draft, code};
  } else {
   draft = {...draft, classCode: code, group: ''};
  }
 }
 function configure() {
  const next = bridge.hash();
  if (hash !== next) {
   generation++;
   work = null;
   error = '';
   busy = false;
   info = null;
   checkedInvite = null;
   room = entryRoom(bridge.read());
   if (next === '#lobby') ready = false;
   if (next === '#group' && !room.pending) mode = 'choose';
   if (next !== '#class-recover') draft = {...draft, recoveryRoom: '', classRecovery: ''};
   setInvite(next);
   hash = next;
  }
  refresh();
  const code = hash.match(/^#class:(\d{6})$/)?.[1];
  if (code && checkedInvite !== hash && !info && !state.locked && !room.session) {
   checkedInvite = hash;
   void request(() => bridge.request(`/api/classes/${code}/info`), true);
  }
 }
 setInvite(hash);
 state = snapshot();
 const goToJoinedRoom = () => bridge.navigate(entryRoom(bridge.read()).closedFeedback ? '#records' : '#room');
 async function request(action: () => Promise<unknown>, lookup = false) {
  if (busy || room.busy || room.pending || room.session) return;
  const ticket = ++generation, route = hash;
  busy = true;
  error = '';
  emit();
  try {
   const result = await action();
   if (ticket !== generation || bridge.hash() !== route) return;
   if (lookup) {
    try {
     const value = classInformation(result);
     if (value.code !== draft.classCode) throw new Error();
     const onlyGroup = !value.assigned && value.groups.length === 1 ? value.groups[0] : undefined;
     draft = {...draft, group: onlyGroup?.open ? String(onlyGroup.number) : ''};
     info = value;
    } catch {
     error = '수업 정보를 확인하지 못했어요. 코드를 다시 확인해 주세요.';
    }
   } else if (result) goToJoinedRoom();
  } catch (e) {
   if (ticket === generation) error = e instanceof Error && 'status' in e ? e.message : '수업에 연결하지 못했어요. 다시 해 주세요.';
  } finally {
   if (ticket === generation) busy = false;
   refresh();
  }
 }
 return {getSnapshot:()=>state,subscribe(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};},refresh,configure,
  field(key:keyof Draft,value:string){if(state.locked&&key!=='code'&&key!=='recoveryCode')return;draft={...draft,[key]:value};emit();},
  mode(next:FriendMode){if(mode!==next)generation++;mode=next;work=null;error='';busy=false;emit();},
  work(id:string){if(room.busy||room.session||(room.pending&&!(room.pendingEntry?.kind==='create'&&room.pendingEntry.work===id)))return;bridge.selectWork(id);work=id;emit();},
  close(){if(state.busy)return;work=null;emit();},
  changeClass(){if(state.locked)return;generation++;info=null;error='';draft={...draft,classCode:''};bridge.navigate('#class');configure();},
  submit(){if(!entryRoute(hash)||bridge.hash()!==hash)return Promise.resolve();if(state.kind==='class-code'){if(!/^\d{6}$/.test(draft.classCode))return Promise.resolve();return request(()=>bridge.request(`/api/classes/${draft.classCode}/info`),true);}if(state.kind==='class-join'&&info){const c=info,g=Number(draft.group),listed=c.assigned&&!draft.group;if(!draft.className.trim()||draft.className.length>12||(!listed&&!c.groups.some(x=>x.number===g&&x.open)))return Promise.resolve();return request(()=>bridge.enter('class',draft.className,c.code,null,undefined,listed?undefined:g,c.activityVersion,c.writingVersion,c.rosterVersion));}if(state.kind==='class-recover'){if(!/^\d{6}$/.test(draft.recoveryRoom)||!/^\d{6}$/.test(draft.classRecovery))return Promise.resolve();return request(()=>bridge.recover(draft.recoveryRoom,draft.classRecovery));}if(state.kind!=='friend'||mode==='choose')return Promise.resolve();if(mode==='recover'){if(!/^\d{6}$/.test(draft.code)||!/^\d{6}$/.test(draft.recoveryCode))return Promise.resolve();return request(()=>bridge.recover(draft.code,draft.recoveryCode));}if(mode==='host-recover'){if(!/^\d{6}$/.test(draft.code)||!draft.hostKey.trim())return Promise.resolve();return request(()=>bridge.recoverHost(draft.code,draft.hostKey));}if(!draft.nickname.trim()||draft.nickname.length>12||(mode==='create'&&!work)||(mode==='join'&&!/^\d{6}$/.test(draft.code)))return Promise.resolve();const selected=work??undefined;return request(()=>bridge.enter(mode,draft.nickname,draft.code,null,selected));},
  async retry(){if(state.busy||!room.pending)return;const ticket=++generation,route=hash;busy=true;emit();try{const ok=await bridge.retry();if(ok&&ticket===generation&&route===bridge.hash())goToJoinedRoom();}finally{if(ticket===generation)busy=false;refresh();}},
  hideRecovery(){bridge.hideRecovery();refresh();},returnRoom(){bridge.navigate('#room');bridge.poll();},leave(){if(!room.leaveBlocked)bridge.leave();},forget(){bridge.forget();},ready(){ready=!ready;emit();},startPreview(){if(hash==='#lobby'&&ready){ready=false;bridge.startPreview();}},
 };
}
export type EntryStore=ReturnType<typeof createEntryStore>;
export type EntryState=ReturnType<EntryStore['getSnapshot']>;
