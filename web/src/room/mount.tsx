import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Room} from './Room.tsx';
import {createRoomStore} from '../services/room-store.ts';
import type {RoomBridge} from '../services/room-store.ts';
import {ClassReadingWriting} from '../../dist/class-reading-writing.js';
export {supportsRoom} from '../contracts/room.ts';
export {mountClassTimer} from './ClassTimer.tsx';
export function mountRoomWorkspace(container:HTMLElement,options:{bridge:RoomBridge;writer:ClassReadingWriting;utility:HTMLElement;notice:HTMLElement}){
 const store=createRoomStore(options.bridge,options.writer),root=createRoot(container),dialog=document.createElement('dialog');dialog.className='solo-thought-dialog';dialog.setAttribute('aria-labelledby','solo-thought-title');container.dataset.reactRoom='';
 const close=()=>{if(!dialog.open)store.closeThought();};dialog.addEventListener('close',close);
 root.render(<StrictMode><Room store={store} utility={options.utility} notice={options.notice} dialog={dialog}/></StrictMode>);
 return{store,refresh:store.refresh,dispose(){dialog.removeEventListener('close',close);if(dialog.open)dialog.close();options.utility.remove();options.notice.remove();store.dispose();root.unmount();delete container.dataset.reactRoom;}};
}
