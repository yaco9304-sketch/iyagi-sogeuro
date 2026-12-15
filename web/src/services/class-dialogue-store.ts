import {parseSharedNotice} from '../contracts/reading-coach.ts';
import { roomReadingSupport, readFeedbackNote, sendFeedbackReply } from '../../dist/student-feedback.js';
import { parseNotice, type Reply } from '../contracts/writing-feedback.ts';
import { ClassroomDialogue } from "../../dist/classroom-dialogue.js";
import {
  characterMoment,
  validAuthoredSpeech,
} from "../../dist/character-experience-engine.js";
import {
  statusText,
  downloadRecordText,
} from "../../dist/experience-records.js";
import {
  readingMark,
  thoughtChanges,
  discussionChanges,
  choiceLenses,
} from "../../dist/reading-support.js";
import { soloMemories } from "../../dist/solo-class-memory.js";
import {
  ensembleAuthorQuestions,
  ensembleSelfQuestion,
} from "../../dist/ensemble-literary-data.js";
import { soloThoughts, appendSoloThought } from "../../dist/solo-to-class.js";
import { characterScene } from "./legacy-scene-store.ts";
import { reflection, original } from "./legacy-reading.ts";
import { briefing } from "../contracts/ensemble.ts";
import { entryRoom } from "../contracts/entry.ts";
import { array, object, text, numeric } from "../contracts/common.ts";

type Dialog =
  | "compose"
  | "context"
  | "history"
  | "judgment"
  | "support"
  | "memory"
  | "import";
type Picker = {
  scope: string;
  selected: string;
  excerpt: string;
  consent: boolean;
  error: string;
  unreadable: boolean;
  items: {
    text: string;
    role: string;
    roleName: string;
    label: string;
    attempt: number;
    edition: string;
  }[];
};
const copy = (v: unknown) => (typeof v === "string" ? v : "");
const lensOrExtra = (v: unknown, allowed: string[]) =>
  typeof v === "string" && allowed.includes(v) ? v : "";
const options = (v: unknown) =>
  Object.entries(object(v)).map(([id, label]) => ({ id, label: text(label) }));
export function sharedReplies(paths: unknown, me: unknown, speakers: unknown, firstNode: string) {
  const participants = array(paths ?? [], object).map(path => ({
    mine: path.id === me, name: text(path.nickname),
    turns: array(path.steps, object).flatMap((step, i) => {
      // Old snapshots only establish a shared scene for the opening decision.
      const node = copy(step.node) || (i === 0 ? firstNode : '');
      if (!node || !copy(step.response)) return [];
      return [{ node, gist: text(step.gist), response: text(step.response),
        speaker: copy(object(speakers)[copy(step.speaker)]) }];
    }),
  }));
  const own = participants.find(p => p.mine);
  const peers = participants.filter(p => !p.mine && p.turns.length);
  if (!own?.turns.length || !peers.length) return null;
  for (const mine of own.turns) {
    for (const peer of peers) {
      const other = peer.turns.find(t => t.node === mine.node && t.response !== mine.response);
      if (other) return { examples: [{ ...mine, mine: true, name: own.name }, { ...other, mine: false, name: peer.name }], same: false };
    }
  }
  const opening = own.turns[0]!;
  if (!peers.every(p => p.turns[0]?.node === opening.node && p.turns[0].response === opening.response)) return null;
  return { examples: [{ ...opening, mine: true, name: own.name }], same: true };
}

