import { LegacyFeedbackEnvelope } from '../components/FeedbackEnvelope.js';
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import type {
  DeepReadingState,
  DeepReadingStore,
} from "../services/deep-reading-store.ts";
import { decisionRereads } from "../../dist/reading-activity.js";
import { stageNames } from "../../dist/class-roster-ui.js";
import { object } from "../contracts/common.ts";
type Props = { state: DeepReadingState; store: DeepReadingStore };
function Heading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <header className="reader-heading">
      <p className="chapter-eyebrow">{label}</p>
      <h1 id="chapter-title" tabIndex={-1}>
        {children}
      </h1>
    </header>
  );
}
function Button({
  state,
  store,
  action,
  children,
  value = "",
  style = "quiet",
  disabled = false,
}: {
  state: DeepReadingState;
  store: DeepReadingStore;
  action: string;
  children: ReactNode;
  value?: string;
  style?: string;
  disabled?: boolean;
}) {
  const local = ["retry", "mark-passage", "clear-note"].includes(action);
  return (
    <button
      type="button"
      className={`story-button ${style}`}
      data-reader={action}
      data-page={action === "reread" ? value : undefined}
      data-question={action === "question" ? value : undefined}
      data-slot={action === "clear-note" ? value : undefined}
      aria-pressed={
        action === "question" ? state.s.question === value : undefined
      }
      disabled={disabled || (!local && state.blocked)}
      onClick={() => {
        void store.action(action, value);
      }}
    >
      {children}
    </button>
  );
}
function Links({ ids, state, store }: { ids: string[] } & Props) {
  return (
    <>
      {ids.map((id) => {
        const p = state.data?.pages.find((p) => p.id === id);
        return p ? (
          <Button
            key={id}
            state={state}
            store={store}
            action="reread"
            value={id}
          >
            {p.title}
          </Button>
        ) : null;
      })}
    </>
  );
}
function Field({
  id,
  value,
  onChange,
  state,
  store,
  ...attrs
}: {
  id: string;
  value: string;
  onChange(value: string): void;
  state: DeepReadingState;
  store: DeepReadingStore;
  "data-reading-note"?: string;
  "data-class-writing-field"?: string;
  "aria-describedby"?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const cursor = store.getCursor(id);
    if (cursor && ref.current)
      ref.current.setSelectionRange(cursor.start, cursor.end);
  }, [id, store]);
  return (
    <textarea
      {...attrs}
      ref={ref}
      id={id}
      rows={2}
      maxLength={500}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      onSelect={(e) =>
        store.cursor(
          id,
          e.currentTarget.selectionStart,
          e.currentTarget.selectionEnd,
        )
      }
      onCompositionStart={() => store.composition(true)}
      onCompositionEnd={() => store.composition(false)}
    />
  );
}
function Note({
  state,
  store,
  slot = state.noteSlot,
}: Props & { slot?: string }) {
  const details = useRef<HTMLDetailsElement>(null);
  const noteKey = `${state.noteKey}:${slot}`;
  useLayoutEffect(() => {
    if (details.current)
      details.current.open = store.getSnapshot().openNotes.includes(noteKey);
  }, [noteKey, store]);
  const n = state.notes[slot];
  if (!n) return null;
  const id = `reader-note-${slot.replace(":", "-")}`;
  return (
    <details
      ref={details}
      className={`reader-personal-note reader-personal-note-${slot.replace(":", "-")}`}
      onToggle={(e) =>
        store.noteOpen(noteKey, e.currentTarget.open)
      }
    >
      <summary>
        {n.passage
          ? `다시 볼 쪽 · ${n.passage.title}`
          : "내 말로 남기기 · 선택"}
      </summary>
      {n.passage ? (
        <blockquote>
          <small>{n.passage.title}</small>
          {n.passage.blocks.map((b, i) => (
            <div key={i}>
              <p className="reader-source-label">{b.label}</p>
              <p data-saved-block>{b.text}</p>
            </div>
          ))}
        </blockquote>
      ) : null}
      <label htmlFor={id}>
        {slot === "decision"
          ? "그 대목 때문에 이렇게 생각했어"
          : "나는 이 장면을 이렇게 읽었어"}
      </label>
      <Field
        id={id}
        state={state}
        store={store}
        value={n.memo}
        onChange={(value) => store.note(slot, value)}
        data-reading-note={slot}
        aria-describedby={`${id}-status`}
      />
      <p id={`${id}-status`} className="reader-note-status" role="status">
        {n.warning ||
          (state.mode === "class"
            ? "이 기기를 쓰는 사람은 볼 수 있어요. 말로 설명해도 좋아요."
            : "책장으로 나가거나 창을 닫으면 메모도 사라져요.")}
      </p>
      <Button state={state} store={store} action="clear-note" value={slot}>
        이 대목·메모 지우기
      </Button>
    </details>
  );
}
function Help({
  state,
  store,
  kind,
}: { kind: "discussion" | "reflection" } & Props) {
  const main =
    state.s.question === "value"
      ? ["o06", "o07"]
      : state.improved
        ? ["o02", "o05"]
        : ["r02", "o05"];
  const ids =
    kind === "discussion"
      ? decisionRereads(
          state.s.choices.first,
          state.improved ? "literary-class-v3" : "literary-class-v2",
        ).slice(2)
      : (state.prompt?.reread ?? []).filter((id) => !main.includes(id));
  return (
    <details className="reader-dialogue-help">
      <summary>도움</summary>
      <Links ids={ids} state={state} store={store} />
      {kind === "discussion" ? (
        <>
          <p>{state.data?.decisions[1]?.support}</p>
          <p>“네 말은 ○○ 때문에 그렇게 골랐다는 뜻이야?”</p>
        </>
      ) : (
        <p>
          {state.s.question === "value"
            ? "두 장면에서 무엇을 다르게 보고 있나요?"
            : state.improved
              ? "왕자의 부탁과 제비의 사정을 함께 살펴보아요. 인물을 이해해도 행동에 찬성하지 않을 수 있어요."
              : "어떤 말이나 행동 때문에 그렇게 느꼈나요?"}
        </p>
      )}
    </details>
  );
}
function Scene({ state }: Pick<Props, "state">) {
  const scene = state.scene;
  if (!scene) return null;
  return (
    <>
      <Heading label={scene.label}>{scene.title}</Heading>
      <div className="reader-scene" data-reader-page={state.s.position}>
        <figure
          className={`reader-scene-art${scene.detail ? " has-detail" : ""}`}
        >
          <img
            className="reader-scene-view"
            src={`assets/reading/${scene.image}.webp`}
            width={1536}
            height={1024}
            alt={scene.alt}
          />
          {scene.detail ? (
            <details className="reader-scene-detail">
              <summary>왕자가 들려준 집 안</summary>
              <img
                src={`assets/reading/${scene.detail.image}.webp`}
                width={1376}
                height={768}
                alt={scene.detail.alt}
              />
            </details>
          ) : null}
        </figure>
        <div className="reader-scene-copy">
          {scene.lines.map((t, i) => (
            <p key={i} data-reader-text data-kind="fiction">
              {t}
            </p>
          ))}
          <details className="reader-background">
            <summary>앞이야기 자세히 읽기</summary>
            {scene.passages.map((id) => {
              const p = state.data?.pages.find((p) => p.id === id);
              return p ? (
                <div key={id}>
                  <h2>{p.title}</h2>
                  {p.blocks.map((b, i) => (
                    <div key={i}>
                      <p className="reader-source-label">
                        {state.data?.labels[b.kind]}
                      </p>
                      <p>{b.text}</p>
                    </div>
                  ))}
                </div>
              ) : null;
            })}
          </details>
        </div>
      </div>
    </>
  );
}
function Body({ state: s, store }: Props) {
  const props = { state: s, store },
    p = s.s.position,
    d = s.data;
  if (!d) return null;
  if (s.scene) return <Scene state={s} />;
  if (s.page && s.part) {
    const kinds = new Set(s.part.blocks.map((b) => b.kind));
    return (
      <>
        <Heading
          label={
            kinds.size === 1
              ? d.labels[s.part.blocks[0]?.kind ?? ""] || "원작 읽기"
              : "원작 읽기"
          }
        >
          {s.page.title}
        </Heading>
        <div
          className="reader-body reader-prose"
          data-reader-page={s.page.id}
          data-reader-part={s.index}
        >
          {s.part.blocks.map((b, i) => (
            <div key={`${s.part?.start}:${i}`}>
              {kinds.size > 1 &&
              (i === 0 || b.kind !== s.part?.blocks[i - 1]?.kind) ? (
                <p className="reader-source-label">{d.labels[b.kind]}</p>
              ) : null}
              <p data-reader-text data-kind={b.kind}>
                {b.text}
              </p>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (p === "cover")
    return (
      <div className="reader-title-page">
        <img
          src="assets/shelf/binding-prince-v1.webp"
          width={480}
          height={720}
          alt=""
          aria-hidden="true"
        />
        <div>
          <Heading label="오스카 와일드">행복한 왕자</Heading>
          <p className="reader-subtitle">제비의 눈으로 읽기</p>
          <p className="reader-intro">
            제비의 눈으로 왕자를 만나 봐.
            <br />
            부탁을 들은 뒤 네 행동을 골라 봐.
          </p>
          <p className="reader-draft-note">
            {s.mode === "class"
              ? "읽던 쪽과 내 선택은 이어서 볼 수 있어요."
              : "책장으로 나가거나 새로고침하면 읽던 쪽·선택·메모가 사라져요."}
          </p>
          <a className="reader-source-link" href="#reading-records">
            이 기기에 남은 이전 메모 정리
          </a>
        </div>
      </div>
    );
  if (["d1", "d2-first", "d2-final"].includes(p)) {
    const decision = s.decision;
    if (!decision) return null;
    return (
      <>
        <Heading
          label={
            p === "d1"
              ? "제비가 되어 보기"
              : p === "d2-first"
                ? "두 번째 부탁"
                : "다시 생각한 내 선택"
          }
        >
          {decision.title}
        </Heading>
        <div className="reader-body">
          <p className="reader-instruction">
            {p === "d1"
              ? "친구들은 이집트로 떠났다. 긴 비행으로 지쳤고, 이 도시는 춥다. 움직일 수 없는 왕자는 아픈 아이에게 루비를 전해 달라고 한다."
              : p === "d2-final"
                ? s.refined
                  ? "지금은 무엇을 가장 중요하게 생각해? 처음 선택을 유지해도 좋아."
                  : decision.reselectInstruction
                : "이번 부탁에 어떻게 답할지 골라 봐."}
          </p>
          <fieldset
            className="reader-choices"
            disabled={s.choiceLocked || s.blocked}
          >
            <legend className="sr-only">제비의 행동</legend>
            {decision.options.map((o) => (
              <label key={o.id}>
                <input
                  type="radio"
                  name="reader-choice"
                  value={o.id}
                  checked={s.candidate === o.id}
                  onChange={() => store.select(o.id)}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </fieldset>
          {s.refined && p === "d2-final" ? (
            <>
              <details className="reader-choice-history">
                <summary>처음 고른 행동</summary>
                <p>
                  {
                    decision.options.find((o) => o.id === s.s.choices.initial)
                      ?.label
                  }
                </p>
              </details>
              <Note {...props} slot="decision" />
            </>
          ) : null}
          {s.choiceLocked ? (
            <p className="reader-draft-note">
              이미 고른 행동이에요. 되읽어도 선택은 바뀌지 않아요.
            </p>
          ) : null}
        </div>
      </>
    );
  }
  if (p === "reconsider")
    return (
      <>
        <Heading label="잠깐 되짚기">무엇을 보고 골랐니?</Heading>
        <div className="reader-body reader-prose">
          <p className="reader-chosen">
            {
              d.decisions[1]?.options.find((o) => o.id === s.s.choices.initial)
                ?.label
            }
          </p>
          <p>
            {s.refined
              ? "어느 장면이 네 선택에 가장 크게 작용했어?"
              : "그렇게 고른 까닭이 담긴 장면을 다시 읽어 봐. 다른 행동을 고른 제비는 무엇을 중요하게 생각했을까?"}
          </p>
          <div className="reader-reread">
            <Button {...props} action="reread" value="r02">
              제비의 사정
            </Button>
            <Button {...props} action="reread" value={`${s.s.choices.first}2`}>
              왕자의 부탁
            </Button>
          </div>
          {s.refined ? (
            <>
              <Note {...props} slot="decision" />
              <Help {...props} kind="discussion" />
            </>
          ) : null}
          <p className="reader-draft-note">
            다른 방법이 떠오르면 말하거나 적어 봐. 처음 선택을 유지해도 좋아.
          </p>
        </div>
      </>
    );
  if (p === "original")
    return (
      <>
        <Heading label="원작으로 돌아가기">책 속 제비는 어떻게 했을까?</Heading>
        <div className="reader-body reader-prose">
          <p>{d.boundary}</p>
          <p className="reader-draft-note">
            이제 읽을 결말은 네 선택의 결과가 아니라 오스카 와일드가 쓴
            이야기야.
          </p>
        </div>
      </>
    );
  if (p === "reflection") {
    const main =
      s.s.question === "value"
        ? ["o06", "o07"]
        : s.improved
          ? ["o02", "o05"]
          : ["r02", "o05"];
    return (
      <>
        <Heading label="책을 덮기 전에">마음에 남은 장면은?</Heading>
        <div className="reader-body">
          {!s.s.question ? (
            <p className="reader-instruction">
              더 이야기하고 싶은 질문을 하나 골라 봐.
            </p>
          ) : null}
          <div className="reader-questions">
            {d.reflection
              .filter((p) => !s.s.question || p.id === s.s.question)
              .map((p) => (
                <Button key={p.id} {...props} action="question" value={p.id}>
                  {p.text.split("?")[0]}?
                </Button>
              ))}
          </div>
          {s.prompt ? (
            <>
              {!s.refined ? (
                <p className="reader-instruction">
                  {s.prompt.text.split("?").slice(1).join("?").trim()}
                </p>
              ) : null}
              <div className="reader-reread">
                <Links {...props} ids={s.refined ? main : s.prompt.reread} />
              </div>
              {s.refined ? (
                <>
                  <Note {...props} />
                  <Help {...props} kind="reflection" />
                </>
              ) : null}
            </>
          ) : null}
          {s.improved && s.mode === "class" ? (
            <p className="reader-sharing">
              다 읽은 사람부터, 고른 장면과 생각을 모둠에 말해 봐.
            </p>
          ) : null}
          {s.s.question ? (
            <Button {...props} action="question">
              다른 질문 고르기
            </Button>
          ) : (
            <p className="reader-draft-note">
              말로 생각을 정리해도 좋아. 한 가지 정답을 찾는 질문은 아니야.
            </p>
          )}
        </div>
      </>
    );
  }
  return (
    <>
      <Heading label="행복한 왕자">오늘 읽기는 여기까지</Heading>
      <div className="reader-body reader-prose">
        <p>
          처음에 보았던 금빛 왕자와 마지막의 납 심장. 네 마음에는 어떤 모습이
          남았니?
        </p>
        <div className="reader-reread">
          <Button {...props} action="reread" value="r01">
            처음 장면 다시 읽기
          </Button>
          <Button {...props} action="reread" value="o07">
            마지막 장면 다시 읽기
          </Button>
        </div>
        <p className="reader-draft-note">
          원작의 줄거리와 일부 대목을 읽었어요. 작품 전체를 읽은 기록으로 남기지
          않아요.
        </p>
      </div>
    </>
  );
}
function Evidence(props: Props) {
  const s = props.state;
  if (!s.refined) return null;
  return (
    <>
      {s.mode === "solo" &&
      s.s.position === "seek-result" &&
      s.index === s.parts.length - 1 &&
      !s.review ? (
        <details className="reader-dialogue-help">
          <summary>도움</summary>
          <p>
            젊은이의 문제가 해결됐다고 말할 수 있을까? 글에서 일어난 일과 아직
            모르는 일을 나눠 봐.
          </p>
        </details>
      ) : null}
      {s.review && ["reconsider", "reflection"].includes(s.review.position) ? (
        <>
          {s.review.position === "reflection" && s.s.question === "value" ? (
            <nav className="reader-paired-passages" aria-label="두 장면 비교">
              <Button {...props} action="reread" value="o06">
                도시의 판단
              </Button>
              <Button {...props} action="reread" value="o07">
                천사의 선택
              </Button>
            </nav>
          ) : null}
          <div className="reader-evidence-action">
            <Button {...props} action="mark-passage">
              이 쪽 표시하기
            </Button>
            <span role="status" data-note-feedback>
              {s.feedback}
            </span>
          </div>
        </>
      ) : null}
      {s.s.position === "finish" ? (
        <>
          <Note {...props} slot="decision" />
          {s.data?.reflection
            .filter((p) => {
              const n = s.notes[`reflection:${p.id}`];
              return n && (n.passage || n.memo || n.warning);
            })
            .map((p) => (
              <div key={p.id}>
                <p className="reader-draft-note">{p.text.split("?")[0]}?</p>
                <Note {...props} slot={`reflection:${p.id}`} />
              </div>
            ))}
        </>
      ) : null}
    </>
  );
}
export function Writing(props: Props) {
  const { state: s, store } = props,
    w = s.writing,
    r = s.room;
  if (!w || !r) return null;
  const f = s.field,
    n = f ? s.notes[f] : null,
    finishable =
      s.s.position === "reflection" &&
      !s.review &&
      r.phase === "playing" &&
      !r.excluded,
    disabled = s.blocked || w.busy,
    feedback = w.own?.feedback;
  return (
    <section className="class-writing-tools" data-class-writing-context={w.id}>
      {f ? (
        <>
          <label htmlFor={`class-writing-${f.replace(":", "-")}`}>
            선생님께 낼 생각 · 선택
          </label>
          <Field
            {...props}
            id={`class-writing-${f.replace(":", "-")}`}
            data-class-writing-field={f}
            value={s.draft}
            onChange={store.draft}
          />
          {n && (n.memo || n.passage) ? (
            <button
              type="button"
              className="story-button quiet"
              id="class-writing-copy"
              data-class-writing-copy={f}
              disabled={w.busy}
              onClick={store.copyNote}
            >
              이 메모를 제출 칸으로 가져오기
            </button>
          ) : null}
          <button
            type="button"
            className="story-button quiet"
            data-solo-thought-open
            disabled={w.busy || r.phase !== "playing" || r.excluded}
            onClick={store.openThought}
          >
            혼자 하기의 내 생각 가져오기
          </button>
        </>
      ) : null}
      {s.blankOverSubmitted ? (
        <p className="small-note">
          이 기기에는 아직 없어요. 빈칸으로 마쳐도 선생님께 제출한 글은 남아요.
        </p>
      ) : null}
      <p role="status" data-class-writing-status>
        {w.status || "마칠 때 이 글을 선생님께 제출해요."}
      </p>
      {w.warning ? <p role="alert">{w.warning}</p> : null}
      <p
        className="small-note"
        data-class-writing-clear-notice
        hidden={!w.cleared}
      >
        직접 비운 칸을 다시 제출하면 선생님 제출본에서도 비워져요. 앞서 낸 글은
        제출 이력에 남아요.
      </p>
      {finishable ? (
        <button
          type="button"
          className="story-button quiet"
          id="class-writing-skip"
          data-class-writing-skip
          disabled={disabled}
          onClick={() => {
            void store.skipWriting();
          }}
        >
          제출하지 않고 마치기
        </button>
      ) : null}
      <details className="class-writing-record">
        <summary>제출한 내 글·기기 보관</summary>
        <button
          type="button"
          className="story-button quiet"
          id="class-writing-send"
          data-class-writing-send
          disabled={disabled}
          onClick={() => {
            void store.submitWriting();
          }}
        >
          {w.pending
            ? "보내지 못한 같은 글 다시 보내기"
            : "지금 쓴 글 제출하기"}
        </button>
        <button
          type="button"
          className="story-button quiet"
          id="class-writing-own"
          data-class-writing-own
          disabled={w.busy}
          onClick={() => {
            void store.loadWriting();
          }}
        >
          제출한 글·선생님 의견 보기
        </button>
        {feedback?.text ? (<LegacyFeedbackEnvelope round={r.round ?? w.id} participant={r.me ?? w.id} revision={feedback.writingRevision} message={feedback.text}>
          <section
            className="teacher-feedback-received"
            data-teacher-feedback-received
            aria-label="선생님 의견"
          >
            <h3>선생님이 남긴 의견</h3>
            <p className="small-note">
              {feedback.writingRevision === w.own?.revision
                ? "지금 제출한 글"
                : `앞서 ${feedback.writingRevision}회째 제출한 글`}
              에 대한 의견이에요.
            </p>
            <p className="user-text">{feedback.text}</p>
            <p className="small-note">
              작품의 말과 내 생각을 다시 살펴봐요.{" "}
              {r.phase === "closed"
                ? "마친 수업의 제출 글과 함께 다시 읽어 보세요."
                : "글을 고쳤다면 다시 제출해야 선생님께 전해져요."}
            </p>
          </section></LegacyFeedbackEnvelope>
        ) : null}
        {w.own?.reflections.map((v, i) => (
          <div key={i}>
            <p>{v.title}</p>
            <p className="user-text">{v.text || "글로 남기지 않음"}</p>
          </div>
        ))}
        <button
          type="button"
          className="story-button quiet"
          id="class-writing-download"
          data-class-writing-download
          onClick={store.downloadWriting}
        >
          제출할 글 내려받기
        </button>
        <button
          type="button"
          className="story-button quiet"
          id="class-writing-clear"
          data-class-writing-clear
          disabled={w.busy}
          onClick={store.clearWriting}
        >
          제출 칸만 비우기
        </button>
        <p className="small-note">
          이 기기의 제출 칸만 지워요. 선생님께 이미 낸 글과 내 메모는 남아요.
        </p>
      </details>
    </section>
  );
}
function Page(props: Props) {
  const s = props.state,
    p = s.s.position,
    needsCommit = ["d1", "d2-first", "d2-final"].includes(p) && !s.choiceLocked,
    last = s.index === s.parts.length - 1,
    next =
      p === "cover"
        ? "첫 장 읽기"
        : p === "reconsider"
          ? "다시 고르기"
          : p === "original"
            ? "원작 읽기"
            : p === "reflection" && s.writing
              ? s.finishLabel
              : p === "reflection"
                ? "읽기 마치기"
                : "다음 쪽 →";
  return (
    <section className="reader-sheet" data-reader-position={p}>
      <Body {...props} />
      <Evidence {...props} />
      <Writing {...props} />
      <footer className="reader-turns">
        {p === "cover" ? (
          <span />
        ) : (
          <Button
            {...props}
            action="previous"
            disabled={Boolean(s.review && s.index === 0)}
          >
            ← 이전 쪽
          </Button>
        )}
        {s.page ? (
          <span className="reader-folio">
            {s.parts.length > 1 ? `${s.index + 1} / ${s.parts.length}` : ""}
          </span>
        ) : null}
        {needsCommit ? (
          <Button
            {...props}
            action="commit"
            style="primary"
            disabled={!s.candidate}
          >
            {p === "d2-first"
              ? s.mode === "class"
                ? "내 생각 정하기"
                : "이유 돌아보기"
              : "이렇게 해 보기"}
          </Button>
        ) : null}
        {s.review ? (
          <Button
            {...props}
            action={last || !s.parts.length ? "return" : "next"}
            style="primary"
          >
            {last || !s.parts.length ? "생각하던 곳으로" : "다음 쪽 →"}
          </Button>
        ) : p === "finish" ? (
          <a
            href={s.mode === "class" ? "#reading-records" : "#solo"}
            className="story-button primary"
          >
            {s.mode === "class" ? "내 읽기 기록" : "책장으로"}
          </a>
        ) : needsCommit ? null : s.mode === "class" &&
          s.room?.stage === "final" &&
          p.endsWith("-result") &&
          last &&
          s.room.ack.read ? (
          <p className="reader-waiting" role="status">
            내 결과를 읽었어요. 친구들이 읽고 있어요.
          </p>
        ) : (
          <Button {...props} action="next" style="primary">
            {s.mode === "class" &&
            s.room?.stage === "final" &&
            p.endsWith("-result") &&
            last
              ? "내 결과를 읽었어요"
              : next}
          </Button>
        )}
      </footer>
    </section>
  );
}
function Feedback({ state: s, store }: Props) {
  const n = s.network;
  if (!n) return null;
  return (
    <div className="room-feedback">
      {n.busy ? <p role="status">전하고 있어요.</p> : null}
      {n.error ? (
        <p className="room-error" role="status">
          {n.error}
        </p>
      ) : null}
      {n.storage ? (
        <p className="room-storage-warning" role="status">
          {n.storage}
        </p>
      ) : null}
      {n.pending && !n.busy && !n.unavailable ? (
        <button
          type="button"
          className="story-button secondary"
          data-action="retry-room"
          onClick={store.retryRoom}
        >
          다시 전하기
        </button>
      ) : null}
      {n.unavailable ? (
        <button
          type="button"
          className="story-button primary"
          data-action="forget-room"
          onClick={store.forget}
        >
          다른 방으로
        </button>
      ) : null}
    </div>
  );
}
function Wait({ children }: { children: ReactNode }) {
  return (
    <p className="reader-waiting" role="status">
      {children}
    </p>
  );
}
function Records(props: Props) {
  const { state: s, store } = props;
  return (
    <>
      <Heading label="이 기기의 기록">심화 읽기 기록</Heading>
      <p className="reader-draft-note">
        메모는 현재 참가한 활동에서만 열려요. 공용 기기에서는 마친 뒤 메모를
        지워 주세요.
      </p>
      {s.noteNotice ? <p role="status">{s.noteNotice}</p> : null}
      {s.records.length ? (
        s.records.map((r, i) => (
          <details className="reader-record" key={`${r.id}:${i}`}>
            <summary>
              행복한 왕자 · {r.done ? "마침" : r.closed ? "중단" : "진행 중"}
            </summary>
            <p>첫 부탁: {r.first}</p>
            <p>
              두 번째 부탁: {r.initial} → {r.final}
            </p>
            {r.question ? <p>남은 질문: {r.question}</p> : null}
            {r.notes.map(([slot, n]) => (
              <section className="reader-personal-record" key={slot}>
                <h2>
                  {slot === "decision"
                    ? "판단할 때 남긴 대목"
                    : `${s.data?.reflection.find((p) => `reflection:${p.id}` === slot)?.text.split("?")[0] ?? ""}?`}
                </h2>
                {n.passage ? (
                  <blockquote>
                    {n.passage.blocks.map((b, i) => (
                      <div key={i}>
                        <p className="reader-source-label">{b.label}</p>
                        <p data-saved-block>{b.text}</p>
                      </div>
                    ))}
                  </blockquote>
                ) : null}
                <p>{n.memo}</p>
                {n.warning ? <p role="alert">{n.warning}</p> : null}
                <button
                  type="button"
                  className="story-button quiet"
                  data-reading-room="clear-record-note"
                  data-scope={r.scope}
                  data-slot={slot}
                  onClick={() => store.clearRecord(r.scope, slot)}
                >
                  이 대목·메모 지우기
                </button>
              </section>
            ))}
          </details>
        ))
      ) : (
        <p>아직 기록이 없어요.</p>
      )}
      <footer className="reader-turns">
        <a href="#records">다른 활동 기록</a>
        <button
          type="button"
          className="story-button primary"
          data-reading-room="download"
          onClick={store.download}
        >
          기록 내려받기
        </button>
      </footer>
      <div className="reader-device-cleanup">
        <button
          type="button"
          className="story-button primary"
          data-reading-room="clear-device-notes"
          onClick={store.clearDevice}
        >
          기기에 저장된 메모 지우기
        </button>
      </div>
    </>
  );
}
export function ReaderContent(props: Props) {
  const { state: s, store } = props,
    r = s.room;
  const label = (value: string, first = false) =>
    s.data?.decisions[first ? 0 : 1]?.options.find((o) => o.id === value)
      ?.label || "아직 고르지 않음";
  if (s.mode === "records" && s.ready) return <Records {...props} />;
  if (s.mode === "class" && r?.changed)
    return (
      <>
        <Heading label="심화 읽기">작품 자료가 바뀌었어요</Heading>
        <p>선생님에게 알려 주세요.</p>
      </>
    );
  if (s.mode === "class" && s.mismatch)
    return (
      <>
        <Heading label="심화 읽기">작품 판본을 확인해 주세요</Heading>
        <p>새로고침한 뒤에도 이 화면이면 선생님에게 알려 주세요.</p>
      </>
    );
  if (s.mode === "class" && r?.phase === "lobby") {
    const me = r.players.find((p) => p.id === r.me);
    return (
      <section className="reader-sheet">
        <Heading label={`${r.group}모둠 · 행복한 왕자`}>
          우리는 제비가 돼요
        </Heading>
        <div className="reader-body">
          {r.roster ? (
            <p>
              {r.players.length}명 · 기본 4명, 선생님이 정하면 3명도 시작해요
            </p>
          ) : null}
          <ul className="reader-members">
            {r.players.map((p) => (
              <li key={p.id}>
                {p.nickname}
                {p.id === r.me ? " · 나" : ""}
                <span>
                  {!p.connected ? "연결 끊김" : p.ready ? "준비됨" : "준비 전"}
                </span>
              </li>
            ))}
          </ul>
          <p>선생님이 시작하면 각자 읽어요.</p>
        </div>
        {s.writingEnabled ? (
          <p className="reader-draft-note">
            마칠 때 제출한 글은 선생님만 읽어요. 개인 메모와 쓰는 중인 글은
            보내지 않아요. 수업을 연 날부터 30일 보관해요.
          </p>
        ) : null}
        <footer className="reader-turns">
          <button
            type="button"
            className="story-button primary"
            data-reading-room="ready"
            data-ready={!me?.ready}
            disabled={Boolean(
              s.network?.busy || s.network?.pending || !s.network?.connected,
            )}
            onClick={store.ready}
          >
            {me?.ready ? "준비 취소" : "준비됐어요"}
          </button>
        </footer>
      </section>
    );
  }
  if (s.mode === "class" && r && (r.phase === "closed" || r.excluded)) {
    const stage = object(stageNames)[r.excludedAt];
    return (
      <section className="reader-sheet">
        <Heading label="행복한 왕자">
          {r.phase === "closed"
            ? r.ack.done
              ? "수업을 마쳤어요"
              : "수업이 끝났어요"
            : "이번 활동에서 빠졌어요"}
        </Heading>
        {r.phase === "closed" ? (
          <p>
            {r.ack.done
              ? "내 선택을 확인하거나 내려받을 수 있어요."
              : "여기까지 고른 행동을 남겼어요. 읽기 완료로 기록하지 않아요."}
          </p>
        ) : (
          <div className="reader-body">
            <p data-roster-excluded>
              연결이 끊긴 동안 선생님이 남은 친구들과 활동을 이어 가기로 했어요.
              ‘{typeof stage === "string" ? stage : ""}’ 단계에서 빠지기 전까지
              내가 고른 것은 그대로 남아 있어요. 내 자리에서 프로그램이 대신
              고른 것은 없어요.
            </p>
            <p>
              {r.readmittable
                ? "아직 같은 단계라면 선생님이 다시 넣어 줄 수 있어요. 선생님에게 돌아왔다고 알려 주세요."
                : "이번 활동에는 다시 들어갈 수 없어요. 친구들이 이어 가는 동안 내가 쓴 기록을 읽을 수 있어요."}
            </p>
          </div>
        )}
        <a className="story-button" href="#reading-records">
          내 읽기 기록
        </a>
        {r.phase === "closed" ? (
          <button
            type="button"
            className="story-button primary"
            data-reading-room="download"
            onClick={store.download}
          >
            기록 내려받기
          </button>
        ) : null}
        <Writing {...props} />
      </section>
    );
  }
  if (!s.ready)
    return (
      <>
        <Heading label="행복한 왕자">
          {s.error ? "책을 불러오지 못했어요" : "책을 펼치고 있어요"}
        </Heading>
        <div className="reader-body">
          {s.error ? (
            <>
              <p>연결을 확인하고 다시 열어 주세요.</p>
              <Button {...props} action="retry" style="primary">
                다시 열기
              </Button>
            </>
          ) : (
            <p role="status">잠시만 기다려 주세요.</p>
          )}
        </div>
      </>
    );
  if (
    s.mode === "class" &&
    r &&
    !s.review &&
    s.s.position === "reconsider" &&
    ["reading", "discuss"].includes(r.stage)
  )
    return (
      <section className="reader-sheet">
        <Heading label="두 번째 부탁 · 함께 이야기">
          {r.stage === "reading"
            ? "내 생각을 먼저 골랐어요"
            : "무엇을 보고 골랐나요?"}
        </Heading>
        <div className="reader-body">
          <div className="reader-discussion-choices">
            {r.firstChoices ? (
              r.firstChoices.map((p) => (
                <p key={p.id}>
                  <strong>
                    {p.nickname}
                    {p.id === r.me ? " · 나" : ""}
                  </strong>
                  <span>{label(p.action)}</span>
                </p>
              ))
            ) : (
              <p>{label(s.s.choices.initial)}</p>
            )}
          </div>
          {r.stage === "reading" ? (
            <Wait>내 선택은 아직 나만 볼 수 있어요. 친구들이 읽고 있어요.</Wait>
          ) : (
            <p className="reader-instruction">
              {s.refined
                ? s.improved
                  ? s.data?.decisions[1]?.discussion[0]
                  : "어느 장면 때문에 골랐는지, 한 사람씩 말해 보아요."
                : "고른 까닭을 나누고, 친구가 본 근거를 물어보아요."}
            </p>
          )}
          <div className="reader-reread">
            <Button {...props} action="reread" value="r02">
              제비의 사정
            </Button>
            <Button {...props} action="reread" value={`${s.s.choices.first}2`}>
              왕자의 부탁
            </Button>
          </div>
          {s.improved ? (
            <p className="reader-other-idea">
              다른 방법이 떠오르면 말하거나 적어 보아요.
            </p>
          ) : null}
          {s.refined ? (
            <div className="reader-discussion-tools">
              <Note {...props} slot="decision" />
              <Help {...props} kind="discussion" />
            </div>
          ) : null}
        </div>
        <footer className="reader-turns">
          {r.stage === "discuss" ? (
            r.ack.discussed ? (
              <Wait>이야기를 마쳤어요. 선생님이 다시 고르기를 열어요.</Wait>
            ) : (
              <Button {...props} action="next" style="primary">
                이야기를 마쳤어요
              </Button>
            )
          ) : null}
        </footer>
      </section>
    );
  if (s.mode === "class" && r?.stage === "compare" && s.comparison) {
    const c = s.comparison,
      g = c.group,
      path = g.paths[0];
    return (
      <section className="reader-sheet">
        <Heading label="함께 읽는 결과 · 가상 이야기">
          {g.paths.map((p) => p.nickname).join(" · ")}의 제비
        </Heading>
        <div className="reader-body reader-prose">
          <p className="reader-chosen">{label(path?.final ?? "")}</p>
          <details className="reader-choice-history">
            <summary>
              {g.paths.length > 1
                ? "각자의 선택 돌아보기"
                : "이 친구의 선택 돌아보기"}
            </summary>
            {g.paths.map((p, i) => (
              <p key={i}>
                <strong>{p.nickname}</strong>
                <br />첫 부탁: {label(p.first, true)}
                <br />두 번째 부탁: {label(p.initial)} → {label(p.final)}
              </p>
            ))}
          </details>
          {c.current?.blocks.map((b, i) => (
            <p key={i}>{b.text}</p>
          ))}
          {s.refined && c.part === c.parts.length - 1 ? (
            <details className="reader-dialogue-help">
              <summary>도움</summary>
              <p>
                {g.paths.length > 1
                  ? "같은 행동을 골랐는데 까닭도 같았니?"
                  : path?.final === "seek"
                    ? "젊은이의 문제가 해결됐다고 말할 수 있을까?"
                    : "이 결과에서 실제로 일어난 일은 무엇이니?"}
              </p>
            </details>
          ) : null}
        </div>
        <footer className="reader-turns">
          <button
            type="button"
            className="story-button quiet"
            data-reading-room="compare-previous"
            disabled={s.blocked || (c.index === 0 && c.part === 0)}
            onClick={() => {
              void store.action("compare-previous");
            }}
          >
            ← 이전
          </button>
          <span className="reader-folio">
            <small>
              {c.index + 1}/{c.total}
              {s.refined ? "가지 결과" : "명"}
            </small>
            {c.part + 1}/{c.parts.length}쪽
          </span>
          <button
            type="button"
            className="story-button quiet"
            data-reading-room="compare-next"
            disabled={s.blocked || c.last}
            onClick={() => {
              void store.action("compare-next");
            }}
          >
            다음 →
          </button>
        </footer>
        {r.ack.compared ? (
          <Wait>비교를 마쳤어요. 선생님이 원작을 열어요.</Wait>
        ) : c.last ? (
          <button
            type="button"
            className="story-button primary"
            data-reading-room="compare-done"
            disabled={s.blocked}
            onClick={() => {
              void store.action("compare-done");
            }}
          >
            함께 비교를 마쳤어요
          </button>
        ) : null}
      </section>
    );
  }
  return <Page {...props} />;
}
function ThoughtDialog({
  state: s,
  store,
  dialog,
}: Props & { dialog: HTMLDialogElement }) {
  const p = s.picker;
  useLayoutEffect(() => {
    if (p && !dialog.open) dialog.showModal();
    else if (!p && dialog.open) dialog.close();
  }, [Boolean(p), dialog]);
  useLayoutEffect(() => {
    const close = () => {
      if (!dialog.open) {
        dialog.returnValue = "";
        store.closeThought();
      }
    };
    dialog.addEventListener("close", close);
    return () => dialog.removeEventListener("close", close);
  }, [dialog, store]);
  if (!p) return null;
  const item = p.items[Number(p.selected)];
  return createPortal(
    <>
      <h2 id="reader-thought-title">수업에서 이어 볼 내 생각</h2>
      <p>
        이 기기에 남아 있는 같은 작품의 글이에요. 내가 쓴 기록인지 확인하고
        하나만 골라 주세요. 가져온 뒤 제출할 때 선생님께 전해져요.
      </p>
      <form method="dialog">
        <button autoFocus>가져오지 않고 닫기</button>
      </form>
      {p.unreadable ? (
        <p>읽을 수 없는 기록은 제외했어요. 원래 기록은 바꾸지 않았어요.</p>
      ) : null}
      {p.items.length ? (
        <form
          onCompositionStart={() => store.composition(true)}
          onCompositionEnd={() => store.composition(false)}
          onSubmit={(e) => {
            e.preventDefault();
            store.applyThought();
          }}
        >
          <label htmlFor="solo-thought-select">가져올 기록</label>
          <select
            id="solo-thought-select"
            name="thought"
            required
            value={p.selected}
            onChange={(e) => store.thoughtSelect(e.currentTarget.value)}
          >
            <option value="">기록 고르기</option>
            {p.items.map((v, i) => (
              <option key={i} value={i}>
                {v.roleName} · {v.label} · {v.attempt}번째 기록
              </option>
            ))}
          </select>
          <p className="small-note" data-solo-thought-context>
            {item && p.selected !== ""
              ? `${item.role === "prince-swallow" ? "같은 인물" : "다른 인물"}로 쓴 생각이에요. 혼자 하기에서 읽은 장면의 기록이에요. 지금 수업과 장면·진행이 다를 수 있어요. 이 글은 원작 인용이 아니라 내가 쓴 생각이에요.`
              : ""}
          </p>
          <label htmlFor="solo-thought-text">
            가져올 부분 · 필요한 만큼 고쳐도 좋아요.
          </label>
          <textarea
            id="solo-thought-text"
            name="excerpt"
            rows={5}
            required
            disabled={p.selected === ""}
            value={p.excerpt}
            onChange={(e) => store.thoughtExcerpt(e.currentTarget.value)}
          />
          <label>
            <input
              type="checkbox"
              name="myWriting"
              required
              checked={p.consent}
              onChange={(e) => store.thoughtConsent(e.currentTarget.checked)}
            />
            내가 쓴 기록임을 확인했어요.
          </label>
          <p>원래 혼자 하기 기록과 수업에서 쓰던 글은 지우지 않아요.</p>
          <p role="alert">{p.error}</p>
          <button type="submit" disabled={p.selected === ""}>
            쓰던 글 뒤에 가져오기
          </button>
        </form>
      ) : (
        <p>
          이 기기에 같은 작품으로 남긴 생각이 없어요. 가져오지 않고 지금 생각을
          써도 괜찮아요.
        </p>
      )}
    </>,
    dialog,
  );
}
export function Reader({
  store,
  utility,
  notice,
  dialog,
}: {
  store: DeepReadingStore;
  utility: HTMLElement;
  notice: HTMLElement;
  dialog: HTMLDialogElement;
}) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot),
    utilityRef = useCallback(
      (n: HTMLSpanElement | null) => {
        if (n && utility.parentNode !== n) n.append(utility);
      },
      [utility],
    ),
    noticeRef = useCallback(
      (n: HTMLDivElement | null) => {
        if (n && notice.parentNode !== n) n.append(notice);
      },
      [notice],
    );
  useLayoutEffect(() => {
    document
      .querySelector<HTMLElement>(state.focus.selector)
      ?.focus({ preventScroll: true });
  }, [state.focus]);
  useLayoutEffect(() => {
    store.start();
  }, [store]);
  const r = state.room;
  return (
    <>
      <nav className="chapter-nav" aria-label="이야기 이동">
        <a href="#solo">← 책장으로</a>
        <span className="reader-nav-title">행복한 왕자 · 읽기</span>
        <span className="book-utilities" ref={utilityRef} />
      </nav>
      <div className="book-status-slot" ref={noticeRef} />
      <div className="book-spread book-plain">
        <div className="book-copy">
          <Feedback state={state} store={store} />
          {state.warning ? <p role="alert">{state.warning}</p> : null}
          {state.mode === "class" && r?.paused && r.phase !== "closed" ? (
            <Wait>잠시 멈췄어요. 선생님이 다시 열어요.</Wait>
          ) : null}
          {state.mode === "class" && r?.absent.length && !r.excluded ? (
            <p className="small-note" role="status" data-roster-absent>
              {r.absent.map((p) => p.nickname).join("、")} 친구는 {r.absent.length === 1 ? `${typeof object(stageNames)[r.absent[0]?.stage ?? ''] === 'string' ? object(stageNames)[r.absent[0]?.stage ?? ''] : ''} 단계부터 ` : ''}이번 활동에
              함께하지 못했어요. 남은 {r.count}명이 이어 가요.
            </p>
          ) : null}
          <ReaderContent state={state} store={store} />
        </div>
      </div>
      <ThoughtDialog state={state} store={store} dialog={dialog} />
    </>
  );
}
