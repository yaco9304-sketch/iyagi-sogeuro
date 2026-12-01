import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Perspective } from '../books/Perspective.js';
import { Synopsis } from '../books/Synopsis.js';
import { books } from '../contracts/books.js';
import type { Role } from '../contracts/books.js';
import type { WorkId } from '../contracts/common.js';

type OtherReading = { kind: 'synopsis' } | { kind: 'perspective'; role: Role; index: number };

export function PrinceOriginalSources({ episode = 'happy-prince-v1', children }: { episode?: WorkId; children: ReactNode }) {
  const book = books.find(work => work.id === episode);
  const [reading, setReading] = useState<OtherReading | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scrollPane = () => panel.current?.closest('.paper-source-reading')?.closest<HTMLElement>('#reading-body') ?? panel.current?.closest('dialog');
  const returnTo = useRef({ id: '', scroll: 0 });
  const positions = useRef(new Map<string, number>());

  const show = (id: string, next: OtherReading) => {
    returnTo.current = { id, scroll: scrollPane()?.scrollTop ?? 0 };
    setReading(next);
  };
  useLayoutEffect(() => {
    const pane = scrollPane();
    if (!pane) return;
    if (reading) {
      pane.querySelector<HTMLElement>('#reading-title')?.focus({ preventScroll: true });
      pane.scrollTop = 0;
    } else if (returnTo.current.id) {
      document.getElementById(returnTo.current.id)?.focus({ preventScroll: true });
      pane.scrollTop = returnTo.current.scroll;
    }
  }, [reading]);

  if (!book) return children;
  const back = { close: () => setReading(null), headingId: 'reading-title', backLabel: '읽던 대목으로 돌아가기' };
  const perspectiveRoles = book.roles.filter(role => role.reading && role.passages.length);
  return <div ref={panel}>
    {reading?.kind === 'synopsis' ? <Synopsis book={book} {...back} />
      : reading?.kind === 'perspective' ? <Perspective book={book} reading={reading} {...back} turn={index => {
        positions.current.set(reading.role.id, index);
        setReading({ ...reading, index });
      }} />
      : <>{children}
        <details className="prince-original-more" open={Boolean(returnTo.current.id) || undefined}>
          <summary>{perspectiveRoles.length ? '줄거리와 다른 인물의 대목' : '전체 줄거리 살펴보기'}</summary>
          <div className="footer-actions">
            <button type="button" id="prince-original-synopsis" data-action="read-synopsis"
              onClick={event => show(event.currentTarget.id, { kind: 'synopsis' })}>줄거리 읽기</button>
            {perspectiveRoles.map(role =>
              <button key={role.id} type="button" id={`prince-original-${role.id}`}
                data-action="perspective-reading" data-role={role.id} data-episode={book.id}
                onClick={event => show(event.currentTarget.id, { kind: 'perspective', role, index: positions.current.get(role.id) ?? 0 })}>{role.name} 읽기</button>)}
          </div>
        </details>
      </>}
  </div>;
}
