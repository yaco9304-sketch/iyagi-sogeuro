import { Fragment, useState } from 'react';
import type { ReadingGuide } from '../contracts/reading-coach.ts';
import type { Writing, TeacherGroup } from '../contracts/teacher.ts';
import type { TeacherStore } from '../services/teacher-store.ts';

type Row=Pick<Writing['records'][number],'round'|'participant'|'nickname'|'test'|'group'|'aid'>;
const judgments=['새로 관찰','앞서도 관찰','더 살펴보기'];
export type ReadingTarget = {participant:string; taskId?:string};
function resultId(row:Row, taskId:string) {
  return `reading-result-${row.round}-${row.participant}-${taskId}`;
}

export function focusReadingRecord(record:HTMLDetailsElement, taskId?:string) {
  record.open=true;
  const task=taskId && Array.from(record.querySelectorAll<HTMLDetailsElement>('details[data-reading-task]'))
    .find(item=>item.dataset.readingTask===taskId);
  if (task) task.open=true;
  const summary=(task || record).querySelector('summary');
  summary?.focus({preventScroll:true});
  summary?.scrollIntoView({block:task ? 'start' : 'center'});
}

function returnToResult(row:Row, taskId:string) {
  const button=document.getElementById(resultId(row,taskId));
  if (!button) return;
  for (let el=button.parentElement;el;el=el.parentElement) {
    if (el instanceof HTMLDetailsElement) el.open=true;
  }
  button.focus({preventScroll:true});
  button.scrollIntoView({block:'center'});
}

function EvidencePassage({passage,quote,first=false}:{passage:string;quote:string;first?:boolean}) {
  const parts=quote ? passage.split(quote) : [passage];
  return <details className="reading-passage">
    <summary>{first?'첫 글에서 짚은 말 확인하기':'글에서 짚은 말 확인하기'}</summary>
    {parts.length>2 && <p>같은 말이 여러 곳에 나와 모두 표시했습니다.</p>}
    {parts.length===1 && <p>현재 글에서 같은 표현을 찾지 못했습니다.</p>}
    <blockquote>{parts.map((part,i)=><Fragment key={i}>{i>0 && <mark>{quote}</mark>}{part}</Fragment>)}</blockquote>
  </details>;
}

export function ReadingResults({guide,records,open}:{guide:ReadingGuide;records:Row[];open:(target:ReadingTarget)=>void}) {
  const pupils=records.filter(r=>!r.test);
  return <details className="reading-review"><summary>학습 결과 · 교사가 확인한 설명의 변화</summary>
    <p>첫 설명과 가장 최근 답변을 같은 기준으로 확인한 학생을 한 번씩 셉니다. 혼자 읽은 두 글은 따로 봅니다.</p>
    {records.length!==pupils.length && <p>테스트 학생 {records.length-pupils.length}명은 집계에서 뺐습니다.</p>}
    {guide.prompts.map(([label],goal)=>{
      const rows=pupils.map(row=>({row,task:row.aid.tasks.slice().reverse().find(t=>t.goal===goal && t.mode==='guided')}));
      const compared=rows.filter(r=>r.task?.before && r.task.comparable && judgments.includes(r.task.review));
      const pending=rows.filter(r=>r.task?.answer && !r.task.review).length;
      const missing=rows.filter(r=>r.task && !r.task.answer).length;
      const assigned=pupils.flatMap(row=>row.aid.tasks.filter(t=>t.goal===goal && t.mode==='fresh').map(task=>({row,task})));
      const independent=assigned.filter(({task})=>task.answer);
      const independentPairs=independent.filter(({task})=>task.basis==='baseline' && task.before && task.comparable && judgments.includes(task.review));
      const earlier=pupils.flatMap(row=>row.aid.tasks.filter(t=>t.goal===goal && (t.mode==='initial'||t.mode==='baseline'||
        (t.mode==='guided' && row.aid.tasks.some(next=>next.previous===t.id)))).map(task=>({row,task})));
      return <details key={goal}><summary>{label}　전후 비교 {compared.length}명 중 새로 관찰 {compared.filter(r=>r.task?.review===judgments[0]).length}명</summary>
        <p>앞서도 관찰 {compared.filter(r=>r.task?.review===judgments[1]).length}명 · 더 살펴보기 {compared.filter(r=>r.task?.review===judgments[2]).length}명</p>
        <p>미발송 {rows.filter(r=>!r.task).length}명 · 미제출 {missing}명 · 검토 전 {pending}명 · 비교 제외 {rows.filter(r=>r.task?.review && !r.task.comparable).length}명</p>
        {rows.map(({row,task})=>task && <button type="button" key={row.participant} id={resultId(row,task.id)} onClick={()=>open({participant:row.participant,taskId:task.id})}>{row.group}모둠 {row.nickname} · {task?.review || (task?.answer?'검토 전':'미제출')}</button>)}
        <p>새 글에 답함 {independent.length}명</p>
        {assigned.length>0 && <details>
          <summary>혼자 읽은 두 글을 비교한 학생 {independentPairs.length}명 중 새로 관찰 {independentPairs.filter(({task})=>task.review===judgments[0]).length}명</summary>
          <p>앞서도 관찰 {independentPairs.filter(({task})=>task.review===judgments[1]).length}명 · 더 살펴보기 {independentPairs.filter(({task})=>task.review===judgments[2]).length}명</p>
          <p>새 글 미발송 {pupils.length-assigned.length}명 · 미제출 {assigned.length-independent.length}명 · 검토 전 {independent.filter(({task})=>!task.review).length}명 · 비교 제외 {independent.filter(({task})=>task.review && !task.comparable).length}명</p>
          {assigned.filter(({task})=>!task.answer).map(({row,task})=><button type="button" key={row.participant} id={resultId(row,task.id)} onClick={()=>open({participant:row.participant,taskId:task.id})}>{row.group}모둠 {row.nickname} · 새 글 미제출</button>)}
        </details>}
        {independent.map(({row:r,task})=><button type="button" key={r.participant} id={resultId(r,task.id)} onClick={()=>open({participant:r.participant,taskId:task.id})}>{r.group}모둠 {r.nickname} · 새 글 보기</button>)}
        {earlier.length>0 && <details><summary>첫 글과 앞서 주고받은 질문</summary>
          {earlier.map(({row:r,task})=><button type="button" key={r.participant+task.id} id={resultId(r,task.id)} onClick={()=>open({participant:r.participant,taskId:task.id})}>{r.group}모둠 {r.nickname} · {task.mode==='baseline'?'첫 글':task.mode==='initial'?'첫 설명':task.prompt} · {task.answer?'답변 보기':'미제출'}</button>)}
        </details>}
      </details>;
    })}
  </details>;
}

