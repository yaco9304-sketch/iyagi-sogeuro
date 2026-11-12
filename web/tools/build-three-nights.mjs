import {build} from 'esbuild';
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const target=new URL(process.env.IYAGI_THREE_NIGHTS_OUTPUT || '../../output/development/literary-refinement-2026-11-12/production-candidate/prince-three-nights/',import.meta.url);
const sources=['experiments/prince-preview.js','experiments/prince-preview-state.js','experiments/prince-preview-content.js','experiments/prince-three-nights.js','experiments/prince-records.js','experiments/prince-preview.css','experiments/prince-preview.html','tools/build-three-nights.mjs'];
const digest=async url=>createHash('sha256').update(await readFile(url)).digest('hex');
const sourceHashes=Object.fromEntries(await Promise.all(sources.map(async name=>['web/'+name,await digest(new URL('../'+name,import.meta.url))])));
await mkdir(target,{recursive:true});
for(const name of ['prince-preview','prince-records'])await build({entryPoints:[fileURLToPath(new URL('../experiments/'+name+'.js',import.meta.url))],bundle:true,format:'esm',target:'es2022',outfile:fileURLToPath(new URL(name+'.js',target))});
for(const name of ['dialogue-draft','reading-pages']){
 const path='output/development/numeric-game-review-2026-11-12/manuscript/'+name+'.json';
 const source=new URL('../../'+path,import.meta.url);
 sourceHashes[path]=await digest(source);
 await copyFile(source,new URL(name+'.json',target));
}
await copyFile(new URL('../experiments/prince-preview.css',import.meta.url),new URL('prince-preview.css',target));
let html=await readFile(new URL('../experiments/prince-preview.html',import.meta.url),'utf8');
html=html.replace(' · 세 밤 내부 미리보기',' · 세 밤').replace('href="/prince-preview.css"','href="./prince-preview.css"').replace('src="/prince-preview.js"','src="./prince-preview.js"').replace('<body>','<body data-storage-key="iyagi-prince-three-nights-v1" data-scene="../assets/scenes/prince-swallow-pov-v1.webp">').replace('<small>내부 검토용 · 본편 미적용</small>','<a href="../#solo">책장으로</a>');
await writeFile(new URL('index.html',target),html);
const files=['index.html','prince-preview.js','prince-records.js','prince-preview.css','dialogue-draft.json','reading-pages.json'];
await writeFile(new URL('build-manifest.json',target),JSON.stringify({schemaVersion:1,storageKey:'iyagi-prince-three-nights-v1',sourceHashes,files:Object.fromEntries(await Promise.all(files.map(async name=>[name,await digest(new URL(name,target))]))),externalAssets:['../assets/scenes/prince-swallow-pov-v1.webp'],reviewStatus:'Build evidence only; literary approval and production entry are separate.'},null,2)+'\n');
console.log('Built '+fileURLToPath(target));
