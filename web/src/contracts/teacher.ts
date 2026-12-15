import { parseGuide, parseAid, parseLiveReading } from './reading-coach.ts';
import { parseDiscoveries } from './class-discoveries.ts';
import { observationMarks, parseExchange, parseNote } from './writing-feedback.ts';
import { parseReflection } from './class-reflection.ts';
import { isWorkId, object, text, workId } from './common.ts';
import { parseClassInsight } from './class-insight.ts';
import type { WorkId } from './common.js';
export type ClassCode = string & { readonly __brand: 'ClassCode' };
export type TeacherToken = string & { readonly __brand: 'TeacherToken' };
const invalid = () => new Error('수업 정보의 형식을 확인하지 못했어요. 다시 연결해 주세요.');

function number(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw invalid();
  return value;
}
function boolean(value: unknown): boolean {
  if (typeof value !== 'boolean') throw invalid();
  return value;
}
function list<T>(value: unknown, parse: (item: unknown) => T): T[] {
  if (!Array.isArray(value)) throw invalid();
  return value.map((item: unknown) => parse(item));
}
function isClassCode(value: string): value is ClassCode { return /^\d{6}$/.test(value); }
export function classCode(value: unknown): ClassCode {
  const code = text(value);
  if (!isClassCode(code)) throw new Error('여섯 자리 수업 코드를 입력해 주세요.');
  return code;
}
function isTeacherToken(value: string): value is TeacherToken { return /^[a-f0-9]{64}$/.test(value); }
export function teacherToken(value: unknown): TeacherToken {
  const token = text(value);
  if (!isTeacherToken(token)) throw invalid();
  return token;
}
function phase(value: unknown): 'lobby' | 'playing' | 'closed' {
  if (value !== 'lobby' && value !== 'playing' && value !== 'closed') throw invalid();
  return value;
}
export function parseSnapshot(value: unknown) {
  const s = object(value);
  return {
    deleted:s.writingDeleted===true, code: classCode(s.code), episode: workId(s.episode), discoveries:parseDiscoveries(s.discoveries), closed: boolean(s.closed),
    groups: list(s.groups, item => {
      const g = object(item), ensemble = g.ensemble == null ? null : object(g.ensemble);
      return {
        number: number(g.number), phase: phase(g.phase), paused: boolean(g.paused), canStart: boolean(g.canStart),
        players: list(g.players, item => { const p = object(item); return { id: text(p.id), nickname: text(p.nickname), ready: boolean(p.ready), connected: boolean(p.connected) }; }),
        live:list(g.liveReading ?? [],parseLiveReading),
        ensemble: ensemble ? {
          done: number(ensemble.done),
          pairs: list(ensemble.pairs, item => {
            const p = object(item);
            return {
              number: number(p.number), title: text(p.title), ended: boolean(p.ended),
              simultaneous: p.simultaneous === true,
              waitingFor: p.waitingFor == null ? null : text(p.waitingFor),
              members: p.members == null ? [] : list(p.members, item => {
                const member = object(item);
                const basis = member.basis === 'source' || member.basis === 'choice' ? member.basis : null;
                return { id: text(member.id), read: boolean(member.read), submitted: boolean(member.submitted), basis };
              }),
            };
          }),
        } : null,
        insight: parseClassInsight(g.insight),
      };
    }),
  };
}
export type ClassroomSnapshot = ReturnType<typeof parseSnapshot>;
export type TeacherGroup = ClassroomSnapshot['groups'][number];
function parseRecovery(value: unknown) {
  const r = object(value);
  return { group: number(r.group), nickname: text(r.nickname), room: text(r.room), code: text(r.code) };
}
export type Recovery = ReturnType<typeof parseRecovery>;
export function parseResult(value: unknown) {
  const r = object(value);
  return { snapshot: r.snapshot == null ? null : parseSnapshot(r.snapshot), token: r.token == null ? null : teacherToken(r.token), recovery: r.recovery == null ? null : parseRecovery(r.recovery), deleted: r.deleted === true };
}
function parseStudentLine(item: unknown) {
  const line = object(item);
  return { meaning: text(line.meaning), text: text(line.text) };
}
export function parseWriting(value: unknown) {
  const w = object(value);
  return {
    guide:parseGuide(w.guide), document: value, deleted: w.deleted === true,
    records: list(w.records, item => {
      const r = object(item);
      return {
        ...observationMarks(r), round: text(r.round), revision: number(r.revision), feedback: parseNote(r.feedback), exchanges: list(r.exchanges ?? [], parseExchange),
        participant: text(r.participant), group: number(r.group), pair: r.pair == null ? null : number(r.pair), nickname: text(r.nickname),
        test:r.test===true, submissionTag:text(r.submissionTag ?? ''), aid:parseAid(r.aid), speeches: list(r.speeches, parseStudentLine),
        privateNotes: list(r.privateNotes ?? [], parseStudentLine),
        reflections: list(r.reflections, parseReflection),
      };
    }),
  };
}
export type Writing = ReturnType<typeof parseWriting>;
export type Credentials = { code: ClassCode; token: TeacherToken; key: string };

