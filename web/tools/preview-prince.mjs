import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = new URL('../../', import.meta.url);
const files = new Map([
 ['/output/development/numeric-game-review-2026-11-12/manuscript/reading-pages.json',['output/development/numeric-game-review-2026-11-12/manuscript/reading-pages.json','application/json; charset=utf-8']],
 ['/', ['web/experiments/prince-preview.html','text/html; charset=utf-8']],
 ...['prince-preview.js','prince-first-request.js','prince-reading-settings.js','prince-preview-state.js','prince-reading-evidence.js','prince-entry-reading.js','prince-replay-comparison.js','prince-preview-content.js','prince-three-nights.js'].map(name=>['/'+name,['web/experiments/'+name,'text/javascript; charset=utf-8']]),
 ...['work-introduction-data.js','music-controller.js','music-registry.js','role-briefing-view.js','solo-role-briefing.js','reading-support.js','work-reading-route.js','sound-effects.js'].map(name=>['/dist/'+name,['web/dist/'+name,'text/javascript; charset=utf-8']]),
 ['/dist/work-introduction.css',['web/dist/work-introduction.css','text/css; charset=utf-8']],
 ['/prince-preview.css',['web/experiments/prince-preview.css','text/css; charset=utf-8']],
 ...['dialogue-draft','reading-pages'].map(name=>['/'+name+'.json',['output/development/numeric-game-review-2026-11-12/manuscript/'+name+'.json','application/json; charset=utf-8']]),
 ...['prince-ruby-away-v5','prince-ruby-returned-v5','prince-window-observation-v3','prince-writer-observation-v1','prince-ruby-before-v5','prince-matchgirl-observation-v5'].flatMap(name=>['webp','png'].map(format=>['/assets/scenes/'+name+'.'+format,['web/dist/assets/scenes/'+name+'.'+format,'image/'+format]])),
 ['/scene.webp',['web/dist/assets/scenes/prince-swallow-pov-v1.webp','image/webp']],
]);
export function createPreviewServer() {
 return http.createServer(async (req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=files.get(pathname) || (/^\/dist\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(js|json|css|ttf|woff2|svg)$/.test(pathname)?['web'+pathname,pathname.endsWith('.js')?'text/javascript; charset=utf-8':pathname.endsWith('.json')?'application/json; charset=utf-8':pathname.endsWith('.css')?'text/css; charset=utf-8':'application/octet-stream']:null);
  if(!file || !['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return;}
  try {const data=await readFile(new URL(file[0],root));res.writeHead(200,{'Content-Type':file[1],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);}
  catch {res.writeHead(500);res.end('Internal preview file unavailable');}
 });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const server=createPreviewServer();server.listen(Number(process.env.PRINCE_PREVIEW_PORT||4317),'127.0.0.1',()=>console.log(`Internal preview: http://127.0.0.1:${server.address().port}`));
}
