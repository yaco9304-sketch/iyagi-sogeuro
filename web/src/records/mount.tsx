import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Records } from './Records.js';
import { createRecordsStore, recordsRoute } from '../services/records-store.js';
import type { RecordBridge } from '../services/records-store.js';
import { Tools } from './Tools.js';
import { createToolsStore } from '../services/tools-store.js';
import type { ToolsBridge } from '../services/tools-store.js';
export { recordsRoute };
export function mountRecordWorkspace(container: HTMLElement, options: { bridge: RecordBridge; hash: string; utility: HTMLElement; notice: HTMLElement }) {
  container.dataset.reactRecords='';
  const store=createRecordsStore(options.bridge,options.hash),root=createRoot(container);
  root.render(<StrictMode><Records store={store} utility={options.utility} notice={options.notice}/></StrictMode>);
  return { store, refresh(hash=location.hash){store.refresh(hash);}, dispose(){options.utility.remove();options.notice.remove();store.dispose();root.unmount();delete container.dataset.reactRecords;} };
}
export function mountActivityTools(dialog: HTMLDialogElement, bridge: ToolsBridge) {
  const root=createRoot(dialog),store=createToolsStore(bridge);
  const close=()=>{dialog.returnValue='';};dialog.addEventListener('close',close);
  root.render(<StrictMode><Tools store={store} dialog={dialog}/></StrictMode>);
  return {store,refresh:store.refresh,dispose(){dialog.removeEventListener('close',close);store.dispose();root.unmount();}};
}
