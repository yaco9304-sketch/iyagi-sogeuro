import { StrictMode, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { books } from "../contracts/books.js";
import type { Book } from "../contracts/books.js";
import { Synopsis } from "../books/Synopsis.tsx";
let active: { close(): void } | null = null;
function SynopsisDialog({ book, finish }: { book: Book; finish(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      id="work-synopsis"
      className="work-synopsis"
      aria-labelledby="work-synopsis-title"
      ref={ref}
      onClose={(e) => {
        if (!e.currentTarget.open) finish();
      }}
    >
      <Synopsis book={book} close={() => ref.current?.close()} />
    </dialog>
  );
}
export function openSynopsis(id: string) {
  const existing = document.querySelector("#work-synopsis");
  if (existing) {
    existing.querySelector<HTMLElement>("h2")?.focus();
    return active?.close;
  }
  if (active) return active.close;
  const book = books.find((b) => b.id === id);
  if (!book) return;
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
      <SynopsisDialog book={book} finish={close} />
    </StrictMode>,
  );
  return close;
}
