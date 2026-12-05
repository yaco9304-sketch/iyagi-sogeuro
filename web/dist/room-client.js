import { newLocalId } from './local-id.js';
import { roomProtocol } from './dialogue-activity.js';
import { friendHostRecoveryVersion, newHostKey, normalizeHostKey } from './friend-host-key.js';
import { roomSessionKey as sessionKey, roomPendingKey as pendingKey } from './story-storage-keys.js';
// Protocols a saved session polls with. A room answers with its own protocol, which the session keeps.
const knownProtocols = [5, 6, 7, 8, 9];
const read = key => { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } };
const validSession = value => value && /^\d{6}$/.test(value.code) && /^[a-f0-9]{64}$/.test(value.token);

export class RoomClient {
  constructor() {
    const saved = read(sessionKey);
    this.session = validSession(saved) ? saved : null;
    const pending = read(pendingKey);
    this.pending = pending && ['entry', 'command'].includes(pending.kind) && pending.body?.requestId && (pending.kind === 'entry' || pending.code === this.session?.code) ? pending : null;
    this.snapshot = null; this.connected = false; this.busy = false; this.error = ''; this.storageWarning = ''; this.unavailable = false;
    this.listeners = new Set(); this.polling = false; this.errorKind = ''; this.generation = 0;
    // Server clock minus this device's clock, from the HTTP Date header (one-second resolution).
    this.clockOffset = 0;
  }
  subscribe(listener) { this.listeners.add(listener); return () => this.listeners.delete(listener); }
  emit(reason) { for (const listener of this.listeners) listener(reason); }
  remember() {
    try {
      if (this.session) sessionStorage.setItem(sessionKey, JSON.stringify(this.session)); else sessionStorage.removeItem(sessionKey);
      if (this.pending) sessionStorage.setItem(pendingKey, JSON.stringify(this.pending)); else sessionStorage.removeItem(pendingKey);
    } catch { this.storageWarning = this.session ? '방을 기억하지 못해요. 새로고침하지 말아 주세요.' : '이 기기의 방 연결을 지우지 못했어요. 새로고침하면 이전 방이 열릴 수 있어요.'; }
  }
  async request(path, { method = 'GET', body, token } = {}) {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(path, { method, signal: controller.signal, cache: 'no-store', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
      const date = Date.parse(response.headers.get('date') || '');
      if (Number.isFinite(date) && Math.abs(date + 500 - Date.now() - this.clockOffset) > 1500) this.clockOffset = date + 500 - Date.now();
      const value = await response.json();
      if (!response.ok) { const error = new Error(value.message || '다시 전해 주세요.'); error.status = response.status; throw error; }
      return value;
    } finally { clearTimeout(timer); }
  }
  accept(snapshot) {
    if (this.snapshot?.code === snapshot.code && this.snapshot.version > snapshot.version) return;
    const previous = this.snapshot;
    if (previous && this.errorKind === 'command' && (previous.beat !== snapshot.beat || previous.round !== snapshot.round || previous.phase !== snapshot.phase || previous.attempt?.stage !== snapshot.attempt?.stage || previous.attempt?.actions.length !== snapshot.attempt?.actions.length)) { this.error = ''; this.errorKind = ''; }
    if (previous && this.errorKind === 'command' && previous.current?.dialogue?.revision !== snapshot.current?.dialogue?.revision) { this.error = ''; this.errorKind = ''; }
    // A dialogue choice whose answer was lost is confirmed by its own request id in a later snapshot.
    const lost = this.pending?.kind === 'command' && !this.busy && ['first', 'final', 'dialogue-action', 'ensemble-action'].includes(this.pending.body.type) ? this.pending.body.requestId : null, current = snapshot.current;
    if (lost && current && (current.events?.some(e=>e.requestId===lost) || current.reflection?.requestId===lost || current.firstRequestId === lost || current.finalRequestId === lost || current.dialogue?.actions?.some(item => item.requestId === lost))) { this.pending = null; this.error = ''; this.errorKind = ''; this.remember(); }
    const changed = JSON.stringify(this.snapshot) !== JSON.stringify(snapshot);
    if (snapshot.recoveryCode) { this.recoveryCode = snapshot.recoveryCode; delete snapshot.recoveryCode; }
    this.snapshot = snapshot; this.connected = true; this.unavailable = false;
    if (changed) this.emit('snapshot');
  }
  /**
   * @param {string | undefined} episode
   * @param {number | undefined} group
   * @param {string | undefined} activityVersion
   * @param {string | undefined} writingVersion
   * @param {string | undefined} rosterVersion
   */
  async enter(kind, nickname, code = '', previous = null, episode = undefined, group = undefined, activityVersion = undefined, writingVersion = undefined, rosterVersion = undefined) {
    if (this.busy) return;
    const generation = this.generation;
    this.busy = true; this.error = ''; this.submitting = 'entry'; this.emit('busy');
    const protocol = roomProtocol({ rosterVersion, writingVersion, activityVersion });
    const pending = previous || { kind: 'entry', entry: kind, code, body: { nickname, protocol, requestId: newLocalId(), ...(kind === 'create' ? { hostRecoveryVersion: friendHostRecoveryVersion, hostKey: newHostKey(), ...(episode ? { episode } : {}) } : {}), ...(kind === 'class' ? { group } : {}) } };
    if (kind === 'class' && protocol === 4 && !previous) delete pending.body.protocol;
    this.pending = pending; this.remember();
    try {
      const value = await this.request(kind === 'create' ? '/api/rooms' : kind === 'class' ? `/api/classes/${pending.code}/join` : `/api/rooms/${pending.code}/join`, { method: 'POST', body: pending.body });
      if (generation !== this.generation) return false;
      this.session = { code: value.snapshot.code, token: value.token, protocol: value.snapshot.protocol || 4, ...(kind === 'create' && pending.body.hostKey ? { hostKey: pending.body.hostKey } : {}) };
      this.pending = null; this.snapshot = null; this.unavailable = false; this.remember(); this.accept(value.snapshot); this.start();
      return true;
    } catch (error) { if (generation === this.generation) this.fail(error); return false; }
    finally { if (generation === this.generation) { this.busy = false; this.emit('status'); } }
  }
  async recover(code, recoveryCode, previous = null) {
    if (this.busy) return false;
    const existing = this.pending?.entry === 'student-recover' && this.pending.code === code && this.pending.body.recoveryCode === recoveryCode ? this.pending : null;
    const pending = previous || existing || { kind: 'entry', entry: 'student-recover', code, body: { protocol: 9, requestId: newLocalId(), recoveryCode } };
    const generation = this.generation;
    this.busy = true; this.error = ''; this.submitting = 'entry'; this.pending = pending; this.remember(); this.emit('busy');
    try {
      const value = await this.request(`/api/rooms/${pending.code}/join`, { method: 'POST', body: pending.body });
      if (generation !== this.generation) return false;
      this.session = { code: value.snapshot.code, token: value.token, protocol: value.snapshot.protocol || 4 }; this.pending = null; this.snapshot = null; this.error = ''; this.remember(); this.accept(value.snapshot); this.start(); return true;
    } catch (error) { if (generation === this.generation) this.fail(error); return false; }
    finally { if (generation === this.generation) { this.busy = false; this.emit('status'); } }
  }
  async recoverHost(code, hostKey, previous = null) {
    if (this.busy) return false;
    const pending = previous || { kind: 'entry', entry: 'host-recover', code, body: { hostKey: normalizeHostKey(hostKey), requestId: newLocalId() } };
    if (!/^\d{6}$/.test(pending.code) || !normalizeHostKey(pending.body.hostKey)) { this.error = '방 코드 6자리와 진행자 복구 열쇠 12자를 확인해 주세요.'; this.emit('status'); return false; }
    const generation = this.generation;
    this.busy = true; this.error = ''; this.submitting = 'entry'; this.pending = pending; this.remember(); this.emit('busy');
    try {
      const value = await this.request(`/api/rooms/${pending.code}/host`, { method: 'POST', body: pending.body });
      if (generation !== this.generation) return false;
      this.session = { code: value.snapshot.code, token: value.token, protocol: value.snapshot.protocol || 4, hostKey: pending.body.hostKey };
      this.pending = null; this.snapshot = null; this.unavailable = false; this.remember(); this.accept(value.snapshot); this.start(); return true;
    } catch (error) { if (generation === this.generation) this.fail(error); return false; }
    finally { if (generation === this.generation) { this.busy = false; this.emit('status'); } }
  }
  fail(error) {
    if (error.status && error.status < 500) { this.pending = null; this.error = error.message; this.errorKind = 'command'; }
    else { this.error = '연결이 끊겼어요. 다시 전해 주세요.'; this.errorKind = 'network'; this.connected = false; }
    this.remember();
  }
  async command(type, fields = {}, previous = null) {
    if (this.busy || !this.session || (!previous && this.pending)) return;
    if (!previous && !this.snapshot) { this.error = '방에 연결한 뒤 다시 해 주세요.'; this.emit('status'); return false; }
    const generation = this.generation, session = this.session;
    this.busy = true; this.error = ''; this.submitting = previous?.body.type || type; this.emit('busy');
    const pending = previous || { kind: 'command', code: this.session.code, body: { requestId: newLocalId(), version: this.snapshot.version, round: this.snapshot.round, type, ...(this.snapshot.activityVersion ? { protocol: this.snapshot.protocol || 4, activityVersion: this.snapshot.activityVersion, instanceId: this.snapshot.instanceId, contentDigest: this.snapshot.contentDigest, beat: this.snapshot.beat, configEpoch: this.snapshot.configEpoch } : {}), ...fields } };
    this.pending = pending; this.remember();
    try {
      const value = await this.request(`/api/rooms/${session.code}/commands`, { method: 'POST', body: pending.body, token: session.token });
      if (generation !== this.generation) return false;
      this.pending = null; this.remember(); this.accept(value.snapshot); return true;
    } catch (error) { if (generation === this.generation) { this.fail(error); await this.poll(); } return false; }
    finally { if (generation === this.generation) { this.busy = false; this.emit('status'); } }
  }
  async retry() {
    if (this.pending?.kind === 'entry' && this.pending.entry === 'student-recover') return this.recover('', '', this.pending);
    if (this.pending?.kind === 'entry' && this.pending.entry === 'host-recover') return this.recoverHost('', '', this.pending);
    if (this.pending?.kind === 'entry') return this.enter(this.pending.entry, '', this.pending.code, this.pending);
    if (this.pending?.kind === 'command') return this.command('', {}, this.pending);
    return this.poll();
  }
  async poll() {
    if (!this.session || this.polling) return;
    this.polling = true;
    const session = this.session;
    const generation = this.generation;
    const previousStatus = JSON.stringify([this.connected, this.error, this.unavailable]);
    try {
      const value = await this.request(`/api/rooms/${session.code}?protocol=${knownProtocols.includes(session.protocol) ? session.protocol : 4}`, { token: session.token });
      if (this.session !== session) return;
      // The teacher moved this student to another group of the class; keep polling that group's room.
      if (value.snapshot.classroom && value.snapshot.code !== session.code && /^\d{6}$/.test(value.snapshot.code) && !this.pending) { this.session = { ...session, code: value.snapshot.code }; this.remember(); }
      if (this.errorKind === 'network') this.error = this.pending ? '선택을 다시 전해 주세요.' : '';
      this.accept(value.snapshot);
    } catch (error) {
      if (generation !== this.generation) return;
      this.connected = false; this.errorKind = 'network';
      this.unavailable = [401, 404].includes(error.status);
      this.error = error.status ? error.message : '연결이 끊겼어요. 다시 연결하고 있어요.';
    } finally {
      if (generation === this.generation) {
        this.polling = false;
        if (previousStatus !== JSON.stringify([this.connected, this.error, this.unavailable])) this.emit('status');
      }
    }
  }
  start() { if (!this.timer) { this.poll(); this.timer = setInterval(() => this.poll(), 1500); } }
  forget() {
    this.generation++; this.busy = false; this.polling = false;
    clearInterval(this.timer); this.timer = null; this.session = null; this.pending = null; this.snapshot = null; this.connected = false;
    this.error = ''; this.recoveryCode = null; this.unavailable = false; this.remember(); this.emit('status');
  }
}

export const roomClient = new RoomClient();
if (roomClient.session) roomClient.start();
