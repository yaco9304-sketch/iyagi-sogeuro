import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { workIntroductions } from '../../dist/work-introduction-data.js';
import { workReadingRoutes } from '../../dist/work-reading-route.js';
import type { WorkId } from '../contracts/common.js';
import { array, object, text } from '../contracts/common.js';
import { LessonGuide } from './LessonSupport.js';
import { Synopsis } from '../books/Synopsis.js';

function synopsisBookFor(episode: WorkId) {
  const intro = object(object(workIntroductions)[episode]);
  const route = object(object(workReadingRoutes)[episode]);
  return {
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
}

export function TeacherPrinceSynopsis({
  episode = 'happy-prince-v1',
  label,
  action = 'teacher-prince-synopsis',
}: {
  episode?: WorkId;
  label?: string;
  action?: string;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const book = useMemo(() => synopsisBookFor(episode), [episode]);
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
      data-action={action}
      data-synopsis-work={episode}
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    >
      {label ?? `${book.title} 줄거리 열기`}
    </button>
    <LessonGuide episode={episode} title={book.title}/>
    <dialog
      ref={dialog}
      className="teacher-synopsis-dialog"
      aria-labelledby={headingId}
      onClose={() => setOpen(false)}
    >
      {open ? <Synopsis book={book} headingId={headingId} close={() => setOpen(false)} /> : null}
    </dialog>
  </>;
}

export const TeacherWorkSynopsis = TeacherPrinceSynopsis;
