// Usage: node tools/check-scene-routes.mjs | node tools/scene-art-review.mjs PATH.html
// Standalone review for the production team. Never served with the student app.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensembleWorks, ensembleVersion } from '../dist/ensemble-content.js';

const input=JSON.parse(readFileSync(0,'utf8'));
if(input.edition!==ensembleVersion || !process.argv[2]?.endsWith('.html')) throw Error('Use the current route inventory and supply an HTML output path.');
const destination=resolve(process.argv[2]);
const dist=fileURLToPath(new URL('../dist/',import.meta.url));
const root=relative(dirname(destination),dist).split(sep).join('/')+'/';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const scenes=input.books.map(({episode,routes,plates})=>{
 const work=ensembleWorks[episode];
 const cards=plates.map((src,i)=>{
  if (!/^assets\/[\w./-]+\.webp$/.test(src) || src.includes('..') || !existsSync(resolve(dist,src))) throw Error(src);
  const match=routes.filter(row=>row.files.includes(src));
  if (!match.length) throw Error('No use of '+src);
  const uses=match.map(row=>{
   const {node,scene,role,action,files,ending}=row;
   const page=work.scenes[scene].title;
   const [step,act]=action.split('/');
   const label=step==='start'?'첫 장면':work.nodes[step].choices.find(c=>c.id===act).label;
   const end=work.endings.find(e=>e.id===ending)?.title;
   return {role,page,node,text:label,first:files[0]===src,ending:end};
  });
  return {src,uses,id:i+1};
 });
 return {title:work.title,cards};
});
const records=JSON.stringify(scenes).replaceAll('<','\\u003c');
const count=scenes.reduce((n,s)=>n+s.cards.length,0);
const html=`<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>삽화와 선택 대조표 · 이야기 속으로</title>
<style>
:root{--paper:#fbf8ef;--ink:#253b36;--note:#64594a;--mark:#8b341f;--rule:#c9bfaa;--light:#fffefa}
*{box-sizing:border-box}
body{margin:0 auto;padding:1rem 4vw 4rem;max-width:1500px;color:var(--ink);background:var(--paper);font:1rem/1.55 system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
h1{margin:.3em 0;font:700 clamp(1.55rem,4vw,2.2rem)/1.35 serif}
small,p,code{color:var(--note)}
p{margin:.18rem 0 .75rem}
nav,.filters{display:flex;gap:1rem;align-items:center;flex-wrap:wrap}
nav{border-block:1px solid var(--rule)}
button,input,select,summary{font:inherit;color:inherit;min-height:44px;cursor:pointer}
button{border:0;background:none;padding:0 .25rem}
button[aria-pressed=true]{box-shadow:0 2px var(--mark);color:var(--mark);font-weight:700}
.filters{margin:1rem auto}
input,select{background-color:var(--light);border:1px solid var(--rule);padding:0 .5rem}
input{cursor:text;width:min(42vw,20rem)}
select{appearance:none;border-radius:0;padding-right:2.1rem}
.picker{position:relative}
.picker::after{content:'⌄';position:absolute;right:.7rem;top:40%;transform:translateY(-50%);pointer-events:none}
:focus-visible{outline:2px solid var(--mark);outline-offset:2px}
output{margin-left:auto;font-variant-numeric:tabular-nums}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,20rem),1fr));gap:1.35rem;align-items:start}
article{border-top:1px solid var(--rule);padding-top:.65rem}
img{display:block;width:100%;aspect-ratio:1.6;object-fit:contain;background:var(--light)}
figcaption{display:flex;align-items:baseline;justify-content:space-between;gap:.7rem;margin-top:.55rem}
figure{margin:0}
code{font-size:.78rem;word-break:break-all}
small{display:block;font-size:.88rem}
em{color:var(--mark);font-weight:700;font-style:normal}
summary{display:list-item;padding-top:.55rem;text-decoration:underline;text-underline-offset:.2em}
ul{margin:0;padding:0;list-style:none}
li{border-top:1px dotted var(--rule);padding:.65rem 0}
#changed{min-height:0;width:1.2rem;height:1.2rem;margin:0;accent-color:var(--ink)}
label:has(#changed){display:flex;align-items:center;gap:.45rem;min-height:44px;cursor:pointer}
@media(orientation:landscape) and (max-height:32rem){
 body{padding:.5rem 2.5vw 2rem;font-size:.9rem}
 header{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:1rem}
 header p{grid-column:1 / -1;margin:.25rem 0}
 header p+p{display:none}
 nav{grid-area:1 / 2;justify-content:space-between;gap:.25rem;border:0}
 h1{font-size:1.2rem}
 .filters{margin-block:.3rem .65rem;gap:.75rem}
 input[type=search]{width:min(29vw,18rem)}
}
</style>
<header>
<h1>삽화와 선택 대조표</h1>
<p>${esc(input.edition)} · 다섯 작품 ${count}장. 그림을 누르면 크게 열립니다. ‘연결 장면’에는 해당 인물에게 보이는 최근 행동이 나옵니다.</p>
<p>직전 장면과 그림이 겹치면 다른 후보를 씁니다. ‘후보’는 이때 쓸 수 있는 그림입니다. 회상 대목과 영상은 따로 봅니다.</p>
<nav id="books" aria-label="작품"></nav>
</header>
<div class="filters">
<label class="picker">인물 <select id="role"></select></label>
<label>찾기 <input type="search" id="query" placeholder="말, 행동, 장면, 파일명"></label>
<label><input type="checkbox" id="changed"> 이번에 넣은 그림</label>
<output id="count" aria-live="polite"></output>
</div>
<main id="plates"></main>
<script>
const books=${records};
const base=${JSON.stringify(root).replaceAll('<','\\u003c')};
const byId=id=>document.getElementById(id);
let current=0;
function add(parent,tag,text){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 parent.append(node);
 return node;
}
function show(){
 const role=byId('role').value, q=byId('query').value.trim().toLowerCase(), only=byId('changed').checked;
 const output=byId('plates');
 output.replaceChildren();
 const book=books[current];
 let n=0;
 for(const row of book.cards) {
  const changed=row.src.endsWith('-v17.webp');
  if(only&&!changed)continue;
  const uses=row.uses.filter(r=>(!role||r.role===role)&&[r.text,r.role,r.page,r.node,r.ending,row.src].join(' ').toLowerCase().includes(q));
  if(!uses.length) continue;
  n++;
  const article=add(output,'article'),fig=add(article,'figure'),link=add(fig,'a'),image=add(link,'img');
  link.href=base+row.src;
  link.target='_blank';
  link.rel='noopener';
  image.src=link.href;
  image.alt=book.title+' '+row.id+'번 삽화 크게 보기 (새 창)';
  const info=add(fig,'figcaption');
  add(info,changed?'em':'strong',String(row.id).padStart(2,'0')+(changed?' · 교체':''));
  add(info,'code',row.src.split('/').pop());
  const primary=uses.find(r=>r.first)??uses[0];
  add(article,'small',primary.page+' · '+primary.role+'의 자리'+(primary.first?'':' · 후보'));
  add(article,'div',primary.text);
  const details=add(article,'details');
  add(details,'summary','연결 장면 '+uses.length+'곳');
  const list=add(details,'ul');
  for(const r of uses){
   const li=add(list,'li');
   add(li,'strong',r.page+' · '+r.role+(r.first?'':' · 후보'));
   add(li,'div',r.text);
   if(r.ending)add(li,'span','결말 〈'+r.ending+'〉');
   add(li,'small',r.node);
  }
 }
 byId('count').textContent=book.title+' '+n+'장 / '+book.cards.length+'장';
 if(!n) add(output,'p','조건에 맞는 삽화가 없습니다. 인물이나 검색어를 바꿔 보세요.');
}
function openBook(i){
 current=i;
 const role=byId('role');
 role.replaceChildren(new Option('모두',''));
 for(const r of new Set(books[i].cards.flatMap(c=>c.uses.map(u=>u.role)))) role.add(new Option(r,r));
 byId('query').value='';
 Array.from(byId('books').children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 show();
}
books.forEach((b,i)=>add(byId('books'),'button',b.title).onclick=()=>openBook(i));
byId('role').onchange=show;
byId('query').oninput=show;
byId('changed').onchange=show;
openBook(0);
</script>
</html>`;
writeFileSync(destination,html+'\n');
