import {
  createPreviewStore,
  previewKey,
  dispatchPreview,
  retryPreview,
  previewEntry,
  initialEntryReading,
} from "../../experiments/prince-preview-state.js";
import {
  createPrincePrototype,
  princePrototypeActions,
} from "../../experiments/prince-three-nights.js";
import {
  sceneBeats,
  readingQuestion,
  readingOwnWords,
  chosenMeaning,
  observationArt,
} from "../../experiments/prince-preview-content.js";
import {
  firstRequestBeats,
  firstRequestView,
} from "../../experiments/prince-first-request.js";
import { princeEntryReading } from "../../experiments/prince-entry-reading.js";
import { princeReplayComparison } from "../../experiments/prince-replay-comparison.js";
import { princeEvidenceLine } from "../../experiments/prince-reading-evidence.js";
import { playEffect } from "../../dist/sound-effects.js";
import { thoughtChanges } from "../../dist/reading-support.js";
import {
  readModelBundle,
  active,
  materials,
  beat,
  art,
  action,
  princeState,
} from "./contracts.ts";
import type {
  Bundle,
  UI,
  Action,
  Entry,
  Materials,
  EntryReading,
  Turn,
} from "./contracts.ts";
import { array, object, text } from "../contracts/common.ts";
export type Modal =
  | "records"
  | "writing"
  | "contents"
  | "entry-passages"
  | "compare"
  | "scene-detail"
  | "delete"
  | "synopsis";
const reason = (v: unknown): "storage" | "conflict" | "invalid" =>
  v === "conflict" ? "conflict" : v === "invalid" ? "invalid" : "storage";
