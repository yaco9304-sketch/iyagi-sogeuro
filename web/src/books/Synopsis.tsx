import type { Book } from "../contracts/books.js";
type SynopsisBook = Pick<Book, "title" | "route"> & { intro: Pick<Book["intro"], "scope" | "parts" | "source"> };
export function Synopsis({ book, close, headingId = "work-synopsis-title", backLabel }: { book: SynopsisBook; close(): void; headingId?: string; backLabel?: string }) {
  return (
    <>
      <header>
        <h2 id={headingId} tabIndex={-1}>
          {book.title} · 줄거리
        </h2>
        <button
          type="button"
          data-synopsis-close
          aria-label={backLabel ?? "줄거리 닫기"}
          autoFocus
          onClick={close}
        >
          {backLabel ?? "닫기"}
        </button>
      </header>
      <article>
        <p>줄거리는 체험을 마친 뒤 읽어도 좋아요.</p>
        <p className="synopsis-scope">{book.intro.scope}</p>
        {book.intro.parts.map((part) => (
          <section key={part.title}>
            <h3>{part.title}</h3>
            <p>{part.text}</p>
          </section>
        ))}
        <footer>
          <p>원작 요약</p>
          <p>{book.intro.source}</p>
          <details className="work-reading-route">
            <summary>책으로 더 읽고 싶다면</summary>
            <p>
              이 앱에서는 전체 줄거리와 고른 대목을 읽어요. 작품 전문을 모두
              싣지는 않았어요.
            </p>
            <p>{book.route.next}</p>
            <p>
              학교나 도서관에서 <strong>{book.route.book}</strong>을 찾아보세요.{" "}
              {book.route.bookNote}
            </p>
            <details>
              <summary>앱이 참고한 원문 자료</summary>
              <p>{book.route.sourceNote}</p>
              <a
                href={book.route.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                새 탭에서 {book.route.sourceLabel} 보기
              </a>
              <p>
                인터넷 연결이 필요해요. 자료를 열었다고 독서를 마친 것으로
                기록하지 않아요.
              </p>
            </details>
          </details>
        </footer>
      </article>
    </>
  );
}
