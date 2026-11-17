import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LiteraryReader } from "../../dist/literary-reader.js";
import { ReadingRoom } from "../../dist/reading-room.js";
import { createDeepReadingStore } from "../services/deep-reading-store.ts";
import { Reader } from "./Reader.tsx";
export function mountDeepReading(
  container: HTMLElement,
  options: {
    reader: LiteraryReader;
    owner: ReadingRoom;
    mode: "solo" | "class" | "records";
    utility: HTMLElement;
    notice: HTMLElement;
  },
) {
  const { reader, owner, mode, utility, notice } = options,
    store = createDeepReadingStore(reader, owner, mode),
    root = createRoot(container),
    dialog = document.createElement("dialog");
  dialog.className = "solo-thought-dialog";
  dialog.setAttribute("aria-labelledby", "reader-thought-title");
  document.body.append(dialog);
  container.dataset.reactReader = "";
  root.render(
    <StrictMode>
      <Reader store={store} utility={utility} notice={notice} dialog={dialog} />
    </StrictMode>,
  );
  return {
    mode,
    reader,
    refresh: store.refresh,
    dispose() {
      store.dispose();
      utility.remove();
      notice.remove();
      root.unmount();
      dialog.remove();
      delete container.dataset.reactReader;
    },
  };
}
