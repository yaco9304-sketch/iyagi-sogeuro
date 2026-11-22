import { useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";

// The teacher's stage timer on a student's class screen. Every class activity (same-character,
// dialogue, reading, role-split) shares the room client, so one chip covers them all. When time is
// up nothing is forced: the chip says so and the student keeps the screen they are on.
export type TimerSource = {
  deadline(): number | null;
  subscribe(listener: () => void): () => void;
  now(): number;
};
const clock = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};
function ClassTimer({ source }: { source: TimerSource }) {
  const deadline = useSyncExternalStore(source.subscribe, source.deadline),
    [now, setNow] = useState(() => source.now());
  useEffect(() => {
    if (deadline === null) return;
    setNow(source.now());
    const timer = setInterval(() => setNow(source.now()), 1000);
    return () => clearInterval(timer);
  }, [deadline, source]);
  if (deadline === null) return null;
  const left = deadline - now;
  return left > 0 ? (
    <p className="class-timer-chip" data-class-timer="running" role="timer" aria-live="off">
      남은 시간 <strong>{clock(left)}</strong>
    </p>
  ) : (
    <p className="class-timer-chip is-over" data-class-timer="over" role="status">
      시간이 다 됐어요. 선생님 말씀을 들어요.
    </p>
  );
}
export function mountClassTimer(container: HTMLElement, source: TimerSource) {
  const root = createRoot(container);
  root.render(<ClassTimer source={source} />);
  return { dispose: () => root.unmount() };
}
