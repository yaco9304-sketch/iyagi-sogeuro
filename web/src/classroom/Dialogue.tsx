import {ReadingHelpButton} from '../experience/ReadingHelp.tsx';
import { ReadAloud } from '../components/ReadAloud.js';
import { simpleChoice } from '../experience/choice-language.js';
import { LegacyFeedbackEnvelope } from '../components/FeedbackEnvelope.js';
import { StudentFeedback } from '../components/FeedbackNote.js';
import { PaperEdges } from "../components/PaperEdges.js";
import { getEpisode } from "../../dist/episode-registry.js";
import { InformationDialog } from "../components/InformationDialog.js";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import type {
  ClassDialogueState,
  ClassDialogueStore,
} from "../services/class-dialogue-store.ts";
import { FrameContent } from "../legacy/LegacyScene.tsx";
import { SceneListening } from "../legacy/SceneListening.js";
import { Illustration } from "../legacy/LegacyElements.tsx";
import {
  sharedDeviceNote,
  closeKeepsNote,
} from "../../dist/experience-records.js";
import { SourceText, Receipt } from "../legacy/ReadingCycle.tsx";
import { choiceLenses } from "../../dist/reading-support.js";

type Props = { state: ClassDialogueState; store: ClassDialogueStore };
function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 id="chapter-title" tabIndex={-1}>
      {children}
    </h1>
  );
}
function Char({
  action,
  children,
  onClick,
  disabled = false,
}: {
  action: string;
  children: ReactNode;
  onClick(): void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="story-button"
      data-character={action}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function Command({
  state,
  store,
  type,
  children,
}: { type: string; children: ReactNode } & Props) {
  return (
    <button
      type="button"
      className={`story-button ${type === "done-unsent" || (type === "ready" && state.room.ready) ? "quiet" : "primary"}`}
      data-dialogue={type}
      disabled={
        type === "ready"
          ? state.feedback.busy || state.feedback.pending || !state.connected
          : state.locked || state.writingBusy
      }
      onClick={() => {
        void store.command(type);
      }}
    >
      {children}
    </button>
  );
}
function RoleBriefing({
  frame: b,
  lines,
}: {
  frame: NonNullable<ClassDialogueState["frame"]>;
  lines: string[];
}) {
  const f = b.frame;
  return (
    <>
      {f ? (
        <>
          <InformationDialog title="인물이 되어 시작할 때, 내가 아는 것은?" label="인물의 처지">
          <dl className="role-briefing-facts" data-role-briefing>
            {[
              ["내가 아는 일", f.known],
              ["해 보고 싶은 일", f.purpose],
              ["걸리는 것", f.constraint],
            ].map(([label, text]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          </InformationDialog>
          <InformationDialog title="아직 모르는 것과 앞뒤 상황" label="장면의 상황">
            <p data-role-unknown>{f.unknown}</p>
            {lines.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </InformationDialog>
        </>
      ) : (
        lines.map((t, i) => <p key={i}>{t}</p>)
      )}
    </>
  );
}
function Feedback({ state, store }: Props) {
  return (
    <div className="room-feedback">
      <div role="status" aria-atomic="true">
        {state.feedback.error ? (
          <p className="room-error">{state.feedback.error}</p>
        ) : null}
        {state.room.paused ? (
          <p className="room-error">
            선생님이 잠시 멈췄어요. 쓰던 글은 남아 있어요.
          </p>
        ) : null}
        {state.feedback.busy ? <p>전하고 있어요.</p> : null}
      </div>
      {state.feedback.pending && !state.feedback.busy ? (
        <button
          type="button"
          className="story-button"
          data-action="retry-room"
          onClick={store.retry}
        >
          다시 전하기
        </button>
      ) : null}
      {state.warning ? (
        <div className="experience-save-status" data-experience-save="warning">
          <p role="status">{state.warning}</p>
          {!state.saved ? (
            <button
              type="button"
              className="story-button"
              data-save-download
              onClick={store.download}
            >
              글 내려받기
            </button>
          ) : null}
        </div>
      ) : null}
      {state.feedback.warning ? (
        <p role="status">{state.feedback.warning}</p>
      ) : null}
      {state.moved ? (
        <p data-dialogue-moved>
          다른 기기로 옮겨 간 수업이에요. 이 기기의 글은{" "}
          <a href="#records">내 기록</a>에서 읽을 수 있어요.
        </p>
      ) : null}
      {state.room.absent.length ? (
        <p data-roster-absent>
          {state.room.absent.join("、")} 친구는 이번 활동에 함께하지 못했어요.
        </p>
      ) : null}
    </div>
  );
}
function Situation({ state }: Props) {
  const s = state.screen;
  return (
    <>
      <span className="story-badge">가상 장면</span>
      {state.roleLearning && state.frame ? (
        <RoleBriefing frame={state.frame} lines={state.opening} />
      ) : (
        state.opening.map((p, i) => <p key={i}>{p}</p>)
      )}
      {s.kind === "conversation"
        ? s.frames
            .filter((f) => f.kind !== "introduction")
            .map((f, i) => <FrameContent key={i} frame={f} />)
        : null}
    </>
  );
}
function Choices({ state, store }: Props) {
  const s = state.screen;
  if (s.kind !== "conversation") return null;
  return (
    <fieldset disabled={state.locked}>
      <legend>
        {state.room.stage === "first" ? "나는 어떻게 말할까?" : s.question}
      </legend>
      {s.choices.map((c) => (
        <label key={c.id}>
          <input
            type="radio"
            name="character-action"
            value={c.id}
            checked={s.selected === c.id}
            onChange={() => store.select(c.id)}
          />
          <span data-choice-speech={c.speech}>
            {state.room.stage === "first" ? simpleChoice(c.label) : c.speech || simpleChoice(c.label)}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
function Actions({ state, store }: Props) {
  const s = state.screen;
  if (s.kind !== "conversation") return null;
  const selected = s.choices.find((c) => c.id === s.selected);
  return (
    <section className="conversation-actions" aria-label="내 차례">
      <p className="conversation-turn">
        {s.opening ? "이야기 속으로" : `내 차례 · 나, ${state.room.role}`}
      </p>
      {s.opening ? (
        <Char action="begin" onClick={store.begin}>
          {s.beginLabel}
        </Char>
      ) : s.ending ? (
        <>
          <p>
            친구들도 자기 이야기를 읽고 있어요. 원작은 모두 다 읽은 뒤 함께
            열어요.
          </p>
          <details className="palace-memory" open>
            <summary>내가 한 말 되짚기</summary>
            {s.history.map((h, i) => (
              <div key={i}>
                <p>{h.speech || `이야기에 전한 뜻: ${h.gist}`}</p>
                <p>
                  <strong>{h.speaker}</strong> {h.response}
                </p>
              </div>
            ))}
          </details>
          <ReflectionField state={state} store={store} />
          {state.room.read ? (
            <p data-dialogue-wait>모두 다 읽으면 함께 원작을 읽어요.</p>
          ) : (
            <Command state={state} store={store} type="read">
              내 이야기를 다 읽었어요
            </Command>
          )}
        </>
      ) : (
        <form
          className={s.editing ? "palace-composer" : "palace-choices"}
          onSubmit={(e) => {
            e.preventDefault();
            store.commit();
          }}
        >
          {s.editing ? (
            <>
              <details className="conversation-meaning">
                <summary>내가 고른 뜻 정하기</summary>
                <Choices state={state} store={store} />
              </details>
              <p className="palace-meaning" data-character-meaning>
                내가 고른 뜻: {selected?.gist || selected?.label}
              </p>
              <label htmlFor="character-authored">내가 할 말</label>
              <textarea
                id="character-authored"
                rows={3}
                value={s.draft}
                aria-describedby="class-speech-rule class-speech-error"
                aria-invalid={Boolean(s.draftError)}
                onCompositionStart={() => store.composition(true)}
                onCompositionEnd={() => store.composition(false)}
                onChange={(e) => store.write(e.currentTarget.value)}
              />
              <p id="class-speech-rule" className="palace-write-note">
                이야기는 고른 뜻에 따라 이어져요.
              </p>
              <p id="class-speech-error" className="palace-write-note" role="status">{s.draftError}</p>
            </>
          ) : (
            <>
              <Choices state={state} store={store} />
              {state.room.stage === "first" ? (
                <>
                  <p className="palace-write-note">
                    {state.labels.firstSpeaker}의 대답은 토의 뒤에 나와요.
                  </p>
                  {state.evidence.form ? (
                    <LensChoice state={state} store={store} />
                  ) : null}
                </>
              ) : selected && !selected.action ? (
                <Char
                  action="edit"
                  onClick={store.edit}
                  disabled={state.locked}
                >
                  {s.hasOwn ? "쓰던 말로 돌아가기" : "내 말로 고쳐 쓰기"}
                </Char>
              ) : null}
            </>
          )}
          <button
            type="submit"
            className="story-button"
            data-character="commit"
            disabled={!s.canCommit}
          >
            {s.commitLabel}
          </button>
          {s.editing ? (
            <Char action="cancel" onClick={store.cancel}>
              선택으로 돌아가기
            </Char>
          ) : null}
        </form>
      )}
    </section>
  );
}
function LensChoice({ state, store }: Props) {
  return (
    <fieldset className="lens-choice">
      <legend>
        이 행동을 고른 까닭은? <span>정답은 없어요 · 토의 때 말해 보세요</span>
      </legend>
      <div>
        {lensOptions.map(([id, label]) => (
          <label key={id}>
            <input
              type="radio"
              name="lens"
              value={id}
              checked={state.evidence.lens === id}
              onChange={() => store.lens(id)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
const lensOptions = Object.entries(choiceLenses);
const lensLabel = (id: string) => {
  const label = lensOptions.find(([key]) => key === id)?.[1];
  return typeof label === "string" ? label : "";
};
function EvidenceFields({ state, store }: Props) {
  const s = state.screen, e = state.evidence;
  if (s.kind !== "reflection" || !e.form) return null;
  if (s.marked?.kind !== "source") return (
    <>
      <p data-evidence-mark>원작에서 근거가 되는 말을 하나 짚어 주세요. · 필수</p>
      <Char action="evidence-mark" onClick={() => store.open("support")}>
        원작에서 말 짚기
      </Char>
    </>
  );
  return (
    <>
      <div data-evidence-mark>
        <p className="small-note">짚은 원작의 말</p>
        <blockquote id="class-source-evidence">{s.marked.text}</blockquote>
      </div>
      <label htmlFor="evidence-meaning">
        ① 짚은 말에서 무엇을 알 수 있나요? · 필수
      </label>
      <textarea
        id="evidence-meaning"
        rows={2}
        maxLength={500}
        aria-describedby="class-source-evidence"
        value={e.meaning}
        onCompositionStart={() => store.composition(true)}
        onCompositionEnd={() => store.composition(false)}
        onChange={(ev) => store.meaning(ev.currentTarget.value)}
      />
    </>
  );
}
function ExtraFields({ state, store }: Props) {
  const e = state.evidence;
  if (!e.form) return null;
  return (
    <details className="reflection-extra">
      <summary>더 생각해 보기 · 선택</summary>
      <fieldset><legend>어느 쪽을 더 생각해 볼까요?</legend>
      {e.prompts.author ? (
        <label>
          <input
            type="radio"
            name="extra-kind"
            value="author"
            checked={e.extraKind === "author"}
            onChange={() => store.extraKind("author")}
          />
          작가의 뜻 · {e.prompts.author}
        </label>
      ) : null}
      <label>
        <input
          type="radio"
          name="extra-kind"
          value="self"
          checked={e.extraKind === "self"}
          onChange={() => store.extraKind("self")}
        />
        내 삶과 견주기 · {e.prompts.self}
      </label>
      {e.extraKind ? (
        <>
          <label htmlFor="evidence-extra">
            {e.extraKind === "author"
              ? "더 생각해 보기 · 작가의 뜻"
              : "더 생각해 보기 · 내 삶과 견주기"}
          </label>
          <textarea
            id="evidence-extra"
            rows={2}
            maxLength={1000}
            value={e.extraText}
            onCompositionStart={() => store.composition(true)}
            onCompositionEnd={() => store.composition(false)}
            onChange={(ev) => store.extraText(ev.currentTarget.value)}
          />
          <p className="palace-write-note">
            {e.extraKind === "self"
              ? "선생님이 읽어요. 쓰기 싫으면 비워 두어도 돼요."
              : "비워 두어도 제출할 수 있어요."}
          </p>
          <Char action="clear-extra" onClick={() => store.extraKind("")}>
            고르지 않기
          </Char>
        </>
      ) : null}
      </fieldset>
    </details>
  );
}
function ReflectionField({ state, store }: Props) {
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    if (state.focus.selector === "#character-reflection" && state.selection) {
      field.current?.focus({ preventScroll: true });
      field.current?.setSelectionRange(
        state.selection.start,
        state.selection.end,
      );
    }
  }, [state.focus, state.selection]);
  return (
    <>
      <label htmlFor="character-reflection">
        {state.evidence.form && state.room.stage === "wrap"
          ? "② 그래서 이 인물을 어떻게 생각하나요? · 필수"
          : "내 느낌과 그 까닭 · 말로 이야기해도 좋아요."}
      </label>
      <textarea
        ref={field}
        id="character-reflection"
        rows={2}
        maxLength={1000}
        aria-describedby={state.evidence.form && state.room.stage === "wrap" ? "class-source-evidence" : undefined}
        value={state.response}
        onCompositionStart={() => store.composition(true)}
        onCompositionEnd={() => store.composition(false)}
        onChange={(e) => store.response(e.currentTarget.value)}
      />
      {state.room.writing ? (
        <button
          type="button"
          className="story-button quiet"
          data-solo-thought-for="character-reflection"
          aria-haspopup="dialog"
          onClick={() => store.open("import")}
        >
          혼자 할 때 쓴 생각 가져오기
        </button>
      ) : null}
    </>
  );
}
function Conversation({ state, store, before, after }: Props & { before?: ReactNode; after?: ReactNode }) {
  const s = state.screen;
  if (s.kind !== "conversation") return null;
  const frame = s.frames[state.index],
    choosing = state.index >= s.frames.length - 1,
    mine = s.mine && (state.index === 0 || frame?.kind === "speech");
  const previous = state.room.stage === "branch" && choosing && !mine && !s.ending
    ? s.history.at(-1) : undefined;
  const illustration = <Illustration value={frame?.kind === "speech" && s.previousArt ? s.previousArt : s.art} />;
  const canExplore = state.roleLearning && !s.opening && !s.ending && !s.editing && !state.room.done
    && !state.room.paused && !state.locked && (state.room.stage === "first" || state.room.stage === "branch");
  return (
    <div
      className="conversation-stage paper-spread"
      data-step={choosing ? "act" : "read"}
      data-opening={s.opening}
    >
      <div className="conversation-art paper-leaf paper-illustration">
        <p className="paper-work-title">{getEpisode(state.room.work)?.title}</p>
        {previous ? <>
          <div className="conversation-picture">{illustration}</div>
          <section className="class-choice-moment" aria-label="앞선 선택과 돌아온 반응">
            <p><strong>{s.unknownSpeech || !previous.speech ? "내가 고른 뜻" : s.mine?.action ? "내가 고른 행동" : "내가 전한 말"}</strong> {s.unknownSpeech ? previous.gist : previous.speech || previous.gist}</p>
            <p><strong>{previous.speaker || "그 뒤에 일어난 일"}</strong> {previous.response}</p>
          </section>
        </> : illustration}
        {canExplore && <SceneListening frames={s.frames} index={state.index} move={store.frame} />}
      </div>
      <section className="paper-leaf paper-copy" aria-label="장면 본문" tabIndex={0}>
        <header className="conversation-heading">
          <div className="conversation-title">
            <header className="palace-status">
              <span>내가 바꾸는 장면 · 가상 체험</span>
              <span>나 · {state.room.role}</span>
            </header>
            <Heading>{s.title}</Heading>
          </div>
          <nav className="conversation-footer" aria-label="대화 다시 보기">
            {frame && !s.editing && <ReadAloud text={frame.kind === "introduction" ? frame.paragraphs.join(" ") : frame.text}/>}
            {state.index ? (
              <button
                type="button"
                className="story-button"
                data-conversation="previous"
                onClick={() => store.frame(-1)}
              >
                ← 앞의 말
              </button>
            ) : null}
            <button
              type="button"
              className="story-button"
              data-conversation="tools"
              onClick={() => store.open("history")}
              aria-haspopup="dialog"
            >
              장면·지난 대화
            </button>
          </nav>
        </header>
        {before}
        <div className="conversation-lower">
          <div
            className="conversation-reading"
            id="conversation-current"
            tabIndex={-1}
          >
            {mine && s.mine ? (
              <section className="conversation-mine" tabIndex={-1}>
                <span className="conversation-self-name">
                  {s.unknownSpeech
                    ? "이야기에 전한 뜻"
                    : s.mine.action
                      ? "내 행동"
                      : `나 · ${state.room.role}`}
                </span>
                <p className="palace-spoken">{s.mine.text}</p>
                {s.unknownSpeech ? (
                  <p data-speech-source="unknown" className="small-note">
                    이 기기에서는 그때 쓴 말을 확인할 수 없어요.
                  </p>
                ) : null}
              </section>
            ) : null}
            {frame ? (
              <section
                className={
                  frame.kind === "speech"
                    ? "conversation-other"
                    : "conversation-narration"
                }
              >
                <FrameContent frame={frame} />
              </section>
            ) : null}
          </div>
          {choosing && !s.editing ? (
            <Actions state={state} store={store} />
          ) : null}
          {!choosing ? (
            <nav className="conversation-navigation">
              <button
                type="button"
                className="story-button"
                data-conversation="next"
                onClick={() => store.frame(1)}
              >
                계속 읽기 →
              </button>
              {canExplore && s.choices.length > 0 && <button type="button" className="story-button" data-conversation="act-now"
                onClick={() => store.frame(s.frames.length - 1 - state.index)}>지금 행동 고르기</button>}
            </nav>
          ) : null}
        </div>
        {after}
      </section>
    </div>
  );
}
function Topics({ state, store }: Props) {
  const s = state.screen;
  if (s.kind !== "reflection") return null;
  return (
    <nav className="palace-topics" aria-label="이야기할 대목">
      {s.topics.slice(0, 1).map((t) => (
        <button
          key={t.id}
          type="button"
          className="story-button"
          data-character="topic"
          data-topic={t.id}
          aria-pressed={s.topic === t.id}
          onClick={() => store.topic(Number(t.id))}
        >
          {t.title}
        </button>
      ))}
      {s.topics.length > 1 ? (
        <details className="character-extra-readings">
          <summary>{s.extraReadingsLabel}</summary>
          {s.topics.slice(1).map((t) => (
            <button
              key={t.id}
              type="button"
              className="story-button"
              data-character="topic"
              data-topic={t.id}
              aria-pressed={s.topic === t.id}
              onClick={(e) => {
                store.topic(Number(t.id));
                e.currentTarget.closest("details")?.removeAttribute("open");
              }}
            >
              {t.title}
            </button>
          ))}
        </details>
      ) : null}
    </nav>
  );
}
function Turns({
  state,
  store,
  original = false,
}: Props & { original?: boolean }) {
  const s = state.screen;
  if (s.kind !== "reflection" && s.kind !== "original") return null;
  return (
    <nav className="palace-turns" aria-label="원작 쪽 넘기기">
      <Char
        action="source-prev"
        disabled={s.source.position === 0}
        onClick={() => store.source(-1)}
      >
        ← 앞쪽
      </Char>
      <Char
        action="source-next"
        disabled={s.source.position >= s.source.pageCount - 1}
        onClick={() => store.source(1)}
      >
        뒤쪽 →
      </Char>
      {!original ? (
        <Char
          action="reread"
          onClick={() => {
            const field = document.querySelector("#character-reflection");
            store.reread(
              field instanceof HTMLTextAreaElement
                ? { start: field.selectionStart, end: field.selectionEnd }
                : undefined,
            );
          }}
        >
          {s.kind === "reflection" ? s.rereadLabel : "장면 앞뒤 다시 읽기"}
        </Char>
      ) : null}
    </nav>
  );
}
function Peers({ state }: Props) {
  const s = state.screen;
  if (s.kind !== "reflection" || !s.peers.length) return null;
  const peers = (
    <section className="dialogue-peer-moments">
      <h2>친구의 체험에서 · 가상</h2>
      {s.fork && <section className="shared-fork" data-class-fork>
        <h3>같은 갈림길에서 들은 대답</h3>
        {s.fork.same && <p>모두 같은 대답을 들었어요.</p>}
        {s.fork.examples.map(turn => <div key={turn.mine ? 'mine' : 'peer'}>
          <p><strong>{turn.mine ? '나' : turn.name}</strong> · 고른 뜻</p><p>{turn.gist}</p>
          <blockquote><strong>{turn.speaker}</strong> {turn.response}</blockquote>
        </div>)}
        <p>대답의 어느 말에서 그 인물의 마음을 짐작했나요?</p>
      </section>}

      <p className="small-note">
        친구가 고른 뜻이에요. 누르면 들은 대답을 읽어요. 친구가 쓴 말과 까닭은
        직접 들어 보세요.
      </p>
      {s.peers.map((p, i) =>
        p.response ? (
          <details key={i} className="dialogue-peer-moment">
            <summary>
              {p.names.join("、")} · 고른 뜻: {p.gist}
            </summary>
            {p.transition ? <p>{p.transition}</p> : null}
            <p className="character-reaction">
              <span className="palace-speaker">{p.speaker}</span>
              {p.response}
            </p>
          </details>
        ) : (
          <p key={i}>{p.names.join("、")} · 이 대목의 사건을 겪지 않았어요.</p>
        ),
      )}
    </section>
  );
  return state.room.stage === "wrap" ? (
    <details className="dialogue-peer-return">
      <summary>친구의 체험 다시 보기</summary>
      {peers}
    </details>
  ) : (
    peers
  );
}
function Reflection({ state, store }: Props) {
  const s = state.screen,
    [wide, setWide] = useState(
      () =>
        typeof matchMedia === "function" &&
        matchMedia("(min-width:1080px)").matches,
    ),
    ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const media = matchMedia("(min-width:1080px)"),
      vp = visualViewport,
      host = ref.current?.closest<HTMLElement>(".experience");
    const resize = () => {
      setWide(media.matches);
      host?.style.setProperty(
        "--comparison-viewport-height",
        `${vp?.height ?? innerHeight}px`,
      );
      const field = ref.current?.querySelector<HTMLTextAreaElement>(
        "#character-reflection",
      );
      if (field === document.activeElement)
        field?.scrollIntoView({ block: "nearest" });
    };
    resize();
    media.addEventListener("change", resize);
    (vp ?? window).addEventListener("resize", resize);
    return () => {
      media.removeEventListener("change", resize);
      (vp ?? window).removeEventListener("resize", resize);
      host?.style.removeProperty("--comparison-viewport-height");
    };
  }, []);
  if (s.kind !== "reflection") return null;
  return (
    <section ref={ref} className="palace-original palace-reflection">
      <Heading>{s.title}</Heading>
      <div className="palace-compare-workspace">
        <nav className="palace-compare-switch" aria-label="비교할 자료">
          {(
            ["source", "experience", "friends"] satisfies (
              | "source"
              | "experience"
              | "friends"
            )[]
          ).map((p) => (
            <button
              type="button"
              key={p}
              className="story-button quiet"
              data-comparison-pane={p}
              aria-pressed={
                wide
                  ? p === "source" ||
                    p === (state.pane === "source" ? "experience" : state.pane)
                  : p === state.pane
              }
              onClick={() => {
                if (!wide || p !== "source") store.pane(p);
              }}
            >
              {p === "source"
                ? "원작 이야기"
                : p === "experience"
                  ? "내 가상 체험"
                  : "친구의 체험"}
            </button>
          ))}
        </nav>
        <div
          className="palace-compare-grid"
          data-comparison-current={state.pane}
          data-comparison-wide={wide}
        >
          <div
            data-comparison-panel="source"
            role="region"
            aria-label="작품에서 읽기"
            tabIndex={0}
          >
            <section>
              <Topics state={state} store={store} />
              <h2>원작 이야기 · {s.source.label}</h2>
              {!s.source.time ? (
                <p className="palace-kicker">
                  {s.source.page + 1} / {s.source.pageCount}쪽
                </p>
              ) : null}
              <SourceText source={s.source} rabbit={false} compact />
              <Turns state={state} store={store} />
            </section>
          </div>
          <div
            data-comparison-panel="experience"
            role="region"
            aria-label="내 체험에서 읽기"
            tabIndex={0}
          >
            <section className="palace-comparison">
              <p className="palace-kicker">내 가상 체험</p>
              <h2>{s.momentLabel}</h2>
              <Receipt turn={s.moment} />
              {s.momentContext ? <p>{s.momentContext}</p> : null}
            </section>
          </div>
          <div
            data-comparison-panel="friends"
            role="region"
            aria-label="친구의 체험 읽기"
            tabIndex={0}
          >
            <Peers state={state} store={store} />
          </div>
        </div>
      </div>
      {state.room.stage === "wrap" ? (
        <>
          <EvidenceFields state={state} store={store} />
          {!state.evidence.form || s.marked?.kind === "source" ? <>
            <ReflectionField state={state} store={store} />
            {state.evidence.form ? <Char action="evidence-mark" onClick={() => store.open("support")}>
              짚은 말 바꾸기
            </Char> : null}
            <ExtraFields state={state} store={store} />
          </> : null}
          <button
            type="button"
            className="story-button"
            data-discussion-launch
            onClick={() => store.open("judgment")}
          >
            토의 전후 내 판단 보기
          </button>
          {state.learning ? (
            <>
              <fieldset>
                <legend>{s.legend}</legend>
                {state.changes.map((c) => (
                  <label key={c.id}>
                    <input
                      type="radio"
                      name="reading-thought-change"
                      value={c.id}
                      checked={s.change === c.id}
                      onChange={() => store.thought(c.id)}
                    />
                    {c.label}
                  </label>
                ))}
              </fieldset>
              <Char
                action="clear-thought-change"
                onClick={() => store.thought("")}
              >
                선택 지우기
              </Char>
            </>
          ) : null}
        </>
      ) : null}
      {state.room.stage === "wrap" && !state.room.done && state.writing.status ? (
        <p role="status" className="small-note" data-finish-writing-status>
          {state.writing.status}
        </p>
      ) : null}
      <div className="experience-finish">
        {state.learning ? (
          <Char action="reading-support" onClick={() => store.open("support")}>
            체험의 말·읽기 도움
          </Char>
        ) : null}
        {state.room.stage === "compare" ? (
          state.room.compared ? (
            <p data-dialogue-wait>친구들이 비교를 마치고 있어요.</p>
          ) : (
            <Command state={state} store={store} type="compare-done">
              친구와 비교했어요
            </Command>
          )
        ) : state.room.done ? (
          <>
            <p role="status">활동을 마쳤어요.</p>
            <RecordTools state={state} store={store} />
          </>
        ) : (
          <>
            <Command state={state} store={store} type="done">
              {state.room.writing
                ? state.writing.failed
                  ? "다시 제출하고 마치기"
                  : "제출하고 활동 마치기"
                : "활동 마치기"}
            </Command>
            {state.room.writing && !state.evidence.form ? (
              <Command state={state} store={store} type="done-unsent">
                제출하지 않고 마치기
              </Command>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
function RecordTools({ state, store }: Props) {
  if (state.deleted)
    return (
      <p data-record-deleted role="status">
        이 기기에서 지웠어요. 수업 기록을 다시 만들지 않아요.
      </p>
    );
  if (!state.recordExists) return null;
  return (
    <>
      <p className="small-note">
        {sharedDeviceNote} {closeKeepsNote}
        {state.room.writing ? " 선생님께 이미 제출한 글은 서버에 남아요." : ""}
      </p>
      <div className="experience-record-actions">
        <a className="story-button" href="#records">
          내 기록 보기
        </a>
        <button
          type="button"
          className="story-button"
          data-record-action="download-text"
          onClick={store.download}
        >
          글 내려받기
        </button>
        <button
          type="button"
          className="story-button"
          data-record-action="delete-ask"
          onClick={store.askDelete}
        >
          이 기기에서 지우기
        </button>
      </div>
      {state.confirm || state.deleteFailed ? (
        <div
          className="experience-confirm"
          data-record-delete-failed={state.deleteFailed ? "" : undefined}
          role={state.deleteFailed ? "alert" : undefined}
        >
          <p>
            {state.deleteFailed
              ? "지우지 못했어요. 이 기기의 글은 그대로 남아요."
              : state.room.writing
                ? "이 기기에 남은 이번 수업 기록과 보내지 못한 제출을 지울까요?"
                : "이번 수업 기록을 이 기기에서 지울까요?"}
          </p>
          <button
            type="button"
            className="story-button"
            data-record-action="delete-confirm"
            onClick={store.delete}
          >
            지우기
          </button>
          <button
            type="button"
            className="story-button"
            data-record-action="delete-cancel"
            autoFocus
            onClick={store.cancelDelete}
          >
            그대로 두기
          </button>
        </div>
      ) : null}
    </>
  );
}
export function WritingTools({ state, store }: Props) {
  const w = state.writing;
  if (
    !state.room.writing ||
    (!["branch", "compare", "wrap"].includes(state.room.stage) &&
      state.room.phase !== "closed") ||
    (state.room.excluded &&
      !["branch", "compare", "wrap"].includes(state.room.excludedAt))
  )
    return null;
  const waitingForSource = state.evidence.form && state.room.phase === "playing"
    && state.room.stage !== "wrap" && !w.pending;
  const content = (
    <section
      className="class-writing-tools"
      data-writing-pending={w.pending ? "yes" : "no"}
    >
      <p role="status" data-writing-status>
        {state.writingBusy
          ? "선생님께 보내고 있어요."
          : w.status ||
            (w.pending
              ? "보내지 못한 제출이 이 기기에 있어요. 다시 보내면 같은 글을 보내요."
              : "마칠 때 쓴 대사와 감상을 선생님께 제출해요.")}
      </p>
      <p className="small-note">
        쓰는 중인 글과 표시는 보내지 않아요. 제출한 글은 선생님만 읽어요.
      </p>
      <p className="small-note" data-writing-cleared hidden={!w.cleared}>
        {w.cleared}
      </p>
      {waitingForSource ? (
        <p className="small-note">지금 쓴 감상은 이 기기에 남아요. 마무리할 때 원작에서 근거를 짚고 함께 제출해요.</p>
      ) : <button
        type="button"
        className="story-button"
        data-writing-submit
        disabled={state.writingBusy}
        onClick={() => {
          void store.submitWriting();
        }}
      >
        {w.pending ? "보내지 못한 글 다시 보내기" : "지금 쓴 글 제출하기"}
      </button>}
      <button
        type="button"
        className="story-button"
        data-writing-own
        disabled={state.writingBusy}
        onClick={() => {
          void store.loadWriting();
        }}
      >
        제출한 글·선생님 의견 보기
      </button>
      {w.own ? (
        <details data-writing-own-record open>
          <summary>선생님께 제출한 내 글 · {w.own.revision}회 제출</summary>
          {w.own.feedback && state.room.legacyFeedback && !w.cleared ? (<LegacyFeedbackEnvelope round={state.room.round} participant={state.room.me} revision={w.own.feedback.revision} message={w.own.feedback.text}>
            <section
              className="teacher-feedback-received"
              data-teacher-feedback-received
            >
              <h3>선생님이 남긴 의견</h3>
              <p>
                {w.own.feedback.revision === w.own.revision
                  ? "지금 제출한 글"
                  : `앞서 ${w.own.feedback.revision}회째 제출한 글`}
                에 대한 의견이에요.
              </p>
              <p className="user-text">{w.own.feedback.text}</p>
            </section></LegacyFeedbackEnvelope>
          ) : null}
          {w.own.speeches.map((t, i) => (
            <p key={i} className="user-text">
              {t}
            </p>
          ))}
          {w.own.reflections.map((r, i) => (
            <div key={i}>
              <p>
                {r.title} · {r.text || "글로 남기지 않음"}
              </p>
              {r.mark ? <blockquote>표시한 말 · {r.mark}</blockquote> : null}
              {r.change ? (
                <p>
                  원작을 읽고 ·{" "}
                  {state.changes.find((c) => c.id === r.change)?.label}
                </p>
              ) : null}
              {r.discussion ? (
                <p>
                  토의 뒤 ·{" "}
                  {
                    state.discussionChanges.find((c) => c.id === r.discussion)
                      ?.label
                  }
                </p>
              ) : null}
              {r.reason ? (
                <p className="user-text">토의 뒤 판단한 까닭 · {r.reason}</p>
              ) : null}
            </div>
          ))}
        </details>
      ) : null}
    </section>
  );
  const note = state.room.teacherFeedback;
  const reply = note ? <StudentFeedback key={state.room.round + state.room.me + note.revision} notice={note} read={store.readFeedback} round={state.room.round} participant={state.room.me}
    revision={w.own?.revision} send={store.sendFeedbackReply}/> : null;
  return <>{reply}{["compare", "wrap"].includes(state.room.stage) ? (
    <details
      className="class-writing-disclosure"
      open={w.failed || state.writingBusy || w.own !== null || w.pending}
    >
      <summary>글 제출·보관</summary>
      {content}
    </details>
  ) : (
    content
  )}</>;
}
export function DialogueContent({ state, store }: Props) {
  const s = state.screen;
  return (
    <>
      {s.kind === "stale" ? (
        <>
          <Heading>작품 자료가 바뀌었어요</Heading>
          <p>화면을 새로고침해 주세요. 쓰던 글은 이 기기에 남아요.</p>
          <button type="button" className="story-button" onClick={store.reload}>
            새로고침
          </button>
        </>
      ) : s.kind === "closed" ? (
        <>
          <Heading>
            {s.complete ? "수업을 마쳤어요" : "선생님이 수업을 마쳤어요"}
          </Heading>
          <p
            data-dialogue-closed={
              state.recordKept
                ? s.complete
                  ? "finished"
                  : "incomplete"
                : "none"
            }
          >
            {state.recordKept
              ? s.complete
                ? "내 기록은 이 기기에 남아요."
                : "여기까지 한 활동을 미완료 기록으로 남겼어요."
              : "이 기기에 남은 기록이 없어요."}
          </p>
          {state.recordKept || state.deleted ? (
            <RecordTools state={state} store={store} />
          ) : null}
        </>
      ) : s.kind === "excluded" ? (
        <>
          <Heading>남은 친구들이 이어 가고 있어요</Heading>
          <p data-roster-excluded>
            선생님이 남은 친구들과 활동을 이어 가기로 했어요. 내 자리에서
            프로그램이 대신 고른 것은 없어요.
          </p>
          <a href="#records">내 기록 보기</a>
        </>
      ) : s.kind === "lobby" ? (
        <>
          <Heading>모둠 친구들이 같은 {state.room.role} 역할을 맡아요</Heading>
          <p>
            {state.room.group}모둠 · {state.room.players.length}명
          </p>
          {state.room.role === "토끼" ? <p>{state.labels.lesson}</p> : null}
          <ul className="dialogue-roster">
            {state.room.players.map((p) => (
              <li key={p.id}>
                {p.name} · {p.ready ? "준비됨" : "준비 전"}
              </li>
            ))}
          </ul>
          <p>
            {state.room.writing
              ? "제출한 대사·감상과 선택한 표시는 선생님만 확인해요. 수업을 연 날부터 30일 동안 보관해요."
              : "직접 쓴 글은 이 기기에만 남아요. 다른 기기에서는 고른 행동부터 이어져요."}
          </p>
          <Command state={state} store={store} type="ready">
            {state.room.ready ? "준비 취소" : "준비됐어요"}
          </Command>
        </>
      ) : s.kind === "discuss" ? (
        <>
          <Heading>
            {state.learning
              ? state.labels.prompt
              : "왜 그 말을 골랐는지 친구에게 말해 보세요."}
          </Heading>
          <ul className="dialogue-first-choices">
            {s.choices.map((c, i) => (
              <li key={i}>
                <strong>{c.name}</strong>
                <span>{c.label}</span>
              </li>
            ))}
          </ul>
          {state.evidence.lens ? (
            <p data-my-lens>
              내가 고른 까닭 · {lensLabel(state.evidence.lens)} — 친구에게 작품의
              어느 말이나 모습 때문인지 말해 보세요.
            </p>
          ) : null}
          <p>
            같은 행동이라도 까닭은 다를 수 있어요. {state.labels.firstSpeaker}의
            대답은 토의 뒤에 나와요.
          </p>
          <details className="discussion-scene-reread">
            <summary>상황 다시 읽기</summary>
            <Situation state={state} store={store} />
          </details>
          <Command state={state} store={store} type="discussion-done">
            서로의 까닭을 들었어요
          </Command>
        </>
      ) : s.kind === "waiting" ? (
        <>
          <Heading>
            {state.room.stage === "first"
              ? "첫 생각을 정했어요"
              : "다시 생각해 정했어요"}
          </Heading>
          <p>{s.label}</p>
          <p data-dialogue-wait>
            친구들이 고르고 있어요. 내 선택의 까닭을 생각해 보세요.
          </p>
        </>
      ) : s.kind === "original" ? (
        <section className="palace-original">
          <Heading>{s.source.title}</Heading>
          <p>
            {s.source.label} · {s.position + 1}/{s.count}쪽
          </p>
          <SourceText source={s.source} rabbit={false} />
          <Turns state={state} store={store} original />
          {s.returning ? (
            <Char action="return" onClick={store.returnReading}>
              쓰던 생각으로 돌아가기
            </Char>
          ) : (
            <Char action="next" onClick={store.originalNext}>
              {s.last ? "내게 남은 장면" : "다음 쪽"}
            </Char>
          )}
        </section>
      ) : s.kind === "reflection" ? (
        <Reflection state={state} store={store} />
      ) : (
        <Conversation state={state} store={store} />
      )}
    </>
  );
}
export function DialogBody({ state, store }: Props) {
  const kind = state.dialog,
    s = state.screen,
    p = state.picker;
  if (kind === "compose") return <Actions state={state} store={store} />;
  if (kind === "context") return <Situation state={state} store={store} />;
  if (kind === "history")
    return s.kind === "conversation" ? (
      <>
        <Situation state={state} store={store} />
        <ol>
          {s.history.map((h, i) => (
            <li key={i}>
              <p>{h.speech || `이야기에 전한 뜻: ${h.gist}`}</p>
              <p>
                {h.speaker} {h.response}
              </p>
            </li>
          ))}
        </ol>
      </>
    ) : null;
  if (kind === "judgment")
    return (
      <>
        <section data-class-judgments>
          <p>토의 전 내가 고른 뜻</p>
          <blockquote>{state.first}</blockquote>
          <p>토의 뒤 내가 고른 뜻</p>
          <blockquote>{state.final}</blockquote>
        </section>
        <p>선택이 같아도 까닭은 달라질 수 있어요.</p>
        {state.learning ? (
          <>
            <fieldset>
              <legend>토의 뒤 내 생각 · 선택</legend>
              {state.discussionChanges.map((c) => (
                <label key={c.id}>
                  <input
                    type="radio"
                    name="discussion-thought-change"
                    value={c.id}
                    checked={state.judgment.change === c.id}
                    onChange={() => store.discussionChange(c.id)}
                  />
                  {c.label}
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              className="story-button"
              data-discussion-clear
              onClick={() => store.discussionChange("")}
            >
              선택 지우기
            </button>
          </>
        ) : null}
        {state.roleLearning ? (
          <>
            <label htmlFor="discussion-reason">
              친구의 어떤 까닭을 듣고, 나는 왜 그대로 또는 다르게 골랐나요? ·
              선택
            </label>
            <p id="discussion-reason-help" className="small-note">
              친구 이름은 쓰지 않아도 돼요. 쓰는 중에는 이 기기에만 남고, 제출할
              때 선생님께 전해져요.
            </p>
            <textarea
              id="discussion-reason"
              rows={3}
              maxLength={1000}
              aria-describedby="discussion-reason-help"
              value={state.judgment.reason}
              onCompositionStart={() => store.composition(true)}
              onCompositionEnd={() => store.composition(false)}
              onChange={(e) => store.reason(e.currentTarget.value)}
            />
          </>
        ) : null}
      </>
    );
  if (kind === "support" && s.kind === "reflection")
    return (
      <>
        <p data-reading-mark-status role="status">
          {s.marked
            ? `${s.marked.label} · ${s.marked.text}`
            : "아직 짚은 말이 없어요."}
        </p>
        {state.roleLearning ? (
          <section data-class-source>
            <h3>원작에서 짚기</h3>
            {s.sourceMarks.map((b) => (
              <button
                type="button"
                key={b.block}
                className="story-button"
                data-class-source-mark={b.block}
                aria-pressed={
                  s.marked?.kind === "source" &&
                  s.marked.page === s.source.page &&
                  s.marked.block === b.block
                }
                onClick={() => {
                  store.markSource(s.source.page, b.block);
                  if (state.room.stage === "wrap" && state.evidence.form) {
                    store.close();
                    requestAnimationFrame(() => document.getElementById("evidence-meaning")?.focus());
                  }
                }}
              >
                {b.text}
              </button>
            ))}
            <Turns state={state} store={store} />
            <h3>내 체험에서 짚기</h3>
          </section>
        ) : null}
        {s.help ? (
          <>
            <p>{s.help.character}</p>
            <p>{s.help.reader}</p>
          </>
        ) : null}
        <ol>
          {s.support.map((m, i) => (
            <li key={i}>
              <button
                type="button"
                className="story-button"
                data-character="mark-line"
                data-mark-turn={m.turn}
                data-mark-part={m.part}
                onClick={() => store.markConversation(m.turn, m.part)}
              >
                {m.text}
              </button>
            </li>
          ))}
        </ol>
        <Char action="clear-mark" onClick={store.clearMark}>
          표시 지우기
        </Char>
      </>
    );
  if (kind === "memory") {
    const m = state.memory,
      item = m?.items[Number(state.memoryIndex)];
    return (
      <>
        <p>
          같은 기기에 남은 같은 작품의 기록이에요. 내가 쓴 기록인지 확인해
          주세요. 열어보는 것만으로 선생님이나 친구에게 보내지 않아요.
        </p>
        {m?.unreadable ? (
          <p>읽을 수 없는 기록은 제외했어요. 원래 기록은 바꾸지 않았어요.</p>
        ) : null}
        {m?.items.length ? (
          <>
            <label htmlFor="solo-memory-select">떠올릴 체험</label>
            <select
              id="solo-memory-select"
              value={state.memoryIndex}
              onChange={(e) => store.memorySelect(e.currentTarget.value)}
            >
              <option value="">기록 고르기</option>
              {m.items.map((v, i) => (
                <option key={i} value={i}>
                  {v.name} · {v.title} · {v.attempt}번째 기록
                </option>
              ))}
            </select>
            <section data-solo-memory-content>
              {item && state.memoryIndex !== "" ? (
                <>
                  <p>
                    {item.role === state.room.roleId
                      ? "같은 인물"
                      : "다른 인물"}
                    의 체험이에요. 지금 수업과 장면·진행이 다를 수 있어요.
                    독자로서 떠올릴 기록이며, 지금 인물이 아는 사실과는
                    구분해요.
                  </p>
                  <details>
                    <summary>내가 고른 말·행동과 돌아온 답 · 가상 체험</summary>
                    {item.lines.map((l, i) => (
                      <p key={i}>
                        {l.label} {l.text}
                      </p>
                    ))}
                  </details>
                  {item.readings.map((r, i) => (
                    <details key={i}>
                      <summary>{r.title}</summary>
                      {[
                        r.response,
                        r.marked,
                        r.basis,
                        r.change,
                        r.discussion,
                        r.reason,
                      ]
                        .filter(Boolean)
                        .map((t, j) => (
                          <p key={j}>{t}</p>
                        ))}
                      {r.text ? (
                        <details>
                          <summary>그때 생각을 남긴 대목</summary>
                          <p>{r.label}</p>
                          <blockquote>{r.text}</blockquote>
                        </details>
                      ) : null}
                    </details>
                  ))}
                </>
              ) : null}
            </section>
          </>
        ) : (
          <p>
            이 기기에 같은 작품의 기록이 없어요. 지금 읽은 상황으로 이야기해도
            괜찮아요.
          </p>
        )}
      </>
    );
  }
  if (kind === "import" && p)
    return (
      <>
        <p>
          이 기기에 남아 있는 같은 작품의 글이에요. 내가 쓴 기록인지 확인하고
          하나만 골라 주세요. 가져온 뒤 제출할 때 선생님께 전해져요.
        </p>
        {p.unreadable ? (
          <p>읽을 수 없는 기록은 제외했어요. 원래 기록은 바꾸지 않았어요.</p>
        ) : null}
        {p.items.length ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              store.importThought();
            }}
          >
            <label htmlFor="solo-thought-select">가져올 기록</label>
            <select
              id="solo-thought-select"
              required
              value={p.selected}
              onChange={(e) => store.pick(e.currentTarget.value)}
            >
              <option value="">기록 고르기</option>
              {p.items.map((v, i) => (
                <option key={i} value={i}>
                  {v.roleName} · {v.label} · {v.attempt}번째 기록
                </option>
              ))}
            </select>
            <p data-solo-thought-context>
              {p.selected !== ""
                ? "혼자 하기에서 읽은 장면의 기록이에요. 지금 수업과 장면·진행이 다를 수 있어요. 이 글은 원작 인용이 아니라 내가 쓴 생각이에요."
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
              onChange={(e) => store.excerpt(e.currentTarget.value)}
            />
            <label>
              <input
                type="checkbox"
                name="myWriting"
                required
                checked={p.consent}
                onChange={(e) => store.consent(e.currentTarget.checked)}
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
          <p>이 기기에 같은 작품으로 남긴 생각이 없어요.</p>
        )}
      </>
    );
  return null;
}
const titles = {
  compose: "내 말로 고쳐 쓰기",
  context: "지금 내 처지",
  history: "장면과 지난 대화",
  judgment: "친구의 말을 듣고 나니",
  support: "원작을 읽고 다시 들리는 말",
  memory: "혼자 한 체험 떠올리기",
  import: "수업에서 이어 볼 내 생각",
};
export function Dialogue({
  store,
  utility,
  notice,
  dialog,
  container,
}: {
  store: ClassDialogueStore;
  utility: HTMLElement;
  notice: HTMLElement;
  dialog: HTMLDialogElement;
  container: HTMLElement;
}) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot),
    s = state.screen,
    kind = state.dialog;
  const attachUtility = useCallback(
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
  const sheet = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (sheet.current) sheet.current.scrollTop = 0;
  }, [s.kind, state.room.stage]);

  useLayoutEffect(() => {
    if (state.focus.revision && !dialog.open)
      container
        .querySelector<HTMLElement>(state.focus.selector)
        ?.focus({ preventScroll: true });
  }, [container, dialog, state.focus]);
  useLayoutEffect(() => {
    dialog.className =
      kind === "compose"
        ? "conversation-writing-dialog"
        : kind === "memory" || kind === "import"
          ? "solo-thought-dialog"
          : "conversation-tools-dialog";
    dialog.setAttribute("aria-labelledby", "class-dialogue-dialog-title");
    for (const [name, type] of [
      ["role-preparation-dialog", "context"],
      ["discussion-dialog", "judgment"],
      ["reading-support", "support"],
      ["solo-memory-dialog", "memory"],
    ])
      dialog.toggleAttribute("data-" + name, kind === type);
    if (kind && !dialog.open) dialog.showModal();
    else if (!kind && dialog.open) dialog.close();
  }, [dialog, kind]);
  useLayoutEffect(() => {
    const close = () => {
      if (dialog.open) return;
      dialog.returnValue = "";
      if (store.getSnapshot().dialog) store.close();
      if (document.activeElement === document.body)
        container
          .querySelector<HTMLElement>(
            store.getSnapshot().focus.selector || "#chapter-title",
          )
          ?.focus({ preventScroll: true });
    };
    dialog.addEventListener("close", close);
    return () => dialog.removeEventListener("close", close);
  }, [container, dialog, store]);
  const before = <>
    <Feedback state={state} store={store} />
    {state.room.stage === "final" ? (
      <p className="palace-kicker">
        다시 고르기 · 처음과 같아도 좋아요. 처음 고른 행동:{" "}
        {state.first}
      </p>
    ) : null}
  </>;
  const after = <div className="classroom-paper-tools">
    {state.roleLearning &&
    ["first", "final"].includes(state.room.stage) ? (
      <button
        type="button"
        className="story-button"
        data-role-preparation
        data-conversation-extra
        onClick={() => store.open("context")}
        aria-haspopup="dialog"
      >
        지금 내 처지
      </button>
    ) : null}
    {["first", "discuss", "final"].includes(state.room.stage) ? (
      <button
        type="button"
        className="story-button quiet"
        data-solo-memory
        data-conversation-extra
        onClick={() => store.open("memory")}
        aria-haspopup="dialog"
      >
        혼자 한 체험 떠올리기
      </button>
    ) : null}
    {state.room.stage === "branch" ? (
      <button
        type="button"
        className="story-button"
        data-discussion-launch
        data-conversation-extra
        onClick={() => store.open("judgment")}
      >
        토의 전후 내 판단 보기
      </button>
    ) : null}
    <WritingTools state={state} store={store} />
  </div>;
  return (
    <>
      <nav className="chapter-nav" aria-label="이야기 이동">
        <a href="#">← 첫 화면</a>
        <span className="reader-nav-title">{state.room.role} · 함께 읽기
          {state.room.reading && <ReadingHelpButton key={state.room.round} store={store}
            round={state.room.round} notice={state.room.reading} view={state.room.reading}
            ended={state.room.reading.available} paused={state.room.paused && state.room.phase!=='closed'}
            closed={state.room.phase==='closed'}/>}
        </span>
        <span className="book-utilities" ref={attachUtility} />
      </nav>
      <div className="book-status-slot" ref={attachNotice} />
      <div className="book-spread book-plain classroom-paper-spread">
        <div className="book-copy">
          <article
            className={`palace-sheet character-work dialogue-class paper-book paper-book--scene${s.kind === "conversation" ? "" : " paper-book--text"}`}
            data-react-class-dialogue
            data-dialogue-stage={state.room.stage}
            data-character-revision={
              s.kind === "conversation" ? s.revision : undefined
            }
            data-character-page={
              s.kind === "conversation"
                ? s.page
                : s.kind === "reflection"
                  ? "finish"
                  : s.kind
            }
            data-conversation-mounted="true"
          >
            <PaperEdges />
            {s.kind === "conversation" ? (
              <Conversation state={state} store={store} before={before} after={after} />
            ) : (
              <div className="paper-spread">
                <section ref={sheet} className="paper-leaf paper-copy" aria-label="수업 본문" tabIndex={0}>
                  {before}
                  <DialogueContent state={state} store={store} />
                  {after}
                </section>
              </div>
            )}
          </article>
        </div>
      </div>
      {kind
        ? createPortal(
            <>
              <header className="solo-memory-header">
                <h2 id="class-dialogue-dialog-title">{titles[kind]}</h2>
                <form method="dialog">
                  <button className="story-button" autoFocus>
                    읽기로 돌아가기
                  </button>
                </form>
              </header>
              <DialogBody state={state} store={store} />
            </>,
            dialog,
          )
        : null}
    </>
  );
}