export function ReadingReview({guide,row,live,store,locked}:{guide:ReadingGuide;row:Row;live:TeacherGroup['live'][number];store:Pick<TeacherStore,'readingSupport'>;locked:boolean}) {
  const {aid}=row;
  const [reasons,setReasons]=useState<Record<number,string>>({});
  const [goal,setGoal]=useState(0), [mode,setMode]=useState('guided');
  const [prompt,setPrompt]=useState(guide.prompts[0]?.[1] ?? '');
  const [message,setMessage]=useState('');
  async function act(body:Record<string,unknown>) {
    setMessage('');
    try {
      await store.readingSupport(row,body);
      if(body.follow) pick(goal,'guided');
      if(body.status==='clear') setReasons({...reasons,[section]:''});
      setMessage(body.type==='assign'?(live.pair?'보냈습니다. 학생이 결말에 도착하면 열 수 있습니다.':'보냈습니다. 학생이 원작을 읽는 단계부터 열 수 있습니다.'):'저장했습니다.');
    } catch(e) {setMessage(e instanceof Error ? e.message : '다시 확인해 주세요.');}
  }
  const [selected,setSelected]=useState<number|null>(null);
  const section=selected ?? aid.requests[0] ?? aid.flags.find(f=>f.status!=='확인함')?.scene ?? live.scene;
  const flag=aid.flags.find(f=>f.scene===section);
  const reason=reasons[section] ?? flag?.reason ?? '';
  const [match,setMatch]=useState<Record<string,boolean>>({});
  const questions=aid.requests;
  const previous=aid.tasks.slice().reverse().find(t=>t.goal===goal && t.mode==='guided');
  const baseline=aid.tasks.find(t=>t.goal===goal && t.mode==='baseline');
  const original=aid.tasks.find(t=>t.goal===goal && t.mode==='initial');
  const later=aid.tasks.find(t=>t.goal===goal && t.mode==='fresh');
  const repeat=mode==='again';
  const sample=mode==='baseline' || mode==='fresh';
  function pick(next:number,kind:string) {
    const first=aid.tasks.find(t=>t.goal===next && t.mode==='baseline');
    setMode(kind);setGoal(next);
    const question=['어떤 마음이었을까요? 짐작할 수 있는 말을 찾아보세요.','누가 무엇을 했고, 그 뒤에 어떤 일이 생겼나요?','어떤 말이 눈에 띄었나요? 그 말을 보고 무슨 생각을 했나요?','이 장면을 다른 인물이 이야기하면 어떻게 말할까요?'][next] ?? '';
    if(kind==='again') setPrompt('');
    else if(kind==='fresh' || kind==='baseline') setPrompt(kind==='fresh' && first ? first.prompt : question);
    else setPrompt(guide.prompts[next]?.[1] ?? '');
  }
  return <section className="reading-review" aria-label={row.nickname+' 읽기 기록'}>
    <h3>{live.title}{live.title!==live.stage && ' · '+live.stage} · {live.feedback}</h3>
    {questions.map(i=><p key={i}>{guide.scenes[i]}에서 질문 요청　<button type="button" disabled={locked} onClick={()=>act({type:'resolve',scene:i})}>질문 확인함</button></p>)}
    <label>발문과 확인 표시를 남길 {live.pair?'장면':'단계'}<select value={section} onChange={e=>setSelected(Number(e.target.value))}>
        {guide.scenes.map((title,i)=>live.reached.includes(i) && <option key={i} value={i}>{title} {aid.flags.find(f=>f.scene===i)?.status}</option>)}
      </select></label>
      <p>{live.pair ? (live.answered.includes(section)?'행동을 골랐어요':'아직 행동을 고르지 않았어요') : (live.answered.includes(section)?'단계 마침':'단계 미완료')} · 함께 물어보기</p>
      <p>{guide.sceneQuestions[section]}</p>
      <p role="status" className="small" aria-live="polite">{aid.tasks.some(t=>t.answer && !t.review)
        ? '새 답이 도착했습니다. 아래에서 근거와 설명을 확인하세요.'
        : aid.latest ? '다시 쓴 답이 있습니다.' : aid.first ? '첫 설명이 도착했습니다.' : ''}</p>
      <details open={Boolean(aid.first || questions.length)}>
      <summary>원작 대목 · {guide.title}</summary><blockquote>{guide.excerpt}</blockquote>
      <p>{guide.question}</p><p>{guide.discussion}</p>
      <p>대목에서 확인할 내용　{guide.options[guide.correct ?? 0]}</p>
      {!aid.first && <p>아직 이 질문에 답하지 않았습니다.</p>}
      {[aid.first,aid.latest].map((a,i)=>a && <p key={i}><strong>{i?'다시 쓴 답':'처음 쓴 답'}</strong>　{guide.options[a.choice]}<br/>{a.text}</p>)}
      {aid.recheck && <button type="button" disabled={locked} onClick={()=>act({type:'checked'})}>대목 확인함</button>}
    </details>
    <details><summary>교사만 보는 확인 표시{flag && ' · '+flag.status}</summary>
      <label>확인할 까닭 · {guide.scenes[section]}<input value={reason} maxLength={120} onChange={e=>{setSelected(section);setReasons({...reasons,[section]:e.target.value});}} /></label>
      {['확인 전','확인함','다음 차시 재확인','clear'].map(status=><button key={status} type="button" disabled={locked || (status==='clear'?!flag:!reason.trim())}
        onClick={()=>{setSelected(section);void act({type:'flag',scene:section,status,reason});}}>{status==='clear'?'표시 해제':status}</button>)}
    </details>
    <details><summary>후속 질문 보내기</summary>
      <label>읽기 목표<select value={goal} onChange={e=>pick(Number(e.target.value),repeat?'guided':mode)}>{guide.prompts.map(([title],i)=><option key={i} value={i}>{title}</option>)}</select></label>
      <label>읽을 글<select value={mode} onChange={e=>pick(goal,e.target.value)}>
        <optgroup label="원작에서">
          <option value="initial" disabled={Boolean(previous)}>먼저 내 생각 쓰기</option>
          <option value="guided">{guide.title} 다시 읽기</option>
          {(previous?.answer || repeat) && <option value="again">받은 답에 이어서 묻기</option>}
        </optgroup>
        <optgroup label="새 글에서">
          <option value="baseline" disabled={Boolean(previous || later)}>첫 글 혼자 읽기</option>
          <option value="fresh">다음 차시 · 새 글 혼자 읽기</option>
        </optgroup>
      </select></label>
      {repeat && <p>앞서 받은 답　{previous?.answer?.text}</p>}
      {mode==='guided' && previous && <p>{previous.answer?'받은 답에 이어서 물으려면 위에서 ‘받은 답에 이어서 묻기’를 고르세요.':'아직 이 질문에 답이 오지 않았습니다.'}</p>}
      {mode==='guided' && !previous && !original?.answer && !(goal===2 && aid.first) && <p>변화를 비교하려면 먼저 이 목표로 학생의 첫 설명을 받으세요.</p>}
      {sample && <p>수업용으로 쓴 짧은 글입니다. 두 글을 비교하려면 첫 답을 받은 뒤 새 글에 같은 질문을 보내세요.</p>}
      {mode==='fresh' && baseline && (!baseline.answer || prompt.trim()!==baseline.prompt) && <p>첫 답이 없거나 질문이 달라 이 학생의 두 글은 따로 남습니다.</p>}
      <blockquote>{sample ? guide.pairs[goal]?.[mode==='baseline'?0:1] ?? guide.fresh : guide.excerpt}</blockquote>
      <label>보낼 질문<textarea value={prompt} maxLength={180} onChange={e=>setPrompt(e.target.value)} /></label>
      {!repeat && <p>모둠에 보낼 때는 개인의 답이나 이름을 넣지 마세요. 각자 쓴 답은 따로 도착합니다.</p>}
      {(repeat?[false]:[false,true]).map(group=><button key={String(group)} type="button" disabled={locked || !prompt.trim() || (repeat && !previous?.answer) || (!group && Boolean(aid.tasks.some(t=>t.mode===mode && t.goal===goal)))}
        onClick={()=>act({type:'assign',goal,mode:repeat?'guided':mode,group,prompt,...(repeat && {follow:previous?.id})})}>{group?row.group+'모둠 모두에게 보내기':row.nickname+'에게만 보내기'}</button>)}
    </details>
    {aid.tasks.map(task=>{
      const prior=task.previous ? aid.tasks.find(t=>t.id===task.previous) : null;
      const source=task.sourceId ? aid.tasks.find(t=>t.id===task.sourceId) : null;
      const compare=Boolean(task.before && (task.mode==='guided' || task.basis==='baseline'));
      const heading=task.mode==='fresh'?'새 글':task.mode==='baseline'?'혼자 읽은 첫 글':task.mode==='initial'?'첫 설명':prior?'이어 묻기':guide.title;
      return <details key={task.id} data-reading-task={task.id} open={Boolean(task.answer && !task.review)}>
      <summary>{guide.prompts[task.goal]?.[0]} · {heading} · {task.review || (task.answer?'답변 도착':'보냄')}</summary>
      <p><strong>{row.group}모둠 {row.nickname}</strong> · 교사 질문　{task.prompt}</p>
      {prior && <details><summary>앞서 주고받은 말</summary><p>{prior.prompt}</p><blockquote>{prior.answer?.quote}</blockquote><p>{prior.answer?.text}</p></details>}
      <div className="reading-comparison">
        {(task.mode==='guided' || task.basis==='baseline') && <div>
          <strong>{task.basis==='baseline'?'혼자 읽은 첫 글':'첫 설명'}{task.basis==='fact'?' · 대목을 읽고 쓴 답':task.basis==='reflection'?' · 감상':''}</strong>
          {source?.answer && <><p>{source.prompt}</p><blockquote>{source.answer.quote}</blockquote>
            <EvidencePassage first passage={source.passage || guide.excerpt} quote={source.answer.quote}/></>}
          <p>{task.before || '이 목표로 질문을 보내기 전에 쓴 설명이 없습니다.'}</p>
        </div>}
        <div>
          <strong>학생 답변</strong>
          {task.answer ? <><p>{task.answer.text}</p><blockquote>{task.answer.quote}</blockquote></> : <p>아직 답이 오지 않았습니다.</p>}
        </div>
      </div>
      {task.answer && <>
        <EvidencePassage passage={task.passage || (task.mode==='fresh'?guide.fresh:guide.excerpt)} quote={task.answer.quote}/>
        {compare && <label><input type="checkbox" checked={match[task.id] ?? task.comparable}
          onChange={e=>setMatch({...match,[task.id]:e.target.checked})} /> 첫 설명과 답변을 같은 목표와 기준으로 비교할 수 있어요.</label>}
        <label>교사 확인<select aria-label="교사 확인" disabled={locked} value={task.review} onChange={e=>act({type:'review',id:task.id,review:e.target.value,comparable:match[task.id] ?? task.comparable})}>
          <option value="" disabled>관찰한 내용 선택</option>
          {compare && judgments.map(j=><option key={j} disabled={!(match[task.id] ?? task.comparable)}>{j}</option>)}
          <option>비교 불가</option><option>확인함</option>
        </select></label></>}
      {!row.test &&
        <button type="button" onClick={()=>returnToResult(row,task.id)}>학습 결과로 돌아가기</button>}
    </details>})}
    <p role="status">{message}</p>
  </section>;
}
