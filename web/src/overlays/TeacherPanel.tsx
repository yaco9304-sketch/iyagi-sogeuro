import { StrictMode, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
type Workspace = ReturnType<
  (typeof import("../teacher/mount.tsx"))["mountTeacherWorkspace"]
>;
type Controls = { open(): Promise<void>; dispose(): void };
function initialTitleFocus(node: HTMLHeadingElement | null) {
  if (node) node.autofocus = true;
}
function Panel({
  dialog,
  bind,
}: {
  dialog: HTMLDialogElement;
  bind(value: Controls | null): void;
}) {
  const offline = dialog.ownerDocument.location.protocol === "file:";
  const host = useRef<HTMLDivElement>(null),
    [error, setError] = useState(""),
    [isLoading, setLoading] = useState(!offline);
  useLayoutEffect(() => {
    let alive = true,
      workspace: Workspace | null = null,
      loading: Promise<typeof import("../teacher/mount.tsx")> | null = null;
    const stop = () => workspace?.stop();
    const controls: Controls = {
      async open() {
        if (!alive) return;
        setError("");
        if (!dialog.open) dialog.showModal();
        if (offline) return;
        setLoading(!workspace);
        try {
          loading ??= import("../teacher/mount.tsx");
          const module = await loading;
          if (!alive || !dialog.open || !host.current) return;
          workspace ??= module.mountTeacherWorkspace(host.current, {
            onError: setError,
          });
          workspace.start();
          setLoading(false);
        } catch {
          if (!alive) return;
          loading = null;
          setLoading(false);
          setError("교사 공간을 불러오지 못했어요. 닫았다가 다시 열어 주세요.");
        }
      },
      dispose() {
        if (!alive) return;
        alive = false;
        dialog.removeEventListener("close", stop);
        workspace?.dispose();
        workspace = null;
      },
    };
    dialog.addEventListener("close", stop);
    bind(controls);
    return () => {
      controls.dispose();
      bind(null);
    };
  }, [dialog, bind, offline]);
  return (
    <>
      <header className="teacher-shell-header">
        <h2 id="teacher-panel-title" tabIndex={-1} ref={initialTitleFocus}>
          교사 공간
        </h2>
        <form method="dialog">
          <button
            type="submit"
            className="teacher-return"
            aria-label="교사 공간 닫기"
          >
            닫기 <span aria-hidden="true">×</span>
          </button>
        </form>
      </header>
      <p className="teacher-error" role="alert">
        {error}
      </p>
      {isLoading ? <p className="teacher-loading" role="status">교사 공간을 불러오고 있어요.</p> : null}
      <div className="teacher-workspace" ref={host} aria-busy={isLoading}>
        {offline ? (
          <p data-teacher-offline>
            교사·모둠 수업은 서버에서 열 수 있어요. 지금은 USB 혼자 하기를
            이용해 주세요.
          </p>
        ) : null}
      </div>
    </>
  );
}
export function mountTeacherPanel(dialog: HTMLDialogElement) {
  let controls: Controls | null = null,
    pending = false,
    disposed = false;
  const bind = (value: Controls | null) => {
    controls = value;
    if (value && (pending || dialog.open)) {
      pending = false;
      void value.open();
    }
  };
  const root = createRoot(dialog);
  root.render(
    <StrictMode>
      <Panel dialog={dialog} bind={bind} />
    </StrictMode>,
  );
  return {
    open() {
      if (disposed) return;
      pending = true;
      if (controls) {
        pending = false;
        void controls.open();
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      controls?.dispose();
      controls = null;
      if (dialog.open) dialog.close();
      root.unmount();
    },
  };
}
