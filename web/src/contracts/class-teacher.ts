import { parseGuide, parseLiveReading, parseAid } from "./reading-coach.ts";
import { parseDiscoveries } from './class-discoveries.ts';
import { observationMarks, parseExchange, parseNote } from './writing-feedback.ts';
import { parseReflection } from "./class-reflection.ts";
import { array, object, text, numeric, logical, workId, isWorkId } from "./common.ts";
import { classCode, teacherToken } from "./teacher.ts";
import { parseClassInsight } from "./class-insight.ts";
export const classTeacherSessionKey = "iyagi-teacher-class-v1";
export const teacherKeyPattern =
  /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;
const optional = (v: unknown) => (v == null ? "" : text(v));
export type Credentials = {
  code: ReturnType<typeof classCode>;
  token: ReturnType<typeof teacherToken>;
  teacherKey?: string;
};
export type ClassCommand = {
  type:
    | "start"
    | "pause"
    | "resume"
    | "close"
    | "recover"
    | "remove"
    | "start-three"
    | "exclude"
    | "readmit"
    | "reading-advance"
    | "test-students"
    | "move"
    | "arrange"
    | "assign"
    | "advance"
    | "timer";
  group?: number;
  player?: string;
  players?: string[];
  assignments?: string[][];
  minutes?: number;
};
export type CreateBody = {
  episode: ReturnType<typeof workId>;
  role: string;
  groups: number;
  requestId: string;
  teacherKey?: string;
  activityVersion?: string;
  writingVersion?: string;
  rosterVersion?: string;
  reflectionForm?: string;
};
type CommandBody = ClassCommand & { requestId: string };
export type ClassPending =
  | { kind: "create"; path: string; body: CreateBody }
  | {
      kind: "recover";
      path: string;
      body: { teacherKey: string; requestId: string };
    }
  | { kind: "command"; path: string; body: CommandBody };
