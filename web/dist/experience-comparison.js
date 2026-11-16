export const experienceComparisonRoute = '#experience-compare:';
const eligible = record => record && ['tokki-experience', 'character-experience'].includes(record.kind) && record.status === 'finished';
const comparisonWork = record => ['tokki-palace', 'palace-draft-v4'].includes(record.work) ? 'tokki' : record.work;

export function perspectivePartners(current, records) {
  if (!eligible(current)) return [];
  return records.filter(record => eligible(record) && record.id !== current.id && comparisonWork(record) === comparisonWork(current) && record.role !== current.role)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function experienceComparisonHref(id, partnerId = '') {
  return experienceComparisonRoute + [id, partnerId].map(encodeURIComponent).join('/');
}

export function experienceComparisonIds(hash) {
  if (!hash.startsWith(experienceComparisonRoute)) return [];
  try { return hash.slice(experienceComparisonRoute.length).split('/').slice(0, 2).map(decodeURIComponent); }
  catch { return []; }
}
