import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createClassTeacherStore } from "../services/class-teacher-store.ts";
import { ClassTeacher } from "./ClassTeacher.tsx";
export function mountClassTeacher(container: Element | null) {
  if (!(container instanceof HTMLElement))
    throw Error("교사 화면을 표시할 위치를 확인해 주세요.");
  const testSetup = new URLSearchParams(location.search).get("test") === "1";
  const store = createClassTeacherStore({ standalone: true, testSetup }),
    root = createRoot(container);
  root.render(
    <StrictMode>
      <ClassTeacher store={store} />
    </StrictMode>,
  );
  return {
    store,
    start: store.start,
    stop: store.stop,
    dispose() {
      store.dispose();
      root.unmount();
    },
  };
}
