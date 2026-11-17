import { LiteraryReader, openingScenes } from "../../dist/literary-reader.js";
import { ReadingRoom } from "../../dist/reading-room.js";
import {
  readingParts,
  readerSequence,
  decideReader,
} from "../../dist/literary-reader-state.js";
import {
  readingComparisons,
  comparisonCapacity,
  isReadingActivity,
} from "../../dist/reading-activity.js";
import { readingNotePrefix } from "../../dist/reading-notes.js";
import { playEffect } from "../../dist/sound-effects.js";
import { editorialText } from "../../dist/editorial-copy.js";
import {
  readerManuscript,
  readerState,
  readerNote,
  deepRoom,
  readerPage,
  readerBlock,
} from "../contracts/deep-reading.ts";
import { writingModel } from "../contracts/room.ts";
import { object, array, text, numeric } from "../contracts/common.ts";
import { soloThoughts, appendSoloThought } from "../../dist/solo-to-class.js";
type Mode = "solo" | "class" | "records";
type Thought = {
  label: string;
  text: string;
  role: string;
  roleName: string;
  edition: string;
  attempt: number;
};
type Picker = {
  scope: string;
  field: string;
  items: Thought[];
  unreadable: boolean;
  selected: string;
  excerpt: string;
  consent: boolean;
  error: string;
};
export function createDeepReadingStore(
  reader: LiteraryReader,
  owner: ReadingRoom,
  mode: Mode,
) {
  const room = owner.room,
    writer = owner.writing,
    listeners = new Set<() => void>();
  let disposed = false,
    composing = false,
    focus = { revision: 0, selector: "#chapter-title" },
    feedback = "",
    picker: Picker | null = null;
  let editor: { id: string; position: string; question: string } | null = null,
    returnEditor: string | null = null;
  const openNotes = new Set<string>();
  let data: ReturnType<typeof readerManuscript> | null = null,
    rawData: unknown = null,
    parseError = false,
    positionKey = "";
  const cursors = new Map<string, { start: number; end: number }>();
  function focusOn(selector = "#chapter-title") {
    focus = { revision: focus.revision + 1, selector };
  }
  function parse() {
    if (rawData !== reader.data) {
      rawData = reader.data;
      parseError = false;
      try {
        data = rawData ? readerManuscript(rawData) : null;
      } catch {
        data = null;
        parseError = true;
      }
    }
  }
  function field() {
    if (mode !== "class") return null;
    const r = deepRoom(room.snapshot),
      s = readerState(reader.state);
    if (
      !writer?.enabled ||
      !r ||
      (!["reflection", "finish"].includes(s.position) &&
        r.phase !== "closed" &&
        !r.excluded)
    )
      return null;
    return r.phase === "playing" && !r.excluded
      ? s.question
        ? `reflection:${s.question}`
        : s.position === "finish"
          ? "decision"
          : null
      : null;
  }
  function writeVisible() {
    const r = deepRoom(room.snapshot),
      s = readerState(reader.state);
    return Boolean(
      mode === "class" &&
      writer?.enabled &&
      r &&
      (r.phase === "closed" ||
        r.excluded ||
        ["reflection", "finish"].includes(s.position)),
    );
  }
  function locked() {
    return mode === "class" ? Boolean(owner.blocked()) : false;
  }
  function view() {
    if (mode === "class") {
      if (isReadingActivity(room.snapshot) && !room.snapshot.contentChanged)
        reader.activityVersion = text(room.snapshot.activityVersion);
      owner.sync();
    }
    parse();
    const s = readerState(reader.state),
      r = mode === "solo" ? null : deepRoom(room.snapshot),
      review = reader.reviewReturn
        ? {
            position: text(reader.reviewReturn.position),
            anchor: numeric(reader.reviewReturn.anchor),
          }
        : null;
    const partList = array(data ? reader.parts() : [], (v) => {
        const p = object(v);
        return {
          start: numeric(p.start),
          end: numeric(p.end),
          blocks: array(p.blocks, readerBlock),
        };
      }),
      index = reader.partIndex(),
      part = partList[index] ?? null;
    const sceneValue =
        data && !(reader.improved && review)
          ? object(openingScenes)[s.position]
          : null,
      scene = sceneValue
        ? (() => {
            const a = object(sceneValue),
              d = a.detail == null ? null : object(a.detail);
            return {
              title: text(a.title),
              label: text(a.label),
              image: text(a.image),
              alt: text(a.alt),
              lines: array(a.lines, text),
              passages: array(a.passages, text),
              detail: d ? { image: text(d.image), alt: text(d.alt) } : null,
            };
          })()
        : null;
    const page = data?.pages.find((p) => p.id === s.position) ?? null;
    const prompt = data?.reflection.find((p) => p.id === s.question) ?? null;
    const decision = data?.decisions[s.position === "d1" ? 0 : 1] ?? null;
    const candidate = text(
      reader.lockedChoice() ||
        s.candidate ||
        (s.position === "d2-final" ? s.choices.initial : "") ||
        "",
    );
    const notes = Object.fromEntries(
      [
        "decision",
        ...(data?.reflection.map((p) => `reflection:${p.id}`) ?? []),
      ].map((slot) => [
        slot,
        readerNote(reader.notes.entry(reader.noteScope, slot)),
      ]),
    );
    const groups =
      mode === "class" &&
      r?.stage === "compare" &&
      reader.data &&
      room.snapshot?.current?.paths
        ? array(
            readingComparisons(
              room.snapshot.current.paths,
              reader.data,
              reader.activityVersion,
            ),
            (v) => {
              const g = object(v);
              return {
                page: readerPage(g.page),
                paths: array(g.paths, (v) => {
                  const p = object(v);
                  return {
                    nickname: text(p.nickname),
                    first: text(p.first),
                    initial: text(p.initial),
                    final: text(p.final),
                  };
                }),
              };
            },
          )
        : [];
    const ci = r?.comparison?.index ?? 0,
      group = groups[ci] ?? null,
      comparisonParts = group
        ? array(
            readingParts(group.page, comparisonCapacity(reader.capacity())),
            (v) => {
              const p = object(v);
              return {
                end: numeric(p.end),
                blocks: array(p.blocks, readerBlock),
              };
            },
          )
        : [],
      cp = Math.max(
        0,
        comparisonParts.findIndex((p) => (r?.comparison?.anchor ?? 0) < p.end),
      );
    const records =
      mode === "records"
        ? array(owner.records, (v) => {
            const a = object(v),
              c = object(a.choices),
              labels = object(a.labels ?? {});
            return {
              id: text(a.id),
              scope: typeof a.noteScope === "string" ? a.noteScope : "",
              done: a.done === true,
              closed: a.closed === true,
              first: text(labels.first || c.first || "아직 고르지 않음"),
              initial: text(labels.initial || c.initial || "아직 고르지 않음"),
              final: text(labels.final || c.final || "아직 고르지 않음"),
              question:
                typeof a.questionText === "string"
                  ? a.questionText
                  : typeof a.question === "string"
                    ? a.question
                    : "",
              notes: owner.ownsNotes(v)
                ? Object.entries(notes).filter(
                    ([, n]) => n.passage || n.memo || n.warning,
                  )
                : [],
            };
          })
        : [];
    const e = writeVisible() ? writer?.entry() : null,
      writing = e ? writingModel(e, writer?.cleared() ?? []) : null,
      f = field();
    return {
      mode,
      s,
      openNotes: [...openNotes],
      noteKey: `${s.position}:${s.question}`,
      room: r,
      ready: Boolean(data),
      error: reader.error || parseError,
      data,
      review,
      page,
      scene,
      parts: partList,
      index,
      part,
      prompt,
      decision,
      candidate,
      choiceLocked: Boolean(reader.lockedChoice()),
      refined: reader.refined,
      improved: reader.improved,
      notes,
      noteSlot: reader.noteSlot(),
      blocked: locked(),
      feedback,
      focus,
      records,
      warning: mode === "solo" ? "" : owner.warning,
      noteNotice: mode === "records" ? owner.noteNotice || "" : "",
      network:
        mode === "solo"
          ? null
          : {
              busy: room.busy,
              connected: room.connected,
              pending: Boolean(room.pending),
              error: room.error || "",
              storage: room.storageWarning || "",
              unavailable: room.unavailable,
            },
      mismatch:
        mode === "class" &&
        Boolean(reader.data) &&
        reader.contentDigest !== room.snapshot?.contentDigest,
      comparison: group
        ? {
            group,
            index: ci,
            total: groups.length,
            parts: comparisonParts,
            part: cp,
            current: comparisonParts[cp] ?? null,
            last: ci === groups.length - 1 && cp === comparisonParts.length - 1,
          }
        : null,
      writing,
      writingEnabled: mode === "class" && Boolean(writer?.enabled),
      field: f,
      draft: f && writer ? writer.value(f) : "",
      blankOverSubmitted: Boolean(
        e?.own?.reflections.some(
          (v: { passage: string; text: string }) =>
            v.text &&
            (f
              ? v.passage === f && !Object.hasOwn(e.drafts, f)
              : !Object.keys(e.drafts).length),
        ),
      ),
      finishLabel: writer?.finishLabel() || "",
      picker,
    };
  }
  let state = view();
  function scheduleWriting() {
    const e = writeVisible() ? writer?.entry() : null;
    if (!e || e.loaded || e.busy || !room.connected) return;
    e.loaded = true;
    queueMicrotask(() => {
      if (disposed || writer?.entry() !== e) return;
      void (e.pending && !e.held
        ? writer.submit({ resendOnly: true })
        : writer.load());
    });
  }
  function refresh() {
    if (disposed) return;
    const next = view(),
      key = `${next.mode}:${next.room?.round ?? ""}:${next.room?.phase ?? ""}:${next.room?.stage ?? ""}:${next.s.position}:${next.s.anchor}:${next.review?.position ?? ""}:${next.room?.comparison?.index ?? ""}:${next.room?.comparison?.anchor ?? ""}`;
    if (positionKey && key !== positionKey) {
      focusOn();
      feedback = "";
    }
    positionKey = key;
    state = { ...next, focus, feedback };
    listeners.forEach((l) => l());
    scheduleWriting();
  }
  reader.redraw = (move = true) => {
    if (move) focusOn();
    refresh();
  };
  const disconnect = mode === "class" ? writer?.connectReact(refresh) : null;
  function current() {
    return (
      !disposed &&
      (mode === "solo"
        ? location.hash === "#reading-preview"
        : mode === "records"
          ? location.hash === "#reading-records"
          : location.hash === "#room")
    );
  }
  const resize = () => {
    if (current()) refresh();
  };
  const storage = (e: StorageEvent) => {
    if (
      current() &&
      reader.notes.storage &&
      (!e.key || (e.key.startsWith(readingNotePrefix) && e.newValue === null))
    ) {
      reader.notes.entries.clear();
      refresh();
    }
  };
  window.addEventListener("resize", resize);
  window.addEventListener("storage", storage);
  const api = {
    getSnapshot: () => state,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    refresh,
    start() {
      if (!reader.data && !reader.loading && !reader.error) void reader.load();
      scheduleWriting();
    },
    dispose() {
      disposed = true;
      disconnect?.();
      if (reader.redraw) reader.redraw = null;
      window.removeEventListener("resize", resize);
      window.removeEventListener("storage", storage);
      if (mode === "class" && writer) writer.composing = false;
      listeners.clear();
    },
    select(value: string) {
      if (locked() || !state.decision?.options.some((o) => o.id === value))
        return;
      reader.state.candidate = value;
      refresh();
    },
    async action(action: string, value = "") {
      if (disposed) return;
      if (action === "retry") {
        if (parseError) {
          reader.manuscripts = null;
          rawData = null;
          data = null;
          parseError = false;
        }
        reader.error = false;
        void reader.load();
        refresh();
        return;
      }
      if (!reader.data) return;
      if (action === "mark-passage") {
        if (!state.review || !state.page) return;
        const scene = state.scene,
          blocks = scene
            ? scene.lines.map((t) => ({
                kind: "fiction",
                label: scene.label,
                text: t,
              }))
            : (state.part?.blocks ?? []).map((b) => ({
                ...b,
                label: editorialText(reader.data.labels[b.kind]),
              }));
        const passage = {
          page: state.page.id,
          title: scene ? scene.title : state.page.title,
          start: state.part?.start ?? 0,
          end: state.part?.end ?? blocks.reduce((n, b) => n + b.text.length, 0),
          text: blocks.map((b) => b.text).join("\n\n"),
          blocks,
        };
        const ok = reader.notes.update(reader.noteScope, reader.noteSlot(), {
          passage,
        });
        feedback = ok
          ? "다시 볼 쪽을 표시했어요."
          : reader.notes.entry(reader.noteScope, reader.noteSlot()).warning;
        refresh();
        return;
      }
      if (action === "clear-note") {
        if (!window.confirm("이 쪽 표시와 메모를 지울까요?")) return;
        reader.notes.clear(reader.noteScope, value);
        refresh();
        return;
      }
      if (composing) return;
      if (action === "reread" && !state.review)
        returnEditor =
          editor &&
          editor.position === state.s.position &&
          editor.question === state.s.question
            ? editor.id
            : null;
      if (mode === "class") {
        if (locked()) return;
        const target = { dataset: { question: value, page: value } };
        await owner.act(action, target);
        if (action === "question")
          focusOn(`[data-question="${CSS.escape(value)}"]`);
        if (action === "return" && returnEditor) {
          focusOn(`#${CSS.escape(returnEditor)}`);
          returnEditor = null;
        }
        refresh();
        return;
      }
      if (mode === "records") return;
      if (action === "commit") {
        const next = decideReader(
          reader.state,
          reader.state.candidate ||
            (reader.state.position === "d2-final"
              ? reader.state.choices.initial
              : null),
        );
        if (next === reader.state) return;
        reader.state = next;
        playEffect("confirm");
        focusOn();
        refresh();
        return;
      }
      if (action === "question") {
        reader.state.question = value || null;
        focusOn(`[data-question="${CSS.escape(value)}"]`);
        refresh();
        return;
      }
      if (action === "reread") {
        if (!state.data?.pages.some((p) => p.id === value)) return;
        reader.reviewReturn ||= {
          position: reader.state.position,
          anchor: reader.state.anchor,
        };
        reader.move(value);
        return;
      }
      if (action === "return" && reader.reviewReturn) {
        const back = reader.reviewReturn;
        reader.reviewReturn = null;
        reader.move(back.position, back.anchor);
        if (returnEditor) {
          focusOn(`#${CSS.escape(returnEditor)}`);
          returnEditor = null;
          refresh();
        }
        return;
      }
      const parts = reader.parts(),
        index = reader.partIndex();
      if (action === "next" && index < parts.length - 1) {
        reader.move(reader.state.position, parts[index + 1].start);
        return;
      }
      if (action === "previous" && index > 0) {
        reader.move(reader.state.position, parts[index - 1].start);
        return;
      }
      if (reader.reviewReturn && action === "previous") return;
      const seq = readerSequence(reader.state),
        step = seq.indexOf(reader.state.position);
      if (action === "previous" && step > 0) {
        const prev = seq[step - 1],
          page = reader.data.pages.find((p: { id: string }) => p.id === prev);
        reader.move(
          prev,
          page ? readingParts(page, reader.capacity()).at(-1).start : 0,
        );
      }
      if (action === "next" && step < seq.length - 1)
        reader.move(seq[step + 1]);
    },
    note(slot: string, value: string) {
      if (value.length > 500 || !Object.hasOwn(state.notes, slot)) return;
      reader.notes.update(reader.noteScope, slot, { memo: value });
      refresh();
    },
    noteOpen(key: string, open: boolean) {
      if (openNotes.has(key) === open) return;
      if (open) openNotes.add(key);
      else openNotes.delete(key);
      refresh();
    },
    cursor(id: string, start: number, end: number) {
      cursors.set(id, { start, end });
      editor = { id, position: state.s.position, question: state.s.question };
    },
    getCursor(id: string) {
      return cursors.get(id) ?? null;
    },
    composition(active: boolean) {
      composing = active;
      if (mode === "class" && writer) {
        writer.composing = active;
        if (!active) {
          const deferred = writer.deferredRender;
          writer.deferredRender = null;
          deferred?.();
        }
      }
    },
    ready() {
      if (!room.busy && !room.pending && room.connected) {
        const me = state.room?.players.find((p) => p.id === state.room?.me);
        void room.command("ready", { ready: !me?.ready });
      }
    },
    retryRoom() {
      void room.retry();
    },
    forget() {
      room.forget();
      location.hash = "#group";
    },
    download() {
      owner.download();
    },
    clearRecord(scope: string, slot: string) {
      const record = owner.records.find(
        (r: { noteScope: string }) =>
          r.noteScope === scope && owner.ownsNotes(r),
      );
      if (record && window.confirm("이 쪽 표시와 메모를 지울까요?")) {
        reader.notes.clear(scope, slot);
        refresh();
      }
    },
    clearDevice() {
      if (
        window.confirm(
          "이 기기에 저장된 읽기 메모를 모두 지울까요? 지금 열려 있는 다른 창의 혼자 읽기 메모는 그 창을 닫으면 사라져요.",
        )
      ) {
        owner.noteNotice = reader.notes.clearDevice()
          ? "기기에 저장된 읽기 메모를 지웠어요."
          : "일부 메모를 지우지 못했어요. 저장 설정을 확인하고 다시 지워 주세요.";
        refresh();
      }
    },
    draft(value: string) {
      const id = field();
      if (!id || !writer || value.length > 500) return;
      writer.change(id, { ...writer.entry()?.drafts[id], text: value });
      refresh();
    },
    copyNote() {
      const id = field(),
        note = id ? reader.notes.entry(reader.noteScope, id).note : null;
      if (!id || !note || !writer || writer.entry()?.busy) return;
      if (
        writer.value(id) &&
        !window.confirm("제출 칸에 쓰던 글을 이 메모로 바꿀까요?")
      )
        return;
      writer.change(id, {
        text: note.memo,
        ...(note.passage
          ? {
              anchor: {
                page: note.passage.page,
                start: note.passage.start,
                end: note.passage.end,
              },
            }
          : {}),
      });
      focusOn(`[data-class-writing-field="${id}"]`);
      refresh();
    },
    async submitWriting() {
      if (!locked() && !composing) await writer?.submit();
    },
    async loadWriting() {
      if (!writer?.entry()?.busy) await writer?.load();
    },
    downloadWriting() {
      writer?.download();
    },
    clearWriting() {
      if (
        writer &&
        !writer.entry()?.busy &&
        window.confirm(
          "이 기기의 제출 칸만 비울까요? 선생님께 이미 낸 글과 내 메모는 남아요.",
        )
      ) {
        writer.clear();
        refresh();
      }
    },
    async skipWriting() {
      if (locked() || composing) return;
      writer?.holdPending();
      await owner.act("next", {}, { skipWriting: true });
      refresh();
    },
    openThought() {
      const id = field();
      if (
        !id ||
        !writer ||
        state.room?.phase !== "playing" ||
        writer.entry()?.busy
      )
        return;
      const d = object(soloThoughts(writer.storage(), "happy-prince-v1"));
      picker = {
        scope: writer.context()?.id || "",
        field: id,
        items: array(d.items, (v) => {
          const i = object(v);
          return {
            label: text(i.label),
            text: text(i.text),
            role: text(i.role),
            roleName: text(i.roleName),
            edition: text(i.edition),
            attempt: numeric(i.attempt),
          };
        }),
        unreadable: d.unreadable === true,
        selected: "",
        excerpt: "",
        consent: false,
        error: "",
      };
      refresh();
    },
    closeThought() {
      picker = null;
      refresh();
    },
    thoughtSelect(index: string) {
      if (picker) {
        picker = {
          ...picker,
          selected: index,
          excerpt: picker.items[Number(index)]?.text ?? "",
          consent: false,
          error: "",
        };
        refresh();
      }
    },
    thoughtExcerpt(value: string) {
      if (picker) {
        picker = { ...picker, excerpt: value, error: "" };
        refresh();
      }
    },
    thoughtConsent(value: boolean) {
      if (picker) {
        picker = { ...picker, consent: value };
        refresh();
      }
    },
    applyThought() {
      if (!picker || !picker.consent || composing || !writer) return;
      const item = picker.items[Number(picker.selected)];
      if (!item || picker.selected === "") return;
      if (
        picker.scope !== writer.context()?.id ||
        picker.field !== field() ||
        state.room?.phase !== "playing" ||
        writer.entry()?.busy
      ) {
        picker = {
          ...picker,
          error:
            "수업 화면이 바뀌었어요. 닫고 현재 글 칸에서 다시 가져와 주세요.",
        };
        refresh();
        return;
      }
      const selected = picker;
      try {
        const text = appendSoloThought(
          writer.value(picker.field),
          item,
          picker.excerpt,
          500,
        );
        writer.change(picker.field, {
          ...writer.entry()?.drafts[picker.field],
          text,
        });
        focusOn(`[data-class-writing-field="${picker.field}"]`);
        picker = null;
      } catch (e) {
        picker = {
          ...selected,
          error:
            e instanceof Error ? e.message : "가져올 부분을 확인해 주세요.",
        };
      }
      refresh();
    },
  };
  positionKey = `${state.mode}:${state.room?.round ?? ""}:${state.room?.phase ?? ""}:${state.room?.stage ?? ""}:${state.s.position}:${state.s.anchor}:${state.review?.position ?? ""}:${state.room?.comparison?.index ?? ""}:${state.room?.comparison?.anchor ?? ""}`;
  return api;
}
export type DeepReadingStore = ReturnType<typeof createDeepReadingStore>;
export type DeepReadingState = ReturnType<DeepReadingStore["getSnapshot"]>;
