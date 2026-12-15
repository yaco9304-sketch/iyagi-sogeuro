import { ReadingReview, ReadingResults, focusReadingRecord, type ReadingTarget } from "./ReadingReview.js";
import { ReadingMonitor, learningReasons, ServerTime } from "./ReadingMonitor.js";
import { ClassDiscoveries } from './ClassDiscoveries.js';
import { ExchangeSelect, ResponseHistory } from '../components/FeedbackNote.js';
import { canRecoverReply } from '../contracts/writing-feedback.js';
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { ClassArrival } from "./ClassArrival.tsx";
import { ClassInvitation } from "./ClassInvitation.tsx";
import { LiveGroups } from "./LiveGroups.tsx";
import { ChoiceDistribution } from "./ChoiceDistribution.tsx";
import { WritingObservations } from './LessonSupport.js';
import { TeacherPrinceSynopsis } from "./TeacherPrinceSynopsis.tsx";
import { TestSeats } from "./TestSeats.tsx";
import { MoveStudent, GroupingTools, Assignments, TimerNotice, ClassProgress, OpsReport } from "./ClassOps.tsx";
import {
  isDialogueActivity,
  dialogueDefinitionFor,
} from "../../dist/dialogue-activity.js";
import {
  isReadingActivity,
  readingActivity,
} from "../../dist/reading-activity.js";
import { readingWritingVersion } from "../../dist/class-writing-policy.js";
import {
  thoughtChanges,
  discussionChanges,
  choiceLenses,
} from "../../dist/reading-support.js";
import { object } from "../contracts/common.ts";
import type {
  ClassCommand,
  ClassSnapshot,
  ClassWriting,
} from "../contracts/class-teacher.ts";
import { classViews } from "../services/class-teacher-store.ts";
import type {
  ClassView,
  ClassTeacherStore,
  ClassTeacherState,
} from "../services/class-teacher-store.ts";
type Props = { store: ClassTeacherStore; studentBase?: string };
type StateProps = { state: ClassTeacherState; store: ClassTeacherStore };
const labels: { [key: string]: string } = {
  lobby: "준비 중",
  first: "첫 선택",
  discuss: "함께 이야기",
  final: "다시 선택",
  branch: "내 결과 읽기",
  compare: "결과 비교",
  wrap: "원작과 내 생각",
  reading: "각자 읽기·두 번째 부탁",
  original: "원작과 내 생각",
  closed: "종료",
};
function Command({
  state: s,
  store,
  command,
  children,
  disabled = false,
  primary = false,
}: {
  command: ClassCommand;
  children: ReactNode;
  disabled?: boolean;
  primary?: boolean;
} & StateProps) {
  return (
    <button
      type="button"
      className={primary ? "primary" : undefined}
      data-class-command={command.type}
      data-group={command.group}
      data-player={command.player}
      data-players={command.players?.join(",")}
      disabled={
        disabled || s.busy || Boolean(s.pending) || s.unavailable || s.revoked
      }
      onClick={() => {
        void store.command(command);
      }}
    >
      {children}
    </button>
  );
}
function Task({
  store,
  view,
  children,
}: {
  store: ClassTeacherStore;
  view: ClassView;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      className="teacher-task"
      data-class-view={view}
      onClick={() => view === "writing" ? void store.openWriting() : store.navigate(view)}
    >
      <span>
        <strong>{children ?? classViews[view]}</strong>
      </span>
      <span aria-hidden="true">→</span>
    </button>
  );
}
function Setup({ state: s, store }: StateProps) {
  const f = s.forms,
    m = store.metadata(),
    locked = s.busy || Boolean(s.pending),
    composing = useRef(false);
  return (
    <form
      id="teacher-create"
      aria-labelledby="class-view-title"
      method="post"
      action="/api/classes"
      onCompositionStart={() => {
        composing.current = true;
      }}
      onCompositionEnd={() => {
        composing.current = false;
      }}
      onKeyDown={(e) => {
        if (
          e.key === "Enter" &&
          (e.nativeEvent.isComposing || composing.current)
        )
          e.preventDefault();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!composing.current) void store.create();
      }}
    >
      <fieldset className="work-index" disabled={locked}>
        <legend>함께 읽을 작품</legend>
        {store.works.map((w) => (
          <label
            className="work-index-row"
            key={w.id}
            htmlFor={`teacher-work-${w.id}`}
          >
            <input
              id={`teacher-work-${w.id}`}
              type="radio"
              name="episode"
              value={w.id}
              checked={w.id === f.episode}
              onChange={() => store.form("episode", w.id)}
            />
            <span className="work-index-title">{w.title}</span>
          </label>
        ))}
      </fieldset>
      <section className="lesson-options" aria-labelledby="lesson-work-title">
        <h2 id="lesson-work-title">{m.work}</h2>
        <fieldset
          className="teacher-roles"
          aria-describedby="lesson-scope"
          disabled={locked}
        >
          <legend>함께 될 인물</legend>
          <div className="teacher-role-list">
            {m.roles.map((r) => (
              <label key={r.id} htmlFor={`teacher-role-${r.id}`}>
                <input
                  id={`teacher-role-${r.id}`}
                  name="role"
                  type="radio"
                  value={r.id}
                  checked={r.id === f.role}
                  onChange={() => store.form("role", r.id)}
                />
                <span>{r.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>
      <div className="lesson-notes">
        <p className="small" id="lesson-scope" data-lesson-scope>
          <strong>{m.scope}</strong>
          {m.location ? (
            <>
              <br />
              {m.location}
            </>
          ) : null}
        </p>
        <p className="small" data-role-format>
          {m.format}
        </p>
        {m.description ? (
          <p className="small" data-lesson-description>
            {m.description}
          </p>
        ) : null}
        <TeacherPrinceSynopsis episode={f.episode} />
      </div>
      <div className="group-count">
        <label htmlFor="teacher-groups">모둠 수</label>
        <div className="group-count-controls">
          <button
            id="groups-less"
            type="button"
            aria-label="모둠 하나 줄이기"
            disabled={locked || Number(f.groups) <= 1}
            onClick={() => store.step(-1)}
          >
            −
          </button>
          <input
            id="teacher-groups"
            name="groups"
            type="number"
            min={1}
            max={10}
            value={f.groups}
            required
            aria-describedby="group-capacity"
            disabled={locked}
            onChange={(e) => store.form("groups", e.currentTarget.value)}
          />
          <button
            id="groups-more"
            type="button"
            aria-label="모둠 하나 늘리기"
            disabled={locked || Number(f.groups) >= 10}
            onClick={() => store.step(1)}
          >
            +
          </button>
          <span>모둠</span>
        </div>
        <p id="group-capacity">
          {m.work} · {m.roles.find(role => role.id === f.role)?.name} · {f.groups}모둠<br />
          한 모둠 4명 · 총{" "}
          {Number.isInteger(Number(f.groups)) ? Number(f.groups) * 4 : "—"}명
        </p>
      </div>
      <footer className="setup-footer">
        <p>
          제출 글은 교사가 확인하며 30일 보관합니다. 학생들은 수업 코드 하나로
          참가합니다.
        </p>
        <div className="setup-actions">
          <a
            className="reclaim-link"
            id="reclaim-open"
            href="#reclaim"
            aria-disabled={locked}
            onClick={(e) => {
              e.preventDefault();
              if (!locked) store.navigate("recover");
            }}
          >
            열어 둔 수업 이어받기
          </a>
          <button type="submit" className="primary" disabled={locked}>
            수업 열기 <span aria-hidden="true">→</span>
          </button>
        </div>
      </footer>
    </form>
  );
}
function Recover({ state: s, store }: StateProps) {
  const composing = useRef(false),
    locked = s.busy || Boolean(s.pending);
  return (
    <>
      <form
        id="teacher-reclaim-form"
        method="post"
        aria-labelledby="class-view-title"
        action={`/api/classes/${s.forms.code}/teacher`}
        onCompositionStart={() => {
          composing.current = true;
        }}
        onCompositionEnd={() => {
          composing.current = false;
        }}
        onKeyDown={(e) => {
          if (
            e.key === "Enter" &&
            (e.nativeEvent.isComposing || composing.current)
          )
            e.preventDefault();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!composing.current) void store.recover();
        }}
      >
        <p>
          수업을 연 탭이나 기기를 잃었을 때 씁니다. 학생의 자리와 진행은 그대로
          남습니다. 이어받으면 이전 교사 화면은 더 쓸 수 없습니다.
        </p>
        <fieldset className="reclaim-fields" disabled={locked}>
          <legend className="sr-only">수업과 복구 열쇠</legend>
          <label htmlFor="reclaim-code">수업 코드 · 6자리</label>
          <input
            id="reclaim-code"
            name="code"
            inputMode="numeric"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={s.forms.code}
            onChange={(e) => store.form("code", e.currentTarget.value)}
          />
          <label htmlFor="reclaim-key">교사 복구 열쇠 · 12자</label>
          <input
            id="reclaim-key"
            name="teacherKey"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
            required
            placeholder="ABCD-EFGH-JKMN"
            value={s.forms.key}
            onChange={(e) => store.form("key", e.currentTarget.value)}
          />
          <button type="submit" className="primary">
            수업 이어받기
          </button>
        </fieldset>
      </form>
      <p className="reclaim-back">
        <a
          id="reclaim-cancel"
          href="#"
          aria-disabled={locked}
          onClick={(e) => {
            e.preventDefault();
            if (!locked) store.back();
          }}
        >
          새 수업 준비로 돌아가기
        </a>
      </p>
    </>
  );
}
type Group = ClassSnapshot["groups"][number];
function During({ state, store, checkOnly, onFilter }: StateProps & { checkOnly: boolean; onFilter: (value: boolean) => void }) {
  const snapshot = state.snapshot;
  if (!snapshot) return null;
  const definition = dialogueDefinitionFor(snapshot);
  const reading = isReadingActivity(snapshot);
  return (
    <>
      <ServerTime at={state.checkedAt} offline={state.unavailable} refresh={store.refresh} />
      {snapshot.groups[0]?.readingStages.length ?
        <ReadingMonitor snapshot={snapshot} offline={state.unavailable}
          store={{navigate(view,number,id) {
            if (view==="writing") void store.openWriting(number,id);
            else store.navigate("group",number);
          }}} /> : <div className="reading-totals"><b>입장 {snapshot.groups.reduce((n,g)=>n+g.players.length,0)}명</b>
        {[...new Set(snapshot.groups.map(g=>g.phase==="playing" ? g.stage : g.phase))].map(stage=>
          <span key={stage}>{stage==="lobby"?"입장 중":labels[stage] ?? stage} {snapshot.groups.filter(g=>(g.phase==="playing"?g.stage:g.phase)===stage).reduce((n,g)=>n+g.players.filter(p=>!g.participation?.excluded.some(x=>x.id===p.id)).length,0)}명</span>)}
      </div>}
      <LiveGroups checkOnly={checkOnly} onFilter={onFilter} groups={snapshot.groups.map(group => {
        const playing = group.phase === "playing";
        const waiting = group.waiting.join(", ");
        const facilitator = group.players.find(player => player.facilitator);
        const activity = definition?.work.title ?? (reading ? "제비로 읽는 두 번의 부탁" : "");
        const status = group.phase === "closed" ? "수업 마침" : group.paused ? "잠시 멈춤" : playing ? labels[group.stage] ?? "체험 중" : group.canStart ? "시작 준비됨" : "입장 중";
        const detail = waiting ? `다음 행동 · ${waiting}` : !group.canAdvance && !definition && !reading && facilitator ? `${facilitator.nickname} · 쪽 넘김` : "";
        return {
          number: group.number,
          readingChecks:state.unavailable ? 0 : group.live.filter(row=>learningReasons(row).length).length,
          status,
          teacherTurn: playing && !group.paused && group.canAdvance,
          progress: playing ? [{ label: activity, detail }].filter(item => item.label || item.detail) : [],
          disconnected: state.unavailable || group.phase === "closed" ? [] : group.players.filter(player => !player.connected && !group.participation?.excluded.some(seat => seat.id === player.id)).map(player => player.nickname),
          writing: !snapshot.writingVersion ? "학생 기기에 글 보관" : group.writingSubmitted === null ? "학생 글 보기에서 제출 확인" : `학생 글 ${group.writingSubmitted}명 제출`,
          insight: group.insight,
        };
      })} openGroup={group => store.navigate("group", group)} />
      <div className="teacher-task-menu">
        <Task store={store} view="monitor" />
        {snapshot.writingVersion ? <Task store={store} view="writing">전체 모둠 학생 글</Task> : null}
      </div>
    </>
  );
}
function GroupActions({ g, ...props }: { g: Group } & StateProps) {
  return (
    <div className="group-actions">
      <Command
        {...props}
        command={{ type: g.paused ? "resume" : "pause", group: g.number }}
      >
        {g.paused ? "이 모둠 계속하기" : "이 모둠 잠시 멈추기"}
      </Command>
      <Command {...props} command={{ type: "close", group: g.number }}>
        이 모둠 마치기
      </Command>
    </div>
  );
}
function Connection({ g, scoped, ...props }: { g: Group; scoped: boolean } & StateProps) {
  const p = g.participation,
    out = (id: string) => p?.excluded.find((v) => v.id === id),
    lost = g.players.filter((v) => !v.connected && !out(v.id)),
    back = p?.excluded.filter((v) => v.readmittable) ?? [];
  if (!lost.length && !back.length) return null;
  return (
    <details id={`help-${g.number}`} open={scoped || undefined}>
      <summary>연결 도움</summary>
      {lost.map((v) => (
        <p key={v.id}>
          {v.nickname}{" "}
          <Command
            {...props}
            command={{
              type: g.phase === "lobby" ? "remove" : "recover",
              group: g.number,
              player: v.id,
            }}
          >
            {g.phase === "lobby" ? "빈자리로 바꾸기" : "복구코드 받기"}
          </Command>
          {g.rosterVersion && g.phase === "playing" ? (
            p?.canExclude ? (
              <Command
                {...props}
                command={{ type: "exclude", group: g.number, player: v.id }}
              >
                이번 활동에서 빼기
              </Command>
            ) : (
              <span className="small">
                남는 학생이 3명보다 적어 뺄 수 없어요. 복구코드를 주거나 이
                모둠을 마쳐 주세요.
              </span>
            )
          ) : null}
        </p>
      ))}
      {back.map((v) => (
        <p key={v.id}>
          {v.nickname} · 아직 같은 단계예요{" "}
          <Command
            {...props}
            command={{ type: "readmit", group: g.number, player: v.id }}
          >
            다시 넣기
          </Command>
        </p>
      ))}
      {g.rosterVersion && g.phase === "playing" ? (
        <p className="small">
          빼면 그 학생은 이번 활동에서 읽기만 해요. 단계가 넘어간 뒤에는 다시
          넣지 않아요. 그 학생이 지난 단계에서 할 일을 프로그램이 대신 채우지
          않기 때문이에요.
        </p>
      ) : null}
    </details>
  );
}
function GroupCard({ g, scoped = false, ...props }: { g: Group; scoped?: boolean } & StateProps) {
  const s = props.state.snapshot;
  if (!s) return null;
  const n = g.participation?.count ?? 4,
    dialogue = isDialogueActivity(s),
    reading = isReadingActivity(s),
    progress: { [key: string]: string } = dialogue
      ? {
          first: `${g.counts.first}/${n}명 첫 판단`,
          discuss: `${g.counts.discussed}/${n}명 토의 마침`,
          final: `${g.counts.final}/${n}명 다시 판단`,
          branch: `${g.counts.ended}/${n}명 끝까지 · ${g.counts.read}/${n}명 다 읽음`,
          compare: `${g.counts.compared}/${n}명 비교 마침`,
          wrap: `${g.counts.done}/${n}명 마무리`,
        }
      : {
          reading: `${g.initialCount}/${n}명 첫 판단`,
          discuss: `${g.counts.discussed}/${n}명 토의 마침`,
          final: `${g.counts.read}/${n}명 결과 읽음`,
          compare: `${g.counts.compared}/${n}명 비교 마침`,
          wrap: `${g.counts.done}/${n}명 마무리`,
        };
  return (
    <section className="class-group">
      <div className="group-heading">
        <h2>{g.number}모둠</h2>
        <span className="group-stage">
          {g.paused && g.phase !== "closed" ? "잠시 멈춤 · " : ""}
          {labels[g.phase === "closed" ? "closed" : g.stage]}
          {g.stage === "wrap" ? ` · ${g.counts.done}/${n} 마무리` : ""}
        </span>
      </div>
      {g.rosterVersion && g.participation && g.phase !== "lobby" ? (
        <>
          <p className="small" data-roster-summary>
            참여 {n}명
            {g.participation.excluded.length
              ? ` · 빠짐 ${g.participation.excluded.length}명`
              : ""}
            {g.participation.three ? " · 선생님이 3명으로 시작" : ""}
          </p>
          {g.participation.excluded.length ? (
            <p className="small">
              빠진 학생의 선택은 프로그램이 대신 정하지 않습니다. 남은 {n}명이
              모두 마치면 다음 단계로 갑니다.
            </p>
          ) : null}
        </>
      ) : null}
      <ul className="group-members">
        {g.players.map((p) => {
          const out = g.participation?.excluded.find((v) => v.id === p.id);
          return (
            <li key={p.id}>
              {p.nickname} ·{" "}
              {out
                ? `빠짐(${labels[out.stage] ?? out.stage} 단계에서) · ${p.connected ? "다시 연결됨 · 이번 활동은 읽기만 해요" : "연결 끊김"}`
                : !p.connected
                  ? "연결 끊김"
                  : g.phase === "lobby"
                    ? p.ready
                      ? "준비됨"
                      : "준비 전"
                    : "참가 중"}
              {p.facilitator && !reading && !dialogue ? " · 쪽 넘김" : ""}
              {g.phase === "lobby" ? <MoveStudent group={g} player={p} {...props} /> : null}
            </li>
          );
        })}
      </ul>
      {s.test && !s.closed ? (
        <TestSeats
          group={g.number}
          seats={s.test.seats}
          canFill={g.phase === "lobby" && g.players.length < 4}
          locked={props.state.busy || Boolean(props.state.pending)}
          page="index.html#room"
          fill={() => {
            void props.store.command({ type: "test-students", group: g.number });
          }}
          onBlocked={() =>
            props.store.notify(
              "새 탭이 막혔어요. 브라우저에서 이 사이트의 팝업을 허용해 주세요.",
            )
          }
        />
      ) : null}
      {dialogue && g.phase === "playing" ? (
        <>
          <p className="small">{progress[g.stage]}</p>
          {g.waiting.length ? (
            <p className="small">기다리는 학생 · {g.waiting.join(", ")}</p>
          ) : null}
          <GroupActions g={g} {...props} />
          <p className="small">
            {g.rosterVersion
              ? "돌아오지 못한 학생은 먼저 복구코드를 주세요. 어려우면 그 학생을 이번 활동에서 빼고 남은 학생과 이어 가거나, 이 모둠만 마칠 수 있어요."
              : "돌아오지 못한 학생은 먼저 복구코드를 주세요. 복구가 어려우면 이 모둠만 마칠 수 있어요."}
          </p>
        </>
      ) : null}
      {reading && g.phase === "playing" ? (
        <>
          <p className="small">
            {progress[g.stage] ?? `${g.counts.done}/${n}명 마무리`}
          </p>
          {["discuss", "compare"].includes(g.stage) ? (
            <Command
              {...props}
              command={{ type: "reading-advance", group: g.number }}
              disabled={!g.canAdvance}
            >
              {g.stage === "discuss" ? "다시 고르기 열기" : "원작 읽기 열기"}
            </Command>
          ) : null}
        </>
      ) : null}
      {g.rosterVersion && !dialogue && g.phase === "playing" ? (
        <GroupActions g={g} {...props} />
      ) : null}
      {g.phase === "lobby" ? (
        g.rosterVersion && g.players.length === 3 ? (
          <div className="roster-three">
            <p className="small">
              기본은 4명입니다. 오늘 이 모둠이 3명이면 3명으로 시작할 수 있어요.
              시작한 뒤에는 이 모둠에 새 학생이 들어올 수 없어요.
            </p>
            <Command
              {...props}
              command={{
                type: "start-three",
                group: g.number,
                players: g.players.map((p) => p.id),
              }}
              disabled={!g.canStartThree}
            >
              3명으로 시작
            </Command>
            {!g.canStartThree ? (
              <p className="small">
                세 명 모두 준비하고 연결되면 누를 수 있어요.
              </p>
            ) : null}
          </div>
        ) : g.rosterVersion && g.players.length > 0 && g.players.length < 3 ? (
          <div className="roster-alternatives">
            <p className="small">
              {g.players.length}명으로는 시작할 수 없어요. 3명 이상이어야 서로의
              까닭을 듣고 비교할 수 있어요.
            </p>
            <ul className="small">
              <li>
                다른 모둠에 빈자리가 있으면 학생 이름 옆 ‘옮길 모둠’에서 그
                모둠으로 옮겨 주세요.
              </li>
              <li>함께할 모둠이 없으면 혼자 하기로 같은 작품을 읽게 합니다.</li>
              <li>시작하지 않은 모둠은 수업을 마칠 때 함께 끝납니다.</li>
            </ul>
          </div>
        ) : g.players.length < 4 ? (
          <p className="small">
            {4 - g.players.length}명 더 들어오면 함께 시작합니다.
          </p>
        ) : null
      ) : null}
      {!s.closed && g.phase !== "closed" ? (
        <Connection g={g} scoped={scoped} {...props} />
      ) : null}
    </section>
  );
}
function Guidance({ state }: StateProps) {
  const s = state.snapshot;
  if (!s) return null;
  const d = dialogueDefinitionFor(s);
  return (
    <>
      {d ? (
        <details id="dialogue-teacher-guide">
          <summary>발문·관찰 안내</summary>
          <p data-guide-moment="first">
            첫 판단 뒤: “{d.labels.prompt}” 한 번만 물어보세요.
          </p>
          <p data-guide-moment="compare">
            원작 비교 때: “{d.labels.comparePrompt}”
          </p>
          <p data-guide-moment="reply">
            반응을 읽은 뒤: “상대가 알게 된 것은 무엇이고, 아직 모르는 것은
            무엇일까?”
          </p>
          <p>
            같은 선택도 까닭이 다를 수 있습니다. 토의 뒤 선택을 유지해도
            괜찮습니다. 갈래를 다 읽으면 친구가 들은 말과 원작의 공통 대목을
            비교합니다.
          </p>
          <p>
            {s.writingVersion
              ? "학생이 제출한 글은 이 수업의 교사가 확인합니다. 제출하지 않은 초안은 학생 기기에 남습니다."
              : "직접 쓴 글은 학생 기기에만 남습니다."}{" "}
            다른 기기로 복구하면 고른 행동부터 이어집니다. 완료 표시는 이해
            점수가 아닙니다.
          </p>
          {s.reflectionForm ? <ObservationGuide /> : null}
          <TeacherPrinceSynopsis episode={s.episode} />
        </details>
      ) : s.activityVersion === readingActivity ? (
        <details id="reading-teacher-guide">
          <summary>발문·관찰 안내</summary>
          <ol>
            <li>
              판단: “어느 대목 때문에 골랐니?” 다시 본 쪽과 자기 이유가
              연결되는지 듣습니다.
            </li>
            <li>
              토의: 앞에서 각자 겪은 일을 먼저 말하고 친구의 이유를 확인하게
              합니다. 선택을 유지해도 설명이 깊어질 수 있습니다.
            </li>
            <li>
              결과: 같은 결과면 각자의 까닭을 비교합니다. 일어난 일과 추측을
              구별합니다.
            </li>
            <li>
              원작: “제비는 무엇을 잃고 무엇을 지켰을까?” 또는 도시와 천사의
              판단을 비교합니다.
            </li>
          </ol>
          <p>한 번에 한 질문만 제시하세요. ‘마침’은 이해 점수가 아닙니다.</p>
          <TeacherPrinceSynopsis episode={s.episode} />
        </details>
      ) : null}
    </>
  );
}
// Observation points for submitted writing. A guide for reading, not a score sheet.
export function ObservationGuide() {
  return (
    <div data-observation-guide>
      <p>제출 글을 읽을 때 살펴볼 점 (점수표가 아닙니다)</p>
      <ul>
        <li>작품 근거: 짚은 말이 내 생각과 맞닿아 있나요?</li>
        <li>해석의 설명: ①에서 짚은 말이 보여 주는 것을 자기 말로 풀었나요?</li>
        <li>다른 관점: 친구의 까닭이나 다른 선택의 근거를 살펴보았나요?</li>
        <li>삶과의 연결: 인물과 나의 같은 점·다른 점을 구체적으로 말했나요?</li>
      </ul>
      <p>‘이 인물이라면’과 ‘내가 하고 싶어서’ 가운데 어느 쪽을 골랐는지는 옳고 그름이 아니라 토의의 출발점입니다.</p>
    </div>
  );
}
type RecordView = ClassWriting["records"][number];
const lensLabel = (lens: string) => {
  const label = object(choiceLenses)[lens];
  return typeof label === "string" ? label : lens;
};
export function Reflection({ value }: { value: RecordView["reflections"][number] }) {
  const change = object(thoughtChanges)[value.change],
    discussion = object(discussionChanges)[value.discussionChange];
  return (
    <>
      <p>{value.title}</p>
      {value.choiceLabel && <p>돌아본 선택 · {value.choiceLabel}</p>}
      {value.quote && <blockquote>체험에서 짚은 구절 · {value.quote}</blockquote>}
      {value.reasonMode && <p className="small">{value.reasonMode === 'picked' ? '예시 문장을 고름' : value.reasonMode === 'quoted' ? '체험에서 읽은 구절을 짚음' : '자기 말로 씀'}</p>}
      {value.lens ? <p>고른 까닭 · {lensLabel(value.lens)}</p> : null}
      {value.mark ? <blockquote>표시한 말 · {value.mark}</blockquote> : null}
      {value.meaning ? (
        <>
          <p className="small">이 말에서 알 수 있는 것</p>
          <p className="user-text">{value.meaning}</p>
          <p className="small">그래서 이 인물을 어떻게 생각하나요</p>
        </>
      ) : null}
      <p className="user-text">{value.text || "글로 남기지 않음"}</p>
      {value.extra ? (
        <>
          <p className="small">
            {value.extra.kind === "author"
              ? "더 생각해 보기 · 작가의 뜻"
              : "더 생각해 보기 · 내 삶과 견주기"}
          </p>
          <p className="user-text">{value.extra.text}</p>
        </>
      ) : null}
      {value.change ? (
        <p>
          원작을 읽고 · {typeof change === "string" ? change : value.change}
        </p>
      ) : null}
      {value.discussionChange ? (
        <p>
          토의 뒤 ·{" "}
          {typeof discussion === "string" ? discussion : value.discussionChange}
        </p>
      ) : null}
      {value.discussionReason ? (
        <p>토의 뒤 판단한 까닭 · {value.discussionReason}</p>
      ) : null}
      {value.source.length ? (
        <details>
          <summary>{value.choiceLabel ? '나중에 짚은 원작 대목' : '함께 제출한 근거 대목'}</summary>
          {value.source.map((b, i) => (
            <div key={i}>
              <p className="small">{b.label}</p>
              <p>{b.text}</p>
            </div>
          ))}
          {value.additionText && <><p className="small">다시 읽고 든 생각</p><p className="user-text">{value.additionText}</p></>}
        </details>
      ) : null}
    </>
  );
}
export function FeedbackForm({
  record,
  ...props
}: { record: RecordView } & StateProps) {
  const { state: s, store } = props,
    key = `${record.document.round}:${record.document.participant}`,
    draft = s.feedbacks.find((v) => v.key === key),
    textarea = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const p = store.feedbackCursor(key);
    if (p && textarea.current)
      textarea.current.setSelectionRange(p.start, p.end);
  }, [key, store]);
  if (!draft) return null;
  const id = draft.id,
    note = record.document.feedback;
  return (
    <form
      data-teacher-feedback={key}
      className="teacher-feedback-form"
      method="post"
      action={`/api/classes/${s.session?.code}/feedback`}
      aria-labelledby={`${id}-label`}
      onSubmit={async (e) => {
        e.preventDefault();
        if (s.revoked || s.unavailable) return;
        const form = e.currentTarget, writing = form.closest("#teacher-writing");
        await store.feedbackSend(key);
        requestAnimationFrame(() => {
          if (writing?.isConnected && !form.isConnected &&
            (document.activeElement === document.body || document.activeElement === writing.closest("dialog"))) {
            writing.querySelector<HTMLElement>('.teacher-filters [aria-pressed="true"]')?.focus({ preventScroll: true });
          }
        });
      }}
    >
      <label id={`${id}-label`} htmlFor={id}>
        {record.document.nickname}에게 피드백 쓰기
      </label>
      <p id={`${id}-help`} className="small">
        {draft.writingRevision}회째 제출한 글을 읽고 남기는 의견입니다. 이
        학생에게만 보입니다. 예: 어느 말이 그 생각을 뒷받침하나요?
      </p>
      <ExchangeSelect exchanges={record.exchanges ?? []} selected={draft.exchangeId} onSelect={id => store.feedbackExchange(key, id)} />
      {record.note && <ResponseHistory responses={record.note.responses}/>}
      {note?.text ? (
        <>
          <p className="small">
            앞서 보낸 의견 · {note.writingRevision}회째 글에 대한 의견
          </p>
          <blockquote className="user-text">{note.text}</blockquote>
        </>
      ) : null}
      {draft.changed ? (
        <div id={`${id}-changed`} data-feedback-changed>
          <p>
            {draft.writingRevision !== record.document.revision
              ? `의견을 쓰기 시작한 뒤 학생이 ${record.document.revision}회째 글을 제출했습니다.`
              : "다른 화면에서 보낸 피드백이 바뀌었습니다."}{" "}
            위에 표시된 최신 글과 의견을 확인해 주세요. 작성 중인 의견은 그대로
            남아 있습니다.
          </p>
          <button
            type="button"
            data-feedback-review={key}
            onClick={() => store.feedbackReview(key)}
          >
            최신 글·의견 확인 후 이어 쓰기
          </button>
        </div>
      ) : null}
      <textarea
        ref={textarea}
        id={id}
        name="feedback"
        data-feedback-text
        rows={3}
        maxLength={1000}
        aria-describedby={`${id}-help${draft.changed ? " " + id + "-changed" : ""}`}
        value={draft.text}
        onChange={(e) => store.feedbackWrite(key, e.currentTarget.value)}
        onSelect={(e) =>
          store.feedbackCursor(
            key,
            e.currentTarget.selectionStart,
            e.currentTarget.selectionEnd,
          )
        }
        onCompositionStart={() => store.feedbackComposition(true)}
        onBlur={() => store.feedbackComposition(false)}
        onCompositionEnd={(e) => {
          store.feedbackWrite(key, e.currentTarget.value);
          store.feedbackComposition(false);
        }}
      />
      <p className="small">
        작성 중인 글은 이 탭에만 남습니다. 빈칸으로 보내면 이전 피드백을
        지웁니다.
      </p>
      <button
        id={`${id}-send`}
        type="submit"
        aria-disabled={draft.busy || s.revoked || s.unavailable}
      >
        {draft.busy
          ? "보내는 중"
          : draft.pending
            ? "같은 피드백 다시 보내기"
            : "피드백 보내기"}
      </button>
      <p role="status" data-feedback-status>
        {draft.message}
      </p>
    </form>
  );
}
function WritingPanel(props: StateProps) {
  const { state: s, store } = props,
    w = s.writing,
    group = s.navigation.at(-1) === "writing" ? s.writingGroup : null,
    records = w?.records.filter(record => group === null || record.group === group) ?? [];
  const [filter, setFilter] = useState<'all' | 'pending' | 'sent'>('all');
  const rows = w?.support.filter(row=>!row.excluded && (group===null || row.group===group)) ?? [];
  const [target,setTarget]=useState<ReadingTarget|null>(s.focusStudent ? {participant:s.focusStudent} : null);
  useLayoutEffect(()=>{
    if (!target || s.writingLoading || !w) return;
    const row=rows.find(item=>item.participant===target.participant);
    const details=row && document.getElementById('writing-'+row.round+'-'+row.participant);
    if (details instanceof HTMLDetailsElement) {
      focusReadingRecord(details,target.taskId);
      setTarget(null);
    }
  },[target,s.writingLoading,w]);
  function review(id:string) {
    const row=rows.find(item=>item.participant===id);
    const live=s.snapshot?.groups.find(g=>g.number===row?.group)?.live.find(item=>item.id===id);
    return row && live && w?.guide && <ReadingReview guide={w.guide} row={row} live={live} store={store}
      locked={s.busy || s.writingLoading || s.revoked || s.unavailable}/>;
  }
  const hasFeedback = (record: RecordView) => Boolean(record.document.feedback?.text && record.document.feedback.writingRevision === record.document.revision);
  const sent = records.filter(hasFeedback).length;
  // Render one stable details element per seat. The first submission can
  // arrive while the teacher is still composing a question in that element.
  const seats = rows.map(row=>({...row,record:records.find(r=>r.document.participant===row.participant)}));
  const visible = [
    ...seats,
    ...records.filter(r=>!seats.some(row=>row.record===r)).map(record=>({...record.document,group:record.group,record})),
  ].filter(({record})=>filter==='all' || (record && hasFeedback(record)===(filter==='sent')));
  return (
    <section id="teacher-writing">
      {s.recovery && s.snapshot?.groups.some(g => g.number === s.recovery?.group && g.phase === 'closed') && <RecoveryCode {...props}/>}
      <button
        type="button"
        id="writing-load"
        disabled={s.writingLoading || s.revoked || s.unavailable}
        onClick={() => {
          void store.writingAction("load");
        }}
      >
        {w ? "학생 글 새로 불러오기" : "학생 글 보기"}
      </button>
      {w?.guide && <p className="small">학생이 보낸 글과 답은 이 화면에 자동으로 나타납니다.</p>}
      <div id="writing-content">
        {s.writingError ? (
          <p className="problem" role="alert">
            {s.writingError}
          </p>
        ) : null}
        {s.writingLoading ? (
          <p role="status">학생 글을 불러오고 있어요.</p>
        ) : null}
        {s.snapshot?.writingDeleted || w?.deleted ? (
          <>
            <p role="status">서버 수집 글을 지웠습니다.</p>
            <p className="small">학생 기기에 남은 글은 지우지 않았습니다.</p>
          </>
        ) : !w ? null : (
          <>
            <p>
              제출 {records.length}건 · 보관 종료{" "}
              {w.expiresAt
                ? new Date(w.expiresAt).toLocaleDateString("ko-KR")
                : "확인 필요"}
            </p>
            {group === null ? <div className="class-writing-actions">
              <button
                type="button"
                id="writing-download-text"
                onClick={() => {
                  void store.writingAction("text");
                }}
              >
                읽기 쉬운 글 내려받기 (TXT)
              </button>
              <button
                type="button"
                id="writing-download"
                onClick={() => {
                  void store.writingAction("json");
                }}
              >
                분석용 자료 내려받기 (JSON)
              </button>
              {s.snapshot?.closed ? (
                <button
                  type="button"
                  id="writing-delete"
                  onClick={() => {
                    void store.writingAction("delete");
                  }}
                >
                  서버 수집 글 지우기
                </button>
              ) : null}
            </div> : null}
            {group === null ? <p className="small">내려받은 글은 학생이 제출한 그대로예요.</p> : null}
            {!s.snapshot?.closed ? (
              <p className="small">
                서버 수집 글은 수업을 마친 뒤 지울 수 있습니다.
              </p>
            ) : null}
            {records.length ? null : <p>아직 제출한 글이 없습니다.</p>}
            {records.length > 0 && <div className="teacher-filters" role="group" aria-label="학생 글 표시">
              <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>전체 글 {records.length}</button>
              <button type="button" aria-pressed={filter === 'pending'} onClick={() => setFilter('pending')}>피드백 전 {records.length - sent}</button>
              <button type="button" aria-pressed={filter === 'sent'} onClick={() => setFilter('sent')}>피드백 보냄 {sent}</button>
            </div>}
            {records.length > 0 && !visible.length && <p role="status">{filter === 'pending' ? '모든 글의 최신 제출본에 피드백을 보냈습니다.' : '최신 제출본에 피드백을 보낸 글이 없습니다.'}</p>}
            {visible.map(({record:r,round,participant,nickname,group:groupNumber}) => (
              <details
                key={`${round}:${participant}`}
                id={`writing-${round}-${participant}`}
              >
                <summary>
                  {groupNumber}모둠 {nickname} · {r ? <>제출 {r.document.revision}회 · {hasFeedback(r) ? '피드백 보냄' : '피드백 전'}</> : '제출 전'}
                </summary>
                {r && <>
                {s.snapshot?.writingVersion !== readingWritingVersion ? (
                  <>
                    <h3>직접 쓴 대사</h3>
                    {r.speeches.length ? (
                      r.speeches.map((v, i) => (
                        <div key={i}>
                          <p className="user-text">{v.text}</p>
                          <p className="small">
                            고른 뜻: {v.meaning} · 들은 대답: {v.response}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p>직접 쓴 대사 없음</p>
                    )}
                  </>
                ) : null}
                <h3>원작과 연결한 감상</h3>
                {r.reflections.length ? (
                  r.reflections.map((v, i) => <Reflection key={i} value={v} />)
                ) : (
                  <p>제출한 감상 없음</p>
                )}
                {r.history.length ? (
                  <>
                    <h3>앞서 제출한 글 {r.history.length}개</h3>
                    {r.history.map((h, i) => (
                      <div key={i}>
                        <p className="small">{h.revision}회째 제출</p>
                        {h.reflections.map((v, i) => (
                          <Reflection key={i} value={v} />
                        ))}
                        {h.speeches.map((v, i) => (
                          <p key={i} className="small">
                            대사: {v.text}
                          </p>
                        ))}
                      </div>
                    ))}
                  </>
                ) : null}
                {r.reflections.length > 0 && <WritingObservations key={[s.snapshot?.code,r.document.round,r.document.participant,r.document.revision].join('/')} checks={r.observationMask} earlier={r.earlierObservations} save={(i,checked) => store.saveObservation(r.document,i,checked)} disabled={s.busy || s.writingLoading || s.revoked || s.unavailable} />}
                </>}
                {review(participant)}
                {r && <>
                <FeedbackForm {...props} record={r} />
                {canRecoverReply(s.snapshot?.groups,r.group,r.document.participant,r.note) &&
                  <Command {...props} command={{type:"recover",group:r.group,player:r.document.participant}}>답장을 다시 열 복구코드 받기</Command>}
                </>}
              </details>
            ))}
            {w.guide && rows.length>0 && <ReadingResults guide={w.guide} records={rows} open={next=>{setFilter('all');setTarget(next)}}/>}
          </>
        )}
      </div>
    </section>
  );
}
function RecoveryCode({ state, store }: StateProps) {
  const recovery = state.recovery;
  return recovery ? (
    <section className="recovery" role="status">
      {recovery.group}모둠 {recovery.nickname} · 5분 안에 사용
      <p>방 코드 <strong>{recovery.room}</strong> / 복구코드 <strong>{recovery.code}</strong></p>
      <p className="small">
        학생 화면에서 ‘함께 하기’ → ‘복구코드로 이어하기’로 들어갑니다.
        수업 코드 대신 위의 모둠 방 코드를 알려 주세요.
      </p>
      <button type="button" id="hide-class-recovery" onClick={store.hideRecovery}>닫기</button>
    </section>
  ) : null;
}
export function ClassTeacher({ store, studentBase = "" }: Props) {
  const [checkClass, setCheckClass] = useState<string | null>(null);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot),
    view = state.navigation.at(-1) ?? "home",
    root = useRef<HTMLDivElement>(null),
    s = state.snapshot,
    props = { state, store };
  useLayoutEffect(() => {
    store.activate();
    return () => store.deactivate();
  }, [store]);
  useLayoutEffect(() => {
    const modal = root.current?.closest<HTMLElement>("#teacher-dialog");
    if (modal) modal.dataset.teacherView = view;
    const scroller = root.current?.closest(".teacher-workspace");
    if (scroller) scroller.scrollTop = 0;
    const target = root.current?.querySelector<HTMLElement>(state.focus.selector);
    (target ?? root.current?.querySelector<HTMLElement>("#class-view-title"))?.focus({ preventScroll: true });
    if (state.focus.selector !== "#class-view-title") target?.scrollIntoView({ block: "nearest" });
  }, [view, state.focus]);
  let body: ReactNode;
  if (view === "home")
    body = (
      <div className="teacher-task-menu">
        <Task store={store} view="before" />
        <Task store={store} view="during" />
        <Task store={store} view="after" />
      </div>
    );
  else if (view === "before")
    body = (
      <div className="teacher-task-menu">
        {state.session ? (
          <>
            <Task store={store} view="prepare" />
            <Task store={store} view="key" />
          </>
        ) : (
          <>
            <Task store={store} view="create" />
            <Task store={store} view="recover" />
          </>
        )}
      </div>
    );
  else if (view === "after")
    body = (
      <div className="teacher-task-menu">
        {state.session ? (
          <>
            <Task store={store} view="writing" />
            <Task store={store} view="storage" />
          </>
        ) : (
          <Task store={store} view="recover" />
        )}
      </div>
    );
  else if (view === "create" && !state.session) body = <Setup {...props} />;
  else if (view === "recover" && !state.session) body = <Recover {...props} />;
  else if (!state.session)
    body = (
      <>
        <p>수업을 열거나 이어받으면 사용할 수 있습니다.</p>
        <Task store={store} view="create" />
      </>
    );
  else if (!s)
    body = (
      <>
        <p>수업을 불러오고 있어요.</p>
        <button
          type="button"
          id={state.unavailable ? "class-forget" : "class-refresh"}
          onClick={() => {
            if (state.unavailable) store.forget();
            else void store.refresh();
          }}
        >
          {state.unavailable ? "새 수업 준비" : "다시 연결"}
        </button>
      </>
    );
  else if (view === "during") body = <During {...props} checkOnly={checkClass === s.code} onFilter={value => setCheckClass(value ? s.code : null)} />;
  else if (view === "group") {
    const group = s.groups.find(item => item.number === state.group);
    body = group ? <>
      {s.writingVersion ? <button type="button" data-class-view="writing" onClick={() => { void store.openWriting(group.number); }}>{group.number}모둠 학생 글 확인</button> : null}
      {state.recovery?.group === group.number ? <RecoveryCode {...props} /> : null}
      <GroupCard g={group} scoped {...props} />
      <ChoiceDistribution groups={[group]} scoped />
    </> : <p>모둠을 찾지 못했습니다.</p>;
  }
  else if (view === "writing") body = <WritingPanel {...props} />;
  else if (view === "storage")
    body = (
      <>
        <p>
          제출 글을 내려받은 뒤 서버 수집본을 지울 수 있습니다. 학생 기기의 글은
          그대로 남습니다.
        </p>
        <WritingPanel {...props} />
      </>
    );
  else if (view === "key")
    body = <p>아래 ‘교사 복구 열쇠’를 펼쳐 따로 적어 두세요.</p>;
  else if (view === "prepare")
    body = (
      <>
        <p>
          모둠 번호를 누르면 어떤 학생이 들어왔는지 볼 수 있어요.
        </p>
        <ClassArrival groups={s.groups} openGroup={group => store.navigate("group", group)} />
        <Assignments {...props} />
        <Task store={store} view="monitor" />
      </>
    );
  else if (view === "monitor")
    body = (
      <>
        <GroupingTools {...props} />
        <div className="class-groups">
          {s.groups.map((g) => (
            <GroupCard key={g.number} g={g} {...props} />
          ))}
        </div>
        <Guidance {...props} />
        <p className="small">
          {isDialogueActivity(s)
            ? `${s.rosterVersion ? "모둠 친구들이" : "네 명이"} 각자 판단하고, 서로의 까닭을 들은 뒤 다시 고릅니다. 각자 이야기를 다 읽으면 함께 비교합니다.`
            : isReadingActivity(s)
              ? "읽는 쪽은 각자 넘깁니다. 토의와 결과 비교를 마치면 다음 장을 열어 주세요."
              : "각 모둠의 첫 참가자가 쪽을 넘깁니다."}{" "}
          {s.writingVersion
            ? "제출한 글은 서버에 보관됩니다. 기기 글을 지워도 교사 수집본은 남습니다."
            : "개인 생각과 메모는 교사 화면에 전송하지 않습니다."}
          탭을 닫아도 학생 글은 그 기기에 남습니다.
        </p>
      </>
    );
  else body = null;
  if (state.revoked) body = null;
  const operational = [
    "prepare",
    "monitor",
    "writing",
    "key",
    "storage",
  ].includes(view) && (view !== "writing" || state.writingGroup === null);
  const work = s ? store.works.find((w) => w.id === s.episode) : null,
    ready = s?.groups.filter((g) => g.canStart).length ?? 0;
  return (
    <div className="class-teacher" ref={root} data-class-teacher-view={view}>
      {state.navigation.length > 1 ? (
        <button
          type="button"
          className="teacher-back"
          data-class-back
          onClick={store.back}
        >
          ← 돌아가기
        </button>
      ) : null}
      <h1 id="class-view-title" tabIndex={-1}>
        {view === "group" ? `${state.group}모둠 진행·연결 복구` : view === "writing" && state.writingGroup ? `${state.writingGroup}모둠 학생 글·의견` : !state.session && view === "create" ? "수업 준비" : classViews[view]}
      </h1>
      <p
        id="class-stage-notice"
        className="sr-only"
        role="status"
        aria-live="polite"
      >
        {state.stageNotice}
      </p>
      <p id="class-status" role="status">
        {state.notice}
      </p>
      {state.error ? (
        <p className="problem" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.session && !state.revoked ? <TimerNotice {...props} /> : null}
      {state.session && !state.revoked ? <OpsReport {...props} /> : null}
      {state.pending ? (
        <button
          type="button"
          id="class-retry"
          disabled={state.busy}
          onClick={() => {
            void store.retry();
          }}
        >
          같은 요청 다시 전하기
        </button>
      ) : null}
      {state.revoked && state.session ? (
        <button type="button" id="class-forget" onClick={store.forget}>
          이 화면에서 수업 놓기
        </button>
      ) : null}
      {state.session && s && work && !state.revoked && operational ? (
        <>
          <header className="class-banner">
            <div>
              <p className="eyebrow">
                {s.closed ? "마친 수업" : "함께 읽는 수업"} ·{" "}
                {work.roles.find((r) => r.id === s.role)?.name}
              </p>
              <h2>{work.title}</h2>
              <p className="small">
                {s.groups.reduce((n, g) => n + g.players.length, 0)}명 참가 ·{" "}
                {s.groups.length}모둠
              </p>
            </div>
            {!s.closed && <ClassInvitation key={s.code} code={s.code} title={work.title} studentBase={studentBase} />}
          </header>
          <nav className="class-section-links" aria-label="수업 기능">
            {view === "monitor" && s.groups.some(g => g.phase === "lobby") && (
              <button type="button" data-class-view="prepare" onClick={() => store.navigate("prepare")}>
                참가 준비
              </button>
            )}
            <button
              type="button"
              data-class-view="monitor"
              aria-current={view === "monitor" ? "page" : undefined}
              onClick={() => store.navigate("monitor")}
            >
              모둠 진행
            </button>
            {s.writingVersion ? (
              <button
                type="button"
                id={
                  ["writing", "storage"].includes(view)
                    ? undefined
                    : "writing-load"
                }
                data-class-view="writing"
                onClick={() => {
                  void store.openWriting();
                }}
              >
                학생 글 보기
              </button>
            ) : null}
            <button
              type="button"
              data-class-view="home"
              onClick={() => store.navigate("home")}
            >
              수업 전·중·후
            </button>
          </nav>
          {view === "monitor" ? <RecoveryCode {...props} /> : null}
          {(view === "writing" || view === "storage" || view === "prepare") &&
          s.writingVersion ? (
            <p className="small">
              학생이 제출한 글을 교사만 확인합니다. 수업을 연 날부터 30일
              보관하며, 내려받고 삭제할 수 있습니다.
            </p>
          ) : null}
          {s.closed ? (
            <>
              <p>
                {s.writingVersion
                  ? `학생이 제출한 글은 서버에 ${s.retentionUntil ? new Date(s.retentionUntil).toLocaleDateString("ko-KR") : "보관 종료일까지"}까지 보관됩니다${s.writingDeleted ? "(지금은 지운 상태)" : ""}. 제출하지 않은 글과 쓰던 글은 각 학생 기기에만 남습니다.`
                  : "개인 기록은 각 학생 기기에 남습니다."}{" "}
                공용 기기에서는 학생이 내려받기·지우기를 고르게 해 주세요.
              </p>
              <button type="button" id="class-forget" onClick={store.forget}>
                다음 수업 준비
              </button>
            </>
          ) : (
            <div className="class-actions">
              <Command
                {...props}
                command={{ type: "start" }}
                disabled={!ready}
                primary
              >
                준비된 {ready}모둠 시작
              </Command>
              <Command {...props} command={{ type: "pause" }}>
                전체 잠시 멈추기
              </Command>
              <Command {...props} command={{ type: "resume" }}>
                전체 계속하기
              </Command>
              <ClassProgress {...props} />
            </div>
          )}
        </>
      ) : null}
      {body}{(view === 'during' || view === 'after') && s && <ClassDiscoveries map={s.discoveries}/>}
      {state.session && s && !state.revoked && operational ? (
        <>
          {state.session.teacherKey ? (
            <details id="teacher-key" className="teacher-key">
              <summary>
                교사 복구 열쇠 · 적어 두세요 (학생에게 보이지 않게)
              </summary>
              <p className="teacher-key-value" data-teacher-key>
                {state.session.teacherKey}
              </p>
              <p className="small">
                이 화면을 잃으면 다른 탭이나 기기의 수업 준비 화면에서 ‘열어 둔
                수업 이어받기’에 수업 코드와 이 열쇠를 넣습니다. 화면을 띄워
                보여 줄 때는 접어 두세요.
              </p>
              <button
                type="button"
                id="teacher-key-copy"
                onClick={() => {
                  void store.copy("key");
                }}
              >
                열쇠 복사
              </button>
            </details>
          ) : (
            <p className="small" data-teacher-key-missing>
              이 수업은 복구 열쇠 없이 열렸어요. 이 탭을 닫지 마세요.
            </p>
          )}
        </>
      ) : null}
      {s && !s.closed && !state.revoked && operational ? (
        <details id="class-ending">
          <summary>수업 마치기</summary>
          <p>
            진행 중인 활동도 종료됩니다. 학생들이 마무리했는지 확인해 주세요.
          </p>
          <Command {...props} command={{ type: "close" }}>
            수업 종료
          </Command>
        </details>
      ) : null}
    </div>
  );
}
