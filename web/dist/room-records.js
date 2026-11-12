import { validAttempt } from './story-engine.js';

export function personalRoomRecords(snapshot, attempts) {
  const me = snapshot.players.find(player => player.id === snapshot.me);
  const entries = [...(snapshot.rounds || []), ...(snapshot.attempt && me?.role ? [{ round: snapshot.round, attempt: snapshot.attempt, roles: { [snapshot.me]: me.role } }] : [])];
  return entries.flatMap((entry, index) => {
    const role = entry.roles[snapshot.me];
    if (!role) return [];
    const id = `${entry.round}-${snapshot.me}`, existing = attempts.find(item => item.id === id);
    const previous = entries[index - 1];
    const parentId = previous?.roles[snapshot.me] && previous.attempt.episode === entry.attempt.episode ? `${previous.round}-${snapshot.me}` : null;
    const value = { ...entry.attempt, id, parentId, mode: 'group', role,
      memo: existing?.memo || '', reflection: existing?.reflection || '', stance: existing?.stance || '',
      ...(existing?.reading ? { reading: existing.reading } : {}), stage: existing?.stage === 'finish' ? 'finish' : entry.attempt.stage };
    return validAttempt(value) ? [value] : [];
  });
}
