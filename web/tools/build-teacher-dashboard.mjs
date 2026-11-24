import { readFile, writeFile, mkdir, copyFile, readdir, rm } from 'node:fs/promises';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const web = fileURLToPath(new URL('..', import.meta.url));
const source = resolve(web, 'dist'), output = resolve(web, 'build/teacher-dashboard');
const student = 'https://iyagi-sogeuro.vercel.app/';
await import('./build-ui.mjs');
// A disposable build directory; source, evidence and deployment credentials live elsewhere.
await mkdir(output, {recursive:true});
for (const entry of await readdir(output)) if(entry!=='.vercel') await rm(resolve(output,entry),{recursive:true,force:true});
const copied = new Set();
async function moduleFile(file) {
 const full=resolve(source,file);
 if(!full.startsWith(source+'/'))throw Error('Module leaves source directory');
 if(copied.has(file))return;
 copied.add(file);await mkdir(dirname(resolve(output,file)),{recursive:true});
 await copyFile(full,resolve(output,file));
 const text=await readFile(full,'utf8');
 for(const match of text.matchAll(/\b(?:from|import)\s*['"](\.[^'"]+\.js)['"]/g))await moduleFile(relative(source,resolve(dirname(full),match[1])));
}
await moduleFile('teacher-entry.js');
for(const file of ['ensemble.css','teacher-dashboard.css','class-teacher.css','class-insights.css','interface-theme.css','assets/fonts/title.woff2','assets/fonts/OFL.txt','assets/paper/book-paper.svg','assets/landing-bg-poster.jpg','assets/book.svg','assets/fonts/nanummyeongjo/NanumMyeongjo-Regular.woff2','assets/fonts/nanummyeongjo/OFL.txt']) {
 await mkdir(dirname(resolve(output,file)),{recursive:true});await copyFile(resolve(source,file),resolve(output,file));copied.add(file);
}
const html=(await readFile(resolve(source,'teacher.html'),'utf8'))
 .replace('data-teacher>','data-teacher data-student-base="'+student+'">')
 .replace('href="index.html"','href="'+student+'"')
 .replace('<span>교사 공간</span>', '<a href="'+student+'teacher.html">통합 교사 공간</a>');
await writeFile(resolve(output,'index.html'),html);copied.add('index.html');
await writeFile(resolve(output,'vercel.json'),JSON.stringify({framework:null,buildCommand:'',rewrites:[{source:'/api/:path*',destination:student+'api/:path*'}],headers:[{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'}]}]},null,2));copied.add('vercel.json');
await writeFile(resolve(output,'.vercelignore'),'.git\n');
console.log(JSON.stringify({output,files:copied.size,api:student+'api/'}));
