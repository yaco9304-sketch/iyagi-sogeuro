import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {writingModel} from '../src/contracts/room.ts';
const built=await build({entryPoints:[fileURLToPath(new URL('../src/deep-reading/Reader.tsx',import.meta.url))],bundle:true,format:'esm',platform:'node',write:false,jsx:'automatic',plugins:[{name:'shared-react',setup(b){b.onResolve({filter:/^react(?:-dom)?(?:\/.*)?$/},a=>({path:import.meta.resolve(a.path),external:true}));}}]});
const dir=await mkdtemp(join(tmpdir(),'iyagi-deep-render-')),file=join(dir,'Reader.mjs');await writeFile(file,built.outputFiles[0].text);const {Writing}=await import(pathToFileURL(file).href);await rm(dir,{recursive:true,force:true});
export function renderDeepWriting(writer){
 const state={writing:writingModel(writer.entry(),writer.cleared()),room:{phase:'playing',excluded:false},field:null,s:{position:'reflection'},notes:{},review:null,blocked:false,blankOverSubmitted:false};
 return renderToStaticMarkup(createElement(Writing,{state,store:{}}));
}