export type CreateBody = { episode: WorkId; role: string; groups: number; activityVersion: string; writingVersion: string; reflectionForm?: string; teacherKey: string; requestId: string };
export type RecoverBody = { teacherKey: string; requestId: string };
export type CommandBody = { type: 'start' | 'pause' | 'resume' | 'close' | 'recover' | 'remove'; group?: number; player?: string; requestId: string };
export type Pending =
  | { kind: 'create'; path: string; body: CreateBody }
  | { kind: 'recover'; path: string; body: RecoverBody }
  | { kind: 'command'; path: string; body: CommandBody }
  | { kind: 'delete'; path: string; body: { requestId: string } };
export type Session = { credentials: Credentials | null; pending: Pending | null };
export type Command = Omit<CommandBody, 'requestId'>;
function requestId(value: unknown): boolean { return typeof value === 'string' && /^[\da-f-]{36}$/i.test(value); }
function isCreateBody(v: Record<string, unknown>): v is CreateBody {
  return typeof v.episode === 'string' && isWorkId(v.episode) && typeof v.role === 'string' && typeof v.groups === 'number' && Number.isInteger(v.groups) && v.groups >= 1 && v.groups <= 10 && typeof v.activityVersion === 'string' && typeof v.writingVersion === 'string' && (v.reflectionForm === undefined || typeof v.reflectionForm === 'string') && typeof v.teacherKey === 'string' && requestId(v.requestId);
}
function isRecoverBody(v: Record<string, unknown>): v is RecoverBody { return typeof v.teacherKey === 'string' && requestId(v.requestId); }
function isCommandBody(v: Record<string, unknown>): v is CommandBody {
  return typeof v.type === 'string' && ['start', 'pause', 'resume', 'close', 'recover', 'remove'].includes(v.type) && requestId(v.requestId) && (v.group === undefined || typeof v.group === 'number') && (v.player === undefined || typeof v.player === 'string');
}
function isDeleteBody(v: Record<string, unknown>): v is { requestId: string } { return requestId(v.requestId); }
export function parseSession(value: unknown): Session {
  const s = object(value);
  const credentials = s.code == null ? null : { code: classCode(s.code), token: teacherToken(s.token), key: s.key == null ? '' : text(s.key) };
  let pending: Pending | null = null;
  if (s.pending != null) {
    const p = object(s.pending), path = text(p.path), body = object(p.body);
    if (path === '/api/classes' && isCreateBody(body)) pending = { kind: 'create', path, body };
    else if (/^\/api\/classes\/\d{6}\/teacher$/.test(path) && isRecoverBody(body)) pending = { kind: 'recover', path, body };
    else if (/^\/api\/classes\/\d{6}\/commands$/.test(path) && isCommandBody(body)) pending = { kind: 'command', path, body };
    else if (/^\/api\/classes\/\d{6}\/writing\/delete$/.test(path) && isDeleteBody(body)) pending = { kind: 'delete', path, body };
    else throw invalid();
  }
  return { credentials, pending };
}
export function storedSession(session: Session) {
  return { ...session.credentials, pending: session.pending ? { path: session.pending.path, body: session.pending.body } : null };
}
