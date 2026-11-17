import { array, object, text, numeric } from "../contracts/common.ts";
export type Target = "seamstress" | "writer" | "matchgirl";
export type Phase =
  | "n1_context"
  | "n1_reply"
  | "n2_context"
  | "n3_context"
  | "target_choice"
  | "n3_request"
  | "eye_refusal"
  | "utterance_preview"
  | "acceptance"
  | "n2_eye_offer"
  | "delivery_pending"
  | "return_response"
  | "withdraw_response"
  | "closure_sighted"
  | "closure_blind"
  | "closure_response"
  | "reading";
export const phases = [
  "n1_context",
  "n1_reply",
  "n2_context",
  "n3_context",
  "target_choice",
  "n3_request",
  "eye_refusal",
  "utterance_preview",
  "acceptance",
  "n2_eye_offer",
  "delivery_pending",
  "return_response",
  "withdraw_response",
  "closure_sighted",
  "closure_blind",
  "closure_response",
  "reading",
] satisfies Phase[];
export type Action =
  | "request"
  | "ask_stay"
  | "finish_request"
  | "target_writer"
  | "target_matchgirl"
  | "change_target"
  | "maintain"
  | "withdraw"
  | "write"
  | "confirm"
  | "change_choice"
  | "continue"
  | "ask_about_egypt"
  | "say_goodbye"
  | "ask_city_report"
  | "ask_leave_for_egypt"
  | "read_original";
export type Turn = {
  turnId: string;
  night: number;
  action: "D" | "K" | "F";
  target: Target | null;
  authored?: string;
};
export type PrinceState = {
  phase: Phase;
  night: number;
  ruby: number;
  eyes: number;
  agreedNights: number;
  currentTarget: Target | null;
  history: Turn[];
  deliveries: {
    turnId: string;
    night: number;
    gem: string;
    recipient: Target;
  }[];
  draft: string;
  closureAction: string | null;
  closureReason: string | null;
  revision: number;
};
export type PrinceRecord = {
  edition: string;
  id: string;
  parentId: string | null;
  events: unknown[];
  state: PrinceState;
};
export type EntryReading = {
  version: string;
  page: number;
  note: string;
  entered: boolean;
};
export type UI = {
  firstRequestPresentation?: number;
  firstLook?: string;
  beat: number;
  page: number;
  reflection: string;
  evidence: number | null;
  evidenceMark?: { page: number; quote: number } | null;
  thoughtChange?: string;
  completed: boolean;
  entryReading?: EntryReading;
};
export type Entry = { record: PrinceRecord; ui: UI };
export type Bundle = {
  version: number;
  revision: number;
  activeId: string;
  attempts: Entry[];
};
const record = (v: unknown): v is Record<string, unknown> =>
  Boolean(v && typeof v === "object" && !Array.isArray(v));
const finite = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);
const target = (v: unknown): v is Target =>
  v === "seamstress" || v === "writer" || v === "matchgirl";
const optionalText = (v: unknown): v is string | undefined =>
  v === undefined || typeof v === "string";
