import { getEpisode } from './episode-registry.js';
import { characterWorkFor } from './character-experience-data.js';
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
    return { ...replay, id: attempt.id, parentId: attempt.parentId };
  } catch { return null; }
}

export function characterRecordRestorable(record) {
  const work = record?.kind === 'character-experience' && characterWorkFor(record.work);
  return Boolean(work && record.role === work.role && record.script === characterScript(work) && replayCharacterAttempt(work, record.attempt));
}

