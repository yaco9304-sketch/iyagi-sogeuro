import {build} from 'esbuild';
import {createElement,Fragment} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {classDialogueModel} from '../src/services/class-dialogue-store.ts';
import {dialogueDefinitions} from '../dist/dialogue-activity.js';
const built=await build({entryPoints:[fileURLToPath(new URL('../src/classroom/Dialogue.tsx',import.meta.url))],loader:{'.vtt':'text'},bundle:true,format:'esm',platform:'node',write:false,jsx:'automatic',plugins:[{name:'shared-react',setup(b){b.onResolve({filter:/^react(?:-dom)?(?:\/.*)?$/},a=>({path:import.meta.resolve(a.path),external:true}));}}]});
const dir=await mkdtemp(join(tmpdir(),'iyagi-class-render-')),file=join(dir,'Dialogue.mjs');await writeFile(file,built.outputFiles[0].text);const {DialogueContent,WritingTools,DialogBody}=await import(pathToFileURL(file).href);await rm(dir,{recursive:true,force:true});
export function renderClassDialogue(owner,mode='view'){
 const before=owner.room.snapshot,page=owner.page,definition=owner.definition;
 const s={code:'123456',group:1,instanceId:'fixture',round:'fixture',me:'mine',players:[],phase:'playing',stage:'compare',current:{},...(before||{})};s.round=String(s.round);
 if(['comparison','finish'].includes(mode)){owner.page='finish';if(!['compare','wrap'].includes(s.stage)){s.current={...s.current,paths:[]};s.stage='compare';}if(mode==='finish')s.stage='wrap';}
 if(!owner.definition)owner.definition=Object.values(dialogueDefinitions).find(d=>d.work===owner.work)||Object.values(dialogueDefinitions).find(d=>d.work.version===owner.work.version&&d.role===owner.work.role);
 owner.room.snapshot=s;let m;try{m=classDialogueModel(owner);}finally{owner.room.snapshot=before;owner.page=page;owner.definition=definition;}
 const state={...m,index:mode==='actions'&&m.screen.kind==='conversation'?Math.max(0,m.screen.frames.length-1):0,key:'fixture',dialog:mode==='judgment'?'judgment':null,picker:null,memory:null,memoryIndex:'',pane:'source',focus:{revision:0,selector:''}},store={};
 if(mode==='judgment'&&!['branch','compare','wrap'].includes(s.stage))return '';
 return renderToStaticMarkup(mode==='writing'?createElement(WritingTools,{state,store}):mode==='judgment'?createElement(DialogBody,{state,store}):createElement(Fragment,null,createElement(DialogueContent,{state,store}),createElement(WritingTools,{state,store})));
}
