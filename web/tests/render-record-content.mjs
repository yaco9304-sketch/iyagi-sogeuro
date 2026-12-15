import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {fileURLToPath} from 'node:url';
import {createRecordsStore} from '../src/services/records-store.ts';
import {experienceComparisonHref} from '../dist/experience-comparison.js';
const built=await build({entryPoints:[fileURLToPath(new URL('../src/records/Records.tsx',import.meta.url))],bundle:true,format:'esm',platform:'node',write:false,jsx:'automatic',plugins:[{name:'test-react-resolution',setup(b){b.onResolve({filter:/^react(?:-dom)?(?:\/.*)?$/},args=>({path:import.meta.resolve(args.path),external:true}));}}]});
const {RecordContent}=await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
function render(records,hash,current){
 const store=createRecordsStore({read:()=>({experiences:records,attempts:[],currentIds:records.filter(current).map(r=>r.id),blockedIds:[],warning:'',discussionWarning:'',canRetry:false,prince:null}),navigate(){},resume(){},remove(){return false;},download(){},update(){return false;},retrySave(){}},hash);
 return renderToStaticMarkup(createElement(RecordContent,{state:store.getSnapshot(),store}));
}
export function recordContentMarkup(record,{restorable=true}={}){return render([record],`#experience-record:${record.id}`,()=>restorable);}
export function perspectiveContentMarkup(records,ids,current=()=>false){return render(records,experienceComparisonHref(ids[0]??'deleted',ids[1]??''),current);}
