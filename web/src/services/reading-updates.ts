import { array, object, text } from '../contracts/common.ts';
import { parseAid, type Aid } from '../contracts/reading-coach.ts';

type Seat={round:string|number; participant:string};
type RecordRow=Seat & {round:string;group:number;aid:Aid;submissionTag?:string};
type Group={number:number;live:{id:string;round:string;supportRevision:number;submissionTag:string}[]};
const key=({round,participant}:Seat)=>round+':'+participant;

// Preserve order and unchanged record identities. A student may join after
// the teacher opened the panel, or submit a reflection for the first time.
export function mergeSeats<T>(current:T[], fresh:T[], seat:(item:T)=>Seat):T[] {
  const bySeat=new Map(current.map(item=>[key(seat(item)),item]));
  for (const item of fresh) bySeat.set(key(seat(item)),item);
  return [...bySeat.values()];
}

export async function readingUpdates<T extends RecordRow>(
  rows:T[], groups:Group[], scope:number|null, load:(body:unknown)=>Promise<unknown>,
  parseSubmissions?:(raw:unknown)=>T[]
):Promise<T[]|null> {
  const current=new Map(rows.map(row=>[row.participant,row]));
  const seats=groups.flatMap(group=>{
    if (scope!==null && scope!==group.number) return [];
    return group.live.flatMap(live=>{
      const row=current.get(live.id), round=live.round || row?.round;
      if (!round || (row && row.round!==round)) return [];
      const changed=parseSubmissions && live.submissionTag && live.submissionTag!==row?.submissionTag;
      if (!changed && (!row || live.supportRevision<=row.aid.revision)) return [];
      return [{round,participant:live.id,...(changed && {submitted:true})}];
    });
  });
  if (!seats.length) return null;
  const result=object(await load({type:'updates',seats}));
  const updates=new Map(array(result.updates,value=>{
    const r=object(value);
    return [text(r.round)+':'+text(r.participant),parseAid(r.aid)] as const;
  }));
  const next=parseSubmissions && result.writing
    ? mergeSeats(rows,parseSubmissions(result.writing),row=>row) : rows;
  return next.map(row=>{
    const aid=updates.get(key(row));
    return aid && aid.revision>row.aid.revision ? {...row,aid} : row;
  });
}
