import { stageMinutes } from './LessonSupport.js';
import { useEffect, useId, useState } from "react";
import { isDialogueActivity } from "../../dist/dialogue-activity.js";
import type { ClassCommand, ClassSnapshot } from "../contracts/class-teacher.ts";
import type {
  ClassTeacherStore,
  ClassTeacherState,
} from "../services/class-teacher-store.ts";

// Teacher class operations: moving and arranging waiting students, a pre-assigned list,
// whole-class pause/resume/next step, and the stage timer.
type StateProps = { state: ClassTeacherState; store: ClassTeacherStore };
type Group = ClassSnapshot["groups"][number];
type Player = Group["players"][number];
const groupSize = 4;
const stageNames: { [key: string]: string } = {
  first: "첫 선택",
  discuss: "함께 이야기",
  final: "다시 선택",
  branch: "내 결과 읽기",
  compare: "결과 비교",
  wrap: "원작과 내 생각",
  reading: "각자 읽기",
  original: "원작과 내 생각",
};
const locked = (s: ClassTeacherState) =>
  s.busy || Boolean(s.pending) || s.unavailable || s.revoked;
function OpsButton({
  state,
  store,
  command,
  children,
  disabled = false,
}: StateProps & {
  command: ClassCommand;
  children: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      data-class-command={command.type}
      data-group={command.group}
      data-minutes={command.minutes}
      disabled={disabled || locked(state)}
      onClick={() => {
        void store.command(command);
      }}
    >
      {children}
    </button>
  );
}

// A move control for one waiting student: pick a group, then move. Works with keyboard and touch.
export function MoveStudent({
  group,
  player,
  state,
  store,
}: StateProps & { group: Group; player: Player }) {
  const id = useId(),
    [to, setTo] = useState(""),
    targets =
      state.snapshot?.groups.filter(
        (g) =>
          g.number !== group.number &&
          g.phase === "lobby" &&
          g.players.length < groupSize,
      ) ?? [];
  if (group.phase !== "lobby" || state.snapshot?.closed || !targets.length)
    return null;
  return (
    <span className="move-student" data-move-student={player.id}>
      <label className="sr-only" htmlFor={id}>
        {player.nickname} 옮길 모둠
      </label>
      <select
        id={id}
        value={to}
        disabled={locked(state)}
        onChange={(e) => setTo(e.currentTarget.value)}
      >
        <option value="">옮길 모둠</option>
        {targets.map((g) => (
          <option key={g.number} value={g.number}>
            {g.number}모둠 ({g.players.length}/{groupSize})
          </option>
        ))}
      </select>
      <button
        type="button"
        data-class-command="move"
        data-player={player.id}
        disabled={!to || locked(state)}
        onClick={() => {
          void store.command({ type: "move", player: player.id, group: Number(to) });
          setTo("");
        }}
      >
        옮기기
      </button>
    </span>
  );
}

// Monitor view, before groups start: spread the waiting students evenly.
export function GroupingTools(props: StateProps) {
  const s = props.state.snapshot;
  if (!s || s.closed) return null;
  const waiting = s.groups.filter((g) => g.phase === "lobby"),
    count = waiting.reduce((n, g) => n + g.players.length, 0);
  if (!count) return null;
  return (
    <div className="class-grouping" data-class-grouping>
      <OpsButton {...props} command={{ type: "arrange" }}>
        모둠 자동 편성
      </OpsButton>
      <p className="small">
        기다리는 학생 {count}명을 4명 모둠으로 나누고, 남으면 3명 모둠을
        만들어요. 시작한 모둠은 그대로예요. 학생마다 ‘옮길 모둠’으로 한 명씩
        옮길 수도 있어요.
      </p>
    </div>
  );
}

const splitList = (value: string) =>
  value
    .split(/[,，\n]/)
    .map((v) => v.trim())
    .filter(Boolean);
// Prepare view: optional list of nicknames or attendance numbers per group.
export function Assignments(props: StateProps) {
  const s = props.state.snapshot,
    saved = s?.assignments ?? null,
    groups = s?.groups.length ?? 0,
    key = `${s?.code}:${JSON.stringify(saved)}`,
    [draft, setDraft] = useState<{ key: string; lists: string[] }>({
      key: "",
      lists: [],
    });
  if (!s || s.closed) return null;
  const lists =
    draft.key === key
      ? draft.lists
      : Array.from({ length: groups }, (_, i) => (saved?.[i] ?? []).join(", "));
  const write = (i: number, value: string) =>
    setDraft({ key, lists: lists.map((v, n) => (n === i ? value : v)) });
  return (
    <details className="class-assignments" data-class-assignments open={Boolean(saved) || undefined}>
      <summary>모둠 명단 미리 정하기 (선택)</summary>
      <p className="small">
        별명이나 출석 번호를 쉼표로 나눠 적어요. 예: 민수, 3, 지아. 명단에 있는
        학생은 들어올 때 그 모둠으로 들어가요. 명단에 없는 학생은 직접 모둠을
        골라요.
      </p>
      <div className="assignment-rows">
        {lists.map((value, i) => (
          <label key={i}>
            <span>{i + 1}모둠</span>
            <input
              type="text"
              data-assignment-group={i + 1}
              value={value}
              disabled={locked(props.state)}
              onChange={(e) => write(i, e.currentTarget.value)}
            />
          </label>
        ))}
      </div>
      <div className="class-actions">
        <OpsButton
          {...props}
          command={{ type: "assign", assignments: lists.map(splitList) }}
        >
          명단 저장
        </OpsButton>
        {saved ? (
          <OpsButton
            {...props}
            command={{ type: "assign", assignments: lists.map(() => []) }}
          >
            명단 지우기
          </OpsButton>
        ) : null}
      </div>
    </details>
  );
}