const commands = [
  "start",
  "pause",
  "resume",
  "close",
  "recover",
  "remove",
  "start-three",
  "exclude",
  "readmit",
  "reading-advance",
  "test-students",
  "move",
  "arrange",
  "assign",
  "advance",
  "timer",
];
const id = (v: unknown) => typeof v === "string" && /^[\da-f-]{36}$/i.test(v);
function isCreate(v: unknown): v is CreateBody {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const b = object(v);
  return (
    typeof b.episode === "string" &&
    isWorkId(b.episode) &&
    typeof b.role === "string" &&
    typeof b.groups === "number" &&
    Number.isInteger(b.groups) &&
    b.groups >= 1 &&
    b.groups <= 10 &&
    id(b.requestId) &&
    ["teacherKey", "activityVersion", "writingVersion", "rosterVersion", "reflectionForm"].every(
      (k) => b[k] === undefined || typeof b[k] === "string",
    )
  );
}
function isRecover(v: unknown): v is { teacherKey: string; requestId: string } {
  const b = object(v);
  return (
    typeof b.teacherKey === "string" &&
    teacherKeyPattern.test(b.teacherKey) &&
    id(b.requestId)
  );
}
function isCommand(v: unknown): v is CommandBody {
  const b = object(v);
  return (
    typeof b.type === "string" &&
    commands.includes(b.type) &&
    id(b.requestId) &&
    (b.group === undefined ||
      (typeof b.group === "number" && Number.isInteger(b.group))) &&
    (b.player === undefined || typeof b.player === "string") &&
    (b.players === undefined ||
      (Array.isArray(b.players) &&
        b.players.every((v) => typeof v === "string"))) &&
    (b.assignments === undefined ||
      (Array.isArray(b.assignments) &&
        b.assignments.every(
          (list) =>
            Array.isArray(list) && list.every((v) => typeof v === "string"),
        ))) &&
    (b.minutes === undefined ||
      (typeof b.minutes === "number" && Number.isInteger(b.minutes)))
  );
}
export function parseClassSession(value: unknown) {
  const v = object(value);
  let session: Credentials | null = null,
    pending: ClassPending | null = null;
  if (v.session != null) {
    const s = object(v.session);
    session = {
      code: classCode(s.code),
      token: teacherToken(s.token),
      ...(typeof s.teacherKey === "string" &&
      teacherKeyPattern.test(s.teacherKey)
        ? { teacherKey: s.teacherKey }
        : {}),
    };
  }
  if (v.pending != null) {
    const p = object(v.pending),
      path = text(p.path),
      body = p.body;
    if (path === "/api/classes" && isCreate(body))
      pending = { kind: "create", path, body };
    else if (/^\/api\/classes\/\d{6}\/teacher$/.test(path) && isRecover(body))
      pending = { kind: "recover", path, body };
    else if (/^\/api\/classes\/\d{6}\/commands$/.test(path) && isCommand(body))
      pending = { kind: "command", path, body };
    else
      throw Error(
        "이 탭의 대기 요청을 확인하지 못했어요. 원본은 보존했습니다.",
      );
  }
  return { session, pending };
}
function classPhase(v: unknown) {
  if (v !== "lobby" && v !== "playing" && v !== "closed")
    throw Error("모둠의 진행 상태를 확인해 주세요.");
  return v;
}
export function parseClassSnapshot(value: unknown) {
  const s = object(value);
  return {
    code: classCode(s.code),
    episode: workId(s.episode), discoveries:parseDiscoveries(s.discoveries),
    role: text(s.role),
    activityVersion: optional(s.activityVersion),
    writingVersion: optional(s.writingVersion),
    rosterVersion: optional(s.rosterVersion),
    reflectionForm: optional(s.reflectionForm),
    closed: logical(s.closed),
    version: numeric(s.version),
    retentionUntil:
      typeof s.retentionUntil === "number" ? s.retentionUntil : null,
    writingDeleted: s.writingDeleted === true,
    test: parseTestMode(s.test),
    deadline: typeof s.deadline === "number" ? s.deadline : null,
    assignments:
      s.assignments == null
        ? null
        : array(s.assignments, (list) => array(list, text)),
    groups: array(s.groups, (v) => {
      const g = object(v),
        p = g.participation == null ? null : object(g.participation),
        started = p?.startedWith == null ? null : object(p.startedWith),
        counts = object(g.counts ?? {});
      return {
        number: numeric(g.number),
        live: array(g.liveReading ?? [], parseLiveReading),
        readingStages: array(g.readingStages ?? [], text),
        phase: classPhase(g.phase),
        stage: optional(g.stage),
        paused: logical(g.paused),
        canStart: logical(g.canStart),
        rosterVersion: optional(g.rosterVersion),
        canStartThree: g.canStartThree === true,
        canAdvance: g.canAdvance === true,
        canOpenNext: g.canOpenNext === true,
        initialCount: typeof g.initialCount === "number" ? g.initialCount : 0,
        players: array(g.players, (v) => {
          const r = object(v);
          return {
            id: text(r.id),
            nickname: text(r.nickname),
            excluded: r.excluded === true,
            connected: logical(r.connected),
            ready: logical(r.ready),
            facilitator: r.facilitator === true,
            test: r.test === true,
          };
        }),
        waiting: array(g.waiting ?? [], text),
        writingSubmitted: typeof g.writingSubmitted === "number" ? g.writingSubmitted : null,
        insight: parseClassInsight(g.insight),
        counts: Object.fromEntries(
          [
            "first",
            "discussed",
            "final",
            "ended",
            "read",
            "compared",
            "done",
          ].map((k) => [k, typeof counts[k] === "number" ? counts[k] : 0]),
        ),
        participation: p
          ? {
              count: numeric(p.count),
              canExclude: p.canExclude === true,
              three: started?.decision === "teacher-three",
              excluded: array(p.excluded, (v) => {
                const r = object(v);
                return {
                  id: text(r.id),
                  nickname: text(r.nickname),
                  stage: text(r.stage),
                  readmittable: r.readmittable === true,
                  connected: logical(r.connected),
                };
              }),
            }
          : null,
      };
    }),
  };
}
export type ClassSnapshot = ReturnType<typeof parseClassSnapshot>;
// Teacher test mode. The server sends `test` only while IYAGI_TEACHER_TEST is on; without it the
// teacher screens show no test control. Each seat carries what a student tab needs to open that seat.
export type TestSeat = {
  group: number;
  player: string;
  nickname: string;
  room: string;
  token: string;
  protocol: number;
};
export function parseTestMode(value: unknown): { seats: TestSeat[] } | null {
  if (value == null) return null;
  const t = object(value);
  if (t.enabled !== true) return null;
  return {
    seats: array(t.seats, (v) => {
      const s = object(v),
        room = text(s.room),
        token = text(s.token);
      if (!/^\d{6}$/.test(room) || !/^[a-f0-9]{64}$/.test(token))
        throw Error("테스트 학생 자리를 확인해 주세요.");
      return {
        group: numeric(s.group),
        player: text(s.player),
        nickname: text(s.nickname),
        room,
        token,
        protocol: numeric(s.protocol),
      };
    }),
  };
}
// Per-group report of a whole-class command, and the students a grouping command moved.
export type GroupResult = {
  group: number;
  outcome: string;
  reason: string;
  stage: string;
};
export type MoveResult = {
  nickname: string;
  from: number;
  to: number;
  moved: boolean;
  reason: string;
};
export function parseClassResult(value: unknown) {
  const v = object(value);
  return {
    results:
      v.results == null
        ? null
        : array(v.results, (item): GroupResult => {
            const r = object(item);
            return {
              group: numeric(r.group),
              outcome: text(r.outcome),
              reason: optional(r.reason),
              stage: optional(r.stage),
            };
          }),
    moves:
      v.moves == null
        ? null
        : array(v.moves, (item): MoveResult => {
            const m = object(item);
            return {
              nickname: text(m.nickname),
              from: numeric(m.from),
              to: numeric(m.to),
              moved: m.moved === true,
              reason: optional(m.reason),
            };
          }),
    snapshot: parseClassSnapshot(v.snapshot),
    token: v.token == null ? null : teacherToken(v.token),
    recovery:
      v.recovery == null
        ? null
        : (() => {
            const r = object(v.recovery);
            return {
              group: numeric(r.group),
              nickname: text(r.nickname),
              room: text(r.room),
              code: text(r.code),
            };
          })(),
  };
}
export type Feedback = {
  revision: number;
  writingRevision: number;
  text: string;
};
function isFeedback(value: unknown): value is Feedback {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const f = object(value);
  return (
    typeof f.revision === "number" &&
    Number.isInteger(f.revision) &&
    typeof f.writingRevision === "number" &&
    Number.isInteger(f.writingRevision) &&
    typeof f.text === "string"
  );
}
type FeedbackRecord = {
  round: string | number;
  participant: string;
  nickname: string;
  revision: number;
  feedback?: Feedback | null;
};
function isFeedbackRecord(value: unknown): value is FeedbackRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const r = object(value);
  return (
    (typeof r.round === "string" ||
      (typeof r.round === "number" && Number.isFinite(r.round))) &&
    typeof r.participant === "string" &&
    typeof r.nickname === "string" &&
    typeof r.revision === "number" &&
    Number.isInteger(r.revision) &&
    (r.feedback == null || isFeedback(r.feedback))
  );
}
function speech(value: unknown) {
  const s = object(value);
  return {
    text: text(s.text),
    meaning: optional(s.meaning),
    response: optional(s.response),
  };
}
export function parseClassWriting(value: unknown) {
  const w = object(value);
  return {
    document: value,
    deleted: logical(w.deleted),
    guide: parseGuide(w.guide),
    support: array(w.support ?? [], v => {
      const r=object(v);
      return { round:text(r.round), participant:text(r.participant), nickname:text(r.nickname),
        group:numeric(r.group), test:r.test===true, excluded:r.excluded===true, submissionTag:text(r.submissionTag ?? ''), aid:parseAid(r.aid) };
    }),
    expiresAt: typeof w.expiresAt === "number" ? w.expiresAt : null,
    records: array(w.records, (v) => {
      if (!isFeedbackRecord(v))
        throw Error("학생 글의 제출 정보를 확인해 주세요.");
      const r = object(v);
      const titles = new Map<string, string>();
      const reflections = array(r.reflections ?? [], (item) => {
        const entry = object(item), reflection = parseReflection(entry);
        if (typeof entry.passage === "string") titles.set(entry.passage, reflection.title);
        return reflection;
      });
      return {
        ...observationMarks(r), document: v,
        exchanges: array(r.exchanges ?? [], parseExchange),
        note: parseNote(r.feedback),
        group: numeric(r.group),
        speeches: array(r.speeches ?? [], speech),
        reflections,
        history: array(r.history ?? [], (v) => {
          const h = object(v);
          return {
            revision: numeric(h.revision),
            speeches: array(h.speeches ?? [], speech),
            reflections: array(h.reflections ?? [], (item) => {
              const entry = object(item);
              // Early dialogue editions kept just the passage id and text in submission history.
              const title = entry.title ?? (typeof entry.passage === "string" ? titles.get(entry.passage) : undefined);
              return parseReflection({ ...entry, title: title ?? "앞서 쓴 감상" });
            }),
          };
        }),
      };
    }),
  };
}
export function parseFeedbackResult(value: unknown) {
  const r = object(value);
  if (r.feedback != null && !isFeedback(r.feedback))
    throw Error("보낸 의견을 확인하지 못했어요.");
  return {
    acceptedRevision: numeric(r.acceptedRevision),
    feedback: r.feedback == null ? null : r.feedback,
  };
}
export type ClassWriting = ReturnType<typeof parseClassWriting>;
