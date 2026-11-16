import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRoomStore} from '../src/services/room-store.ts';
import {ClassReadingWriting} from '../dist/class-reading-writing.js';
const built=await build({entryPoints:[fileURLToPath(new URL('../src/room/Room.tsx',import.meta.url))],bundle:true,format:'esm',platform:'node',write:false,jsx:'automatic',plugins:[{name:'test-react-resolution',setup(b){b.onResolve({filter:/^react(?:-dom)?(?:\/.*)?$/},args=>({path:import.meta.resolve(args.path),external:true}));}}]});
const directory=await mkdtemp(join(tmpdir(),'iyagi-room-render-')),modulePath=join(directory,'RoomContent.mjs');await writeFile(modulePath,built.outputFiles[0].text);const {RoomContent}=await import(pathToFileURL(modulePath).href);await rm(directory,{recursive:true,force:true});
export function discussionView(input){
 const snapshot={code:'123456',me:'test-me',activityVersion:'shared-character-v2',...input},room={snapshot,session:{code:snapshot.code},connected:true,busy:false,pending:null,error:'',storageWarning:''};
 const store=createRoomStore({read:()=>({room,attempt:null,warning:'',canRetrySave:false,canCompare:false}),navigate(){},async command(){},async retry(){},leave(){},forget(){},reload(){},hideRecovery(){},confirm:()=>false,update(){},finish(){},syncShort(){},storage:()=>null,refreshTools(){},retrySave(){}},new ClassReadingWriting(room));
 const result=renderToStaticMarkup(createElement(RoomContent,{state:store.getSnapshot(),store}));store.dispose();return result;
}
