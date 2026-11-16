import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Entry } from './Entry.tsx';
import type { EntryStore } from '../services/entry-store.ts';
export {createEntryStore,entryRoute} from '../services/entry-store.ts';
export function mountEntryWorkspace(container:HTMLElement,options:{store:EntryStore;utility:HTMLElement;notice:HTMLElement;offline:boolean}) {
 const root=createRoot(container),dialog=document.createElement('dialog');dialog.id='room-create-dialog';dialog.className='room-dialog';dialog.setAttribute('aria-labelledby','room-dialog-title');container.dataset.reactEntry='';
 const cancel=(event:Event)=>{if(options.store.getSnapshot().busy)event.preventDefault();else options.store.close();};
 const close=()=>{if(!dialog.open&&dialog.isConnected)options.store.close();};dialog.addEventListener('cancel',cancel);dialog.addEventListener('close',close);
 root.render(<StrictMode><Entry {...options} dialog={dialog}/></StrictMode>);
 return{refresh:options.store.refresh,dispose(){dialog.removeEventListener('cancel',cancel);dialog.removeEventListener('close',close);if(dialog.open)dialog.close();options.utility.remove();options.notice.remove();root.unmount();delete container.dataset.reactEntry;}};
}
