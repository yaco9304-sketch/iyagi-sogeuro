import { array, numeric, object, text } from './common.ts';

export function parseLiveReading(item: unknown) {
  const v = object(item);
  return {
    id: text(v.id), round:text(v.round ?? ''), submissionTag:text(v.submissionTag ?? ''), supportRevision:numeric(v.supportRevision ?? 0), pair: numeric(v.pair), scene: numeric(v.scene), title: text(v.title),
    reached: array(v.reached,numeric), answered: array(v.answered,numeric),
    stage: text(v.stage), feedback: text(v.feedback), requests: array(v.requests,numeric),
    check: v.check === true, flag: text(v.flag), tasks: array(v.tasks,text),
  };
}
export function parseReadingNotice(value: unknown) {
  if (!value) return null;
  const v=object(value);
  return { requests:array(v.requests,numeric), pending:numeric(v.pending), version:numeric(v.version) };
}
export function parseSharedNotice(value:unknown) {
  const notice=parseReadingNotice(value);
  if (!notice) return null;
  const v=object(value);
  return {...notice,scene:numeric(v.scene),title:text(v.title),available:v.available===true};
}
export function parseGuide(value: unknown) {
  if (!value) return null;
  const v=object(value);
  return {
    scene:numeric(v.scene), title:text(v.title), excerpt:text(v.excerpt), fresh:text(v.fresh),
    question:text(v.question), options:array(v.options,text), discussion:text(v.discussion),
    correct:v.correct==null ? null : numeric(v.correct), scenes:array(v.scenes ?? [],text), sceneQuestions:array(v.sceneQuestions ?? [],text),
    pairs:array(v.pairs ?? [],item=>array(item,text)),
    prompts:array(v.prompts,item=>array(item,text)),
  };
}
function fact(value: unknown) {
  if (!value) return null;
  const v=object(value);
  return {choice:numeric(v.choice),text:text(v.text)};
}
export function parseAid(value: unknown) {
  const v=object(value ?? {});
  return {
    revision:numeric(v.revision ?? 0),
    flags:Object.values(object(v.flags ?? {})).map(value=>{
      const flag=object(value);
      return {status:text(flag.status),scene:numeric(flag.scene),reason:text(flag.reason)};
    }),
    first:fact(v.first), latest:fact(v.latest), recheck:v.recheck===true,
    requests:Array.isArray(v.requests) ? array(v.requests,numeric) : Object.keys(object(v.requests ?? {})).map(Number),
    tasks:array(v.tasks ?? [],item=>{
      const t=object(item), a=t.answer ? object(t.answer) : null;
      return {id:text(t.id), goal:numeric(t.goal), mode:text(t.mode), prompt:text(t.prompt), before:text(t.before ?? ''),
        passage:text(t.passage ?? ''), previous:text(t.previous ?? ''), sourceId:text(t.sourceId ?? ''),
        comparable:t.comparable===true, basis:text(t.basis ?? ''), review:text(t.review ?? ''), answer:a ? {quote:text(a.quote),text:text(a.text)} : null};
    }),
  };
}
export type ReadingGuide = NonNullable<ReturnType<typeof parseGuide>>;
export type Aid = ReturnType<typeof parseAid>;