type Ready = {
  kind: "ready";
  data: Materials;
  bundle: Bundle;
  pending: { bundle: Bundle; reason: ReturnType<typeof reason> } | null;
  cleared: boolean;
  notice: string;
  modals: Modal[];
  deleteError: string;
  focus: number;
};
export type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | Ready;
export type Options = {
  production?: boolean;
  storageKey?: string;
  scene?: string;
  storage?: () => Storage;
  load?: (signal: AbortSignal) => Promise<readonly [unknown, unknown]>;
  fresh?: boolean;
  records?: boolean;
  clearFresh?: () => void;
};
export function createPrinceStore({
  production = false,
  storageKey = previewKey,
  scene = "./scene.webp",
  storage = () => localStorage,
  load,
  fresh = false,
  records = false,
  clearFresh = () => {},
}: Options = {}) {
  let state: State = { kind: "loading" },
    model: ReturnType<typeof createPreviewStore> | null = null,
    started = false,
    disposed = false,
    loading: Promise<void> | null = null;
  const listeners = new Set<() => void>(),
    abort = new AbortController();
  const snapshot = () => state;
  function publish(next: State) {
    state = next;
    listeners.forEach((l) => l());
  }
  const current = () => (state.kind === "ready" ? state : null);
  function update(change: Partial<Omit<Ready, "kind">>) {
    const s = current();
    if (s) publish({ ...s, ...change });
  }
  function save(next: Bundle, focus = false) {
    const s = current();
    if (!s || !model) return false;
    const result = object(model.save(next));
    if (result.ok !== true) {
      update({ pending: { bundle: next, reason: reason(result.reason) } });
      return false;
    }
    update({
      bundle: readModelBundle(model.snapshot()),
      pending: null,
      cleared: false,
      notice: "",
      focus: s.focus + (focus ? 1 : 0),
    });
    return true;
  }
  function changeUi(change: Partial<UI>, focus = true) {
    const s = current();
    if (!s) return false;
    const next = structuredClone(s.pending?.bundle ?? s.bundle),
      previous = active(next).ui,
      turned =
        (change.page !== undefined && change.page !== previous.page) ||
        (change.entryReading &&
          change.entryReading.page !== previous.entryReading?.page);
    Object.assign(previous, change);
    const ok = save(next, focus);
    if (ok && turned) playEffect("page");
    return ok;
  }
  function command(type: Action, value?: string, expectedRevision?: number) {
    const s = current();
    if (!s) return;
    if (s.pending && type !== "write") return;
    const b = s.pending?.bundle ?? s.bundle,
      r = active(b).record;
    const next: unknown = dispatchPreview(b, {
      type,
      revision: expectedRevision ?? r.state.revision,
      ...(value !== undefined ? { value } : {}),
    });
    if (next === b) return;
    const parsed = readModelBundle(next);
    if (s.pending) {
      update({ pending: { ...s.pending, bundle: parsed } });
      return;
    }
    if (
      save(parsed, type !== "write") &&
      [
        "request",
        "ask_stay",
        "finish_request",
        "confirm",
        "withdraw",
        "say_goodbye",
        "ask_about_egypt",
        "ask_city_report",
        "ask_leave_for_egypt",
      ].includes(type)
    )
      playEffect("confirm");
  }
  function close(kind: Modal) {
    const s = current();
    if (!s) return;
    const i = s.modals.indexOf(kind);
    if (i >= 0) update({ modals: s.modals.slice(0, i), deleteError: "" });
  }
  function initial(entry?: Entry): EntryReading | null {
    const s = current();
    if (!s) return null;
    const raw: unknown = initialEntryReading(
      s.pending?.bundle ?? s.bundle,
      entry ?? active(s.pending?.bundle ?? s.bundle),
    );
    if (raw === null) return null;
    const v = object(raw);
    return {
      version: text(v.version),
      page: Number(v.page),
      note: text(v.note),
      entered: v.entered === true,
    };
  }
  function trace(entry: Entry) {
    return entry.record.state.history.map((turn: Turn) => {
      const target = turn.target
        ? {
            seamstress: "어머니와 아이",
            writer: "청년",
            matchgirl: "성냥팔이 아이",
          }[turn.target]
        : "";
      return `${turn.night}번째 밤 · ${turn.action === "F" ? "오늘 부탁을 마쳤다" : turn.action === "K" ? `${target}에게 전하는 부탁을 거두었다` : `${target}에게 보석을 전했다`}${turn.authored?.trim() ? ` — 내가 쓴 말: ${turn.authored} · 이야기에 전한 뜻: ${chosenMeaning(turn)}` : ""}`;
    });
  }
  function download(onlyId?: string) {
    const s = current();
    if (!s) return;
    const b = s.pending?.bundle ?? s.bundle,
      entries = onlyId
        ? b.attempts.filter((e) => e.record.id === onlyId)
        : b.attempts;
    const value = [
      "행복한 왕자 · 세 밤 — 이 기기의 개인 기록",
      "작품에서 출발한 가상 체험입니다. 내가 쓴 말과 이야기에 전한 뜻을 구분해 읽어요.",
      ...entries.map((entry, index) => {
        const lines = [`${index + 1}번째 체험`, trace(entry).join("\n")],
          u = entry.ui;
        if (u.entryReading)
          lines.push(
            `체험 전 원작 대목: ${princeEntryReading.source} · 한국어 옮김`,
            `체험 전 생각: ${u.entryReading.note || "글로 남기지 않음"}`,
          );
        if (entry.record.state.draft)
          lines.push("쓰던 말: " + entry.record.state.draft);
        const page =
          u.evidence !== null ? s.data.reading.pages[u.evidence] : null;
        if (page)
          lines.push(
            `근거로 고른 대목: ${page.title} (${page.kind.replace(/제작진\s*/g, "")})`,
            page.text,
          );
        const marked = princeEvidenceLine(u.evidenceMark);
        if (marked) lines.push(`${marked.label}에서 짚은 말: “${marked.text}”`);
        const thought = Object.entries(thoughtChanges).find(
          ([k]) => k === u.thoughtChange,
        )?.[1];
        if (thought) lines.push("읽고 난 내 생각: " + thought);
        lines.push(
          "내가 남긴 생각: " + (u.reflection || "아직 남기지 않았어요."),
        );
        return lines.join("\n\n");
      }),
    ].join("\n\n────────────────────\n\n");
    const url = URL.createObjectURL(
        new Blob(["\uFEFF", value], { type: "text/plain;charset=utf-8" }),
      ),
      link = document.createElement("a");
    link.href = url;
    link.download = "행복한-왕자-내-글.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function initialize() {
    if (loading) return loading;
    loading = (async () => {
      try {
        if (!load) throw Error("원고 파일을 읽지 못했습니다.");
        const [script, reading] = await load(abort.signal),
          data = materials(script, reading);
        if (data.reading.pages.length !== 13)
          throw Error("원작 대목 자료를 확인하지 못했습니다.");
        if (disposed) return;
        const isNew = storage().getItem(storageKey) === null;
        model = createPreviewStore(storage(), storageKey, {
          entryReading: production,
        });
        publish({
          kind: "ready",
          data,
          bundle: readModelBundle(model.snapshot()),
          pending: null,
          cleared: false,
          notice: "",
          modals: [],
          deleteError: "",
          focus: 1,
        });
        if (fresh && production && !isNew) {
          startNew();
          if (!current()?.pending) clearFresh();
        } else if (isNew && records) {
          update({ cleared: true });
        } else if (isNew) {
          if (save(readModelBundle(model.snapshot())) && fresh) clearFresh();
        }
        if (records && !current()?.pending) update({ modals: ["records"] });
      } catch (e) {
        if (!disposed)
          publish({
            kind: "error",
            message:
              e instanceof Error ? e.message : "원고 파일을 읽지 못했습니다.",
          });
      }
    })();
    return loading;
  }
  function startNew() {
    const s = current();
    if (!s || !model || s.pending) return;
    const next = readModelBundle(model.snapshot());
    if (!s.cleared) {
      const raw: unknown = createPrincePrototype(),
        candidate = object(raw);
      const item: unknown = previewEntry(raw, { entryReading: production });
      next.activeId = text(candidate.id);
      const b = readModelBundle({
        ...next,
        attempts: [...next.attempts, item],
      });
      if (save(b, true)) update({ modals: [] });
    } else if (save(next, true)) update({ modals: [] });
  }
  const beforeUnload = (e: BeforeUnloadEvent) => {
    if (current()?.pending) {
      e.preventDefault();
      e.returnValue = "";
    }
  };
  return {
    getSnapshot: snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    production,
    scene,
    storageKey,
    start() {
      if (!started) {
        started = true;
        window.addEventListener("beforeunload", beforeUnload);
      }
      return initialize();
    },
    dispose() {
      disposed = true;
      abort.abort();
      if (typeof window !== "undefined")
        window.removeEventListener("beforeunload", beforeUnload);
      listeners.clear();
    },
    initialize,
    changeUi,
    command,
    initial,
    trace,
    download,
    startNew,
    open(kind: Modal) {
      const s = current();
      if (!s || s.modals.includes(kind)) return;
      if (s.pending && !["delete", "synopsis"].includes(kind)) return;
      update({ modals: [...s.modals, kind], deleteError: "" });
    },
    close,
    changeEntry(change: Partial<EntryReading>) {
      const s = current();
      if (!s) return;
      const first = active(s.pending?.bundle ?? s.bundle).ui.entryReading;
      if (first)
        changeUi(
          { entryReading: { ...first, ...change } },
          change.page !== undefined || change.entered === true,
        );
    },
    retrySave() {
      const s = current();
      if (s?.pending && s.pending.reason !== "conflict")
        return save(s.pending.bundle, true);
      return false;
    },
    retryNight() {
      const s = current();
      if (!s || s.pending) return;
      const candidate: unknown = retryPreview(s.bundle);
      if (candidate) save(readModelBundle(candidate), true);
    },
    selectRecord(id: string) {
      const s = current();
      if (!s || s.pending) return;
      const next = structuredClone(s.bundle);
      next.activeId = id;
      if (save(next, true)) update({ modals: [] });
    },
    deleteRecords() {
      const s = current();
      if (!s || !model) return;
      const result = object(model.clear());
      if (result.ok !== true) {
        update({
          deleteError:
            result.reason === "conflict"
              ? "다른 탭에서 기록이 바뀌었어요. 취소를 눌러 돌아간 뒤, 글을 내려받고 새로 열어 주세요."
              : "지우지 못했어요. 기록은 그대로 있어요. 다시 시도해 주세요.",
        });
        return;
      }
      update({
        bundle: readModelBundle(model.snapshot()),
        pending: null,
        cleared: true,
        notice: "세 밤 기록을 이 기기에서 지웠어요.",
        modals: [],
        focus: s.focus + 1,
      });
    },
    hasOldPrince() {
      try {
        const v = object(
          JSON.parse(storage().getItem("iyagi-experience-records-v1") ?? "{}"),
        );
        return (
          Array.isArray(v.records) &&
          v.records.some((v) => {
            const r = object(v);
            return r.work === "happy-prince-v1" && r.role === "prince-statue";
          })
        );
      } catch {
        return false;
      }
    },
    model() {
      const s = current();
      if (!s) throw Error("체험을 준비하는 중입니다.");
      const e = active(s.bundle),
        st = e.record.state,
        beats = array(
          firstRequestBeats(
            st,
            sceneBeats(s.data.manuscript, st),
            e.ui.firstRequestPresentation,
          ),
          beat,
        ),
        index = Math.min(e.ui.beat, beats.length - 1),
        b = beats[index];
      if (!b) throw Error("이 장면의 글을 확인하지 못했어요.");
      const raw: unknown = firstRequestView(
          st,
          index,
          b,
          e.ui.firstRequestPresentation,
          e.ui.firstLook,
        ),
        view = raw ? beat(raw) : null,
        departed =
          st.phase === "closure_response" &&
          ["say_goodbye", "ask_about_egypt"].includes(st.closureAction ?? "") &&
          index === beats.length - 1;
      return {
        entry: e,
        s: st,
        beats,
        index,
        beat: b,
        view,
        departed,
        art: art(
          observationArt(
            st,
            index,
            departed && view ? { ...view, scene: "away" } : view,
          ),
        ),
        actions: array(princePrototypeActions(e.record), action).filter(
          (a) => a !== "write",
        ),
      };
    },
    readingModel() {
      const s = current();
      if (!s) throw Error("체험을 준비하는 중입니다.");
      const entry = active(s.bundle),
        page = s.data.reading.pages[entry.ui.page];
      if (!page) throw Error("원작 대목을 찾지 못했어요.");
      const parent = s.bundle.attempts.find(
        (e) => e.record.id === entry.record.parentId,
      );
      const raw: unknown = parent
        ? princeReplayComparison(parent.record, entry.record)
        : null;
      let comparison = null;
      if (raw) {
        const v = object(raw);
        const path = (value: unknown) => {
          const p = object(value),
            result = princeState(p.result),
            turn = result.history.find((t) => t.night === 2);
          if (!turn) throw Error("두 번째 밤의 선택을 확인하지 못했어요.");
          return { result, turn };
        };
        comparison = {
          start: princeState(v.start),
          before: path(v.before),
          after: path(v.after),
          sameAction: v.sameAction === true,
        };
      }
      return {
        entry,
        page,
        parent,
        comparison,
        question: text(readingQuestion(page, entry.record)),
        own: text(readingOwnWords(page, entry.record, s.data.manuscript)),
      };
    },
  };
}
export type PrinceStore = ReturnType<typeof createPrinceStore>;
