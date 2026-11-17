import { array, object, text, numeric } from "../contracts/common.ts";
import { attemptReading } from "../contracts/room.ts";
import {
  advance,
  connectionText,
  episodeFor,
  programAction,
  submitAction,
  validAttempt,
} from "../../dist/story-engine.js";
import { sceneArtFor } from "../../dist/scene-art.js";
import { playEffect } from "../../dist/sound-effects.js";

export type ArchiveBridge = {
  read(): unknown;
  update(value: Record<string, unknown>): boolean;
  retrySave(): void;
  retry(): void;
  navigate(hash: string): void;
  returnRoom(): void;
};
type Reading = { step: number; index: number; thought: boolean };
export function createArchiveStore(bridge: ArchiveBridge) {
  let raw: Record<string, unknown> = {},
    reading: Reading = { step: 0, index: 0, thought: false },
    selected = "",
    previousKey = "",
    attemptId = "",
    focus = { revision: 1, selector: "#chapter-title" },
    disposed = false;
  const listeners = new Set<() => void>();
  function focusOn(selector = "#chapter-title") {
    focus = { revision: focus.revision + 1, selector };
  }
  function read() {
    const input = object(bridge.read());
    if (!validAttempt(input.attempt))
      throw new Error("지난 이야기의 판본을 확인해 주세요.");
    raw = object(input.attempt);
    const a = attemptReading(raw);
    if (!a) throw new Error("지난 이야기를 확인해 주세요.");
    const e = object(episodeFor(raw)),
      actions = array(raw.actions, text),
      key = `${a.record.id}:${a.record.stage}:${actions.join(":")}`;
    if (attemptId !== a.record.id) {
      attemptId = a.record.id;
      reading = {
        step: a.reading ? 2 : 0,
        index: Math.max(
          0,
          a.passages.findIndex((p) => p.id === a.reading?.id),
        ),
        thought: false,
      };
    }
    if (previousKey !== key) {
      selected = "";
      previousKey = key;
      focusOn();
    }
    const index =
        a.record.stage === "response" ? actions.length - 1 : actions.length,
      active = array(e.scenes, object)[index],
      role = active
        ? array(e.roles, object).find((r) => r.id === active.actor)
        : null;
    const scene = active
      ? {
          title: text(active.title),
          text: text(active.text),
          prompt: text(active.prompt),
          actor: text(role?.name ?? ""),
          manual: raw.mode === "preview" || active.actor === raw.role,
          choices: array(active.choices, (v) => {
            const c = object(v);
            return { id: text(c.id), label: text(c.label) };
          }),
          index,
          total: array(e.scenes, object).length,
          connection: index > 0 ? text(connectionText(raw, index)) : "",
        }
      : null;
    const art = reading.step === 0 ? sceneArtFor(text(e.id), raw) : null;
    const image =
      art == null
        ? null
        : (() => {
            const r = object(art);
            return {
              src: text(r.src),
              width: numeric(r.width),
              height: numeric(r.height),
            };
          })();
    return {
      a,
      scene,
      art: image,
      reading,
      selected,
      focus,
      key,
      storageBlocked: input.storageBlocked === true,
      canCompare: input.canCompare === true,
      compareLabel: text(input.compareLabel ?? ""),
      newRound: input.newRound === true,
      warning: text(input.warning ?? ""),
    };
  }
  let state = read();
  function refresh() {
    if (disposed) return;
    state = read();
    listeners.forEach((l) => l());
  }
  function update(values: Record<string, unknown>) {
    if (disposed) return;
    bridge.update({ ...raw, ...values });
    refresh();
  }
  function passage() {
    return state.a.passages[
      Math.max(0, Math.min(reading.index, state.a.passages.length - 1))
    ];
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    refresh,
    dispose() {
      disposed = true;
      listeners.clear();
    },
    select(value: string) {
      if (
        state.a.record.stage === "scene" &&
        state.scene?.choices.some((c) => c.id === value)
      ) {
        selected = value;
        refresh();
      }
    },
    command(type: "confirm" | "program" | "next" | "finish", key: string) {
      if (disposed || key !== state.key) return;
      let next: unknown = raw;
      if (
        type === "confirm" &&
        selected &&
        state.scene?.manual &&
        state.a.record.stage === "scene"
      )
        next = submitAction(raw, selected);
      if (
        type === "program" &&
        !state.scene?.manual &&
        state.a.record.stage === "scene"
      )
        next = submitAction(raw, programAction(raw));
      if (type === "next") next = advance(raw);
      if (type === "finish" && state.a.record.stage === "compare")
        next = { ...raw, stage: "finish" };
      if (next !== raw) {
        if (type === "confirm") playEffect("confirm");
        bridge.update(object(next));
        refresh();
      }
    },
    reading(
      action:
        | "original"
        | "story"
        | "interpret"
        | "rebind"
        | "thought"
        | "reason"
        | "thinking"
        | "toggle",
    ) {
      const a = state.a,
        p = passage();
      if (action === "original") reading = { ...reading, step: 1 };
      else if (action === "story") reading = { ...reading, step: 0 };
      else if (action === "thinking")
        reading = {
          ...reading,
          step: 1,
          index: Math.max(
            0,
            a.passages.findIndex((p) => !p.readingOnly),
          ),
        };
      else if (action === "reason") reading = { ...reading, step: 3 };
      else if (action === "thought")
        reading = {
          ...reading,
          step: 2,
          index: Math.max(
            0,
            a.passages.findIndex((p) => p.id === a.reading?.id),
          ),
        };
      else if (action === "toggle")
        reading = { ...reading, thought: !reading.thought };
      else if (p && !p.readingOnly) {
        if (
          a.support &&
          (!a.reading || !a.record.reflection.trim() || action === "rebind")
        )
          update({ reading: { passageId: p.id, interpretation: "" } });
        reading = { ...reading, step: 2 };
      }
      focusOn(
        action === "toggle" && reading.thought
          ? "#reflection"
          : "#chapter-title",
      );
      refresh();
    },
    turn(delta: number, source = false) {
      const length = source
        ? state.a.passages.length
        : state.a.experienced.length;
      reading = {
        ...reading,
        index: Math.max(0, Math.min(length - 1, reading.index + delta)),
      };
      focusOn();
      refresh();
    },
    interpretation(index: number) {
      const p = passage(),
        interpretation = p?.interpretations[index];
      if (p && interpretation)
        update({ reading: { passageId: p.id, interpretation } });
    },
    write(value: string) {
      if (!disposed && value.length <= 2000) update({ reflection: value });
    },
    retrySave() {
      bridge.retrySave();
      refresh();
    },
    retry: bridge.retry,
    navigate: bridge.navigate,
    returnRoom: bridge.returnRoom,
  };
}
export type ArchiveStore = ReturnType<typeof createArchiveStore>;
export type ArchiveState = ReturnType<ArchiveStore["getSnapshot"]>;
