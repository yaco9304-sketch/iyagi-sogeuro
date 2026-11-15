import { princeEvidenceLine } from './prince-reading-evidence.js';
import { createPrincePrototype, restorePrincePrototype, advancePrincePrototype, retryPrinceSecondNight } from './prince-three-nights.js';
import { firstReadingPage } from './prince-preview-content.js';
import { newEntryReading, validEntryReading } from './prince-entry-reading.js';

export const previewKey = 'iyagi-internal-prince-preview-v1';
export function previewEntry(record, { entryReading = false } = {}) {
  return { record, ui: { firstRequestPresentation: record.edition === 'prince-three-nights-prototype-v4' ? 3 : 2, firstLook: 'swallow', beat: 0, page: 0, reflection: '', evidence: null, completed: false,
    ...(entryReading && !record.parentId ? { entryReading: newEntryReading() } : {}) } };
}
export function createPreview(id = crypto.randomUUID(), options) {
  return { version: 1, revision: 0, activeId: id, attempts: [previewEntry(createPrincePrototype(id), options)] };
}
export function activeEntry(bundle) { return bundle.attempts.find(entry => entry.record.id === bundle.activeId); }
export function initialEntryReading(bundle, entry = activeEntry(bundle)) {
  const visited = new Set();
  while (entry && !visited.has(entry.record.id)) {
    if (entry.ui.entryReading) return entry.ui.entryReading;
    visited.add(entry.record.id);
    entry = bundle.attempts.find(item => item.record.id === entry.record.parentId);
  }
  return null;
}
export function restorePreview(value) {
 try {
  if (!value || value.version !== 1 || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      !Array.isArray(value.attempts) || !value.attempts.length) return null;
  const ids = new Set();
  for (const {record, ui} of value.attempts) {
    if (!restorePrincePrototype(record) || ids.has(record.id) || !ui ||
        !(ui.entryReading === undefined || (validEntryReading(ui.entryReading) && (ui.entryReading.entered || (record.state.phase === 'n1_context' && record.state.history.length === 0)))) ||
        !(ui.firstRequestPresentation === undefined || ui.firstRequestPresentation === 2 || ui.firstRequestPresentation === 3) ||
        !(ui.firstLook === undefined || ['swallow', 'window', 'ruby'].includes(ui.firstLook)) ||
        !Number.isInteger(ui.beat) || ui.beat < 0 || ui.beat > 30 ||
        !Number.isInteger(ui.page) || ui.page < 0 || ui.page >= 13 ||
        typeof ui.reflection !== 'string' || ui.reflection.length > 2000 ||
        !(ui.evidence === null || (Number.isInteger(ui.evidence) && ui.evidence >= 0 && ui.evidence < 13)) ||
        !(ui.evidenceMark == null || (princeEvidenceLine(ui.evidenceMark) && ui.evidenceMark.page === ui.evidence)) ||
        !(ui.thoughtChange === undefined || ['same', 'clearer', 'changed', ''].includes(ui.thoughtChange)) ||
        typeof ui.completed !== 'boolean' || (ui.completed && record.state.phase !== 'reading')) return null;
    ids.add(record.id);
  }
  if (!ids.has(value.activeId)) return null;
  return structuredClone(value);
 } catch { return null; }
}
export function dispatchPreview(bundle, command) {
  const next = structuredClone(bundle), entry = activeEntry(next);
  if (entry.ui.entryReading && !entry.ui.entryReading.entered) return bundle;
  const advanced = advancePrincePrototype(entry.record, command);
  if (advanced === entry.record) return bundle;
  entry.record = advanced;
  if (command.type !== 'write') entry.ui.beat = 0;
  if (command.type === 'read_original') entry.ui.page = firstReadingPage(entry.record);
  return next;
}
export function retryPreview(bundle, id = crypto.randomUUID()) {
  const record = retryPrinceSecondNight(activeEntry(bundle).record, id);
  if (!record || bundle.attempts.some(entry => entry.record.id === id)) return null;
  return { ...structuredClone(bundle), activeId: id, attempts: [...structuredClone(bundle.attempts), previewEntry(record)] };
}
export function createPreviewStore(storage, key = previewKey, options) {
  let raw = storage.getItem(key);
  let value = raw === null ? createPreview(undefined, options) : restorePreview(JSON.parse(raw));
  if (!value) throw Error('저장된 체험을 읽을 수 없습니다. 원본 기록은 그대로 두었습니다.');
  function save(candidate) {
    const next = restorePreview(candidate);
    if (!next) return { ok: false, reason: 'invalid' };
    next.revision = value.revision + 1;
    try {
      if (storage.getItem(key) !== raw) return { ok: false, reason: 'conflict' };
      const serialized = JSON.stringify(next);
      storage.setItem(key, serialized);
      if (storage.getItem(key) !== serialized) return { ok: false, reason: 'storage' };
      raw = serialized; value = next;
      return { ok: true };
    } catch { return { ok: false, reason: 'storage' }; }
  }
  function clear() {
    try {
      if (storage.getItem(key) !== raw) return { ok: false, reason: 'conflict' };
      storage.removeItem(key);
      if (storage.getItem(key) !== null) return { ok: false, reason: 'storage' };
      raw = null; value = createPreview(undefined, options);
      return { ok: true };
    } catch { return { ok: false, reason: 'storage' }; }
  }
  return { snapshot: () => structuredClone(value), save, clear };
}
