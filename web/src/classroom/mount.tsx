import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ClassroomDialogue } from "../../dist/classroom-dialogue.js";
import { createClassDialogueStore } from "../services/class-dialogue-store.ts";
import { Dialogue } from "./Dialogue.tsx";
export function mountClassDialogue(
  container: HTMLElement,
  {
    owner,
    utility,
    notice,
  }: { owner: ClassroomDialogue; utility: HTMLElement; notice: HTMLElement },
) {
  const store = createClassDialogueStore(owner),
    root = createRoot(container),
    dialog = document.createElement("dialog");
  document.body.append(dialog);
  container.dataset.reactClassroom = "";
  root.render(
    <StrictMode>
      <Dialogue
        store={store}
        utility={utility}
        notice={notice}
        container={container}
        dialog={dialog}
      />
    </StrictMode>,
  );
  return {
    owner,
    refresh: store.refresh,
    dispose() {
      utility.remove();
      notice.remove();
      store.dispose();
      root.unmount();
      dialog.remove();
      delete container.dataset.reactClassroom;
      container.classList.remove("conversation-experience");
    },
  };
}