function useNow(store: ClassTeacherStore, active: boolean) {
  const [now, setNow] = useState(() => store.serverNow());
  useEffect(() => {
    if (!active) return;
    setNow(store.serverNow());
    const timer = setInterval(() => setNow(store.serverNow()), 1000);
    return () => clearInterval(timer);
  }, [store, active]);
  return now;
}
export const clock = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};
const teacherAdvances = (s: ClassSnapshot) => !isDialogueActivity(s);

// Shown on every teacher view while a timer runs. When time is up nothing happens on its own:
// the teacher decides to open the next step, give more time, or stop the timer.
export function TimerNotice(props: StateProps) {
  const s = props.state.snapshot,
    deadline = s && !s.closed ? s.deadline : null,
    now = useNow(props.store, deadline !== null);
  if (deadline === null || !s) return null;
  const left = deadline - now,
    minutes = Math.min(60, Math.ceil(Math.max(0, left) / 60000) + 2),
    open = s.groups.filter((g) => g.canOpenNext).length;
  return left > 0 ? (
    <div className="class-timer" data-class-timer="running">
      <p role="timer" aria-live="off">
        이번 단계 남은 시간 <strong>{clock(left)}</strong>
      </p>
      <OpsButton {...props} command={{ type: "timer", minutes }}>
        2분 더
      </OpsButton>
      <OpsButton {...props} command={{ type: "timer", minutes: 0 }}>
        타이머 끄기
      </OpsButton>
    </div>
  ) : (
    <div className="class-timer is-over" data-class-timer="over" role="alert">
      <p>
        <strong>정한 시간이 지났어요.</strong> 모둠 진행을 보고 다음 단계를
        열거나 시간을 더 주세요.
      </p>
      {teacherAdvances(s) ? (
        <OpsButton {...props} command={{ type: "advance" }} disabled={!open}>
          {open ? `다음 단계 열기 · ${open}모둠` : "지금 열 수 있는 모둠 없음"}
        </OpsButton>
      ) : null}
      <OpsButton {...props} command={{ type: "timer", minutes: 2 }}>
        2분 더 주기
      </OpsButton>
      <OpsButton {...props} command={{ type: "timer", minutes: 0 }}>
        타이머 끄기
      </OpsButton>
    </div>
  );
}

// Class action bar additions: open the next step for all groups, and start a timer.
export function ClassProgress(props: StateProps) {
  const s = props.state.snapshot,
    [override, setOverride] = useState<{key:string; minutes:string}>(),
    id = useId();
  if (!s || s.closed) return null;
  const open = s.groups.filter((g) => g.canOpenNext).map((g) => g.number),
    playing = s.groups.some((g) => g.phase === "playing");
  const stage = s.groups.find(g => g.phase === "playing")?.stage;
  const timerKey = s.code + "/" + stage;
  const minutes = override?.key === timerKey ? override.minutes : String(stageMinutes(stage));
  return (
    <>
      {teacherAdvances(s) ? (
        <OpsButton {...props} command={{ type: "advance" }} disabled={!open.length}>
          {open.length
            ? `모든 모둠 다음 단계 열기 · ${open.join(", ")}모둠`
            : "모든 모둠 다음 단계 열기"}
        </OpsButton>
      ) : null}
      {s.deadline === null && playing ? (
        <span className="class-timer-setter">
          <label htmlFor={id}>단계 시간</label>
          <select
            id={id}
            value={minutes}
            disabled={locked(props.state)}
            onChange={(e) => setOverride({key:timerKey, minutes:e.currentTarget.value})}
          >
            {[3, 5, 7, 8, 10, 15, 20].map((m) => (
              <option key={m} value={m}>
                {m}분
              </option>
            ))}
          </select>
          <OpsButton {...props} command={{ type: "timer", minutes: Number(minutes) }}>
            타이머 시작
          </OpsButton>
        </span>
      ) : null}
    </>
  );
}

const reportTitles: { [key: string]: string } = {
  pause: "잠시 멈추기",
  resume: "계속하기",
  advance: "다음 단계 열기",
  move: "모둠 옮기기",
  arrange: "모둠 자동 편성",
  assign: "모둠 명단",
};
// What the last command did, group by group.
export function OpsReport(props: StateProps) {
  const r = props.state.report;
  if (!r) return null;
  const lines = [
    ...r.results.map((x) =>
      x.outcome === "advanced"
        ? `${x.group}모둠 · 열었어요 → ${stageNames[x.stage] ?? x.stage}`
        : x.outcome === "paused"
          ? `${x.group}모둠 · 멈췄어요`
          : x.outcome === "resumed"
            ? `${x.group}모둠 · 다시 시작했어요`
            : `${x.group}모둠 · 그대로 · ${x.reason}`,
    ),
    ...r.moves.map((m) =>
      m.moved
        ? `${m.nickname} · ${m.from}모둠 → ${m.to}모둠`
        : `${m.nickname} · ${m.to}모둠으로 못 옮겼어요 · ${m.reason}`,
    ),
  ];
  if (!lines.length)
    lines.push(
      r.type === "arrange"
        ? "옮길 학생이 없어요. 이미 고르게 나뉘어 있어요."
        : r.type === "assign"
          ? "명단을 저장했어요. 들어오는 학생부터 적용돼요."
          : "바뀐 것이 없어요.",
    );
  return (
    <section className="class-ops-report" data-class-report={r.type} role="status" aria-label={`${reportTitles[r.type] ?? "명령"} 결과`}>
      <h2>{reportTitles[r.type] ?? "명령"} 결과</h2>
      <ul>
        {lines.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      <button type="button" data-class-report-close onClick={props.store.clearReport}>
        확인
      </button>
    </section>
  );
}
