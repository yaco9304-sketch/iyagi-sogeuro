import { useId, useLayoutEffect, useRef, useState } from 'react';
import { workIntroductions } from '../../dist/work-introduction-data.js';
import { workReadingRoutes } from '../../dist/work-reading-route.js';
import { array, object, text } from '../contracts/common.js';
import { Synopsis } from '../books/Synopsis.js';

const intro = object(object(workIntroductions)['happy-prince-v1']);
const route = object(object(workReadingRoutes)['happy-prince-v1']);
const princeBook = {
  title: text(route.title),
  intro: {
    scope: text(intro.scope),
    source: text(intro.source),
    parts: array(intro.parts, value => {
      const part = object(value);
      return { title: text(part.title), text: text(part.text) };
    }),
  },
  route: {
    next: text(route.next),
    book: text(route.book),
    bookNote: text(route.bookNote),
    sourceNote: text(route.sourceNote),
    url: text(route.url),
    sourceLabel: text(route.sourceLabel),
  },
};

export function TeacherPrinceSynopsis({ label = '행복한 왕자 줄거리 열기' }: { label?: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (open && !modal.open) {
      modal.showModal();
      modal.scrollTop = 0;
    } else if (!open && modal.open) {
      modal.close();
    }
  }, [open]);
  const headingId = `${id}-synopsis-title`;
  return <>
    <button
      type="button"
      className="teacher-synopsis-trigger"
      data-action="teacher-prince-synopsis"
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    >
      {label}
    </button>
    <dialog
      ref={dialog}
      className="teacher-synopsis-dialog"
      aria-labelledby={headingId}
      onClose={() => setOpen(false)}
    >
      {open ? <Synopsis book={princeBook} headingId={headingId} close={() => setOpen(false)} /> : null}
    </dialog>
  </>;
}
