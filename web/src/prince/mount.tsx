import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { array } from "../contracts/common.ts";
import { Prince } from "./Prince.tsx";
import { createPrinceStore } from "./store.ts";
import type { Options } from "./store.ts";
function configuration(): Options {
  const production = document.body.dataset.production === "true";
  return {
    production,
    ...(document.body.dataset.storageKey
      ? { storageKey: document.body.dataset.storageKey }
      : {}),
    scene: document.body.dataset.scene ?? "./scene.webp",
    fresh: production && new URLSearchParams(location.search).has("new"),
    records: location.hash === "#records",
    clearFresh: () =>
      history.replaceState(null, "", location.pathname + location.hash),
    load: async (signal) => {
      const embedded = document.querySelector("#prince-content");
      const value: unknown = embedded
        ? JSON.parse(embedded.textContent ?? "null")
        : await Promise.all(
            ["./dialogue-draft.json", "./reading-pages.json"].map(
              async (url) => {
                const r = await fetch(url, { signal });
                if (!r.ok) throw Error("원고 파일을 읽지 못했습니다.");
                return r.json();
              },
            ),
          );
      const pair = array(value, (v) => v);
      if (pair.length !== 2) throw Error("원고 파일을 읽지 못했습니다.");
      return [pair[0], pair[1]];
    },
  };
}
export function mountPrinceWorkspace(
  container: Element | null,
  options?: Options,
) {
  if (!(container instanceof HTMLElement))
    throw Error("체험을 표시할 위치를 확인해 주세요.");
  const store = createPrinceStore(options ?? configuration()),
    root = createRoot(container);
  root.render(
    <StrictMode>
      <Prince store={store} />
    </StrictMode>,
  );
  return {
    store,
    start: store.start,
    dispose() {
      store.dispose();
      root.unmount();
    },
  };
}
