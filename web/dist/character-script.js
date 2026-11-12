import { getEpisode } from './episode-registry.js';
import { characterWorkFor, resumableCharacterEditions } from './character-experience-data.js';
import { contentDigest } from './content-digest.js';
import { createCharacterAttempt, speakAsCharacter } from './character-experience-engine.js';

const scripts = new Map();
export function characterScript(work) {
  if (!scripts.has(work)) {
    const passages = getEpisode(work.episode).passages;
    scripts.set(work, `${work.version}#${contentDigest({ work, passages: work.readings.map(r => passages.find(p => p.id === r.passage)) })}`);
  }
  return scripts.get(work);
}
// Rebuild an attempt from its actions with the current engine. Any difference means read-only.
export function replayCharacterAttempt(work, attempt) {
  try {
    if (attempt?.version !== work.version || attempt.episode !== work.episode || attempt.role !== work.role || !Array.isArray(attempt.state?.history)) return null;
    let replay = createCharacterAttempt(work);
    for (const item of attempt.state.history) {
      const next = speakAsCharacter(work, replay, item.action, item.authored ? item.speech : undefined);
      if (next === replay) return null;
      replay = next;
    }
    if (JSON.stringify(replay.state) !== JSON.stringify(attempt.state) || JSON.stringify(replay.checkpoint) !== JSON.stringify(attempt.checkpoint)) return null;
    if (attempt.retryFrom !== undefined && (!attempt.parentId || !Number.isInteger(attempt.retryFrom) || attempt.retryFrom < 0 || attempt.retryFrom > attempt.state.history.length)) return null;
    return { ...replay, id: attempt.id, parentId: attempt.parentId, ...(attempt.retryFrom === undefined ? {} : { retryFrom: attempt.retryFrom }) };
  } catch { return null; }
}

// The edition a saved solo record belongs to: its own if that edition still resumes, otherwise the current one.
export function characterWorkForRecord(record) {
  if (record?.kind !== 'character-experience') return null;
  return resumableCharacterEditions.find(work => work.episode === record.work && work.role === record.role && record.script === characterScript(work)) || characterWorkFor(record.work, record.role);
}

export function characterRecordRestorable(record) {
  const work = characterWorkForRecord(record);
  return Boolean(work && record.role === work.role && record.script === characterScript(work) && replayCharacterAttempt(work, record.attempt));
}

