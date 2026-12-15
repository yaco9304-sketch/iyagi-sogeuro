import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { creditsModel } from "../contracts/credits.ts";
import type { Media } from "../contracts/credits.ts";
function Link({ url, children }: { url: string; children: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
function MediaItem({ item }: { item: Media }) {
  return (
    <>
      <p>
        {item.label} · {item.tool}
        {item.model ? ` · ${item.model}` : ""}
        {item.license ? ` · ${item.license}` : ""}
      </p>
      {item.files.length ? (
        <p className="small-note">{item.files.join(", ")}</p>
      ) : null}
    </>
  );
}
function Credits() {
  const data = creditsModel();
  return (
    <>
      <details open>
        <summary>작품별 원전 판본</summary>
        {data.works.map((work, index) => (
          <section key={index}>
            <h3>{work.title}</h3>
            <p>
              <Link url={work.source.url}>{work.source.title}</Link> ·{" "}
              {work.source.edition}
            </p>
            <p>{work.source.provider}</p>
            <p data-reading-credit>{work.readingCredit}</p>
            <p>{work.fullStoryCredit}</p>
            <p><Link url={work.source.licenseUrl}>{work.source.license}</Link></p>
            <details>
              <summary>대목별 원작 위치</summary>
              <ul>{work.passages.map(({ title, location }) => (
                <li key={JSON.stringify({ title, location })}><strong>{title}</strong> · {location}</li>
              ))}</ul>
            </details>
          </section>
        ))}
        <p>
          체험 장면과 다른 선택의 이야기는 프로그램 제작진이 새로 썼어요.
        </p>
      </details>
      <details>
        <summary>AI 생성 그림·영상</summary>
        {data.illustrations.map((item, index) => (
          <MediaItem key={index} item={item} />
        ))}
      </details>
      <details>
        <summary>배경 재질</summary>
        {data.materials.map((item, index) => (
          <MediaItem key={index} item={item} />
        ))}
      </details>
      <details>
        <summary>글꼴</summary>
        {data.fonts.map((font, index) => (
          <p key={index}>
            <Link url={font.url}>{font.name}</Link> · {font.license}
          </p>
        ))}
      </details>
      <details>
        <summary>음악</summary>
        {data.music.map((music, index) => (
          <section key={index}>
            <p>
              <Link url={music.sourcePage}>{music.title}</Link> · {music.artist}
            </p>
            <p>
              <Link url={music.licenseUrl}>{music.license}</Link> ·{" "}
              {music.modification}
            </p>
            <p>{music.attribution}</p>
          </section>
        ))}
      </details>
      <details>
        <summary>효과음</summary>
        <p>파도와 날갯짓, 옷자락, 발소리 등 이야기 속 효과음 11가지는 제작진이 직접 합성했어요.</p>
        <p><Link url="https://opengameart.org/content/10-book-page-flips">책장 녹음 — StarNinjas</Link> · CC0 · 음량 조정</p>
        <p><Link url="https://kenney.nl/assets/interface-sounds">클릭 — Kenney</Link> · CC0 · 음량 조정</p>
      </details>
    </>
  );
}
export function mountCredits(element: Element | null) {
  if (!(element instanceof HTMLElement)) return;
  const root = createRoot(element);
  root.render(
    <StrictMode>
      <Credits />
    </StrictMode>,
  );
  return {
    dispose() {
      root.unmount();
    },
  };
}
