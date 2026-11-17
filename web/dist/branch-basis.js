import { gildongLinkedBasis, gildongLinkedBasisV2 } from './gildong-linked-basis-data.js';
import { contentDigest } from './content-digest.js';
import { gildongBranchBasis } from './gildong-branch-basis-data.js';

export function branchBasisFor(work, attempt, basis = [gildongLinkedBasisV2,gildongLinkedBasis,gildongBranchBasis].find(b=>b.version===work.version) || gildongBranchBasis) {
  if (work.episode !== basis.episode || work.role !== basis.role || work.version !== basis.version) return null;
  if (contentDigest(work) !== basis.workDigest || attempt.version !== work.version) return { status: 'stale', entries: [] };
  const entries = [];
  for (const [index, item] of attempt.state.history.entries()) {
    const candidates = basis.entries.filter(entry => entry.node === item.node && entry.action === item.action);
    const previous = attempt.state.history.slice(0, index).reverse().find(prior => candidates.some(entry => entry.after === prior.action));
    const entry = candidates.find(candidate => candidate.after === (previous?.action || null));
    if (!entry || entry.snapshot.reply.text !== item.response || entry.snapshot.reply.speaker !== item.speaker) return { status: 'stale', entries: [] };
    entries.push(entry);
  }
  const ending = attempt.state.place === 'ended' ? basis.endings[attempt.state.end] : null;
  if (attempt.state.place === 'ended' && !ending) return { status: 'stale', entries: [] };
  return { status: 'draft-with-source-links', basis, entries, ending };
}
