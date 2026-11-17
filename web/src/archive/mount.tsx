import { StrictMode, useCallback, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { Archive } from "./Archive.tsx";
import { createArchiveStore } from "./store.ts";
import type { ArchiveBridge } from "./store.ts";
export { openSynopsis } from "./synopsis.tsx";
export function mountArchiveStory(
  container: HTMLElement,
  {
    bridge,
    utility,
    notice,
  }: { bridge: ArchiveBridge; utility: HTMLElement; notice: HTMLElement },
) {
  const store = createArchiveStore(bridge),
    root = createRoot(container);
  container.dataset.reactArchive = "true";
  root.render(
    <StrictMode>
      <Archive store={store} utility={utility} notice={notice} />
    </StrictMode>,
  );
  return {
    store,
    refresh: store.refresh,
    dispose() {
      utility.remove();
      notice.remove();
      store.dispose();
      root.unmount();
      delete container.dataset.reactArchive;
    },
  };
}
type NoticeProps = {
  utility: HTMLElement;
  notice: HTMLElement;
  offline: boolean;
};
function Notice({ utility, notice, offline }: NoticeProps) {
  const attachUtility = useCallback(
    (n: HTMLSpanElement | null) => {
      if (n && utility.parentNode !== n) n.append(utility);
    },
    [utility],
  );
  const attachNotice = useCallback(
    (n: HTMLDivElement | null) => {
      if (n && notice.parentNode !== n) n.append(notice);
    },
    [notice],
  );
  useLayoutEffect(() => {
    document
      .querySelector<HTMLElement>("#chapter-title")
      ?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <nav className="chapter-nav" aria-label="이야기 이동">
        <a href="#solo">← 책장으로</a>
        <span className="book-utilities" ref={attachUtility} />
      </nav>
      <div className="book-status-slot" ref={attachNotice} />
      <div className="book-spread book-plain">
        <div className="book-copy">
          <header className="chapter-header">
            <p className="chapter-eyebrow">
              {offline ? "모둠 수업" : "인물 체험"}
            </p>
            <h1 id="chapter-title" tabIndex={-1}>
              {offline
                ? "모둠 수업은 서버 실행이 필요해요"
                : "책장에서 다시 골라 주세요."}
            </h1>
          </header>
          <a href="#solo">{offline ? "혼자 하기" : "책장으로"}</a>
        </div>
      </div>
    </>
  );
}
export function mountArchiveNotice(container: HTMLElement, props: NoticeProps) {
  const root = createRoot(container);
  root.render(
    <StrictMode>
      <Notice {...props} />
    </StrictMode>,
  );
  return {
    dispose() {
      props.utility.remove();
      props.notice.remove();
      root.unmount();
    },
  };
}