function isState(v: unknown): v is PrinceState {
  return (
    record(v) &&
    typeof v.phase === "string" &&
    phases.some((p) => p === v.phase) &&
    ["night", "ruby", "eyes", "agreedNights", "revision"].every((k) =>
      finite(v[k]),
    ) &&
    typeof v.draft === "string" &&
    (v.currentTarget === null || target(v.currentTarget)) &&
    (v.closureAction === null || typeof v.closureAction === "string") &&
    (v.closureReason === null || typeof v.closureReason === "string") &&
    Array.isArray(v.history) &&
    v.history.every(
      (t) =>
        record(t) &&
        typeof t.turnId === "string" &&
        finite(t.night) &&
        (t.action === "D" || t.action === "K" || t.action === "F") &&
        (t.target === null || target(t.target)) &&
        optionalText(t.authored),
    ) &&
    Array.isArray(v.deliveries) &&
    v.deliveries.every(
      (d) =>
        record(d) &&
        typeof d.turnId === "string" &&
        finite(d.night) &&
        typeof d.gem === "string" &&
        target(d.recipient),
    )
  );
}
function isUI(v: unknown): v is UI {
  return (
    record(v) &&
    finite(v.beat) &&
    finite(v.page) &&
    typeof v.reflection === "string" &&
    (v.evidence === null || finite(v.evidence)) &&
    typeof v.completed === "boolean" &&
    optionalText(v.firstLook) &&
    optionalText(v.thoughtChange) &&
    (v.firstRequestPresentation === undefined ||
      finite(v.firstRequestPresentation)) &&
    (v.evidenceMark == null ||
      (record(v.evidenceMark) &&
        finite(v.evidenceMark.page) &&
        finite(v.evidenceMark.quote))) &&
    (v.entryReading === undefined ||
      (record(v.entryReading) &&
        typeof v.entryReading.version === "string" &&
        finite(v.entryReading.page) &&
        typeof v.entryReading.note === "string" &&
        typeof v.entryReading.entered === "boolean"))
  );
}
function isBundle(v: unknown): v is Bundle {
  return (
    record(v) &&
    finite(v.version) &&
    finite(v.revision) &&
    typeof v.activeId === "string" &&
    Array.isArray(v.attempts) &&
    v.attempts.every(
      (e) =>
        record(e) &&
        record(e.record) &&
        typeof e.record.edition === "string" &&
        typeof e.record.id === "string" &&
        (e.record.parentId === null || typeof e.record.parentId === "string") &&
        Array.isArray(e.record.events) &&
        isState(e.record.state) &&
        isUI(e.ui),
    )
  );
}
export function readModelBundle(value: unknown): Bundle {
  if (!isBundle(value))
    throw Error(
      "저장된 체험을 읽을 수 없습니다. 원본 기록은 그대로 두었습니다.",
    );
  return value;
}
export function active(b: Bundle): Entry {
  const e = b.attempts.find((e) => e.record.id === b.activeId);
  if (!e) throw Error("체험을 찾지 못했어요.");
  return e;
}
export type Beat = {
  speaker: string;
  text: string;
  scene?: string;
  note?: string;
  next?: string;
};
export function beat(value: unknown): Beat {
  const b = object(value);
  return {
    speaker: text(b.speaker),
    text: text(b.text),
    ...(typeof b.scene === "string" ? { scene: b.scene } : {}),
    ...(typeof b.note === "string" ? { note: b.note } : {}),
    ...(typeof b.next === "string" ? { next: b.next } : {}),
  };
}
export type Page = {
  id: string;
  title: string;
  kind: string;
  text: string;
  question: string;
};
export function materials(scriptValue: unknown, readingValue: unknown) {
  const s = object(scriptValue),
    r = object(readingValue),
    ph = object(s.placeholders);
  const map = (v: unknown) =>
    Object.fromEntries(Object.entries(object(v)).map(([k, v]) => [k, text(v)]));
  return {
    manuscript: {
      entries: array(s.entries, (v) => {
        const e = object(v);
        return {
          id: text(e.id),
          ...(e.beats === undefined ? {} : { beats: array(e.beats, beat) }),
          variants: array(e.variants, (v) => {
            const variant = object(v);
            return {
              when: object(variant.when),
              beats: array(variant.beats, beat),
            };
          }),
        };
      }),
      placeholders: {
        recipient: map(ph.recipient),
        egypt_story: map(ph.egypt_story),
      },
    },
    reading: {
      omissions: text(r.omissions),
      pages: array(r.pages, (v) => {
        const p = object(v);
        return {
          id: text(p.id),
          title: text(p.title),
          kind: text(p.kind),
          text: text(p.text),
          question: text(p.question),
        };
      }),
    },
  };
}
export type Materials = ReturnType<typeof materials>;
export type Art = {
  file: string;
  alt: string;
  detailLabel: string;
  detail: number[];
};
export function art(value: unknown): Art | null {
  if (value === null) return null;
  const v = object(value);
  return {
    file: text(v.file),
    alt: text(v.alt),
    detailLabel: text(v.detailLabel),
    detail: array(v.detail, numeric),
  };
}

export function princeState(value: unknown): PrinceState {
  if (!isState(value)) throw Error("체험 자료를 확인하지 못했어요.");
  return value;
}
export const actions: Action[] = [
  "request",
  "ask_stay",
  "finish_request",
  "target_writer",
  "target_matchgirl",
  "change_target",
  "maintain",
  "withdraw",
  "write",
  "confirm",
  "change_choice",
  "continue",
  "ask_about_egypt",
  "say_goodbye",
  "ask_city_report",
  "ask_leave_for_egypt",
  "read_original",
];
export function action(value: unknown): Action {
  const found = actions.find((a) => a === value);
  if (!found) throw Error("체험의 행동을 확인하지 못했어요.");
  return found;
}
