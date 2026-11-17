import {
  useCallback,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import type { ArchiveState, ArchiveStore } from "./store.ts";
type Props = { state: ArchiveState; store: ArchiveStore };
type Passage = ArchiveState["a"]["passages"][number];
function Button({
  action,
  children,
  onClick,
  disabled = false,
  quiet = false,
}: {
  action: string;
  children: ReactNode;
  onClick(): void;
  disabled?: boolean;
  quiet?: boolean;
}) {
  return (
    <button
      type="button"
      className={`story-button ${quiet ? "quiet" : "primary"}`}
      data-action={action}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function Heading({
  eyebrow,
  children,
}: {
  eyebrow: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className="chapter-header">
      <p className="chapter-eyebrow">{eyebrow}</p>
      <h1 id="chapter-title" tabIndex={-1}>
        {children}
      </h1>
    </header>
  );
}
function SourceDetails({ state, p }: { state: ArchiveState; p: Passage }) {
  const s = state.a.source;
  return (
    <details className="source-details">
      <summary>출처</summary>
      <p>
        {s?.title} · {s?.edition}
      </p>
      <p>{p.location}</p>
      <p>{s?.license}</p>
      <a href={s?.url} target="_blank" rel="noopener noreferrer">
        원본 자료 열기
      </a>
    </details>
  );
}
function Original({
  state,
  p,
  original = false,
}: {
  state: ArchiveState;
  p: Passage;
  original?: boolean;
}) {
  return (
    <section
      className={original ? "original-passage" : "interpretation-passage"}
    >
      <h2>{original ? "원작 대목" : `원작 · ${p.label}`}</h2>
      {original ? (
        <>
          <p className="small-note">원작 · {p.label}</p>
          <p className="comparison-source">
            출처 ·{" "}
            <a
              href={state.a.source?.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {state.a.source?.title}
            </a>
          </p>
        </>
      ) : null}
      <p className="source-text">{p.reading}</p>
      <SourceDetails state={state} p={p} />
    </section>
  );
}
function EventPage({ state, store }: Props) {
  const i = Math.max(
      0,
      Math.min(state.reading.index, state.a.experienced.length - 1),
    ),
    item = state.a.experienced[i];
  return item ? (
    <section className="reading-card event-page">
      <p className="chapter-eyebrow">
        {item.role} · {i + 1} / {state.a.experienced.length}
      </p>
      <p>
        <strong>{item.action}</strong>
      </p>
      <p>{item.response}</p>
      <nav className="page-turns" aria-label="사건 넘기기">
        <Button
          action="previous-event"
          quiet
          disabled={!i}
          onClick={() => store.turn(-1)}
        >
          ← 이전 사건
        </Button>
        <Button
          action="next-event"
          quiet
          disabled={i === state.a.experienced.length - 1}
          onClick={() => store.turn(1)}
        >
          다음 사건 →
        </Button>
      </nav>
    </section>
  ) : (
    <p>아직 고른 행동이 없어요.</p>
  );
}
function Scene({ state, store }: Props) {
  const s = state.scene,
    response = state.a.record.stage === "response",
    last = state.a.experienced.at(-1);
  if (!s) return null;
  return (
    <>
      <Heading
        eyebrow={`${state.a.record.preview ? "한 기기 미리보기" : `나는 ${state.a.record.role}`} · ${s.index + 1} / ${s.total}`}
      >
        {s.title}
      </Heading>
      <section className="reading-card scene-reading">
        <span className="story-badge">가상 장면</span>
        {state.a.record.preview || !s.manual ? (
          <span className="turn-label">{s.actor} 차례</span>
        ) : null}
        {response ? (
          <>
            <p className="action-role-label">{s.actor}의 행동</p>
            <p className="chosen-action">{last?.action}</p>
            <p className="scene-text">{last?.response}</p>
            <div className="chapter-actions">
              <Button
                action="next"
                onClick={() => store.command("next", state.key)}
              >
                {s.index === s.total - 1 ? "돌아보기" : "다음"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="scene-text">{s.text}</p>
            {s.index > 0 ? (
              <details className="previous-line">
                <summary>앞선 행동</summary>
                <p>{s.connection}</p>
              </details>
            ) : null}
            {s.manual ? (
              <>
                <fieldset className="action-picker">
                  <legend>{s.prompt}</legend>
                  {s.choices.map((c) => (
                    <label className="choice-card" key={c.id}>
                      <input
                        type="radio"
                        name="choice"
                        value={c.id}
                        checked={state.selected === c.id}
                        onChange={() => store.select(c.id)}
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </fieldset>
                <Button
                  action="confirm"
                  disabled={!state.selected}
                  onClick={() => store.command("confirm", state.key)}
                >
                  이 행동으로 진행
                </Button>
              </>
            ) : (
              <Button
                action="program"
                onClick={() => store.command("program", state.key)}
              >
                {s.actor}의 반응 보기
              </Button>
            )}
          </>
        )}
      </section>
    </>
  );
}
function ReadingHelp({ state, p }: { state: ArchiveState; p: Passage }) {
  const support = state.a.support,
    previous = state.a.passages.find((v) => v.id === p.preceding),
    [examples, setExamples] = useState(false);
  return support ? (
    <details className="reading-help">
      <summary>읽기 도움</summary>
      <details name="reading-help-kind" className="help-event">
        <summary>사건과 상황</summary>
        <p>상황 안내 · {p.context}</p>
        {p.wordHelp ? <p>{p.wordHelp}</p> : null}
        {previous ? (
          <details className="preceding-passage">
            <summary>앞 대목 · {previous.title}</summary>
            <p>원작 · {previous.label}</p>
            <p>{previous.reading}</p>
            <SourceDetails state={state} p={previous} />
          </details>
        ) : null}
      </details>
      <details name="reading-help-kind" className="help-expression">
        <summary>말로 표현하기</summary>
        <p>{support.help.expression}</p>
        <details
          className="reading-examples"
          onToggle={(e) => setExamples(e.currentTarget.open)}
        >
          <summary>다른 해석</summary>
          <p>해석의 한 예예요. 정답이 아니에요.</p>
          <div className="reading-example-body">
            {examples ? p.examples.map((s, i) => <p key={i}>{s}</p>) : null}
          </div>
        </details>
      </details>
      <details name="reading-help-kind" className="help-reason">
        <summary>근거와 까닭</summary>
        <p>{support.help.reason}</p>
      </details>
    </details>
  ) : null;
}
function Comparison({ state, store }: Props) {
  const { a, reading: r } = state,
    support = a.support,
    anchor = a.passages.find((p) => p.id === a.reading?.id),
    p =
      r.step >= 2 && support
        ? anchor
        : a.passages[Math.max(0, Math.min(r.index, a.passages.length - 1))];
  return (
    <>
      <ComparisonContent state={state} store={store} />{" "}
      <div
        className="thought-writing"
        hidden={!a.source || r.step < 2 || !(support || r.thought)}
      >
        <label htmlFor="reflection">
          {support
            ? r.step === 2
              ? support.thoughtLabel
              : "앞서 적은 생각에 까닭을 이어도 좋아요."
            : "내 말로 적기"}
        </label>
        <textarea
          id="reflection"
          aria-describedby="reflection-save-status"
          rows={support ? 3 : 2}
          maxLength={2000}
          value={a.record.reflection}
          onChange={(e) => store.write(e.currentTarget.value)}
        />
        <span id="reflection-save-status" role="status">
          {state.storageBlocked
            ? "보관하지 못했어요. 새로고침 전에 글을 따로 옮겨 주세요."
            : a.record.reflection
              ? "이 기기의 브라우저에 남겼어요. 다른 기기로 자동 전송되지 않아요."
              : ""}
        </span>
        {state.storageBlocked ? (
          <Button action="retry-own-save" quiet onClick={store.retrySave}>
            다시 보관하기
          </Button>
        ) : null}
      </div>
      {a.source && p && r.step >= 2 ? (
        <>
          {" "}
          {support ? <ReadingHelp state={state} p={p} /> : null}
          <div className="chapter-actions">
            {support && r.step === 2 ? (
              <Button
                action="reading-reason"
                onClick={() => {
                  store.reading("reason");
                }}
              >
                까닭 이어 보기
              </Button>
            ) : (
              <Button
                action="finish"
                disabled={!support && !a.reading?.interpretation}
                onClick={() => {
                  store.command("finish", state.key);
                }}
              >
                마무리
              </Button>
            )}
            {support && r.step === 3 ? (
              <Button
                action="return-thought"
                quiet
                onClick={() => store.reading("thought")}
              >
                내 생각 다시 보기
              </Button>
            ) : !support ? (
              <Button
                action="think"
                quiet
                onClick={() => store.reading("toggle")}
              >
                {r.thought ? "글 접기" : "내 말로 적기"}
              </Button>
            ) : null}
            <Button
              action="open-original"
              quiet
              onClick={() => store.reading("original")}
            >
              대목 다시 보기
            </Button>
          </div>
        </>
      ) : null}
    </>
  );
}
function ComparisonContent({ state, store }: Props) {
  const { a, reading: r } = state,
    support = a.support,
    anchor = a.passages.find((p) => p.id === a.reading?.id),
    p =
      r.step >= 2 && support
        ? anchor
        : a.passages[Math.max(0, Math.min(r.index, a.passages.length - 1))];
  if (!a.source)
    return (
      <>
        <Heading eyebrow="이전 체험 기록">고른 행동을 돌아봐요</Heading>
        <EventPage state={state} store={store} />
        <p className="small-note">
          이전 시안에는 연결한 원문이 없어요. 새 이야기에서 원작과 비교할 수
          있어요.
        </p>
        <Button
          action="finish"
          onClick={() => store.command("finish", state.key)}
        >
          마무리
        </Button>
      </>
    );
  if (r.step === 0)
    return (
      <>
        <Heading eyebrow="돌아보기">이야기를 돌아봐요</Heading>
        <EventPage state={state} store={store} />
        <div className="chapter-actions">
          <Button
            action="open-original"
            onClick={() => store.reading("original")}
          >
            원작과 비교
          </Button>
        </div>
      </>
    );
  if (!p)
    return (
      <>
        <Heading eyebrow="원작과 내 체험">대목을 골라 주세요</Heading>
        <Button
          action="open-original"
          onClick={() => store.reading("original")}
        >
          대목 다시 보기
        </Button>
      </>
    );
  const experienced = a.experienced.find((h) => h.scene.id === p.sceneId),
    own = a.experienced.find((h) => h.scene.actor === a.roleId),
    previous = a.passages.find((v) => v.id === p.preceding),
    typed = Boolean(anchor && a.record.reflection.trim());
  if (r.step === 1)
    return (
      <>
        <Heading eyebrow="원작과 내 체험">{p.title}</Heading>
        <p className="comparison-distinction">
          프로그램 장면과 원작은 구분해요.
        </p>
        {own ? (
          <aside
            className="my-experienced-choice"
            aria-label="체험에서 내가 고른 행동"
          >
            <p>
              내가 고른 행동 · <strong>{own.action}</strong>
            </p>
          </aside>
        ) : null}
        <div className="original-columns">
          <section className="original-experience">
            <h2>다른 선택의 전개</h2>
            <p className="small-note">프로그램 가상 장면</p>
            {experienced ? (
              <>
                <p className="action-role-label">{experienced.role}의 행동</p>
                <p>
                  <strong>{experienced.action}</strong>
                </p>
                <p>{experienced.response}</p>
              </>
            ) : null}
          </section>
          <Original state={state} p={p} original />
        </div>
        {support && previous ? (
          <details className="preceding-passage">
            <summary>앞 대목 · {previous.title}</summary>
            <p>원작 · {previous.label}</p>
            <p>{previous.reading}</p>
            <SourceDetails state={state} p={previous} />
          </details>
        ) : null}
        {support ? (
          <p className="production-context">
            <span className="small-note">상황 안내</span>
            <br />
            {p.context}
          </p>
        ) : null}
        {p.readingOnly ? <p>이 대목은 앞뒤를 더 읽어야 해요.</p> : null}
        <nav className="page-turns" aria-label="원작 대목 넘기기">
          <Button
            action="previous-source"
            quiet
            disabled={!r.index}
            onClick={() => store.turn(-1, true)}
          >
            ← 이전 대목
          </Button>
          <span className="page-number">
            {r.index + 1} / {a.passages.length}
          </span>
          <Button
            action="next-source"
            quiet
            disabled={r.index >= a.passages.length - 1}
            onClick={() => store.turn(1, true)}
          >
            다음 대목 →
          </Button>
        </nav>
        <div className="chapter-actions">
          {support && typed ? (
            <Button
              action="return-thought"
              onClick={() => store.reading("thought")}
            >
              내 생각으로 돌아가기
            </Button>
          ) : support && p.readingOnly ? (
            <Button
              action="thinking-passage"
              onClick={() => store.reading("thinking")}
            >
              생각할 대목으로 가기
            </Button>
          ) : (
            <Button
              action="interpret"
              onClick={() => store.reading("interpret")}
            >
              {support ? "이 대목으로 생각하기" : "내 생각 고르기"}
            </Button>
          )}
          {support && typed && !p.readingOnly && anchor?.id !== p.id ? (
            <Button
              action="rebind-reading"
              quiet
              onClick={() => store.reading("rebind")}
            >
              지금 글의 근거를 이 대목으로 바꾸기
            </Button>
          ) : null}
          {support ? (
            <Button
              action="review-story"
              quiet
              onClick={() => store.reading("story")}
            >
              이야기 돌아보기
            </Button>
          ) : null}
        </div>
      </>
    );
  return (
    <>
      <Heading
        eyebrow={
          support ? (
            <span className="thought-steps">
              <span aria-current={r.step === 2 ? "step" : undefined}>
                내 생각
              </span>
              <span aria-hidden="true"> / </span>
              <span aria-current={r.step === 3 ? "step" : undefined}>까닭</span>
            </span>
          ) : (
            `내 생각 · ${p.title}`
          )
        }
      >
        {support && r.step === 3 ? support.reasonQuestion : p.question}
      </Heading>
      <Original state={state} p={p} />
      {!support ? (
        <fieldset className="interpretation-picker">
          <legend className="sr-only">내 해석</legend>
          {p.interpretations.map((v, i) => (
            <label className="choice-card" key={i}>
              <input
                type="radio"
                name="interpretation"
                value={i}
                checked={
                  a.reading?.id === p.id && a.reading.interpretation === v
                }
                onChange={() => store.interpretation(i)}
              />
              <span>{v}</span>
            </label>
          ))}
        </fieldset>
      ) : null}
    </>
  );
}
function Finish({ state, store }: Props) {
  const a = state.a,
    anchor = a.record.anchor;
  return (
    <>
      <Heading eyebrow="마무리">
        {state.newRound ? "새 이야기가 열렸어요" : "이번 이야기를 마쳤어요"}
      </Heading>
      <p className="finish-role">
        {a.record.preview ? "한 기기 미리보기" : a.record.role} · 행동{" "}
        {a.record.events.length}개
      </p>
      {anchor ? (
        <details className="reading-record">
          <summary>원작과 연결한 생각</summary>
          <p>
            {anchor.title} · {anchor.source.edition}
          </p>
          <blockquote>{anchor.reading}</blockquote>
          <p className="small-note">
            {anchor.label
              ? `원작 대목 · ${anchor.label}`
              : "원작을 현대어로 옮긴 대목이에요."}
          </p>
          <p className="user-text">
            {a.support
              ? a.record.reflection.trim()
                ? `내가 쓴 생각 · ${a.record.reflection}`
                : "글로 남기지 않았어요"
              : `내가 고른 해석 · ${anchor.interpretation}`}
          </p>
          {a.passages.find((p) => p.id === a.reading?.id) ? (
            <SourceDetails
              state={state}
              p={a.passages.find((p) => p.id === a.reading?.id)!}
            />
          ) : null}
        </details>
      ) : null}
      {a.support ? (
        <p className="small-note">
          선생님과 함께 고른 대목과 까닭을 나눌 수 있어요.
        </p>
      ) : null}
      <div className="finish-actions">
        {a.record.group ? (
          <Button action="return-room" onClick={store.returnRoom}>
            {state.newRound ? "새 이야기로" : "방으로 돌아가기"}
          </Button>
        ) : (
          <Button action="retry" onClick={store.retry}>
            다른 인물로 해보기
          </Button>
        )}
        <Button
          action="read-record"
          onClick={() => store.navigate(`#record:${a.record.id}`)}
        >
          내 기록 보기
        </Button>
        {state.canCompare ? (
          <Button
            action="compare-record"
            onClick={() =>
              store.navigate(`#compare:${encodeURIComponent(a.record.id)}`)
            }
          >
            {state.compareLabel || "다른 시도와 비교"}
          </Button>
        ) : null}
        <Button action="home" quiet onClick={() => store.navigate("#")}>
          첫 화면
        </Button>
      </div>
    </>
  );
}
export function Archive({
  store,
  utility,
  notice,
}: {
  store: ArchiveStore;
  utility: HTMLElement;
  notice: HTMLElement;
}) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot),
    attachUtility = useCallback(
      (n: HTMLSpanElement | null) => {
        if (n && utility.parentNode !== n) n.append(utility);
      },
      [utility],
    ),
    attachNotice = useCallback(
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
  return (
    <>
      <nav className="chapter-nav" aria-label="이야기 이동">
        <a href="#">← 첫 화면</a>
        <button
          type="button"
          className="text-button"
          data-activity-tools
          aria-haspopup="dialog"
          aria-controls="tools-dialog"
          onClick={() => {
            const d = document.querySelector("#tools-dialog");
            if (d instanceof HTMLDialogElement) d.showModal();
          }}
        >
          활동 기록·도움
        </button>
        <span className="book-utilities" ref={attachUtility} />
      </nav>
      <div className="book-status-slot" ref={attachNotice} />
      <div
        className={`book-spread ${state.art ? "book-illustrated" : "book-plain"}`}
      >
        <div className="book-copy">
          {state.warning ? <p role="status">{state.warning}</p> : null}
          {state.a.record.stage === "compare" ? (
            <Comparison state={state} store={store} />
          ) : state.a.record.stage === "finish" ? (
            <Finish state={state} store={store} />
          ) : (
            <Scene state={state} store={store} />
          )}
        </div>
        {state.art ? (
          <figure className="scene-illustration" aria-hidden="true">
            <img
              src={state.art.src}
              width={state.art.width}
              height={state.art.height}
              alt=""
              decoding="async"
            />
          </figure>
        ) : null}
      </div>
    </>
  );
}
