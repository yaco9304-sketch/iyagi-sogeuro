import { connectedEntriesV1 } from './connected-entry-data-v1.js';

export function connectedEntry(work, role) {
  const entry = connectedEntriesV1[`${work}/${role}`];
  return entry ? structuredClone(entry) : null;
}
export function newConnectedReading(work, role) {
  const context = connectedEntry(work, role);
  return context ? { version: 'connected-reading-v1', key: `${work}/${role}`, position: 0, note: '', entered: false, context } : null;
}
function stable(value) {
  return JSON.stringify(value, (_, item) => item && typeof item === 'object' && !Array.isArray(item) ? Object.fromEntries(Object.entries(item).sort(([a],[b]) => a.localeCompare(b))) : item);
}
export function validConnectedReading(value) {
  if (!value || value.version !== 'connected-reading-v1' || typeof value.key !== 'string') return false;
  const expected = connectedEntriesV1[value.key];
  try {
    return Boolean(expected && stable(value.context) === stable(expected) && Number.isInteger(value.position) && value.position >= 0 && value.position <= expected.config.pages.length && typeof value.note === 'string' && value.note.length <= 1000 && typeof value.entered === 'boolean');
  } catch { return false; }
}