export function classDialogueModel(owner: ClassroomDialogue) {
  const s = object(owner.room.snapshot),
    c = object(s.current ?? {}),
    players = array(s.players, (v) => {
      const p = object(v);
      return {
        id: text(p.id),
        name: text(p.nickname),
        ready: p.ready === true,
      };
    }),
    me = players.find((p) => p.id === s.me);
  const room = {
    instance: text(s.instanceId),
    me: text(s.me),
    reading:parseSharedNotice(s.readingNotice),
    teacherFeedback: parseNotice(s.teacherFeedback),
    legacyFeedback: s.teacherFeedback === undefined,
    round: text(s.round),
    stage: copy(s.stage),
    phase: text(s.phase),
    paused: s.paused === true,
    group: numeric(s.group),
    role: text(owner.work.roleName),
    roleId: text(owner.work.role),
    work: text(owner.work.episode),
    writing: Boolean(s.writingVersion),
    ready: me?.ready ?? false,
    players,
    first: copy(c.first),
    final: copy(c.final),
    done: c.done === true,
    compared: object(c.acknowledged ?? {}).compared === true,
    read: object(c.acknowledged ?? {}).read === true,
    excluded: object(s.participation ?? {}).me === "excluded",
    excludedAt: copy(object(s.participation ?? {}).excludedAt),
    readmittable: object(s.participation ?? {}).readmittable === true,
    absent: array(object(s.participation ?? {}).absent ?? [], (v) =>
      text(object(v).nickname),
    ),
  };
  const start = object(object(owner.work.nodes)[owner.work.start]),
    labels = object(owner.definition?.labels ?? {}),
    starts = array(start.choices, (v) => {
      const a = object(v);
      return { id: text(a.id), label: text(a.label) };
    });
  const label = (id: string) => starts.find((a) => a.id === id)?.label ?? "";
  const held = owner.recordId ? owner.store.storedIds([owner.recordId]) : [];
  const base = {
    room,
    recordKept: Boolean(
      owner.recordId &&
        !owner.forgotten(owner.recordId) &&
        owner.store.get(owner.recordId) &&
        (held ? held.length > 0 : owner.store.saved),
    ),
    feedback: entryRoom(owner.room),
    locked: Boolean(owner.locked),
    connected: owner.room.connected === true,
    writingBusy: Boolean(owner.writingBusy),
    warning: text(statusText(owner.store)),
    saved: Boolean(owner.store.saved),
    roleLearning: Boolean(owner.definition?.roleLearning),
    learning: Boolean(owner.readingSupportEnabled()),
    labels: {
      firstSpeaker: copy(labels.firstSpeaker),
      lesson: copy(labels.lesson),
      prompt: copy(labels.prompt),
    },
    first: label(room.first),
    final: label(room.final),
    frame: briefing({
      frame: owner.definition?.roleFrame ?? null,
      lines: owner.work.opening,
    }),
    opening: array(owner.work.opening, text),
    response: copy(owner.responses[owner.passage().id]),
    evidence: (() => {
      const a = object(owner.annotations[owner.passage().id] ?? {}),
        first = object(owner.annotations[owner.passage(0).id] ?? {});
      return {
        form: Boolean(owner.evidenceForm()),
        meaning: copy(a.meaning),
        extraKind: lensOrExtra(a.extraKind, ["author", "self"]),
        extraText: copy(a.extraText),
        lens: lensOrExtra(first.lens, ["character", "self", "both"]),
        prompts: {
          author: copy(object(ensembleAuthorQuestions)[owner.work.episode]),
          self: ensembleSelfQuestion,
        },
      };
    })(),
    judgment: (() => {
      const a = object(owner.annotations[owner.passage(0).id] ?? {});
      return {
        change: copy(a.discussionChange),
        reason: copy(a.discussionReason),
      };
    })(),
    changes: options(thoughtChanges),
    discussionChanges: options(discussionChanges),
    moved: Boolean(owner.context?.moved),
    deleted: Boolean(owner.deleted),
    confirm: Boolean(owner.confirm),
    deleteFailed: Boolean(owner.deleteFailed),
    recordExists: Boolean(
      owner.recordId &&
        !owner.forgotten(owner.recordId) &&
        owner.store.get(owner.recordId),
    ),
    writing: writing(owner),
  };
  if (owner.stale)
    return { ...base, screen: { kind: "stale" } satisfies { kind: "stale" } };
  if (room.phase === "closed")
    return {
      ...base,
      screen: { kind: "closed", complete: room.done } satisfies {
        kind: "closed";
        complete: boolean;
      },
    };
  if (room.excluded)
    return {
      ...base,
      screen: { kind: "excluded" } satisfies { kind: "excluded" },
    };
  if (room.phase === "lobby")
    return { ...base, screen: { kind: "lobby" } satisfies { kind: "lobby" } };
  if (room.stage === "discuss")
    return {
      ...base,
      screen: {
        kind: "discuss",
        choices: array(c.firstChoices, (v) => {
          const a = object(v);
          return { name: text(a.nickname), label: label(text(a.action)) };
        }),
      } satisfies {
        kind: "discuss";
        choices: { name: string; label: string }[];
      },
    };
  if (["first", "final"].includes(room.stage) && c[room.stage])
    return {
      ...base,
      screen: { kind: "waiting", label: label(text(c[room.stage])) } satisfies {
        kind: "waiting";
        label: string;
      },
    };
  if (owner.page === "original")
    return { ...base, screen: { ...original(owner) } };
  if (["compare", "wrap"].includes(room.stage) && owner.page === "finish") {
    const data = reflection(owner),
      groups = new Map<
        string,
        {
          names: string[];
          gist: string;
          response: string;
          speaker: string;
          transition: string;
        }
      >();
    for (const path of array(c.paths ?? [], object).filter(
      (p) => p.id !== s.me,
    )) {
      const moment = characterMoment(
          owner.work,
          { state: { history: path.steps } },
          owner.passage().id,
        ),
        m = moment ? object(moment) : null,
        key = m ? JSON.stringify([m.action, m.response]) : "";
      if (!groups.has(key))
        groups.set(key, {
          names: [],
          gist: copy(m?.gist),
          response: copy(m?.response),
          speaker: m ? copy(object(owner.work.speakers)[copy(m.speaker)]) : "",
          transition: copy(m?.transition),
        });
      groups.get(key)?.names.push(text(path.nickname));
    }
    return {
      ...base,
      screen: {
        ...data,
        peers: [...groups.values()],
        fork: sharedReplies(c.paths, s.me, owner.work.speakers, owner.work.start),
        support: data.supportLines.filter(
          (m) =>
            m.part !== "said" ||
            !array(owner.attempt.state.history, object)[m.turn]?.source ||
            array(owner.attempt.state.history, object)[m.turn]?.source !==
              "unknown",
        ),
        sourceMarks: data.source.blocks.flatMap((b) => {
          const line = readingMark(owner.work, owner.attempt, owner.passage(), {
            page: owner.sourcePage,
            block: b.index,
          });
          return line ? [{ block: b.index, text: text(line.text) }] : [];
        }),
      },
    };
  }
  const scene = characterScene(owner),
    selected = scene.choices.find((c) => c.id === owner.selected),
    last = object(array(owner.attempt.state.history, object).at(-1) ?? {});
  return {
    ...base,
    screen: {
      kind: "conversation",
      ...scene,
      unknownSpeech: last.source === "unknown",
      mine:
        scene.mine && last.source === "unknown"
          ? { ...scene.mine, text: copy(last.gist) }
          : scene.mine,
      opening: owner.page === "opening",
      page: text(owner.page),
      selected: copy(owner.selected),
      editing: owner.editing === true,
      draft: copy(owner.draft),
      revision: numeric(owner.attempt.state.revision),
      commitLabel: text(owner.commitLabel(selected)),
      draftError: text(owner.draftError()),
      canCommit: Boolean(
        owner.canCommit() &&
          owner.selected &&
          (!owner.editing || validAuthoredSpeech(owner.draft)) &&
          !(
            owner.evidenceForm() &&
            room.stage === "first" &&
            !object(owner.annotations[owner.passage(0).id] ?? {}).lens
          ),
      ),
      hasOwn: Boolean(owner.hasOwnDraft()),
    } satisfies { kind: "conversation" } & typeof scene &
      Record<string, unknown>,
  };
}
function writing(owner: ClassroomDialogue) {
  const own = owner.writingOwn == null ? null : object(owner.writingOwn),
    feedback = own?.feedback == null ? null : object(own.feedback);
  return {
    pending: Boolean(owner.recordId && owner.pendingFor(owner.recordId)),
    failed: Boolean(owner.writingFailed),
    status: copy(owner.writingStatus),
    cleared: copy(owner.clearedNotice()),
    own: own
      ? {
          revision: numeric(own.revision),
          feedback: feedback
            ? {
                text: text(feedback.text),
                revision: numeric(feedback.writingRevision),
              }
            : null,
          speeches: array(own.speeches, (v) => text(object(v).text)),
          reflections: array(own.reflections, (v) => {
            const r = object(v);
            return {
              title: text(r.title),
              text: text(r.text),
              mark: r.mark ? text(object(r.mark).text) : "",
              change: copy(r.change),
              discussion: copy(r.discussionChange),
              reason: copy(r.discussionReason),
            };
          }),
        }
      : null,
  };
}
function memories(owner: ClassroomDialogue) {
  const data = object(soloMemories(owner.storage, owner.work.episode));
  return {
    unreadable: data.unreadable === true,
    items: array(data.items, (v) => {
      const m = object(v);
      return {
        role: text(m.role),
        name: text(m.roleName),
        title: text(m.title),
        attempt: numeric(m.attempt),
        lines: array(m.lines, (l) => {
          const a = object(l);
          return { label: copy(a.label), text: text(a.text) };
        }),
        readings: array(m.readings, (l) => {
          const a = object(l);
          return {
            title: copy(a.title),
            response: copy(a.response),
            marked: copy(a.marked),
            basis: copy(a.thoughtBasis),
            change: copy(a.thoughtChange),
            discussion: copy(a.discussionChange),
            reason: copy(a.discussionReason),
            text: copy(a.text),
            label: copy(a.label),
          };
        }),
      };
    }),
  };
}

