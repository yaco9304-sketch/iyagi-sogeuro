import {restorePreview} from './prince-preview-state.js';
export const princeStorageKey='iyagi-prince-three-nights-v1';
export function princeRecordSummary(storage) {
 try {
  const raw=storage?.getItem(princeStorageKey);
  if(!raw)return null;
  const value=restorePreview(JSON.parse(raw));
  return value ? {count:value.attempts.length,finished:value.attempts.filter(e=>e.ui.completed).length} : {unreadable:true};
 } catch {return {unreadable:true};}
}
