import { useState } from 'react';
import type { ClassroomSnapshot } from '../contracts/teacher.ts';
import { ensembleWorks } from '../../dist/ensemble-content.js';
type Group=ClassroomSnapshot['groups'][number];
type MonitorSnapshot={
  episode:string;
  groups:(Pick<Group,'number'|'live'> & {
    phase:string; paused:boolean; readingStages?:string[];
    players:(Pick<Group['players'][number],'id'|'nickname'|'connected'> & {excluded?:boolean})[];
  })[];
};

export function ServerTime({at,offline,refresh}:{at:number;offline:boolean;refresh:()=>void}) {
  return <div className="server-time">
    <span>{offline ? '서버 연결 확인 중 · 새 알림 보류' : at ? '서버 연결됨' : '서버 확인 중'}</span>
    {at > 0 && <span>마지막 확인 {new Date(at).toLocaleTimeString('ko-KR')}</span>}
    <button type="button" onClick={refresh}>지금 갱신</button>
  </div>;
}

export function learningReasons(live:ClassroomSnapshot['groups'][number]['live'][number]) {
  return [
    live.requests.length>0 && '질문 요청',
    live.check && '대목 다시 확인',
    live.tasks.includes('답변 도착') && '답변 도착',
    live.flag && live.flag!=='확인함' && live.flag,
  ].filter(Boolean);
}

const filters=['전체','연결과 진행','학습 확인','교사가 표시함'];
export function ReadingMonitor({snapshot,store,offline}:{snapshot:MonitorSnapshot;store:{navigate(view:'writing'|'group',group:number,id?:string):void};offline:boolean}) {
  const [filter,setFilter]=useState(0);
  const stages=snapshot.groups[0]?.readingStages;
  const shared=Boolean(stages?.length);
  const excluded=snapshot.groups.reduce((n,g)=>n+g.players.filter(p=>p.excluded).length,0);
  const rows=snapshot.groups.flatMap(group=>group.players.filter(p=>!p.excluded).map(player=>{
    const live=group.live.find(row=>row.id===player.id);
    const disconnected=!player.connected && group.phase==='playing' && !group.paused;
    const reasons=live ? learningReasons(live) : [];
    if (disconnected) reasons.unshift('연결 끊김');
    return {group, player, live, disconnected,reasons,stage:group.phase==='closed'?'마침':live?.stage ?? (group.phase==='lobby'?'입장 중':'진행 중')};
  }));
  const flagged=rows.filter(row=>row.reasons.length>0);
  const queue=flagged.filter(({disconnected,live})=>filter===0 || (filter===1 && disconnected) ||
    (filter===2 && (live?.requests.length || live?.check || live?.tasks.includes('답변 도착'))) ||
    (filter===3 && live?.flag && live.flag!=='확인함'));
  const scenes=shared ? stages!.map(title=>({title})) : ensembleWorks[snapshot.episode]?.scenes ?? [];
  function student({group,player,live,disconnected,reasons,stage}:typeof rows[number],help=false) {
    return <li key={player.id}>
      <span><b>{group.number}모둠 {player.nickname}</b>　{live ? (live.pair ? live.pair+'쌍 · ' : '')+live.title : stage}</span>
      <span>{help ? reasons.join(' · ') : [group.paused ? '일시 정지' : stage,live?.feedback,live?.tasks.at(-1)].filter(Boolean).join(' · ')}</span>
      {disconnected && <button type="button" onClick={()=>store.navigate('group',group.number)}>연결 도움</button>}
      {live && <button type="button" disabled={offline} onClick={()=>store.navigate('writing',group.number,player.id)}>기록과 발문</button>}
    </li>;
  }
  return <section className="reading-monitor" aria-label="실시간 학급 현황">
    <div className="reading-totals"><b>입장 {rows.length+excluded}명</b>{excluded>0 && <span>활동에서 빠짐 {excluded}명</span>}
      {[...new Set(rows.map(r=>r.stage))].map(stage=><span key={stage}>{stage} {rows.filter(r=>r.stage===stage).length}명</span>)}
    </div>
    {rows.some(r=>r.live) && <details><summary>{shared?'단계':'장면'}별 참여와 학생 현황</summary>
      {shared ? <p>첫 선택과 다시 선택은 행동을 고른 학생을, 나머지 단계는 마치기를 누른 학생을 셉니다.</p> : <p>두 인물이 장면에 들어오면 모두 도달로 셉니다. 그 장면에서 직접 행동을 고른 학생만 답함에 포함합니다.</p>}
      {scenes.map((scene:{title:string},i:number)=>{
        const reached=rows.filter(r=>r.live?.reached.includes(i));
        return <details key={i}><summary>{scene.title}　도달 {reached.length}명 · {shared?'마침':'답함'} {reached.filter(r=>r.live?.answered.includes(i)).length}명</summary>
          <p>아직 도달하지 않음　{rows.filter(r=>!reached.includes(r)).map(r=>r.player.nickname).join(', ')||'없음'}</p>
          <p>{shared?'도달 후 진행 중':'도달 후 아직 선택하지 않음'}　{reached.filter(r=>!r.live?.answered.includes(i)).map(r=>r.player.nickname).join(', ')||'없음'}</p>
        </details>;
      })}
      <ul>{rows.map(r=>student(r))}</ul>
    </details>}
    {flagged.length>0 && !offline && <details open><summary>도움과 확인이 필요한 학생 {flagged.length}명</summary>
      <div className="teacher-filters">{filters.map((label,i)=><button type="button" key={label} aria-pressed={filter===i} onClick={()=>setFilter(i)}>{label}</button>)}</div>
      {queue.length ? <ul>{queue.map(r=>student(r,true))}</ul> : <p>이 항목에서 확인할 학생이 없습니다.</p>}
    </details>}
  </section>;
}
