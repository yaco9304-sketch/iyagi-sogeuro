import type { Book, Role } from "../contracts/books.js";
export function Perspective({
  book,
  reading,
  close,
  turn,
  headingId = "perspective-title",
  backLabel,
}: {
  book: Book;
  reading: { kind: "perspective"; role: Role; index: number };
  close(): void;
  headingId?: string;
  backLabel?: string;
  turn(index: number): void;
}) {
  const pages = reading.role.passages.flatMap((r) =>
      r.pages.map((blocks, page) => ({ r, blocks, page })),
    ),
    current = pages[reading.index];
  if (!current) return null;
  const { r, blocks, page } = current,
    hasSummary = blocks.some((b) => b.text.startsWith("줄거리 요약:"));
  const time = hasSummary
    ? r.time.replace("해당 장면 발췌", "해당 장면") + " · 줄거리 요약 포함"
    : r.time;
  return (
    <>
      <header>
        <p>{book.title} · 원작 읽기</p>
        <button
          type="button"
          data-perspective="close"
          aria-label={backLabel ?? "관점 읽기 닫기"}
          autoFocus
          onClick={close}
        >
          {backLabel ?? "닫기"}
        </button>
      </header>
      <h2 id={headingId} tabIndex={-1}>
        {r.title}
      </h2>
      <p className="perspective-time">{time}</p>
      <p className="perspective-context">{r.context}</p>
      <article aria-label="원작 대목">
        {blocks.map((b, i) => (
          <p key={i}>
            {b.speaker ? (
              <>
                <strong>{b.speaker}</strong>{" "}
              </>
            ) : null}
            {b.text}
          </p>
        ))}
      </article>
      <p className="perspective-question">{r.question}</p>
      <footer>
        <p>
          {r.readingLabel}
          {hasSummary ? " + 줄거리 요약" : ""} · {page + 1}/{r.pages.length}쪽
        </p>
        <nav aria-label="원작 쪽 이동">
          <button
            type="button"
            data-perspective="prev"
            disabled={reading.index === 0}
            onClick={() => turn(reading.index - 1)}
          >
            ← 앞쪽
          </button>
          <button
            type="button"
            data-perspective="next"
            disabled={reading.index === pages.length - 1}
            onClick={() => turn(reading.index + 1)}
          >
            다음 쪽 →
          </button>
        </nav>
      </footer>
      <details>
        <summary>원작 위치</summary>
        <p>{r.location}</p>
      </details>
    </>
  );
}
