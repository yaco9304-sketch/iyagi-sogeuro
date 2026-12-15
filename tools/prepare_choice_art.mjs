// Run from a checkout with the original Flow downloads. The app ships the two WebP sizes only.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const folder = 'output/development/flow-refresh-2026-12-14';
const evidence = 'evidence/media/choice-scenes-20261214.json';
const clipRecord = 'evidence/media/choice-clips-20261214.json';
const metadata = 'evidence/media/overrides.json';
const date = '2026-12-14';
const read = path=>readFileSync(path,'utf8');
const sha = path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const inspect = path=>execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',path],{encoding:'utf8'}).trim().split(',').map(Number);
const choices = {
  '1/march-minister':['march-minister',1088,816,'행진 중 신하가 임금에게 바짝 다가와 길가에서 들은 말을 전한다.'],
  '2/turtle-close-retry':['turtle-hears',960,816,'용궁 문 앞에서 자라가 고개를 들어 토끼를 바라본다.'],
  '2/turtle-hesitation-retry':['turtle-turns',960,816,'자라가 한쪽 앞발을 든 채 뒤에 있는 용왕 쪽으로 목을 돌린다.'],
  '2/turtle-hesitation':['turtle-throne',960,816,'용궁 마루에 선 자라 앞에 용왕이 앉아 있다.'],
  '2/ruby-palm':['ruby-palm',1120,680,'잠든 아이 곁에서 어머니가 손바닥 위의 루비를 바라본다.'],
  '2/welcome-changnam':['welcome-changnam',960,816,'겨울 운동장에서 친구가 창남에게 손을 내밀며 옆자리를 내준다.'],
  '2/wick-mother-retry':['wick-mother',960,816,'어머니가 등잔 심지를 다듬으며 길동의 말을 기다린다.'],
  '3/gildong-courtyard-ask':['gildong-asks',960,816,'두 손을 모은 길동이 고개를 들어 아버지를 바라본다.'],
  '3/gildong-courtyard-hurt':['gildong-hurt',960,816,'길동이 달빛 아래 눈을 내리깐 채 옷자락을 만진다.'],
  '3/father-pauses':['father-pauses',960,816,'아버지가 길동을 향해 한 손을 내밀고 대답을 기다린다.']
};
const rejects = {
  '1/ruby-palm':'화면을 둘러싼 창틀과 넓은 흰 테두리.',
  '1/turtle-listening':'딱딱한 등딱지와 뭉툭한 주둥이.',
  '1/turtle-hesitation':'짧은 주둥이와 등딱지 모양이 기준 초상과 다르다.',
  '1/welcome-changnam':'인물이 작고 어느 아이가 창남인지 분명하지 않다.',
  '1/wick-mother':'기준 초상에 비해 나이가 많아 보인다.',
  '2/wick-mother':'기준 초상과 나이 차이가 난다.',
  '2/welcome-changnam-retry':'인물들이 신고 있는 신발이 이튿날의 짚신과 다르게 보인다.',
  '2/turtle-close':'목과 등의 경계가 재시도에 비해 덜 자연스럽다.',
  '2/turtle-listening':'등에 도드라진 방패 모양 무늬가 있다.',
  '2/turtle-listening-retry':'등딱지가 높고 둥근 거북에 가깝다.'
};
const records={}, updates={};
const rights='미확인 — 출력의 이용 조건과 참조한 자료의 권리 범위는 별도 확인 대상';
for(const round of [1,2,3]) {
  const dir=folder+(round===1?'':'/round-'+round);
  const record=dir+(round===1?'/production-record.md':'/record.md');
  const note=read(record);
  const capture=dir+'/'+['','model-selection.png','model.png','limit.png'][round];
  updates[capture]={category:'capture',tool:'Google Flow',source_page:'https://flow.google.com/',evidence:[record],usage:round===3?'사용량 제한 확인용 비공개 기록':'모델과 설정 확인용 비공개 기록'};
  for(const file of readdirSync(dir+'/originals').filter(s=>s.endsWith('.png')).sort()){
    const key=file.slice(0,-4), id=round+'/'+key, base=key.replace(/-retry$/,'');
    const original=dir+'/originals/'+file;
    const section=note.split(/^## /m).find(s=>s.startsWith(base+'\n'));
    const reference_input=[...section.match(/^참조.*$/m)[0].matchAll(/\x60([^\x60]+)\x60/g)].map(([,f])=>f.startsWith('web/')?f:'web/dist/assets/'+f);
    const prompt=section.match(key===base?/^(?:원본 )?프롬프트: (.+)$/m:/^재시도 프롬프트: (.+)$/m)[1];
    const [name,w,h,usage]=choices[id]??[];
    if(!name&&!rejects[id])throw Error('Need decision: '+id);
    const source_sha256=sha(original);
    if(!note.includes(source_sha256)||!reference_input.length||inspect(original).join()!=='1152,864')throw Error(original);
    const info={category:'ai_image',tool:'Google Flow',model:'Nano Banana 3',created_at:date,source_page:'https://flow.google.com/',
      prompt,reference_input,copyright:'프로젝트용 AI 생성 그림.',license:rights,evidence:[evidence,record],usage:usage??'보관 후보. 제외 사유 — '+rejects[id]};
    updates[original]=info;
    const rec=records[id]={...info,original,source_sha256,references:reference_input.map(path=>({path,sha256:sha(path)})),selected:Boolean(name),derivatives:{}};
    if(!name)continue;
    for(const suffix of ['','-640']) {
      const dest='web/dist/assets/scenes/'+name+'-v17'+suffix+'.webp';
      const args=['-quiet','-q',suffix?'86':'90','-m','6','-crop','0','0',String(w),String(h),...(suffix?['-resize','640','0']:[]),original,'-o',dest];
      execFileSync('cwebp',args);
      const dimensions=inspect(dest);
      rec.derivatives[dest]={dimensions,sha256:sha(dest),tool:'cwebp',args};
      updates[dest]={...info,source_file:original,source_sha256,dimensions,crop_xyxy:[0,0,w,h],processing:'cwebp '+args.join(' ')};
    }
  }
}
const failed=read(folder+'/round-3/record.md').split('## father-rule')[1].split('## 미생성')[0];
const failure={requested:'father-rule',status:'사용량 한도로 생성 중단. 결제·계정 변경·재요청 없음.',prompt:failed.match(/프롬프트: (.+)/)[1],
  references:[...failed.matchAll(/\x60(web\/[^\x60]+)\x60/g)].map(([,path])=>({path,sha256:sha(path)}))};
writeFileSync(evidence,JSON.stringify({date,source:'Google Flow',model:'Nano Banana 3',settings:'1K 4:3 x1, UI 0 credits',records,failure},null,2)+'\n');
const old=read(metadata), database=JSON.parse(old);
// The distant and silent choices begin and end in the same continuous shot.
const frames={}, frameRecord='evidence/media/choice-frames-20261214.json';
const film='web/dist/assets/video/tokki-recap-seek-v4.mp4';
const shot='output/assets/tokki-recap-kling-2026-11-05/clips/S8-shore-take1.mp4';
const shotInfo=database[shot];
const gate='output/assets/flow-recap-keyframes-2026-11-13/videos/H02-departure-quality-v1.mp4';
for (const [name,seconds,usage,source=film,sourceShot=shot] of [
 ['gildong-gate',4.15,'길동이 문을 나선 뒤 담 앞에 서 있는 모습.',gate,gate],
 ['rabbit-grass',71.75,'풀숲 어귀에 선 토끼와 앞발을 물에 담근 자라.'],
 ['turtle-water',74.25,'토끼가 사라진 풀숲 쪽을 바라보는 자라.']
]) for(const suffix of ['','-640']) {
 const frameInfo=database[sourceShot];
 const target='web/dist/assets/scenes/'+name+'-v17'+suffix+'.webp';
 const flags=['-v','error','-y','-ss',String(seconds),'-i',source,'-frames:v','1',...(suffix?['-vf','scale=640:-2:flags=lanczos']:[]),'-c:v','png','-f','image2pipe','-'];
 const encode=['-quiet','-q',suffix?'86':'90','-m','6','-o',target,'--','-'];
 execFileSync('cwebp',encode,{input:execFileSync('ffmpeg',flags,{maxBuffer:8*1024*1024})});
 frames[target]={original:source,source_sha256:sha(source),seconds,shot:sourceShot,shot_sha256:sha(sourceShot),usage,flags,encode,sha256:sha(target),dimensions:inspect(target)};
 updates[target]={category:'ai_image',tool:frameInfo.tool,model:frameInfo.model,source_page:frameInfo.source_page ?? 'https://flow.google.com/',created_at:date,
   prompt:frameInfo.prompt,reference_input:frameInfo.reference_input ?? frameInfo.references,license:frameInfo.license,copyright:frameInfo.copyright,
   evidence:[frameRecord,sourceShot,...frameInfo.evidence],usage,source_file:source,source_sha256:sha(source),derived_from:source,derivative_tool:'FFmpeg + cwebp',encoding:flags.join(' ')+' | cwebp '+encode.join(' ')};
}
writeFileSync(frameRecord,JSON.stringify(frames,null,2)+'\n');
for(const [file,clip] of Object.entries(JSON.parse(read(clipRecord)))) {
  const info=clip.original===film ? shotInfo : database[clip.original];
  if(!info||clip.sha256!==sha(file)||clip.source_sha256!==sha(clip.original))throw Error(file);
  const match = clip.original.endsWith('prince-match-sapphire-flow-v1.mp4') ? JSON.parse(read(info.evidence[0])) : undefined;
  updates[file]={category:match ? 'ai_video' : info.category,tool:info.tool,model:info.model,source_page:info.source_page ?? match?.project,created_at:date,
    prompt:info.prompt ?? match?.prompt,reference_input:info.reference_input,license:info.license,copyright:info.copyright,
    evidence:[clipRecord,...(clip.original===film?[shot,frameRecord]:[]),...(info.evidence??[])],usage:'행동 뒤 한 번만 재생하는 무음 장면. '+clip.description,
    source_file:clip.original,source_sha256:clip.source_sha256,derived_from:clip.original,derivative_tool:'FFmpeg',encoding:clip.flags.join(' ')};
}

// Keep the selected December 2 WebPs untouched at full size. This avoids
// re-encoding the originals or silently replacing assets of earlier editions.
const reused={}, reusedRecord='evidence/media/choice-family-20261214.json';
for(const [base,name,usage] of [
 ['mother','mother-cloth','바느질하던 어머니가 길동이 옮긴 말을 듣는다.'],
 ['mother-reverse','gildong-seated','뜰에서 들은 말을 옮기지 않고 어머니 곁에 앉은 길동.'],
 ['mother-stay','family-night','집에 남아 어머니 곁에서 시간을 보내는 길동의 결말.']
]){
 const original='output/assets/tokki-gildong-mother-2026-12-02/illustrations/'+base+'.webp';
 const source_sha256=sha(original), info=database[original];
 if (!info?.prompt || !info?.reference_input?.length || inspect(original).join()!=='1440,811') throw Error(original);
 for(const small of [false,true]){
  const dest='web/dist/assets/scenes/'+name+'-v17'+(small?'-640':'')+'.webp';
  const args=['-quiet','-resize','640','0','-q','87',original,'-o',dest];
  if(small)execFileSync('cwebp',args);
  else writeFileSync(dest,readFileSync(original));
  const dimensions=inspect(dest), processing=small?'cwebp '+args.join(' '):'WebP 원화 그대로 사용';
  reused[dest]={original,source_sha256,dimensions,processing,sha256:sha(dest),usage,evidence:info.evidence};
  updates[dest]={...info,usage,source_file:original,source_sha256,dimensions,processing,
   derived_from:original,evidence:[reusedRecord,...info.evidence]};
 }
}
writeFileSync(reusedRecord,JSON.stringify(reused,null,2)+'\n');

// Keep the historical JSON byte-for-byte (including decimal spellings).
const toAdd={};
for(const [key,value] of Object.entries(updates)){
  if(!database[key])toAdd[key]=value;
  else if(JSON.stringify(value)!==JSON.stringify(database[key]))throw Error('Existing metadata differs: '+key);
}
if(Object.keys(toAdd).length)writeFileSync(metadata,old.replace(/\n\}\s*$/,','+JSON.stringify(toAdd,null,2).slice(1)+'\n'));
console.log(Object.keys(records).length,'originals,',Object.keys(choices).length,'selected,',Object.keys(toAdd).length,'new records');
