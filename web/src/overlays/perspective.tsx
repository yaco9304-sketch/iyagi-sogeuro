import { StrictMode, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { books } from "../contracts/books.js";
import type { Book, Role } from "../contracts/books.js";
import { Perspective } from "../books/Perspective.tsx";
const savedPages = new Map<string, number>();
let active: { close(): void } | null = null;
function Reader({
  book,
  role,
  finish,
}: {
  book: Book;
  role: Role;
  finish(): void;
}) {
  const key = `${book.id}:${role.id}`,
    count = role.passages.reduce((sum, p) => sum + p.pages.length, 0),
    [index, setIndex] = useState(() =>
      Math.max(0, Math.min(count - 1, savedPages.get(key) ?? 0)),
    ),
    ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog) {
      savedPages.set(key, index);
      dialog.scrollTop = 0;
      dialog
        .querySelector<HTMLElement>("#perspective-title")
        ?.focus({ preventScroll: true });
    }
  }, [key, index]);
  return (
    <dialog
      className="perspective-reader"
      ref={ref}
      aria-labelledby="perspective-title"
      onClose={(e) => {
        if (!e.currentTarget.open) finish();
      }}
    >
      <Perspective
        book={book}
        reading={{ kind: "perspective", role, index }}
        close={() => ref.current?.close()}
        turn={setIndex}
      />
    </dialog>
  );
}
export function openPerspectiveReading(workId: string, roleId: string) {
  if (active) {
    document
      .querySelector<HTMLElement>(".perspective-reader #perspective-title")
      ?.focus();
    return active.close;
  }
  const book = books.find((b) => b.id === workId),
    role = book?.roles.find((r) => r.id === roleId);
  if (!book || !role?.passages.some((p) => p.pages.length)) return;
  const host = document.createElement("div"),
    root = createRoot(host);
  document.body.append(host);
  let disposed = false;
  const close = () => {
    if (disposed) return;
    disposed = true;
    window.removeEventListener("hashchange", close);
    if (active?.close === close) active = null;
    queueMicrotask(() => {
      root.unmount();
      host.remove();
    });
  };
  active = { close };
  window.addEventListener("hashchange", close, { once: true });
  root.render(
    <StrictMode>
      <Reader book={book} role={role} finish={close} />
    </StrictMode>,
  );
  return close;
}