export function createClassDialogueStore(owner: ClassroomDialogue) {
  let disposed = false,
    index = 0,
    key = "",
    dialog: Dialog | null = null,
    focus = { revision: 0, selector: "" },
    selection: { start: number; end: number } | null = null,
    picker: Picker | null = null,
    memory: ReturnType<typeof memories> | null = null,
    memoryIndex = "",
    pane: "source" | "experience" | "friends" = "source";
  const listeners = new Set<() => void>();
  function snapshot() {
    const m = classDialogueModel(owner),
      next = `${owner.recordId}:${m.room.stage}:${m.room.phase}:${owner.attempt.state.revision}:${owner.page}:${owner.topic}`;
    if (key !== next) {
      key = next;
      index = 0;
      if (dialog === "compose" && !owner.editing) dialog = null;
      focusOn("#chapter-title");
    }
    const s = m.screen;
    if (s.kind === "conversation") {
      if (s.selected || s.editing) index = Math.max(0, s.frames.length - 1);
      index = Math.min(index, Math.max(0, s.frames.length - 1));
    }
    return {
      ...m,
      index,
      key,
      dialog,
      focus,
      selection,
      picker,
      memory,
      memoryIndex,
      pane,
    };
  }
  function focusOn(selector: string) {
    focus = { revision: focus.revision + 1, selector };
  }
  owner.sync();
  let state = snapshot();
  function refresh() {
    if (disposed) return;
    if (owner.composing) {
      state = {
        ...state,
        locked: Boolean(owner.locked),
        feedback: entryRoom(owner.room),
        room: { ...state.room, paused: owner.room.snapshot?.paused === true },
      };
      listeners.forEach((l) => l());
      return;
    }
    owner.sync();
    state = snapshot();
    listeners.forEach((l) => l());
    syncWriting();
  }
  function syncWriting() {
    const r = state.room;
    if (
      !r.writing ||
      (!["branch", "compare", "wrap"].includes(r.stage) &&
        r.phase !== "closed") ||
      !owner.recordId ||
      owner.writingLoaded === owner.recordId ||
      owner.writingBusy ||
      !owner.room.connected ||
      !owner.room.session
    )
      return;
    const recordId = owner.recordId;
    owner.writingLoaded = recordId;
    queueMicrotask(() => {
      if (!disposed && owner.recordId === recordId)
        void (
          owner.pendingFor(owner.recordId)
            ? owner.submitWriting({ resendOnly: true })
            : owner.loadWriting()
        ).finally(refresh);
    });
  }
  function save() {
    owner.persist();
    if (disposed) return;
    state = snapshot();
    listeners.forEach((l) => l());
    syncWriting();
  }
  function annotate(values: {
    mark?:
      | { page: number; block: number }
      | { turn: number; part: string }
      | undefined;
    change?: string | undefined;
    meaning?: string | undefined;
    extraKind?: string | undefined;
    extraText?: string | undefined;
  }) {
    if (!owner.readingSupportEnabled()) return;
    const id = owner.passage().id;
    owner.annotations[id] = { ...owner.annotations[id], ...values };
    for (const [k, v] of Object.entries(values))
      if (v === undefined) delete owner.annotations[id][k];
    owner.annotationChanged(id);
    save();
  }
  // At least one reading carries a marked line, what it shows, and the student's thought.
  function evidenceComplete() {
    return owner.work.readings.some((_: unknown, i: number) => {
      const id = owner.passage(i).id,
        a = object(owner.annotations[id] ?? {});
      return Boolean(
        object(a.mark ?? {}).page !== undefined &&
          copy(a.meaning).trim() &&
          copy(owner.responses[id]).trim(),
      );
    });
  }
  async function command(type: string) {
    if (type === "done-unsent" && owner.evidenceForm()) return;
    if (owner.locked && type !== "ready") return;
    owner.persist();
    if (type === "ready") {
      if (owner.room.busy || owner.room.pending || !owner.room.connected)
        return;
      await owner.room.command(type, { ready: !state.room.ready });
    } else if (type === "done" && state.room.writing) {
      if (owner.evidenceForm() && !evidenceComplete()) {
        owner.writingStatus =
          "원작에서 말을 짚고, ① 그 말에서 알 수 있는 것과 ② 내 생각을 모두 적은 뒤 마칠 수 있어요.";
        refresh();
        return;
      }
      const context = owner.recordId;
      const pending = owner.submitWriting();
      refresh();
      const ok = await pending;
      if (ok && context === owner.recordId) await owner.room.command("done");
    } else await owner.room.command(type === "done-unsent" ? "done" : type);
    refresh();
  }
  function source(delta: number) {
    const p = owner.passage(
      owner.page === "original" ? owner.originalIndex : owner.topic,
    );
    owner.sourcePage = Math.max(
      0,
      Math.min((p.pages?.length ?? 1) - 1, owner.sourcePage + delta),
    );
    if (
      owner.page === "original" &&
      owner.sourcePage === (p.pages?.length ?? 1) - 1
    )
      owner.readThrough?.add(p.id);
    save();
  }
  function response(value: string) {
    if (value.length > 1000) return;
    owner.responses[owner.passage().id] = value;
    owner.annotationChanged(owner.passage().id);
    save();
  }
  function close() {
    if (!dialog) return;
    if (dialog === "compose") owner.editing = false;
    dialog = null;
    picker = null;
    save();
  }
  const api = {
    async readingSupport(round:string, body?:Record<string,unknown>):Promise<unknown> {
      return roomReadingSupport(owner.room,round,body);
    },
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
      owner.composing = false;
      listeners.clear();
    },
    command,
    retry() {
      void owner.room.retry();
    },
    reload() {
      location.reload();
    },
    frame(delta: number) {
      const s = state.screen;
      if (s.kind !== "conversation") return;
      index = Math.max(0, Math.min(s.frames.length - 1, index + delta));
      focusOn("#conversation-current");
      refresh();
    },
    begin() {
      owner.page = owner.readReturn ?? "play";
      owner.readReturn = null;
      save();
    },
    select(id: string) {
      if (owner.locked) return;
      owner.chooseMeaning(id);
      save();
    },
    write(value: string) {
      owner.writeDraft(value);
      save();
    },
    edit() {
      if (!owner.selected || owner.locked) return;
      owner.openComposer();
      dialog = "compose";
      save();
    },
    cancel() {
      owner.editing = false;
      dialog = null;
      save();
    },
    commit() {
      if (
        !owner.canCommit() ||
        !owner.selected ||
        (owner.editing && !validAuthoredSpeech(owner.draft)) ||
        owner.composing ||
        (owner.evidenceForm() &&
          state.room.stage === "first" &&
          !state.evidence.lens)
      )
        return;
      owner.commitAction(owner.attempt.state.revision);
      refresh();
    },
    composition(active: boolean) {
      owner.composing = active;
      if (!active) {
        refresh();
      }
    },
    open(kind: Dialog) {
      if (kind === "memory") {
        memory = memories(owner);
        memoryIndex = "";
      }
      if (kind === "import") {
        const d = object(soloThoughts(owner.storage, owner.work.episode));
        picker = {
          scope: `${owner.context?.instance}:${owner.recordId}:${owner.passage().id}`,
          selected: "",
          excerpt: "",
          consent: false,
          error: "",
          unreadable: d.unreadable === true,
          items: array(d.items, (v) => {
            const i = object(v);
            return {
              text: text(i.text),
              role: text(i.role),
              roleName: text(i.roleName),
              label: text(i.label),
              attempt: numeric(i.attempt),
              edition: text(i.edition),
            };
          }),
        };
      }
      dialog = kind;
      refresh();
    },
    close,
    memorySelect(value: string) {
      memoryIndex = value;
      refresh();
    },
    response,
    discussionChange(value: string) {
      if (!owner.readingSupportEnabled()) return;
      if (value && !Object.hasOwn(discussionChanges, value)) return;
      const id = owner.passage(0).id;
      owner.annotations[id] = {
        ...owner.annotations[id],
        discussionChange: value || undefined,
      };
      if (!value) delete owner.annotations[id].discussionChange;
      owner.annotationChanged(id);
      save();
    },
    meaning(value: string) {
      if (!owner.evidenceForm() || value.length > 500) return;
      annotate({ meaning: value || undefined });
    },
    extraKind(value: string) {
      if (!owner.evidenceForm() || (value && !["author", "self"].includes(value))) return;
      annotate({ extraKind: value || undefined });
    },
    extraText(value: string) {
      if (!owner.evidenceForm() || value.length > 1000) return;
      annotate({ extraText: value || undefined });
    },
    lens(value: string) {
      if (!owner.evidenceForm() || (value && !Object.hasOwn(choiceLenses, value))) return;
      const id = owner.passage(0).id;
      owner.annotations[id] = { ...owner.annotations[id], lens: value || undefined };
      if (!value) delete owner.annotations[id].lens;
      owner.annotationChanged(id);
      save();
    },
    reason(value: string) {
      if (!owner.definition?.roleLearning) return;
      if (value.length > 1000) return;
      const id = owner.passage(0).id;
      owner.annotations[id] = {
        ...owner.annotations[id],
        discussionReason: value,
      };
      owner.annotationChanged(id);
      save();
    },
    source,
    topic(value: number) {
      if (value < 0 || value >= owner.work.readings.length) return;
      owner.topic = value;
      owner.sourcePage = owner.comparePage();
      owner.comparisonPane = "source";
      pane = "source";
      owner.markNotice = "";
      save();
    },
    pane(value: "source" | "experience" | "friends") {
      pane = value;
      owner.comparisonPane = value;
      refresh();
    },
    reread(caret?: { start: number; end: number }) {
      selection = caret ?? null;
      owner.comparedPage = owner.sourcePage;
      owner.originalIndex = owner.topic;
      owner.sourcePage = 0;
      owner.readReturn = "finish";
      owner.page = "original";
      dialog = null;
      save();
    },
    returnReading() {
      owner.page = owner.readReturn ?? "finish";
      owner.readReturn = null;
      owner.sourcePage = owner.comparedPage ?? owner.comparePage();
      owner.comparedPage = null;
      save();
      if (selection && state.room.stage === "wrap") {
        focusOn("#character-reflection");
        refresh();
      }
    },
    originalNext() {
      const p = owner.passage(owner.originalIndex);
      if (owner.sourcePage < (p.pages?.length ?? 1) - 1) {
        source(1);
        return;
      }
      owner.readThrough?.add(p.id);
      owner.page = "finish";
      owner.topic = owner.originalIndex;
      owner.sourcePage = owner.comparePage();
      owner.readReturn = null;
      save();
    },
    markSource(page: number, block: number) {
      if (
        !readingMark(owner.work, owner.attempt, owner.passage(), {
          page,
          block,
        })
      )
        return;
      annotate({ mark: { page, block } });
    },
    markConversation(turn: number, part: string) {
      if (
        !readingMark(owner.work, owner.attempt, owner.passage(), { turn, part })
      )
        return;
      annotate({ mark: { turn, part } });
    },
    clearMark() {
      annotate({ mark: undefined });
    },
    thought(value: string) {
      if (value && !Object.hasOwn(thoughtChanges, value)) return;
      annotate({ change: value || undefined });
    },
    readFeedback(round: string): Promise<unknown> { return readFeedbackNote(owner.room, round); },
    sendFeedbackReply(reply: Reply) { return sendFeedbackReply(owner.room, reply); },
    async submitWriting() {
      const pending = owner.submitWriting();
      refresh();
      await pending;
      refresh();
    },
    async loadWriting() {
      await owner.loadWriting();
      refresh();
    },
    download() {
      const record = owner.store.get(owner.recordId);
      if (record) downloadRecordText(record);
      else if (owner.context && !owner.stale) owner.downloadCurrent();
    },
    askDelete() {
      owner.confirm = true;
      owner.deleteFailed = false;
      refresh();
    },
    cancelDelete() {
      owner.confirm = false;
      owner.deleteFailed = false;
      refresh();
    },
    delete() {
      if (
        (!state.room.done && state.room.phase !== "closed") ||
        (!owner.confirm && !owner.deleteFailed)
      )
        return;
      if (owner.forget(owner.recordId)) {
        owner.confirm = false;
        owner.deleteFailed = false;
        owner.deleted = true;
        owner.responses = {};
        owner.annotations = {};
        owner.candidates = [];
        owner.draft = "";
        owner.draftEdited = false;
        owner.serverKey = null;
      } else {
        owner.confirm = false;
        owner.deleteFailed = true;
      }
      refresh();
    },
    pick(value: string) {
      if (!picker) return;
      picker = {
        ...picker,
        selected: value,
        excerpt: picker.items[Number(value)]?.text ?? "",
        consent: false,
        error: "",
      };
      refresh();
    },
    excerpt(value: string) {
      if (picker) {
        picker = { ...picker, excerpt: value, error: "" };
        refresh();
      }
    },
    consent(value: boolean) {
      if (picker) {
        picker = { ...picker, consent: value };
        refresh();
      }
    },
    importThought() {
      if (!picker || !picker.consent || picker.selected === "") return;
      if (
        picker.scope !==
          `${owner.context?.instance}:${owner.recordId}:${owner.passage().id}` ||
        state.room.phase !== "playing" ||
        owner.writingBusy
      ) {
        picker = {
          ...picker,
          error: "수업 화면이 바뀌었어요. 닫고 다시 가져와 주세요.",
        };
        refresh();
        return;
      }
      try {
        const item = picker.items[Number(picker.selected)];
        if (!item) return;
        const value = appendSoloThought(
          state.response,
          item,
          picker.excerpt,
          1000,
        );
        dialog = null;
        picker = null;
        response(value);
        focusOn("#character-reflection");
        refresh();
      } catch (e) {
        if (picker)
          picker = {
            ...picker,
            error:
              e instanceof Error ? e.message : "가져올 부분을 확인해 주세요.",
          };
        refresh();
      }
    },
  };
  syncWriting();
  return api;
}
export type ClassDialogueStore = ReturnType<typeof createClassDialogueStore>;
export type ClassDialogueState = ReturnType<ClassDialogueStore["getSnapshot"]>;
