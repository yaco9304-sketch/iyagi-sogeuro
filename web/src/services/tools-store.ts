import { array, object, text, numeric } from '../contracts/common.ts';
import { event } from '../contracts/records.ts';
import { historyOf, episodeFor } from '../../dist/story-engine.js';

export type ToolsBridge = { read(): unknown; writeMemo(value: string): boolean };
function context(value: unknown) {
  const c=object(value),a=c.attempt==null?null:object(c.attempt),episode=a?object(episodeFor(a)):null,role=episode?array(episode.roles,object).find(r=>r.id===a?.role):null;
  return { id:a?text(a.id):null, memo:a?text(a.memo):'', history:a?array(historyOf(a),event).slice(0,c.limit==null?undefined:numeric(c.limit)):[], role:role?text(role.name):'', editable:c.editable===true, viewingRecord:c.viewingRecord===true, beforeFirst:c.beforeFirst===true, warning:text(c.warning) };
}
export function createToolsStore(bridge: ToolsBridge) {
  let data=context(bridge.read()),panel:'activity'|'help'='activity',feedback='';const listeners=new Set<()=>void>();
  function snapshot(){return { panel,history:data.history,memo:{visible:data.id!==null,value:data.memo,disabled:!data.editable,placeholder:data.beforeFirst?'첫 선택을 전하면 메모할 수 있어요.':'체험을 시작하면 메모할 수 있어요.',status:data.viewingRecord?'지난 메모예요. 여기서는 바꿀 수 없어요.':data.id&&data.editable?data.warning||feedback||`${data.role} · 이 기기의 브라우저에만 남는 메모예요. 서버로 자동 전송하지 않아요.`:data.beforeFirst?'첫 선택을 전하면 메모할 수 있어요.':'이야기를 시작하면 메모할 수 있어요.'} };}
  let state=snapshot();
  function refresh(){const next=context(bridge.read());if(next.id!==data.id)feedback='';data=next;state=snapshot();listeners.forEach(l=>l());}
  return { getSnapshot:()=>state,subscribe(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};},refresh,dispose(){listeners.clear();},
    panel(next:'activity'|'help'){panel=next;refresh();},
    memo(value:string){if(!data.editable||!data.id||value.length>2000)return;const ok=bridge.writeMemo(value);feedback=ok?'이 기기의 브라우저에 남겼어요. 공용 기기에서는 마친 뒤 확인하세요.':'보관하지 못했어요. 새로고침 전에 메모를 따로 옮겨 주세요.';refresh();},
  };
}
export type ToolsStore=ReturnType<typeof createToolsStore>;
