import { useEffect, useId, useRef, useState } from "react";
import { reactionVideoForEvent } from "../../dist/reaction-videos.js";
import type { Current } from "../contracts/ensemble.js";
type Film = NonNullable<ReturnType<typeof reactionVideoForEvent>>;
export function ReactionFilm({ view, onPrevious }: { view: Current | null; onPrevious: (() => void) | undefined }) {
  const id = useId(),
    dialog = useRef<HTMLDialogElement>(null),
    film = useRef<HTMLVideoElement>(null),
    previous = useRef(
      view
        ? { episode: view.episode, seat: view.seat, revision: view.revision }
        : null,
    );
  const startedClip = useRef<string | null>(null);
  const [queue, setQueue] = useState<Film[]>([]),
    [wake, setWake] = useState(0),
    [ended, setEnded] = useState(false),
    [failed, setFailed] = useState(false),
    clip = queue[0];
  useEffect(() => {
    const old = previous.current;
    previous.current = view
      ? { episode: view.episode, seat: view.seat, revision: view.revision }
      : null;
    if (
      !view ||
      (old &&
        (old.episode !== view.episode ||
          old.seat !== view.seat ||
          view.revision < old.revision))
    ) {
      dialog.current?.close();
      setQueue([]);
      return;
    }
    if (!old || view.revision === old.revision) return;
    const added = view.events
      .filter((event) => event.id > old.revision)
      .map((event) => reactionVideoForEvent(view, event))
      .filter((item): item is Film => item !== null);
    if (added.length) setQueue((items) => [...items, ...added]);
  }, [view?.revision, view?.episode, view?.seat]);
  useEffect(() => {
    const closed = (event: Event) => {
      if (
        event.target instanceof HTMLDialogElement &&
        event.target !== dialog.current &&
        !dialog.current?.open
      )
        setWake((n) => n + 1);
    };
    document.addEventListener("close", closed, true);
    return () => document.removeEventListener("close", closed, true);
  }, []);
  useEffect(() => {
    if (!clip || !dialog.current || startedClip.current === clip.key) return;
    if (!dialog.current.open) {
      if (document.querySelector("dialog[open]")) return;
      dialog.current.showModal();
    }
    startedClip.current = clip.key;
    setEnded(false);
    setFailed(false);
    if (
      document.documentElement.dataset.motion !== "reduce" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      void film.current?.play().catch(() => {});
  }, [clip?.key, wake]);
  const close = () => dialog.current?.close();
  return (
    <dialog
      ref={dialog}
      className="reaction-film"
      aria-labelledby={`${id}-title`}
      onClose={() => {
        startedClip.current = null;
        film.current?.pause();
        setQueue([]);
        if (!document.querySelector("dialog[open]") && !document.getElementById("action-title")?.matches(":focus"))
          document
            .getElementById("stage-title")
            ?.focus({ preventScroll: true });
      }}
    >
      {clip ? (
        <>
          <header>
            <h2 id={`${id}-title`}>{clip.event.role}의 행동</h2>
            <button
              type="button"
              onClick={close}
              autoFocus
              aria-label="영상 닫기"
            >
              닫기 ×
            </button>
          </header>
          <video
            key={clip.key}
            ref={film}
            src={clip.src}
            poster={clip.poster}
            width={clip.width}
            height={clip.height}
            controls
            muted
            playsInline
            preload="none"
            aria-describedby={`${id}-action ${id}-description`}
            onEnded={() => setEnded(true)}
            onError={() => setFailed(true)}
          >
            <track
              default
              kind="captions"
              src={clip.captions}
              srcLang="ko"
              label="한국어"
            />
          </video>
          <p id={`${id}-action`}>{clip.event.speech || clip.event.label}</p>
          <p id={`${id}-description`} className="small">
            {clip.description}
          </p>
          {failed ? (
            <p role="status">
              영상을 불러오지 못했어요. 글로 이어서 읽을 수 있어요.
            </p>
          ) : null}
          <footer>
            {onPrevious && <button type="button" onClick={() => { close(); onPrevious(); }}>← 이전 선택으로</button>}
            <button
              type="button"
              className="primary"
              onClick={() => {
                if (queue.length > 1) {
                  film.current?.pause();
                  setQueue((items) => items.slice(1));
                } else close();
              }}
            >
              {queue.length > 1
                ? "다음 반응 보기"
                : ended || failed
                  ? "장면 계속 읽기"
                  : "영상 건너뛰고 읽기"}
            </button>
          </footer>
        </>
      ) : null}
    </dialog>
  );
}
