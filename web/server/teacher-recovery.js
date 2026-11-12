// Teacher recovery for classrooms opened with a teacher key.
// The class code is public, so it never grants control on its own. The key is made on the
// teacher's device and only its hash is stored. A recovery issues a new teacher token and
// retires the old one, so one teacher screen holds control at a time (the newest recovery wins).
import { createHash, timingSafeEqual } from 'node:crypto';
import { RoomError } from './room-store.js';

// No 0/O, 1/I/L: the key is meant to be copied by hand.
export const teacherKeyAlphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const keyPattern = new RegExp(`^[${teacherKeyAlphabet}]{4}-[${teacherKeyAlphabet}]{4}-[${teacherKeyAlphabet}]{4}$`);
export const failureLimit = 8;
export const failureWindowMs = 10 * 60 * 1000;

export function normalizeTeacherKey(value) {
  if (typeof value !== 'string' || value.length > 40) return null;
  const plain = value.toUpperCase().replace(/[\s-]/g, '');
  if (plain.length !== 12) return null;
  const key = `${plain.slice(0, 4)}-${plain.slice(4, 8)}-${plain.slice(8)}`;
  return keyPattern.test(key) ? key : null;
}
export const validTeacherKey = value => typeof value === 'string' && keyPattern.test(value);
export const teacherKeyHash = key => createHash('sha256').update(`iyagi-teacher-recovery:${key}`).digest('hex');
export const tokenHash = token => createHash('sha256').update(String(token)).digest('hex');

export function keyMatches(value, key) {
  if (!value.teacherKeyHash || !key) return false;
  const a = Buffer.from(teacherKeyHash(key), 'hex'), b = Buffer.from(value.teacherKeyHash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

// Failed attempts are counted per class in memory; a server restart starts the count again.
export function checkThrottle(store, code) {
  const attempts = (store.teacherAttempts ||= new Map()), now = store.clock(), entry = attempts.get(code);
  if (entry && now - entry.since >= failureWindowMs) attempts.delete(code);
  if ((attempts.get(code)?.count || 0) >= failureLimit) throw new RoomError(429, '복구 열쇠를 여러 번 잘못 넣었어요. 10분 뒤 다시 해 주세요.');
}
export function noteFailure(store, code) {
  const attempts = (store.teacherAttempts ||= new Map()), entry = attempts.get(code);
  attempts.set(code, entry ? { ...entry, count: entry.count + 1 } : { since: store.clock(), count: 1 });
}
export const clearFailures = (store, code) => store.teacherAttempts?.delete(code);

export function retiredTeacherToken(value, token) {
  return Boolean(token) && Array.isArray(value.retiredTeacherTokens) && value.retiredTeacherTokens.includes(tokenHash(token));
}
