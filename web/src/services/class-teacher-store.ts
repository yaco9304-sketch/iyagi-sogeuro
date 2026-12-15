import { mergeSeats, readingUpdates } from './reading-updates.ts';
import { observationMarks, type ObservationTarget } from '../contracts/writing-feedback.ts';
import { episodes } from "../../dist/episode-registry.js";
import { reflectionForm } from "../../dist/reading-support.js";
import {
  dialogueForRole,
  dialogueDefinitionFor,
  rosterVersion,
} from "../../dist/dialogue-activity.js";
import { isReadingActivity } from "../../dist/reading-activity.js";
import { readingWritingVersion } from "../../dist/class-writing-policy.js";
import { TeacherFeedback } from "../../dist/teacher-feedback.js";
import { roleActivityInfo } from "../../dist/role-activity-info.js";
import {
  classTeacherSessionKey,
  teacherKeyPattern,
  parseClassSession,
  parseClassResult,
  parseClassWriting,
  parseFeedbackResult,
} from "../contracts/class-teacher.ts";
import type {
  ClassSnapshot,
  ClassWriting,
  ClassPending,
  Credentials,
  ClassCommand,
  GroupResult,
  MoveResult,
} from "../contracts/class-teacher.ts";
import { array, object, text, workId, numeric } from "../contracts/common.ts";
import type { WorkId } from "../contracts/common.ts";
export const classViews = {
  home: "같은 인물 수업",
  before: "수업 전",
  during: "수업 중",
  after: "수업 후",
  create: "새 수업 열기",
  recover: "열어 둔 수업 이어받기",
  prepare: "참가 준비",
  monitor: "모둠 진행·연결 복구",
  group: "모둠 상세",
  writing: "학생 글·의견",
  key: "교사 복구 열쇠",
  storage: "기록 보관·삭제",
};
export type ClassView = keyof typeof classViews;
type FeedbackView = {
  exchangeId: string;
  key: string;
  id: string;
  text: string;
  message: string;
  busy: boolean;
  pending: boolean;
  writingRevision: number;
  changed: boolean;
  base: number;
};
type Forms = {
  episode: WorkId;
  role: string;
  groups: string;
  code: string;
  key: string;
};
type State = {
  checkedAt: number;
  session: Credentials | null;
  pending: ClassPending | null;
  snapshot: ClassSnapshot | null;
  writing: ClassWriting | null;
  writingLoading: boolean;
  writingError: string;
  feedbacks: FeedbackView[];
  recovery: ReturnType<typeof parseClassResult>["recovery"];
  forms: Forms;
  navigation: ClassView[];
  group: number | null;
  writingGroup: number | null;
  focusStudent: string | null;
  focus: { revision: number; selector: string };
  busy: boolean;
  error: string;
  unavailable: boolean;
  revoked: boolean;
  notice: string;
  stageNotice: string;
  // What the last whole-class or grouping command did, group by group.
  report: { type: string; results: GroupResult[]; moves: MoveResult[] } | null;
};
class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
function newTeacherKey() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789",
    chars: string[] = [];
  while (chars.length < 12) {
    const n = crypto.getRandomValues(new Uint8Array(1))[0];
    if (n !== undefined && n < 248) chars.push(alphabet[n % 31] ?? "");
  }
  return `${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8).join("")}`;
}
const classWorks = array(episodes, (v) => {
  const e = object(v);
  return {
    id: workId(e.id),
    title: text(e.title),
    roles: array(e.roles, (v) => {
      const r = object(v);
      return { id: text(r.id), name: text(r.name) };
    }),
  };
});
export function createClassTeacherStore({
  standalone = false,
  testSetup = false,
  storage = () => sessionStorage,
  fetcher = fetch,
  confirmAction = (v: string) => confirm(v),
}: {
  standalone?: boolean;
  testSetup?: boolean;
  storage?: () => Storage;
  fetcher?: typeof fetch;
  confirmAction?: (message: string) => boolean;
} = {}) {
  let saved: ReturnType<typeof parseClassSession> = {
      session: null,
      pending: null,
    },
    initialError = "",
    preserve = false;
  try {
    const raw = storage().getItem(classTeacherSessionKey);
    if (raw !== null) saved = parseClassSession(JSON.parse(raw));
  } catch {
    preserve = true;
    initialError =
      "이 탭의 수업 정보를 열지 못했어요. 원본은 보존했습니다. 수업 코드와 교사 복구 열쇠로 이어받아 주세요.";
  }
  const first = classWorks[0];
  if (!first) throw Error("작품 목록을 확인해 주세요.");
  const pendingCreate =
      saved.pending?.kind === "create" ? saved.pending.body : null,
    reclaim =
      saved.pending?.kind === "recover" ||
      (standalone &&
        typeof location !== "undefined" &&
        location.hash === "#reclaim" &&
        !saved.session);
  let state: State = {
    checkedAt: 0,
    ...saved,
    snapshot: null,
    writing: null,
    writingLoading: false,
    writingError: "",
    feedbacks: [],
    group: null,
    writingGroup: null, focusStudent: null,
    recovery: null,
    forms: {
      episode: pendingCreate?.episode ?? workId(first.id),
      role: pendingCreate?.role ?? first.roles[0]?.id ?? "",
      groups: String(pendingCreate?.groups ?? (testSetup ? 1 : 6)),
      code:
        saved.pending?.kind === "recover"
          ? (saved.pending.path.split("/")[3] ?? "")
          : "",
      key:
        saved.pending?.kind === "recover" ? saved.pending.body.teacherKey : "",
    },
    navigation: standalone
      ? [reclaim ? "recover" : saved.session ? "monitor" : "create"]
      : reclaim
        ? ["home", "before", "recover"]
        : ["home"],
    focus: { revision: 0, selector: "#class-view-title" },
    busy: false,
    error: initialError,
    unavailable: false,
    revoked: false,
    notice: "",
    stageNotice: "",
    report: null,
  };
  const listeners = new Set<() => void>(),
    reads = new Set<AbortController>(),
    cursors = new Map<string, { start: number; end: number }>();
  let cursorScope = "";
  let enabled = false,
    wanted = false,
    polling = false,
    timer: ReturnType<typeof setInterval> | undefined,
    life = 0,
    mutation = 0,
    writingEpoch = 0,
    // Server clock minus this device's clock, from the HTTP Date header (one-second resolution).
    clockOffset = 0;
  const context = () =>
    state.session && !state.revoked
      ? {
          key: `${state.session.code}:${state.session.token}`,
          code: state.session.code,
        }
      : null;
  const feedback = new TeacherFeedback({
    context,
    records: () => state.writing?.records.map((r) => r.document) ?? [],
    request: async (path: string, body: unknown) =>
      parseFeedbackResult(await request(path, body)),
    render: () => publish(),
    focus: (selector: string) => {
      state = {
        ...state,
        focus: { revision: state.focus.revision + 1, selector },
      };
      publish();
    },
  });
  function publish(patch: Partial<State> = {}) {
    state = { ...state, ...patch };
    const scope = context()?.key ?? "";
    if (scope !== cursorScope) {
      cursors.clear();
      cursorScope = scope;
    }
    feedback.sync();
    state = {
      ...state,
      feedbacks:
        state.writing && !state.revoked
          ? state.writing.records.map((r) => {
              const d = object(feedback.entry(r.document)),
                key = `${r.document.round}:${r.document.participant}`;
              return {
                key,
                id: `feedback-${r.document.round}-${r.document.participant}`,
                exchangeId: typeof d.exchangeId === "string" ? d.exchangeId : "",
                text: text(d.text),
                message: typeof d.message === "string" ? d.message : "",
                busy: d.busy === true,
                pending: Boolean(d.pending),
                writingRevision: numeric(d.writingRevision),
                changed:
                  !d.pending && !d.busy && feedback.changed(d, r.document),
                base: numeric(d.base),
              };
            })
          : [],
    };
    listeners.forEach((l) => l());
  }
  function focusOn(selector = "#class-view-title") {
    return { revision: state.focus.revision + 1, selector };
  }
  function remember() {
    if (preserve) {
      publish({
        notice:
          "이 탭의 이전 정보는 보존했습니다. 새 수업의 복구 열쇠를 따로 적어 두세요.",
      });
      return;
    }
    try {
      storage().setItem(
        classTeacherSessionKey,
        JSON.stringify({
          session: state.session,
          pending: state.pending
            ? { path: state.pending.path, body: state.pending.body }
            : null,
        }),
      );
    } catch {
      publish({
        notice:
          "이 기기에서 수업을 기억하지 못해요. 복구 열쇠를 따로 적고 이 탭을 열어 두세요.",
      });
    }
  }
  async function request(
    path: string,
    body?: unknown,
    token = state.session?.token,
  ): Promise<unknown> {
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 5000);
    if (body === undefined) reads.add(controller);
    try {
      const response = await fetcher(path, {
        method: body === undefined ? "GET" : "POST",
        signal: controller.signal,
        cache: "no-store",
        headers: {
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const date = Date.parse(response.headers?.get?.("date") ?? "");
      if (Number.isFinite(date)) {
        const offset = date + 500 - Date.now();
        if (Math.abs(offset - clockOffset) > 1500) clockOffset = offset;
      }
      const value: unknown = await response.json();
      if (!response.ok) {
        const e = object(value);
        throw new ApiError(
          typeof e.message === "string" ? e.message : "다시 전해 주세요.",
          response.status,
        );
      }
      return value;
    } finally {
      clearTimeout(timeout);
      reads.delete(controller);
    }
  }
  function stageNotice(next: ClassSnapshot) {
    if (state.snapshot?.code !== next.code) return "";
    const labels: { [key: string]: string } = {
      lobby: "준비 중",
      first: "첫 선택",
      discuss: "함께 이야기",
      final: "다시 선택",
      branch: "내 결과 읽기",
      compare: "결과 비교",
      wrap: isReadingActivity(next) ? "읽기 마침" : "원작과 내 생각",
      reading: "각자 읽기·두 번째 부탁",
      original: "원작과 내 생각",
      closed: "종료",
    };
    return next.groups
      .filter((g) => {
        const prior = state.snapshot?.groups.find((p) => p.number === g.number);
        return prior && (prior.phase !== g.phase || prior.stage !== g.stage);
      })
      .map(
        (g) =>
          `${g.number}모둠 · ${labels[g.phase === "closed" ? "closed" : g.stage] ?? g.stage}`,
      )
      .join(" / ");
  }
  async function poll() {
    const session = state.session,
      start = life,
      sequence = mutation;
    if (!enabled || !wanted || !session || polling || state.busy) return;
    polling = true;
    try {
      const value = parseClassResult(
        await request(`/api/classes/${session.code}`, undefined, session.token),
      );
      if (
        start !== life ||
        state.session !== session ||
        state.busy ||
        sequence !== mutation ||
        (state.snapshot && state.snapshot.version > value.snapshot.version)
      )
        return;
      if (
        !state.error &&
        !state.unavailable &&
        JSON.stringify(state.snapshot) === JSON.stringify(value.snapshot)
      ) {
        publish({ checkedAt:Date.now() });
      } else {
        const removed=value.snapshot.writingDeleted && !state.snapshot?.writingDeleted;
        if (removed) {
          feedback.drafts.clear();
          cursors.clear();
        }
        publish({
          ...(removed ? {writing:state.writing?.deleted ? state.writing : null,writingError:"",focusStudent:null} : {}),
          checkedAt:Date.now(),
          snapshot: value.snapshot,
          error: "",
          unavailable: false,
          revoked: false,
          stageNotice:
            state.snapshot?.code === value.snapshot.code
              ? stageNotice(value.snapshot) || state.stageNotice
              : "",
        });
      }
      const {writing,writingGroup,navigation}=state;
      if (writing?.guide && navigation.at(-1)==='writing' && !state.writingLoading && !state.pending && !value.snapshot.writingDeleted) {
        const epoch=writingEpoch;
        let records=writing.records;
        const support=await readingUpdates(writing.support,value.snapshot.groups,writingGroup,
          body=>request('/api/classes/'+session.code+'/reading-support',body,session.token),
          raw=>{
            const fresh=parseClassWriting(raw);
            records=mergeSeats(records,fresh.records,item=>item.document);
            return fresh.support;
          });
        if (support && start===life && sequence===mutation && state.session===session &&
            state.writing===writing && epoch===writingEpoch && state.navigation===navigation) {
          publish({writing:{...writing,support,records}});
        }
      }
    } catch (e) {
      if (start !== life || state.session !== session || sequence!==mutation) return;
      const revoked=e instanceof ApiError && [401,403,404,410].includes(e.status);
      if (revoked) {
        ++writingEpoch;
        feedback.drafts.clear();
        cursors.clear();
      }
      publish({
        error: e instanceof ApiError ? e.message : "연결을 확인하고 있습니다.",
        unavailable: true,
        revoked,
        ...(revoked
          ? { writing: null, writingLoading:false, writingError: "", recovery: null, snapshot:null, focusStudent:null }
          : {}),
      });
    } finally {
      if (start === life) polling = false;
    }
  }
  function stop() {
    enabled = false;
    life++;
    writingEpoch++;
    if (state.writingLoading) publish({ writingLoading: false });
    clearInterval(timer);
    timer = undefined;
    polling = false;
    for (const r of reads) r.abort();
    reads.clear();
  }
  function run() {
    if (!enabled || !wanted || timer) return;
    void poll();
    timer = setInterval(() => {
      void poll();
    }, 1500);
  }
  async function send(next?: ClassPending) {
    if (
      !enabled ||
      !wanted ||
      state.busy ||
      (!next && !state.pending) ||
      (next && state.pending)
    )
      return;
    const sent = next ?? state.pending;
    if (!sent) return;
    const seq = ++mutation,
      priorSession = state.session;
    publish({ busy: true, error: "", pending: sent });
    remember();
    try {
      const value = parseClassResult(
        await request(sent.path, sent.body, priorSession?.token),
      );
      if (seq !== mutation || state.pending !== sent) return;
      let session = state.session;
      if (value.token) {
        const teacherKey =
          sent.kind === "command" ? undefined : sent.body.teacherKey;
        session = {
          code: value.snapshot.code,
          token: value.token,
          ...(teacherKey && teacherKeyPattern.test(teacherKey)
            ? { teacherKey }
            : {}),
        };
      }
      const changed = state.session !== session;
      publish({
        session,
        snapshot: value.snapshot,
        recovery: value.recovery,
        pending: null,
        unavailable: false,
        revoked: false,
        ...(sent.kind === "command" && (value.results || value.moves)
          ? {
              report: {
                type: sent.body.type,
                results: value.results ?? [],
                moves: value.moves ?? [],
              },
            }
          : {}),
        ...(changed
          ? {
              writing: null,
              group: null,
              writingGroup: null, focusStudent: null,
              stageNotice: "",
              writingError: "",
              navigation: standalone
                ? ["monitor"]
                : ["home", "during", "monitor"],
              focus: focusOn(),
            }
          : {}),
      });
      if (
        standalone &&
        typeof location !== "undefined" &&
        location.hash === "#reclaim"
      )
        history.replaceState(null, "", location.pathname + location.search);
      remember();
    } catch (e) {
      if (seq !== mutation) return;
      const terminal = e instanceof ApiError && e.status < 500;
      publish({
        error:
          e instanceof ApiError
            ? e.message
            : "연결이 끊겼습니다. 같은 요청을 다시 전해 주세요.",
        ...(terminal ? { pending: null } : {}),
        ...(e instanceof ApiError && e.status === 401
          ? { revoked: true, unavailable: true, writing: null, recovery: null }
          : {}),
      });
      remember();
    } finally {
      if (seq === mutation) publish({ busy: false });
    }
  }
  function clearContext() {
    mutation++;
    writingEpoch++;
    publish({
      session: null,
      pending: null,
      snapshot: null,
      writing: null,
      writingError: "",
      recovery: null,
      group: null,
      writingGroup: null, focusStudent: null,
      stageNotice:'',notice:'',report:null,
      error: "",
      revoked: false,
      unavailable: false,
      navigation: standalone ? ["create"] : ["home", "before", "create"],
      focus: focusOn(),
    });
    remember();
  }
  function navigate(view: ClassView, group?: number) {
    if (state.busy || state.pending || state.navigation.at(-1)===view) return;
    publish({
      navigation: view==='home'?['home']:[...state.navigation, view],
      ...(view === "group" ? { group: group ?? null } : {}),
      ...(view === "writing" ? { writingGroup: group ?? null } : {focusStudent:null}),
      error: "",
      focus: focusOn(
        view === "recover" ? "#reclaim-code" : "#class-view-title",
      ),
    });
    if (standalone && view === "recover" && !state.session)
      location.hash = "#reclaim";
  }
  function download(value: unknown, name: string, type: string) {
    const blob = new Blob(
        [typeof value === "string" ? value : JSON.stringify(value, null, 2)],
        { type },
      ),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function writingAction(action: "load" | "json" | "text" | "delete") {
    const session = state.session;
    if (
      !enabled || !wanted ||
      !session ||
      state.revoked ||
      state.unavailable ||
      state.busy ||
      state.pending
    )
      return;
    if (
      action === "delete" &&
      (!state.snapshot?.closed ||
        !confirmAction(
          "서버에 모은 이 수업의 학생 글을 모두 지울까요? 되돌릴 수 없습니다. 학생 기기의 글은 그대로 남습니다.",
        ))
    )
      return;
    const seq = ++writingEpoch,
      readLife = life;
    publish({ writingLoading: true, writingError: "" });
    try {
      if (action === "text") {
        const v = object(
          await request(
            `/api/classes/${session.code}/writing/text`,
            undefined,
            session.token,
          ),
        );
        if (
          state.session === session &&
          seq === writingEpoch &&
          readLife === life &&
          !state.snapshot?.writingDeleted
        )
          download(text(v.text), text(v.filename), "text/plain;charset=utf-8");
      } else {
        if (action === "delete") {
          await request(
            `/api/classes/${session.code}/writing/delete`,
            { requestId: crypto.randomUUID() },
            session.token,
          );
          if (state.session === session && !state.revoked) {
            feedback.drafts.clear();
            cursors.clear();
            publish({ writing: null, writingLoading: false });
          }
          if (readLife !== life || !enabled || !wanted || state.session !== session)
            return;
        }
        const value = parseClassWriting(
          await request(
            `/api/classes/${session.code}/writing`,
            undefined,
            session.token,
          ),
        );
        if (
          state.session === session &&
          seq === writingEpoch &&
          readLife === life &&
          !state.revoked &&
          (value.deleted || !state.snapshot?.writingDeleted)
        ) {
          publish({ writing: value });
          if (action === "json") download(value.document, `수업-${session.code}-학생글.json`, "application/json");
        }
      }
    } catch (e) {
      if (
        state.session === session &&
        seq === writingEpoch &&
        readLife === life
      )
        publish({
          writingError:
            e instanceof ApiError
              ? e.message
              : "연결이 끊겼습니다. 다시 눌러 주세요.",
        });
    } finally {
      if (
        state.session === session &&
        seq === writingEpoch &&
        readLife === life
      )
        publish({ writingLoading: false });
    }
  }
  function metadata() {
    const p = state.pending?.kind === "create" ? state.pending.body : null,
      episode = classWorks.find((w) => w.id === state.forms.episode) ?? first;
    if (!episode) throw Error("작품을 확인해 주세요.");
    const definition = p
        ? dialogueDefinitionFor(p)
        : dialogueForRole(episode.id, state.forms.role),
      reading = isReadingActivity(p);
    return {
      work: episode.title,
      roles: episode.roles.map((r) => ({ id: r.id, name: r.name })),
      reading,
      scope: reading
        ? "제비로 읽는 두 번의 부탁"
        : definition
          ? `수업 장면 · ${definition.work.title}`
          : roleActivityInfo(episode.id, state.forms.role, { shared: true })
              .situation,
      location: definition?.work.location ?? "",
      format: reading
        ? "앞서 요청한 심화 읽기 수업을 같은 판본으로 다시 엽니다."
        : roleActivityInfo(episode.id, state.forms.role, {
            shared: !definition,
          }).label,
      description: definition?.labels.lesson ?? "",
    };
  }
  publish();
  return {
    getSnapshot: () => state,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    metadata,
    works: classWorks,
    start() {
      enabled = true;
      run();
    },
    stop,
    activate() {
      wanted = true;
      run();
    },
    deactivate() {
      wanted = false;
      const prior = enabled;
      stop();
      enabled = prior;
    },
    dispose() {
      wanted = false;
      stop();
      listeners.clear();
    },
    refresh: poll,
    navigate,
    back() {
      if (state.busy || state.pending) return;
      if (state.navigation.length > 1)
        publish({
          navigation: state.navigation.slice(0, -1),
          focus: focusOn(
            state.navigation.at(-1) === "group"
              ? `[data-live-group="${state.group}"]`
              : `[data-class-view="${state.navigation.at(-1)}"]`,
          ),
        });
      else if (!state.session)
        publish({ navigation: ["create"], error: "", focus: focusOn() });
      if (standalone && location.hash === "#reclaim")
        history.replaceState(null, "", location.pathname + location.search);
    },
    form(field: keyof Forms, value: string) {
      if (state.busy || state.pending) return;
      let forms = { ...state.forms };
      if (field === "episode") {
        const id = workId(value);
        forms = {
          ...forms,
          episode: id,
          role: classWorks.find((w) => w.id === id)?.roles[0]?.id ?? "",
        };
      } else forms = { ...forms, [field]: value };
      publish({ forms, error: "" });
    },
    step(delta: number) {
      if (!state.busy && !state.pending)
        publish({
          forms: {
            ...state.forms,
            groups: String(
              Math.max(
                1,
                Math.min(10, (Number(state.forms.groups) || 1) + delta),
              ),
            ),
          },
        });
    },
    create() {
      if (state.pending || state.busy) return;
      const groups = Number(state.forms.groups);
      if (!Number.isInteger(groups) || groups < 1 || groups > 10) {
        publish({
          error: "모둠 수는 1부터 10까지 입력해 주세요.",
          focus: focusOn("#teacher-groups"),
        });
        return;
      }
      const d = dialogueForRole(state.forms.episode, state.forms.role),
        body = {
          episode: state.forms.episode,
          role: state.forms.role,
          groups,
          ...(d
            ? {
                activityVersion: d.activityVersion,
                writingVersion: "class-writing-v1",
                ...(d.roleLearning ? { reflectionForm } : {}),
              }
            : { writingVersion: readingWritingVersion }),
          rosterVersion,
          teacherKey: newTeacherKey(),
          requestId: crypto.randomUUID(),
        };
      return send({ kind: "create", path: "/api/classes", body });
    },
    recover() {
      const code = state.forms.code.trim(),
        plain = state.forms.key.toUpperCase().replace(/[\s-]/g, ""),
        teacherKey = `${plain.slice(0, 4)}-${plain.slice(4, 8)}-${plain.slice(8)}`;
      if (!/^\d{6}$/.test(code) || !teacherKeyPattern.test(teacherKey)) {
        publish({
          error: "수업 코드 6자리와 열쇠 12자를 확인해 주세요.",
          focus: focusOn(
            !/^\d{6}$/.test(code) ? "#reclaim-code" : "#reclaim-key",
          ),
        });
        return;
      }
      return send({
        kind: "recover",
        path: `/api/classes/${code}/teacher`,
        body: { teacherKey, requestId: crypto.randomUUID() },
      });
    },
    command(command: ClassCommand) {
      if (
        !state.session ||
        state.revoked ||
        state.unavailable ||
        state.busy ||
        state.pending
      )
        return;
      if (
        command.type === "close" &&
        !confirmAction(
          command.group
            ? `${command.group}모둠 활동을 마칠까요? 마치지 않은 학생은 미완료로 남아요.`
            : "이 수업의 모든 모둠 활동을 종료할까요?",
        )
      )
        return;
      if (
        command.type === "start-three" &&
        !confirmAction(
          `${command.group}모둠을 3명으로 시작할까요? 시작한 뒤에는 이 모둠에 새 학생이 들어올 수 없어요.`,
        )
      )
        return;
      if (
        command.type === "arrange" &&
        !confirmAction(
          "기다리는 학생을 4명·3명 모둠으로 고르게 나눌까요? 시작한 모둠은 그대로예요.",
        )
      )
        return;
      if (
        command.type === "exclude" &&
        !confirmAction(
          "이 학생을 이번 활동에서 뺄까요? 남은 학생끼리 이어 가고, 이 학생은 이번 활동을 읽기만 해요. 단계가 넘어가면 다시 넣을 수 없어요.",
        )
      )
        return;
      return send({
        kind: "command",
        path: `/api/classes/${state.session.code}/commands`,
        body: { ...command, requestId: crypto.randomUUID() },
      });
    },
    retry: () => send(),
    forget: clearContext,
    serverNow: () => Date.now() + clockOffset,
    clearReport() {
      publish({ report: null });
    },
    hideRecovery() {
      publish({ recovery: null });
    },
    notify(notice: string) {
      publish({ notice });
    },
    async copy(kind: "link" | "key", studentBase = "") {
      const s = state.session;
      if (!s) return;
      const value =
        kind === "key"
          ? (s.teacherKey ?? "")
          : new URL(`${studentBase}index.html#class:${s.code}`, location.href)
              .href;
      try {
        await navigator.clipboard.writeText(value);
        publish({
          notice:
            kind === "key"
              ? "교사 복구 열쇠를 복사했습니다."
              : "학생 참가 링크를 복사했습니다.",
        });
      } catch {
        publish({
          notice:
            kind === "key"
              ? "열쇠를 직접 적어 두세요."
              : `학생 참가 주소: ${value}`,
        });
      }
    },
    writingAction,
    async readingSupport(record:{round:string;participant:string},body:Record<string,unknown>) {
      const session=state.session;
      if (!session || state.unavailable || state.revoked || state.busy || state.writingLoading || state.pending || state.snapshot?.writingDeleted)
        throw new Error('수업 연결을 확인해 주세요.');
      const seq=++mutation;
      publish({busy:true});
      try {
        await request('/api/classes/'+session.code+'/reading-support', {...body,round:record.round,participant:record.participant}, session.token);
        const writing=parseClassWriting(await request('/api/classes/'+session.code+'/writing',undefined,session.token));
        if (seq===mutation && state.session===session && !state.revoked) publish({writing});
      } finally {
        if (seq===mutation) {publish({busy:false});void poll();}
      }
    },
    async openWriting(group?: number, focusStudent?:string) {
      publish({focusStudent:focusStudent ?? null});
      navigate("writing", group);
      await writingAction("load");
    },
    feedbackCursor(key: string, start?: number, end?: number) {
      if (start !== undefined && end !== undefined)
        cursors.set(key, { start, end });
      return cursors.get(key);
    },
    async saveObservation(target: ObservationTarget, index:number, checked:boolean) {
      const session = state.session;
      if (!session) throw new Error('수업을 다시 열어 주세요.');
      const result = await request(`/api/classes/${session.code}/writing/observations`, {
        round:target.round, participant:target.participant, writingRevision:target.revision, index, checked
      }, session.token);
      const mask = observationMarks(object(result)).observationMask;
      if (state.session !== session) return;
      const row = state.writing?.records.find(r => r.document.round === target.round && r.document.participant === target.participant && r.document.revision === target.revision);
      if (row) { row.observationMask = mask; publish(); }
    },
    feedbackExchange(key: string, value: string) { feedback.selectExchange(key, value); },
    feedbackWrite(key: string, value: string) {
      if (value.length > 1000) return;
      feedback.write(key, value);
      publish();
    },
    feedbackComposition(active: boolean) {
      feedback.composing = active;
    },
    feedbackReview(key: string) {
      feedback.review(key);
    },
    async feedbackSend(key: string) {
      if(!enabled||!wanted||state.revoked||state.unavailable)return;
      await feedback.send(key);
    },
    hashChanged() {
      if (
        state.navigation.at(-1) ===
        (location.hash === "#reclaim" ? "recover" : "create")
      )
        return;
      if (standalone && !state.session && !state.pending && !state.busy)
        publish({
          navigation: [location.hash === "#reclaim" ? "recover" : "create"],
          error: "",
          focus: focusOn(
            location.hash === "#reclaim"
              ? "#reclaim-code"
              : "#class-view-title",
          ),
        });
    },
  };
}
export type ClassTeacherStore = ReturnType<typeof createClassTeacherStore>;
export type ClassTeacherState = ReturnType<ClassTeacherStore["getSnapshot"]>;
