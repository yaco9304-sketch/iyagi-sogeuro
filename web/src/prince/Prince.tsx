import { InformationDialog } from "../components/InformationDialog.js";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { roleFrameFor } from "../../dist/role-briefing-view.js";
import { workReadingRoutes } from "../../dist/work-reading-route.js";
import {
  reflectionWritingHint,
  thoughtChanges,
} from "../../dist/reading-support.js";
import { workIntroductions } from "../../dist/work-introduction-data.js";
import { princeEntryReading } from "../../experiments/prince-entry-reading.js";
import {
  princeSourceQuotes,
  princeEvidenceLine,
} from "../../experiments/prince-reading-evidence.js";
import {
  sceneBeats,
  actionLabel,
  writingHelp,
  readingRelation,
  chosenMeaning,
} from "../../experiments/prince-preview-content.js";
import {
  firstRequestPresentation,
  rubyTrace,
  isImmersiveScene,
} from "../../experiments/prince-first-request.js";
import { retryPrinceSecondNight } from "../../experiments/prince-three-nights.js";
import { active, beat } from "./contracts.ts";
import type { Entry, PrinceState, Page, Action } from "./contracts.ts";
import type { PrinceStore, State, Modal } from "./store.ts";
import { array, object, text } from "../contracts/common.ts";
type Ready = Extract<State, { kind: "ready" }>;
type Props = { state: Ready; store: PrinceStore };
function Control({
  state,
  store,
  action,
  children,
  onClick,
  allow = false,
  disabled = false,
  hidden = false,
  type = "button",
  className,
  pressed,
}: {
  action?: string;
  children: ReactNode;
  onClick?(): void;
  allow?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  type?: "button" | "submit";
  className?: string;
  pressed?: boolean;
} & Props) {
  return (
    <button
      type={type}
      hidden={hidden}
      data-action={action}
      disabled={disabled || Boolean(state.pending && !allow)}
      className={className}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function SaveStatus({ state, store }: Props) {
  const p = state.pending;
  return (
    <p id="save-status" role="status">
      {p ? (
        <>
          <span>
            {p.reason === "conflict"
              ? "다른 탭에서 기록이 바뀌었어요. 이 창의 글을 내려받은 뒤 새로 열어 주세요."
              : "저장하지 못했어요. 이 창을 닫기 전에 다시 저장해 주세요."}
          </span>
          <Control
            state={state}
            store={store}
            allow
            action="download-unsaved"
            onClick={() => store.download()}
          >
            글 내려받기
          </Control>
          {p.reason !== "conflict" ? (
            <Control
              state={state}
              store={store}
              allow
              action="retry-save"
              onClick={() => {
                store.retrySave();
              }}
            >
              다시 저장
            </Control>
          ) : null}
        </>
      ) : (
        state.notice
      )}
    </p>
  );
}
function nativeAutofocus(element: HTMLElement | null) {
  if (element) element.autofocus = true;
}
function NativeDialog({
  kind,
  title,
  children,
  destructive = false,
  ...props
}: {
  kind: Modal;
  title: string;
  children: ReactNode;
  destructive?: boolean;
} & Props) {
  const ref = useRef<HTMLDialogElement>(null),
    alive = useRef(false);
  useLayoutEffect(() => {
    alive.current = true;
    const d = ref.current;
    const onNavigation = () => props.store.close(kind);
    if (kind === "synopsis")
      window.addEventListener("hashchange", onNavigation);
    if (d && !d.open) d.showModal();
    return () => {
      alive.current = false;
      if (kind === "synopsis")
        window.removeEventListener("hashchange", onNavigation);
      if (d?.open) d.close();
    };
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      id={
        kind === "records"
          ? "records-dialog"
          : kind === "delete"
            ? "delete-prince-records"
            : kind === "synopsis"
              ? "work-synopsis"
              : undefined
      }
      className={
        kind === "scene-detail"
          ? "scene-detail-dialog"
          : kind === "synopsis"
            ? "work-synopsis"
            : undefined
      }
      aria-labelledby={
        kind === "records" ? "records-title" : `prince-${kind}-title`
      }
      onClose={(e) => {
        if (alive.current && !e.currentTarget.open) props.store.close(kind);
      }}
    >
      <header>
        <h2
          id={kind === "records" ? "records-title" : `prince-${kind}-title`}
          tabIndex={-1}
          ref={destructive ? null : nativeAutofocus}
        >
          {title}
        </h2>
        <form method="dialog">
          <button type="submit">닫기</button>
        </form>
      </header>
      {props.state.modals.at(-1) === kind ? <SaveStatus {...props} /> : null}
      {children}
    </dialog>,
    document.body,
  );
}
function Trace({ entry, store }: { entry: Entry; store: PrinceStore }) {
  return (
    <ol className="trace">
      {store.trace(entry).map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ol>
  );
}
function Inventory({ s }: { s: PrinceState }) {
  return (
    <details className="inventory">
      <summary>
        내게 남은 보석 · 루비 {s.ruby}개, 사파이어 {s.eyes}개
      </summary>
      <p>
        {s.eyes > 0
          ? "나는 아직 도시를 볼 수 있다."
          : "나는 도시를 볼 수 없다. 제비가 들려주는 말을 듣는다."}
      </p>
      <ul>
        {s.deliveries.map((d) => (
          <li key={d.turnId}>
            {d.night}번째 밤 · {d.gem === "ruby" ? "루비" : "사파이어"} →{" "}
            {
              {
                seamstress: "어머니와 아이",
                writer: "청년",
                matchgirl: "성냥팔이 아이",
              }[d.recipient]
            }
          </li>
        ))}
      </ul>
    </details>
  );
}
function SourcePage({ page, children }: { page: Page; children?: ReactNode }) {
  return (
    <article className="source">
      <small>작품에서 · {page.kind.replace(/제작진\s*/g, "")}</small>
      <h2>{page.title}</h2>
      <p>{page.text}</p>
      {children}
    </article>
  );
}
function EntryPassage({
  page,
}: {
  page: (typeof princeEntryReading.pages)[number];
}) {
  return (
    <article className="source entry-passage">
      <small>{princeEntryReading.label}</small>
      <h2>{page.title}</h2>
      {page.paragraphs.map((t, i) => (
        <p key={i}>{t}</p>
      ))}
    </article>
  );
}
function EntrySource() {
  return (
    <details className="provenance">
      <summary>원작 출처와 생략한 부분</summary>
      <p>{princeEntryReading.source}</p>
      <p>{princeEntryReading.omissions}</p>
      <a href={princeEntryReading.url} target="_blank" rel="noopener">
        영문 원작 전체 읽기
      </a>
    </details>
  );
}
function RoleBoundary() {
  const f = object(roleFrameFor("prince-statue"));
  return (
    <div className="first-reading-role-boundary">
      <InformationDialog title="인물이 되어 시작할 때, 내가 아는 것은?" label="인물의 처지">
      <dl className="role-briefing-facts" data-role-briefing>
        {[
          ["known", "내가 아는 일"],
          ["purpose", "해 보고 싶은 일"],
          ["constraint", "걸리는 것"],
        ].map(([k, label]) => (
          <div key={k}>
            <dt>{label}</dt>
            <dd>{k ? text(f[k]) : ""}</dd>
          </div>
        ))}
      </dl>
      <p className="writing-help">원작에서 읽은 제비의 속마음은, 왕자가 직접 들은 말과 달라요.</p>
      </InformationDialog>
      <InformationDialog title="아직 모르는 것과 앞뒤 상황" label="장면의 상황">
        <p data-role-unknown>{text(f.unknown)}</p>
        <p className="small-note">
          체험을 시작하는 처지를 정리한 안내예요. 다른 말이나 행동을 선택해도
          괜찮아요.
        </p>
      </InformationDialog>
    </div>
  );
}
function EntryStage(props: Props) {
  const { state, store } = props,
    entry = active(state.bundle),
    first = entry.ui.entryReading,
    composing = useRef(false);
  if (!first) return null;
  const count = princeEntryReading.pages.length,
    page = princeEntryReading.pages[first.page];
  const previous =
    first.page > 0 ? (
      <Control
        {...props}
        action="entry-previous"
        onClick={() => store.changeEntry({ page: first.page - 1 })}
      >
        ← 앞 대목
      </Control>
    ) : null;
  return (
    <>
      <h1 tabIndex={-1}>
        {first.page < count ? "왕자를 만나기 전에" : "읽고 떠오른 생각"}
      </h1>
      <p className="entry-progress">
        {first.page < count
          ? `원작 대목 ${first.page + 1} / ${count}`
          : "이제 왕자의 자리에서 이야기를 시작해요."}
      </p>
      {page ? (
        <>
          <EntryPassage page={page} />
          <nav className="actions" aria-label="첫 읽기 이동">
            {previous}
            <Control
              {...props}
              action="entry-next"
              onClick={() => store.changeEntry({ page: first.page + 1 })}
            >
              {first.page < count - 1 ? "다음 대목 →" : "생각해 보기 →"}
            </Control>
          </nav>
        </>
      ) : (
        <form
          aria-label="체험 전 생각"
          onSubmit={(e) => {
            e.preventDefault();
            if (!composing.current && !state.pending)
              store.changeEntry({ entered: true });
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              (e.nativeEvent.isComposing || composing.current)
            )
              e.preventDefault();
          }}
        >
          <p id="entry-question">{princeEntryReading.question}</p>
          <RoleBoundary />
          <label htmlFor="entry-note">
            지금 떠오른 생각 · 쓰지 않아도 괜찮아요.
          </label>
          <textarea
            id="entry-note"
            name="initial-thought"
            maxLength={2000}
            value={
              active(state.pending?.bundle ?? state.bundle).ui.entryReading
                ?.note ?? first.note
            }
            aria-describedby="entry-question entry-save-help"
            onChange={(e) => store.changeEntry({ note: e.currentTarget.value })}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onBlur={() => {
              composing.current = false;
            }}
          />
          <p className="writing-help" id="entry-save-help">
            이 기기에만 저장돼요. 체험 뒤에 다시 볼 수 있어요.
          </p>
          <nav className="actions" aria-label="첫 읽기 이동">
            {previous}
            <Control {...props} type="submit" action="entry-start">
              왕자가 되어 시작하기
            </Control>
          </nav>
        </form>
      )}
      <EntrySource />
    </>
  );
}
function Conversation(props: Props) {
  const { state, store } = props,
    m = store.model(),
    { entry, s, index, beats, view, departed, art: a } = m,
    composing = useRef(false),
    trace = rubyTrace(s),
    transmitted =
      s.phase === "delivery_pending"
        ? { action: "D", authored: s.draft }
        : s.phase === "withdraw_response"
          ? s.history.at(-1)
          : null;
  const label = (action: Action) =>
    action === "finish_request"
      ? s.phase === "n1_reply"
        ? "부탁을 거두기"
        : s.phase === "n1_context" && entry.ui.firstRequestPresentation === 3
          ? "지금은 부탁하지 않기"
          : "부탁을 그만하고 작별하기"
      : s.phase === "n1_context" && action === "request"
        ? "루비를 전해 달라고 부탁하기"
        : s.night === 1 &&
            s.phase === "delivery_pending" &&
            action === "continue"
          ? "루비를 보내고 제비 기다리기"
          : text(actionLabel(action, s, entry.record.edition));
  const image = a
      ? `${store.production ? "../" : "/"}assets/scenes/${a.file}`
      : store.scene,
    srcAlt =
      a?.alt ||
      (["window", "away"].includes(view?.scene ?? "")
        ? "제비가 보이지 않는 도시 지붕 부분을 확대한 삽화"
        : "높은 받침대에서 바라보는 밤의 도시와 곁의 제비"),
    draft = active(state.pending?.bundle ?? state.bundle).record.state.draft;
  const nav = (
    <div className="actions" key={`${s.phase}:${index}`}>
      {index > 0 ? (
        <Control
          {...props}
          action="previous-beat"
          onClick={() => store.changeUi({ beat: index - 1 })}
        >
          {s.phase === "n1_context"
            ? index === 1
              ? "처음 장면으로"
              : "창문 다시 보기"
            : "앞의 말"}
        </Control>
      ) : null}
      {index < beats.length - 1 ? (
        <>
          <Control
            {...props}
            action="next-beat"
            onClick={() => store.changeUi({ beat: index + 1 })}
          >
            {view?.next || "이어서 듣기"}
          </Control>
          {s.phase === "n1_context" && index === 0 ? (
            <Control
              {...props}
              action="look-swallow"
              onClick={() => store.changeUi({ beat: beats.length - 1 })}
            >
              곁의 제비에게 말 걸기
            </Control>
          ) : null}
        </>
      ) : (
        m.actions.map((a) => (
          <Control
            {...props}
            key={a}
            action={a}
            type={
              s.phase === "utterance_preview" && a === "confirm"
                ? "submit"
                : "button"
            }
            {...(s.phase === "utterance_preview" && a === "confirm"
              ? {}
              : {
                  onClick: () =>
                    store.command(
                      a,
                      undefined,
                      s.phase === "utterance_preview" ? undefined : s.revision,
                    ),
                })}
          >
            {label(a)}
          </Control>
        ))
      )}
    </div>
  );
  const speech = (
    <>
      {view?.note ? <p className="scene-note">{view.note}</p> : null}
      {s.night === 1 &&
      s.phase === "acceptance" &&
      entry.ui.firstRequestPresentation === 2 &&
      index === 0 ? (
        <p className="my-request">
          내가 한 부탁: {firstRequestPresentation.context[2]?.text}
        </p>
      ) : null}
      {s.phase === "acceptance" &&
      s.night === 1 &&
      entry.ui.firstRequestPresentation === 3 ? (
        <p className="my-request">
          내가 한 부탁: 하룻밤만 머물며 내 심부름을 해 주겠니?
        </p>
      ) : null}
      {s.phase === "n1_reply" ? (
        <p className="my-request">내가 한 부탁: 루비를 저 집에 가져다주겠니?</p>
      ) : null}
      <p className="speaker">
        {view?.speaker ||
          (["utterance_preview", "n3_request"].includes(s.phase)
            ? "이렇게 말할까?"
            : { 나: "내가 보고 느낀 것", "나의 말": "내가 한 말" }[
                m.beat.speaker
              ] || m.beat.speaker)}
      </p>
      <p className="utterance">{view?.text || m.beat.text}</p>
      {s.night === 1 &&
      s.phase === "acceptance" &&
      entry.ui.firstRequestPresentation === undefined
        ? (() => {
            const p = state.data.manuscript.entries
              .find((i) => i.id === "n1_context")
              ?.beats?.find((b) => b.speaker === "나의 말");
            return p ? (
              <details className="my-request">
                <summary>내가 한 부탁</summary>
                <p>{p.text}</p>
              </details>
            ) : null;
          })()
        : null}
      {transmitted?.authored?.trim() ? (
        <p className="my-words">{`내가 쓴 말: ${transmitted.authored}\n이야기에 전한 뜻: ${chosenMeaning(transmitted)}`}</p>
      ) : null}
      {entry.ui.firstRequestPresentation === 3 && s.phase === "n1_context" ? (
        <div className="observations" role="group" aria-label="내가 살펴볼 곳">
          {[
            ["window", "저 창문 살피기"],
            ["ruby", "내가 할 수 있는 일 살피기"],
          ].map(([look, label]) => (
            <Control
              {...props}
              key={look}
              action={"look-" + look}
              pressed={entry.ui.firstLook === look}
              onClick={() => {
                if (look)
                  store.changeUi({
                    firstLook: entry.ui.firstLook === look ? "swallow" : look,
                  });
              }}
            >
              {label}
            </Control>
          ))}
        </div>
      ) : null}
      {s.phase === "utterance_preview" && index === beats.length - 1 ? (
        <>
          <label htmlFor="utterance-draft">
            내가 쓸 말 · 쓰지 않아도 괜찮아요.
          </label>
          <p className="writing-help" id="utterance-help">
            {writingHelp(entry.record.edition)}
          </p>
          <textarea
            id="utterance-draft"
            name="utterance"
            maxLength={2000}
            value={draft}
            aria-describedby="utterance-help"
            onChange={(e) => store.command("write", e.currentTarget.value)}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onBlur={() => {
              composing.current = false;
            }}
          />
          <p className="chosen-meaning">
            내가 고른 뜻: 보석을 부탁하거나, 부탁을 거둘 수 있어요.
          </p>
        </>
      ) : null}
      {nav}
    </>
  );
  return (
    <>
      <div className="scene-heading">
        <span>{s.night}번째 밤 · 나, 왕자</span>
        <Inventory s={s} />
      </div>
      <figure
        className={`scene${s.eyes === 0 || (departed && !a) ? " listening" : ""}${a ? " observation" : ""}`}
        data-view={view?.scene || "swallow"}
      >
        {departed && !a ? (
          <p>제비가 시야에서 멀어진다.</p>
        ) : s.eyes > 0 ? (
          a ? (
            <div className="observation-frame">
              <img src={image} alt={srcAlt} />
            </div>
          ) : ["window", "away"].includes(view?.scene ?? "") ? (
            <div className="city-crop">
              <img src={image} alt={srcAlt} />
              {view?.scene === "window" ? (
                <span className="window-anchor">
                  <span className="window-cue">어머니와 아이가 있는 집</span>
                </span>
              ) : null}
            </div>
          ) : (
            <img src={image} alt={srcAlt} />
          )
        ) : (
          <p>{"이제 도시를 볼 수 없다.\n곁에 있는 제비의 말을 듣는다."}</p>
        )}
        {s.eyes > 0 && (!departed || a) ? (
          <figcaption
            className="ruby-trace"
            data-ruby={trace.present ? "present" : "sent"}
          >
            <span className="ruby-mark" aria-hidden="true" />
            <span>{trace.text}</span>
            {a ? (
              <Control
                {...props}
                action="scene-detail"
                className="scene-detail"
                onClick={() => store.open("scene-detail")}
              >
                그림 자세히 보기
              </Control>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
      <section className="speech" aria-label="지금 오가는 말" tabIndex={-1}>
        {s.phase === "utterance_preview" ? (
          <form
            aria-label="내가 쓸 말과 행동"
            onSubmit={(e) => {
              e.preventDefault();
              if (!composing.current) store.command("confirm");
            }}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.nativeEvent.isComposing || composing.current)
              )
                e.preventDefault();
            }}
          >
            {speech}
          </form>
        ) : (
          speech
        )}
      </section>
      <div className="provenance">
        <small>
          작품에서 출발한 가상 체험 · 원작의 다음 대목은 체험 뒤에 함께 읽어요.
        </small>
        {store.initial() ? (
          <Control
            {...props}
            action="entry-passages"
            onClick={() => store.open("entry-passages")}
          >
            처음 읽은 대목
          </Control>
        ) : null}
      </div>
    </>
  );
}
function RecordTools({ entry, ...props }: { entry?: Entry } & Props) {
  return (
    <section className="record-tools" data-record-tools>
      <p>
        이 기기에 저장돼요. 같은 기기를 쓰는 다른 사람도 이 기록을 열 수 있어요.
      </p>
      <div className="actions">
        <Control
          {...props}
          allow
          action="download-records"
          onClick={() => props.store.download(entry?.record.id)}
        >
          {entry ? "이 체험 글 내려받기" : "모든 체험 글 내려받기"}
        </Control>
        <Control
          {...props}
          allow
          action="delete-records"
          onClick={() => props.store.open("delete")}
        >
          세 밤 기록 모두 지우기
        </Control>
      </div>
    </section>
  );
}
function ReadingStage(props: Props) {
  const { store, state } = props,
    m = store.readingModel(),
    { entry, page, parent, comparison } = m,
    initial = store.initial(entry),
    marked = princeEvidenceLine(entry.ui.evidenceMark),
    thought = Object.entries(thoughtChanges).find(
      ([k]) => k === entry.ui.thoughtChange,
    )?.[1];
  return (
    <>
      <div className="scene-heading" tabIndex={-1}>
        <h1>내 말 뒤에 다시 읽는 작품</h1>
        <Control
          {...props}
          action="contents"
          onClick={() => store.open("contents")}
        >
          다른 대목
        </Control>
      </div>
      <p className="reading-question">{m.question}</p>
      {comparison ? (
        <Control
          {...props}
          action="compare-replay"
          onClick={() => store.open("compare")}
        >
          두 번째 밤의 두 선택 비교하기
        </Control>
      ) : null}
      {initial?.entered ? (
        <details className="initial-thought">
          <summary>체험 전에 남긴 생각</summary>
          <p className="my-words">
            {initial.note || "글로 남긴 생각은 없어요."}
          </p>
        </details>
      ) : null}
      {!entry.ui.completed ? (
        <div className="actions reading-action">
          <Control
            {...props}
            action="reflection"
            onClick={() => store.open("writing")}
          >
            {entry.ui.reflection
              ? "쓰던 생각 이어 쓰기"
              : "작품을 보며 내 생각 쓰기"}
          </Control>
        </div>
      ) : null}
      <div className="reading-layout">
        <article className="source">
          <p className="relation">{readingRelation(page, entry.record)}</p>
          <small>작품에서 · {page.kind.replace(/제작진\s*/g, "")}</small>
          <h2>{page.title}</h2>
          <p>{page.text}</p>
          <nav className="actions">
            {entry.ui.page > 0 ? (
              <Control
                {...props}
                action="previous-page"
                onClick={() => store.changeUi({ page: entry.ui.page - 1 })}
              >
                ← {state.data.reading.pages[entry.ui.page - 1]?.title}
              </Control>
            ) : null}
            {entry.ui.page < state.data.reading.pages.length - 1 ? (
              <Control
                {...props}
                action="next-page"
                onClick={() => store.changeUi({ page: entry.ui.page + 1 })}
              >
                {state.data.reading.pages[entry.ui.page + 1]?.title} →
              </Control>
            ) : null}
          </nav>
        </article>
        <aside className="own">
          <h2>내 체험</h2>
          <p className="my-words">{m.own}</p>
          <Trace entry={entry} store={store} />
          <Inventory s={entry.record.state} />
        </aside>
      </div>
      {entry.ui.completed ? (
        <section className="result">
          <h2>내가 남긴 생각</h2>
          <p>{entry.ui.reflection || "글 대신 말로 생각을 나누었어요."}</p>
          {entry.ui.evidence !== null ? (
            <p>
              함께 읽은 대목:{" "}
              {state.data.reading.pages[entry.ui.evidence]?.title}
            </p>
          ) : null}
          {marked ? (
            <p>
              {marked.label}에서 짚은 말: “{marked.text}”
            </p>
          ) : null}
          {thought ? <p>읽고 난 내 생각: {thought}</p> : null}
          {retryPrinceSecondNight(entry.record) ? (
            <Control {...props} action="retry-night" onClick={store.retryNight}>
              두 번째 밤에서 다르게 말해 보기
            </Control>
          ) : null}
          {parent ? (
            <>
              <h2>다시 말하기 전의 내 체험</h2>
              <Trace entry={parent} store={store} />
              <p>{parent.ui.reflection}</p>
            </>
          ) : null}
          {store.production ? (
            <a href="../index.html#character-experience:happy-prince-v1/prince-swallow">
              제비의 자리에서 체험하기
            </a>
          ) : null}
          <RecordTools {...props} entry={entry} />
        </section>
      ) : null}
      <details className="provenance">
        <summary>원작과 출처</summary>
        <p>{state.data.reading.omissions}</p>
        <p>
          Oscar Wilde, The Happy Prince. Project Gutenberg #902. 체험은 원작에
          없는 선택·반응을 포함하며 참고 문헌이 사건 자체를 입증하지는 않습니다.
        </p>
        <details>
          <summary>제작·이미지 참고(교사용)</summary>
          <p>
            장면은 기존 AI 생성 적용본을 재사용했습니다. 창문의 표지는 위치를
            짚는 연출이며 방 안을 그린 새 삽화는 아닙니다.
          </p>
          <p>
            첫 부탁은 원작의 모자 설명·루비 부탁·이집트 답변·재부탁·수락을
            간추렸습니다. 제비가 골무 옆에 루비를 놓고 부채질한 일을 왕자에게
            보고하는 구체 대사는 원작 행동을 대사로 각색한 것입니다. 원작에
            그대로 실린 대사가 아닙니다.
          </p>
        </details>
        <a
          href="https://www.gutenberg.org/files/902/902-h/902-h.htm"
          target="_blank"
          rel="noopener"
        >
          영어 원작 전체 보기 · 새 탭
        </a>
      </details>
    </>
  );
}
function Writing(props: Props) {
  const { store, state } = props,
    m = store.readingModel(),
    u = active(state.pending?.bundle ?? state.bundle).ui,
    { page, entry } = m,
    initial = store.initial(),
    line = princeEvidenceLine(u.evidenceMark),
    quoteControls = princeSourceQuotes(entry.ui.page),
    composing = useRef(false);
  return (
    <NativeDialog {...props} kind="writing" title="작품을 보며 내 생각 쓰기">
      <div className="reading-layout">
        <SourcePage page={page}>
          {quoteControls.length ? (
            <details className="evidence-quotes">
              <summary>대사에서 근거 짚기</summary>
              <p>다른 말을 짚으면 앞서 짚은 말이 바뀌어요.</p>
              {quoteControls.map((q) => (
                <Control
                  {...props}
                  key={q.quote}
                  action="mark-evidence"
                  pressed={
                    line?.page === entry.ui.page && line?.quote === q.quote
                  }
                  onClick={() =>
                    store.changeUi(
                      {
                        evidence: entry.ui.page,
                        evidenceMark: { page: entry.ui.page, quote: q.quote },
                      },
                      false,
                    )
                  }
                >
                  “{q.text}” 짚기
                </Control>
              ))}
            </details>
          ) : null}
          <nav className="actions" aria-label="글을 쓰며 원작 쪽 넘기기">
            {[
              [-1, "← 앞쪽", "writing-previous"],
              [1, "뒤쪽 →", "writing-next"],
            ].map(([delta, label, action]) => {
              const n = entry.ui.page + Number(delta);
              return (
                <Control
                  {...props}
                  key={String(action)}
                  action={String(action)}
                  disabled={n < 0 || n >= state.data.reading.pages.length}
                  onClick={() => store.changeUi({ page: n }, false)}
                >
                  {label}
                </Control>
              );
            })}
          </nav>
        </SourcePage>
        <section>
          <p className="writing-question" id="reflection-writing-focus">
            {m.question}
          </p>
          <p className="draft-note" id="reflection-writing-hint">
            {reflectionWritingHint(Boolean(initial?.entered))}
          </p>
          {initial?.entered ? (
            <details className="initial-thought">
              <summary>체험 전에 남긴 내 생각</summary>
              <p>{initial.note || "처음 생각은 글로 남기지 않았어요."}</p>
            </details>
          ) : null}
          {m.own ? <p className="my-words">{m.own}</p> : null}
          <label className="evidence">
            <input
              type="checkbox"
              checked={u.evidence === entry.ui.page}
              onChange={(e) =>
                store.changeUi(
                  {
                    evidence: e.currentTarget.checked ? entry.ui.page : null,
                    evidenceMark: null,
                  },
                  false,
                )
              }
            />
            이 대목을 근거로 남기기
          </label>
          <p className="my-words" data-selected-evidence role="status">
            {line
              ? `${line.label} · ${line.title} · “${line.text}”`
              : u.evidence !== null
                ? `근거로 고른 대목: ${state.data.reading.pages[u.evidence]?.title} · ${state.data.reading.pages[u.evidence]?.kind}`
                : "아직 짚은 말이 없어요. 표시하지 않고 말로 이야기해도 좋아요."}
          </p>
          <Control
            {...props}
            action="clear-evidence-mark"
            hidden={!line}
            onClick={() => store.changeUi({ evidenceMark: null }, false)}
          >
            짚은 말 지우기
          </Control>
          <label htmlFor="reflection-draft">
            내 느낌과 그 까닭 · 말로 나누어도 좋아요.
          </label>
          <textarea
            id="reflection-draft"
            name="reflection"
            maxLength={2000}
            value={u.reflection}
            aria-describedby="reflection-writing-focus reflection-writing-hint"
            onChange={(e) =>
              store.changeUi({ reflection: e.currentTarget.value }, false)
            }
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onBlur={() => {
              composing.current = false;
            }}
          />
          <fieldset data-thought-change>
            <legend>원작을 읽고 난 내 생각 · 선택</legend>
            {Object.entries(thoughtChanges).map(([value, label]) => (
              <label className="evidence" key={value}>
                <input
                  type="radio"
                  name="prince-thought-change"
                  value={value}
                  checked={u.thoughtChange === value}
                  onChange={() =>
                    store.changeUi({ thoughtChange: value }, false)
                  }
                />
                {label}
              </label>
            ))}
            <Control
              {...props}
              action="clear-thought-change"
              onClick={() => store.changeUi({ thoughtChange: "" }, false)}
            >
              선택 지우기
            </Control>
          </fieldset>
          <Control
            {...props}
            action="finish"
            onClick={() => {
              if (!composing.current && store.changeUi({ completed: true }))
                store.close("writing");
            }}
          >
            생각 남기고 마치기
          </Control>
        </section>
      </div>
    </NativeDialog>
  );
}
function ReadingRoute() {
  const r = workReadingRoutes["happy-prince-v1"];
  return (
    <details className="work-reading-route">
      <summary>책으로 더 읽고 싶다면</summary>
      <p>
        이 앱에서는 전체 줄거리와 고른 대목을 읽어요. 작품 전문을 모두 싣지는
        않았어요.
      </p>
      <p>{r.next}</p>
      <p>
        학교나 도서관에서 <strong>{r.book}</strong>을 찾아보세요. {r.bookNote}
      </p>
      <details>
        <summary>앱이 참고한 원문 자료</summary>
        <p>{r.sourceNote}</p>
        <a href={r.url} target="_blank" rel="noopener noreferrer">
          {r.sourceLabel} 보기 · 새 탭
        </a>
        <p>
          인터넷 연결이 필요해요. 자료를 열었다고 독서를 마친 것으로 기록하지
          않아요.
        </p>
      </details>
    </details>
  );
}
function ModalBody({ kind, ...props }: { kind: Modal } & Props) {
  const { store, state } = props,
    entry = active(state.bundle);
  if (kind === "writing") return <Writing {...props} />;
  if (kind === "records")
    return (
      <NativeDialog {...props} kind={kind} title="내 체험">
        <div id="records-list">
          {state.cleared ? (
            <p>남아 있는 세 밤 기록이 없어요.</p>
          ) : (
            <>
              {state.bundle.attempts.map((e, i) => (
                <Control
                  {...props}
                  key={e.record.id}
                  action={"record-" + i}
                  onClick={() => store.selectRecord(e.record.id)}
                >
                  {i + 1}번째 체험 ·{" "}
                  {e.ui.entryReading && !e.ui.entryReading.entered
                    ? "체험 전 원작 읽는 중"
                    : e.ui.completed
                      ? "생각 남김"
                      : e.record.state.phase === "reading"
                        ? "작품 읽는 중"
                        : `${e.record.state.night}번째 밤`}
                </Control>
              ))}
              <RecordTools {...props} />
            </>
          )}
          <Control {...props} action="new" onClick={store.startNew}>
            처음부터 새 체험
          </Control>
        </div>
      </NativeDialog>
    );
  if (kind === "delete")
    return (
      <NativeDialog
        {...props}
        kind={kind}
        title="세 밤 기록을 이 기기에서 모두 지울까요?"
        destructive
      >
        <p>
          이 기기에 남긴 왕자의 세 밤 대사와 생각을 모두 지워요. 지우면 되돌릴
          수 없어요. 다른 인물의 기록은 그대로 남아요.
          {store.hasOldPrince()
            ? " 예전에 한 왕자 체험은 전체 기록에서 따로 지울 수 있어요."
            : ""}
        </p>
        <p role="status">{state.deleteError}</p>
        <div className="actions">
          <button
            type="button"
            ref={nativeAutofocus}
            data-action="cancel-delete"
            onClick={() => store.close("delete")}
          >
            취소
          </button>
          <Control
            {...props}
            allow
            action="confirm-delete"
            onClick={store.deleteRecords}
          >
            모든 세 밤 기록 지우기
          </Control>
        </div>
      </NativeDialog>
    );
  if (kind === "entry-passages") {
    const first = store.initial();
    return (
      <NativeDialog {...props} kind={kind} title="처음 읽은 대목">
        {princeEntryReading.pages.map((p, i) => (
          <EntryPassage key={i} page={p} />
        ))}
        {first?.note ? (
          <>
            <h3>체험 전에 남긴 생각</h3>
            <p className="my-words">{first.note}</p>
          </>
        ) : null}
        <EntrySource />
      </NativeDialog>
    );
  }
  if (kind === "contents")
    return (
      <NativeDialog {...props} kind={kind} title="작품 대목 고르기">
        <nav className="contents">
          {state.data.reading.pages.map((p, i) => (
            <Control
              {...props}
              key={p.id}
              action={"page-" + i}
              onClick={() => {
                if (store.changeUi({ page: i })) store.close(kind);
              }}
            >
              {p.title}
            </Control>
          ))}
        </nav>
        <ReadingRoute />
      </NativeDialog>
    );
  if (kind === "compare") {
    const m = store.readingModel(),
      c = m.comparison;
    if (!c) return null;
    const source = state.data.reading.pages.find(
      (p) => p.id === "second-night",
    );
    return (
      <NativeDialog {...props} kind={kind} title="두 번째 밤의 두 선택">
        <p>
          같은 출발 상황 · 루비 {c.start.ruby}개, 눈의 사파이어 {c.start.eyes}
          개. 첫날의 루비는 어머니와 아이에게 보냈고, 내 발은 받침대에 붙어
          있어요.
        </p>
        <div className="reading-layout">
          {[
            { label: "앞선 체험", path: c.before },
            { label: "다시 한 체험", path: c.after },
          ].map(({ label, path }) => (
            <section className="own" key={label}>
              <h3>{label}</h3>
              <p>내가 고른 뜻: {chosenMeaning(path.turn)}</p>
              {path.turn.authored ? (
                <p className="my-words">내가 쓴 말: {path.turn.authored}</p>
              ) : null}
              <p>
                그 선택 뒤 · 루비 {path.result.ruby}개, 눈의 사파이어{" "}
                {path.result.eyes}개
              </p>
              <p>
                {path.result.deliveries.find((d) => d.night === 2)
                  ? "청년에게 사파이어를 보냈어요."
                  : "이번 선택에서는 청년에게 보석을 보내지 않았어요."}
              </p>
              <details>
                <summary>이 선택에 이어진 반응</summary>
                {array(
                  sceneBeats(state.data.manuscript, path.result),
                  beat,
                ).map((b, i) => (
                  <p key={i}>
                    {b.speaker}: {b.text}
                  </p>
                ))}
              </details>
            </section>
          ))}
        </div>
        <p className="replay-unchanged">
          두 선택 뒤에도 나는 받침대에 붙어 있어 직접 갈 수 없어요.
        </p>
        <p>
          {c.sameAction
            ? "같은 뜻을 골랐어요. 직접 쓴 말이나 그 까닭은 달랐나요?"
            : "부탁을 바꾸니 무엇이 달라지고, 무엇은 그대로 남았나요?"}
        </p>
        {source ? <SourcePage page={source} /> : null}
        <p className="provenance">
          두 번째 밤의 선택 직후를 비교해요. 그 뒤에 한 선택까지 한 번에 바꾼
          효과로 보지는 않아요.
        </p>
      </NativeDialog>
    );
  }
  if (kind === "scene-detail") {
    const m = store.model(),
      a = m.art;
    if (!a) return null;
    const [x = 0, y = 0, w = 1, h = 1] = a.detail;
    return (
      <NativeDialog {...props} kind={kind} title="그림 자세히 보기">
        <p>{a.detailLabel}</p>
        <figure
          className="observation-closeup"
          style={{ aspectRatio: String((1672 * w) / (941 * h)) }}
        >
          <img
            src={`${store.production ? "../" : "/"}assets/scenes/${a.file}`}
            alt={a.alt}
            style={{
              width: `${100 / w}%`,
              height: `${100 / h}%`,
              left: `${(-100 * x) / w}%`,
              top: `${(-100 * y) / h}%`,
            }}
          />
        </figure>
      </NativeDialog>
    );
  }
  if (kind === "synopsis") {
    const work = workIntroductions["happy-prince-v1"];
    return (
      <NativeDialog {...props} kind={kind} title={work.title + " · 줄거리"}>
        <article>
          <p>줄거리는 체험을 마친 뒤 읽어도 좋아요.</p>
          <p className="synopsis-scope">{work.scope}</p>
          {work.parts.map((part, i) => (
            <section key={i}>
              <h3>{part.title}</h3>
              <p>{part.text}</p>
            </section>
          ))}
          <footer>
            <p>원작 요약</p>
            <p>{work.source}</p>
            <ReadingRoute />
          </footer>
        </article>
      </NativeDialog>
    );
  }
  const exhaustive: never = kind;
  return exhaustive;
}
function Header({
  store,
  disabled,
}: {
  store: PrinceStore;
  disabled: boolean;
}) {
  return (
    <header className="top">
      <span>행복한 왕자 · 세 밤</span>
      {store.production ? (
        <>
          <a href="../index.html#solo">책장으로</a>
          <a href="../index.html#records">전체 기록</a>
        </>
      ) : (
        <small>내부 검토용 · 본편 미적용</small>
      )}
      <div className="reference-tools">
        <button
          id="synopsis"
          type="button"
          disabled={store.getSnapshot().kind !== "ready"}
          aria-haspopup="dialog"
          onClick={() => store.open("synopsis")}
        >
          줄거리 읽기
        </button>
        <button
          id="records"
          type="button"
          disabled={disabled}
          onClick={() => store.open("records")}
        >
          내 체험
        </button>
      </div>
    </header>
  );
}
export function Prince({ store }: { store: PrinceStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot),
    stage = useRef<HTMLElement>(null),
    focus = state.kind === "ready" ? state.focus : 0;
  useLayoutEffect(() => {
    if (state.kind !== "ready" || state.modals.length) return;
    const entry = active(state.bundle);
    const selector = state.cleared
      ? "[data-action=new]"
      : entry.ui.entryReading && !entry.ui.entryReading.entered
        ? "h1"
        : entry.record.state.phase === "reading"
          ? ".scene-heading"
          : ".speech";
    const node = stage.current?.querySelector<HTMLElement>(selector);
    node?.focus({ preventScroll: true });
    const page = stage.current?.closest<HTMLElement>(".prince-page");
    if (page) page.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [focus, store]);
  if (state.kind === "loading")
    return (
      <div className={store.production ? "prince-page" : undefined}>
        <Header store={store} disabled />
        <main id="stage">
          <h1>이야기를 준비하고 있어요</h1>
        </main>
      </div>
    );
  if (state.kind === "error")
    return (
      <div className={store.production ? "prince-page" : undefined}>
        <Header store={store} disabled />
        <main id="stage">
          <p id="save-status" role="status">
            {state.message}
          </p>
        </main>
      </div>
    );
  const e = active(state.bundle),
    first = e.ui.entryReading && !e.ui.entryReading.entered,
    isReading = e.record.state.phase === "reading",
    immersive =
      !first &&
      !isReading &&
      !state.cleared &&
      isImmersiveScene(e.record.state);
  return (
    <>
      <div className={store.production ? "prince-page" : undefined}>
        <Header store={store} disabled={Boolean(state.pending)} />
        {!state.modals.length ? (
          <SaveStatus state={state} store={store} />
        ) : null}
        <main
          ref={stage}
          id="stage"
          data-phase={
            state.cleared
              ? undefined
              : first
                ? "entry_reading"
                : e.record.state.phase
          }
          className={`${immersive ? "scene-stage " : ""}${!first && !isReading && !state.cleared && store.model().art ? "observation-stage" : ""}`}
        >
          {state.cleared ? (
            <>
              <h1>이 기기에 남은 세 밤 기록이 없어요.</h1>
              <Control
                state={state}
                store={store}
                action="new"
                onClick={store.startNew}
              >
                처음부터 새 체험
              </Control>
            </>
          ) : first ? (
            <EntryStage state={state} store={store} />
          ) : isReading ? (
            <ReadingStage state={state} store={store} />
          ) : (
            <Conversation state={state} store={store} />
          )}
        </main>
      </div>
      {state.modals.map((kind) => (
        <ModalBody key={kind} kind={kind} state={state} store={store} />
      ))}
    </>
  );
}
