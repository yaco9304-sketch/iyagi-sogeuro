// Who takes part in a classroom group's activity (roster edition, class-roster-v1).
// The roster is fixed when the group starts. A student the teacher excluded stays on the roster with
// everything they chose, but no longer gates a step, and nothing is ever recorded in their place.
// Rooms without the edition have no `excluded` and no `shared`, so every helper falls back to the
// whole roster and their behaviour is unchanged.
export const minParticipants = 3;
export const isExcluded = (room, id) => Boolean(room.excluded?.[id]);
export const activeRoster = room => room.roster.filter(p => !room.excluded?.[p.id]);
export const isActive = (room, id) => room.roster.some(p => p.id === id) && !room.excluded?.[id];
// Members a published list was shared with: the active participants at the moment it was published.
export const sharedRoster = (room, kind) => {
  const ids = room.shared?.[kind];
  return ids ? room.roster.filter(p => ids.includes(p.id)) : room.roster;
};
export function markShared(room, kind) {
  if (room.rosterVersion) room.shared = { ...room.shared, [kind]: activeRoster(room).map(p => p.id) };
}
// An excluded student reads only the lists they were part of.
export const sees = (room, kind, viewerId) => !room.excluded?.[viewerId] || sharedRoster(room, kind).some(p => p.id === viewerId);
// Every active participant has done `done`; the least count keeps a roster edition room at three or more.
export function everyActive(room, done, least = room.rosterVersion ? minParticipants : 1) {
  const active = activeRoster(room);
  return active.length >= least && active.every(done);
}
const absentNames = room => room.roster.filter(p => room.excluded?.[p.id]).map(p => ({ id: p.id, nickname: p.nickname, stage: room.excluded[p.id].stage }));
// The student's own view of the group's participation. Only roster edition rooms carry it.
export function participationView(room, viewer) {
  if (!room.rosterVersion) return undefined;
  const started = room.roster.length > 0;
  return {
    version: room.rosterVersion, minimum: minParticipants, started,
    count: started ? activeRoster(room).length : null, total: started ? room.roster.length : null,
    startedWith: room.startedWith || null,
    absent: started ? absentNames(room) : [],
    me: !started ? 'lobby' : isExcluded(room, viewer.id) ? 'excluded' : room.roster.some(p => p.id === viewer.id) ? 'active' : 'none',
    ...(isExcluded(room, viewer.id) ? { excludedAt: room.excluded[viewer.id].stage, readmittable: readmittable(room, viewer.id) } : {}),
  };
}
export const readmittable = (room, id) => Boolean(room.excluded?.[id] && room.phase === 'playing' && room.excluded[id].stage === room.stage && room.excluded[id].beat === room.beat);
// Load-time shape check. A file that does not match is refused and kept as it is.
export function validRoster(room) {
  if (room.excluded === undefined && room.shared === undefined && room.startedWith === undefined) return true;
  if (!room.rosterVersion || !Array.isArray(room.roster)) return false;
  const ids = new Set(room.roster.map(p => p.id));
  const excluded = room.excluded || {};
  if (typeof excluded !== 'object' || Array.isArray(excluded) || !Object.entries(excluded).every(([id, v]) => ids.has(id) && v && typeof v.stage === 'string' && Number.isInteger(v.beat))) return false;
  if (room.shared !== undefined && !(room.shared && typeof room.shared === 'object' && Object.values(room.shared).every(list => Array.isArray(list) && list.every(id => ids.has(id))))) return false;
  return !room.roster.length || activeRoster(room).length >= minParticipants;
}
