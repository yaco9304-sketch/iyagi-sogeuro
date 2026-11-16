import {build} from 'esbuild';
import {mkdir,readFile,writeFile,copyFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const target=new URL(process.env.IYAGI_THREE_NIGHTS_OUTPUT || '../../output/development/literary-refinement-2026-11-12/production-candidate/prince-three-nights/',import.meta.url);
const sources=['experiments/prince-preview.js','experiments/prince-first-request.js','experiments/prince-reading-settings.js','experiments/prince-preview-state.js','experiments/prince-reading-evidence.js','experiments/prince-entry-reading.js','experiments/prince-replay-comparison.js','experiments/prince-preview-content.js','experiments/prince-three-nights.js','experiments/prince-records.js','experiments/prince-preview.css','experiments/prince-preview.html','dist/role-briefing-view.js','dist/reading-support.js','dist/work-reading-route.js','dist/work-synopsis.js','dist/work-introduction-data.js','dist/work-introduction.css','dist/music-controller.js','dist/music-registry.js','tools/build-three-nights.mjs'];
sources.push('src/contracts/preferences.ts','src/services/reading-store.ts','src/services/music-session.ts','src/services/sound-session.ts','src/settings/Settings.tsx','src/settings/mount.tsx','dist/settings-dialog.css','dist/sound-effects.js');
for (const name of await readdir(new URL('../dist/react/', import.meta.url))) if (name.endsWith('.js')) sources.push('dist/react/'+name);
const digest=async url=>createHash('sha256').update(await readFile(url)).digest('hex');
const sourceHashes=Object.fromEntries(await Promise.all(sources.map(async name=>['web/'+name,await digest(new URL('../'+name,import.meta.url))])));
await mkdir(target,{recursive:true});
for(const name of ['prince-preview','prince-records'])await build({entryPoints:[fileURLToPath(new URL('../experiments/'+name+'.js',import.meta.url))],bundle:true,format:name==='prince-preview'?'iife':'esm',target:'es2022',outfile:fileURLToPath(new URL(name+'.js',target)),plugins:[{name:'shared-reading-settings',setup(builder){builder.onResolve({filter:/dist\/react\/reading-settings\.js$/},()=>({path:'../react/reading-settings.js',external:true}));}}]});
for(const name of ['dialogue-draft','reading-pages']){
 const path='output/development/numeric-game-review-2026-11-12/manuscript/'+name+'.json';
 const source=new URL('../../'+path,import.meta.url);
 sourceHashes[path]=await digest(source);
 await copyFile(source,new URL(name+'.json',target));
}
await copyFile(new URL('../experiments/prince-preview.css',import.meta.url),new URL('prince-preview.css',target));
let html=await readFile(new URL('../experiments/prince-preview.html',import.meta.url),'utf8');
html=html.replace(' · 세 밤 내부 미리보기',' · 세 밤').replace('href="/prince-preview.css"','href="./prince-preview.css"').replace('src="/prince-preview.js"','src="./prince-preview.js"').replace('href="/dist/work-introduction.css"','href="../work-introduction.css"').replace('<body>','<body data-production="true" data-storage-key="iyagi-prince-three-nights-v1" data-scene="../assets/scenes/prince-swallow-pov-v1.webp">').replace('<small>내부 검토용 · 본편 미적용</small>','<a href="../index.html#solo">책장으로</a><a href="../index.html#records">전체 기록</a>');
const content=await Promise.all(['dialogue-draft','reading-pages'].map(async name=>JSON.parse(await readFile(new URL(name+'.json',target),'utf8'))));
html=html.replace('type="module" src="./prince-preview.js"','defer src="./prince-preview.js"').replace('</head>',`<link rel="icon" href="../assets/book.svg" type="image/svg+xml"><script type="application/json" id="prince-content">${JSON.stringify(content).replaceAll('<','\\u003c')}</script></head>`);
await writeFile(new URL('index.html',target),html);
const files=['index.html','prince-preview.js','prince-records.js','prince-preview.css','dialogue-draft.json','reading-pages.json'];
await writeFile(new URL('build-manifest.json',target),JSON.stringify({schemaVersion:1,storageKey:'iyagi-prince-three-nights-v1',sourceHashes,files:Object.fromEntries(await Promise.all(files.map(async name=>[name,await digest(new URL(name,target))]))),externalAssets:['../work-introduction.css','../assets/scenes/prince-ruby-away-v5.png','../assets/scenes/prince-ruby-returned-v5.png','../assets/scenes/prince-ruby-before-v5.png','../assets/scenes/prince-matchgirl-observation-v5.png','../assets/scenes/prince-window-observation-v3.png','../assets/scenes/prince-writer-observation-v1.png','../assets/scenes/prince-swallow-pov-v1.webp','../assets/music/prince-gymnopedie.mp3'],reviewStatus:'Build evidence only; literary approval and production entry are separate.'},null,2)+'\n');
console.log('Built '+fileURLToPath(target));
