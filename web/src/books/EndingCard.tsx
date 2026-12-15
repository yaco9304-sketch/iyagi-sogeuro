import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { books } from '../contracts/books.js';
import type { Book } from '../contracts/books.js';
import type { ChoiceComparison } from './choice-comparison.js';
import { BookDialog } from '../components/BookDialog.js';

type Contents = {title:string; outcome:string; moment?:ChoiceComparison | null | undefined; replay?:ReactNode; heading?:ReactNode};
export function EndingCard({book, title, outcome, moment, replay, originalFirst = false, heading}: Contents & {book:Book; originalFirst?:boolean}) {
  const [back, flip] = useState(originalFirst), id = useId();
  const last = book.intro.parts.at(-1);
  return <section className={heading ? 'ending-postcard ending-postcard-cover' : 'ending-postcard'} data-side={back ? 'original' : 'mine'} aria-label="결말 카드">
    <div id={id} key={String(back)} className="ending-postcard-face" aria-live="polite">
      {back ? <>{moment && <><h3>{moment.scene}</h3><dl className="ending-moment"><div><dt>내가 고른 말과 행동</dt><dd>{moment.mine}</dd></div>
        <div><dt>{moment.nearby ? '가까운 원작 장면' : '원작의 이 장면'}</dt><dd>{moment.original}</dd><dd className="small">{moment.title} · {moment.label}</dd></div></dl>
        {replay}</>}
        {last && <details className="original-after" open={moment ? undefined : true}><summary>그 뒤 원작에서는</summary><p>{last.text}</p><small>{book.intro.source}</small></details>}</>
      : <><small>내가 찾은 결말</small>{heading ?? <><strong>{title}</strong><p>{outcome}</p></>}</>}
    </div>
    <button type="button" className="reread-link" aria-controls={id} aria-pressed={back} onClick={() => flip(!back)}>
      {back ? '내 결말 다시 보기' : '원작은 어디로 갔을까?'} <span aria-hidden="true">↻</span>
    </button>
  </section>;
}

export function RevealEnding({work, ...content}: Contents & {work:string}) {
  const [open, show] = useState(false);
  const book = books.find(b => b.id === work || (work === 'tokki-palace' && b.id === 'palace-draft-v4'));
  if (!book) return content.heading ?? null;
  if (content.heading) return <EndingCard book={book} {...content}/>;
  return <><button type="button" className="reread-link" aria-haspopup="dialog" onClick={() => show(true)}>원작은 어디로 갔을까? ↻</button>
    {open && <BookDialog title={book.title + ' · 결말 카드'} close={() => show(false)}><EndingCard book={book} {...content} originalFirst/></BookDialog>}</>;
}
