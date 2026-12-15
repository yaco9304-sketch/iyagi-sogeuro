import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { EnsembleStore, Scene } from '../services/ensemble-store.ts';
import { parseAid, parseGuide } from '../contracts/reading-coach.ts';
import { object } from '../contracts/common.ts';

function parse(value:unknown) {
  return {...parseAid(value),guide:parseGuide(object(value).guide)};
}
type RecordView=ReturnType<typeof parse>;
type Send=(body:Record<string,unknown>)=>Promise<void>;
function Task({task,passage,send,busy,title,prior}:{title:string;prior:RecordView['tasks'][number]|undefined;task:RecordView['tasks'][number];passage:string;send:Send;busy:boolean}) {
  const [quote,setQuote]=useState(''), [text,setText]=useState('');
  return <section>
    <h3>{task.mode==='fresh'?'새 글 혼자 읽기':task.mode==='baseline'?'첫 글 혼자 읽기':'원작 대목 · '+title}</h3>
    {task.passage && <p className="small-note">수업을 위해 새로 쓴 글이에요.</p>}
    {prior?.answer && <details><summary>앞서 내가 보낸 답</summary><p>{prior.answer.quote}</p><p>{prior.answer.text}</p></details>}
    <p>{task.prompt}</p>
    {task.answer ? <><blockquote>{passage}</blockquote><p>내가 짚은 말　{task.answer.quote}</p><p>보낸 생각　{task.answer.text}</p></> : <>
      <p>근거로 쓸 문장을 눌러 보세요. 필요한 부분만 남겨도 돼요.</p>
      {passage.split(/\n+|(?<=[.!?])\s+/).filter(Boolean).map((part,i)=><button type="button" key={i} onClick={()=>setQuote(part)}>{part}</button>)}
      <label>글에서 짚은 말<input value={quote} onChange={e=>setQuote(e.target.value)} maxLength={500}/></label>
      <label>내 생각<textarea maxLength={500} value={text} onChange={e=>setText(e.target.value)}/></label>
      <button type="button" className="primary" disabled={busy || !text.trim() || !quote.trim()} onClick={()=>send({type:'answer',id:task.id,text,quote})}>선생님께 답 보내기</button>
    </>}
  </section>;
}
export function ReadingHelp({store,scene}:{store:EnsembleStore;scene:Scene}) {
  const host=document.querySelector('.ui-chapter-nav__actions');
  const {coaching,view}=scene;
  if (!host || !coaching) return null;
  return <ReadingHelpButton store={store} host={host} {...coaching} view={view} ended={view.node==='end'}
    paused={scene.paused} closed={scene.closed}/>;
}
export function ReadingHelpButton({store,host,notice,round,view,ended,paused,closed}:{
  store:Pick<EnsembleStore,'readingSupport'>; host?:Element;
  notice:{requests:number[];pending:number}; round:string; view:{scene:number;title:string};
  ended:boolean; paused:boolean; closed:boolean;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [data,setData]=useState<RecordView|null>(null);
  const [choice,setChoice]=useState(-1), [text,setText]=useState('');
  const [message,setMessage]=useState(''), [busy,setBusy]=useState(false);
  const asked=notice.requests.includes(view.scene);
  const title=ended ? (notice.pending ? '선생님 질문 '+notice.pending : '대목 다시 보기') : asked?'질문 보냄':'질문하기';
  const send=async (body?:Record<string,unknown>)=>{
    setBusy(true);setMessage('');
    try {
      const response=parse(await store.readingSupport(round,body));
      setData(response);
      if (body) {
        setMessage(body.type==='ask'?'선생님께 질문하고 싶다고 알렸어요.':'선생님께 보냈어요.');
        if (body.type==='fact') {setText('');setChoice(-1);}
      }
    } catch(e) {setMessage(e instanceof Error?e.message:'다시 연결해 주세요.');}
    finally {setBusy(false);}
  };
  const guide=data?.guide;
  const incoming=ended && data && notice.pending>data.tasks.filter(t=>!t.answer).length;
  async function showIncoming() {
    const known=new Set(data?.tasks.map(t=>t.id));
    await send();
    requestAnimationFrame(()=>{
      const next=Array.from(dialog.current?.querySelectorAll<HTMLDetailsElement>('details[data-question]') ?? [])
        .find(el=>!known.has(el.dataset.question!));
      if (next) {
        next.open=true;
        next.querySelector('summary')?.focus({preventScroll:true});
        next.scrollIntoView({block:'start'});
      }
    });
  }
  const trigger=<button type="button" className="reading-help-open" disabled={busy} aria-haspopup="dialog" onClick={()=>{
      dialog.current?.showModal();
      dialog.current?.querySelector('.story-info-body')?.scrollTo(0,0);
      void send();
    }}>{title}</button>;
  return <>
    {host ? createPortal(trigger,host) : trigger}
    {createPortal(<dialog ref={dialog} className="story-info-dialog reading-help" aria-labelledby="help-heading">
      <header className="story-info-header"><h2 id="help-heading">{ended?'선생님과 다시 읽기':view.title}</h2>
        <button type="button" className="story-info-close" onClick={()=>dialog.current?.close()}>닫기</button></header>
      <div className="story-info-body">
        {!ended && <p>선생님께 지금 읽는 장면과 내 별명이 보여요. 궁금한 점은 만나서 물어보세요.</p>}
        {ended && guide && <>
          <p className="small-note">내 답은 선생님만 읽어요. 닫으면 읽던 곳으로 돌아가요.</p>
          {data.tasks.map(task=>{
            const form=<Task task={task} prior={task.previous ? data.tasks.find(t=>t.id===task.previous) : undefined} title={guide.title} passage={task.passage || (task.mode==='fresh'?guide.fresh:guide.excerpt)} busy={busy || paused} send={send}/>;
            return <details key={task.id} data-question={task.id} open={data.tasks.length===1 || (!task.answer && task===data.tasks.find(item=>!item.answer))}>
              <summary>{guide.prompts[task.goal]?.[0]} · {task.mode==='fresh'?'새 글':task.mode==='baseline'?'첫 글':task.mode==='initial'?'첫 생각':task.previous?'이어 온 질문':'원작'} · {task.answer?'답을 보냈어요':'답하기'}</summary>{form}
            </details>;
          })}
          <details open={!data.tasks.length || Boolean(text) || choice>=0}>
            <summary>원작 대목 · {guide.title}</summary>
            <blockquote>{guide.excerpt}</blockquote>
            <p>{guide.question}</p>
            {data.first && <p>처음 보낸 답　{guide.options[data.first.choice]}<br/>{data.first.text}</p>}
            {data.latest ? <p>다시 보낸 답　{guide.options[data.latest.choice]}<br/>{data.latest.text}</p> : <>
              {guide.options.map((label,i)=><button key={label} type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}
              <label>{guide.discussion}<textarea maxLength={400} value={text} onChange={e=>setText(e.target.value)}/></label>
              <button type="button" className="primary" disabled={busy || !text.trim() || choice<0 || paused}
                onClick={()=>send({type:'fact',choice,text,retry:Boolean(data.first)})}>{data.first?'다시 생각한 답 보내기':'선생님께 보내기'}</button>
            </>}
          </details>
        </>}
        {!closed && <button type="button" disabled={busy || asked || paused} onClick={()=>send({type:'ask',scene:view.scene})}>{asked?'질문을 보냈어요':'선생님께 질문하기'}</button>}
      </div>
      <footer className="story-info-footer" role="status">
        {busy?'확인하고 있어요.':incoming ? <button type="button" className="story-button" onClick={showIncoming}>새로 온 질문 보기</button> : message}
      </footer>
    </dialog>,document.body)}
  </>;
}
