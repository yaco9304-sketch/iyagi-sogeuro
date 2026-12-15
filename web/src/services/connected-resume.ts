import { princeProseText } from '../../dist/prince-pilot-prose.js';
import { connectedEntry } from '../../dist/connected-entry.js';
import { ensembleWorldView } from '../../dist/ensemble-engine.js';
import { solo, current } from '../contracts/ensemble.ts';
import type { WorkId } from '../contracts/common.js';

// Read-only preview; use the same keys and filtered view as the destination.
export function connectedResume({ work, role }: { work: WorkId; role: string }) {
  const context = connectedEntry(work, role); if (!context) return null;
  for (const key of [`iyagi-ensemble-solo-v1:${work}:seat${context.seat}`, `iyagi-ensemble-solo-v1:${work}`]) {
    try {
      const raw = localStorage.getItem(key); if (!raw) continue;
      const value = solo(JSON.parse(raw));
      if (value.world.episode !== work || value.world.members.indexOf('me') !== context.seat) continue;
      if (!value.world.revision) return null;
      const rawView = ensembleWorldView(value.world, 'me');
      const view = current({ ...rawView, text: princeProseText(rawView, value.proseEdition) });
      return { id:value.id, role: view.role, text: view.text, title: view.title, complete: view.node === 'end' };
    } catch { /* Opening the destination keeps its existing recovery path. */ }
  }
  return null;
}
