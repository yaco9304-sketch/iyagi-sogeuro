// Rebuild the 15 December plates and cuts from the preserved service downloads.
// From the repository root: node tools/prepare_reaction_refresh.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync, readdirSync, existsSync } from 'node:fs';

const dir = 'output/development/flow-kling-20261215';
const manifest = 'evidence/media/reaction-refresh-20261215.json';
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const read = file => JSON.parse(readFileSync(file,'utf8'));
const probe = file => JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries',
 'stream=codec_type,codec_name,width,height,nb_frames,r_frame_rate,duration,pix_fmt','-of','json',file])).streams;
const asset = path => ({path,sha256:sha(path),bytes:statSync(path).size});
const clips = {}, stills = {};
// Start and number of frames (24 fps). The still is the last included frame,
// taken from the master to avoid a second lossy transcode of the web video.
const shots = {
 "turtle-hears": [0, 60, "자라가 눈을 깜박이고 토끼 쪽으로 고개를 든다."],
 "father-rule": [9, 59, "아버지가 안채 쪽으로 시선을 돌린 뒤 눈을 감고 고개를 숙인다."],
 "swallow-route": [0, 64, "제비가 지붕 쪽으로 몸을 기울여 날개를 살짝 폈다가 다시 왕자를 올려다본다."],
 "minister": [0, 65, "신하가 길가를 흘끗 보고 임금에게 몸을 기울여 말한다."],
 "make-room": [0, 55, "친구가 손을 내밀며 옆으로 비켜서고 창남이와 눈을 맞춘다."],
 "mother-listens": [0, 56, "어머니가 옷 위에 손을 멈추고 길동 쪽으로 고개를 기울인다."],
 "mother-waits": [0, 65, "어머니가 등잔에 눈을 둔 채 심지를 다듬는다."]
};
const lastFrame = {
 'turtle-hears':'turtle-looks-up', 'father-rule':'father-lowers', 'mother-listens':'mother-inclines',
 'mother-waits':'wick-mother', 'swallow-route':'swallow-route', 'make-room':'welcome-changnam', minister:'minister-news'
};
function plate(name,original,transform) {
 const frame = transform.frame;
 const ffmpeg = frame === undefined ? null : ['-v','error','-i',original,'-vf','select=eq(n\\,'+frame+')','-frames:v','1','-f','image2pipe','-vcodec','png','-'];
 const input = ffmpeg && execFileSync('ffmpeg',ffmpeg,{maxBuffer:10000000});
 for (const small of [false,true]) {
  const path = 'web/dist/assets/scenes/'+name+'-v18'+(small?'-640':'')+'.webp';
  const cwebp = ['-quiet','-m','6','-q','88',...(transform.crop?['-crop',...transform.crop.map(String)]:[]),
   ...(small?['-resize','640','0']:[]),'-o',path,'--',ffmpeg?'-':original];
  execFileSync('cwebp',cwebp,{input:input||undefined});
  const [{width,height}] = probe(path);
  if(small && width!==640) throw Error(path);
  stills[path] = {original,source_sha256:sha(original),...transform,ffmpeg,cwebp,width,height,...asset(path)};
  if(!small) console.log(name,width,height,statSync(path).size);
 }
}
for(const [id,[first,count,description]] of Object.entries(shots)) {
 const original = dir+'/kling/originals/'+id+'.mp4', path='web/dist/assets/reactions/cue-'+id+'.mp4';
 const source = probe(original).find(s=>s.codec_type==='video');
 if(source.r_frame_rate!=='24/1'||first+count>Number(source.nb_frames)) throw Error(original);
 const flags=['-nostdin','-v','error','-y','-i',original,'-map','0:v:0','-an','-vf',
  'trim=start_frame='+first+':end_frame='+(first+count)+',setpts=PTS-STARTPTS,scale=896:-2:flags=lanczos,setsar=1',
  '-c:v','libx264','-pix_fmt','yuv420p','-preset','slow','-crf','24','-movflags','+faststart',path];
 for(const crf of [24,26,28]) {
  flags[flags.indexOf('-crf')+1] = String(crf);
  execFileSync('ffmpeg',flags);
  if(statSync(path).size<=480000) break;
 }
 const [video,...extra] = probe(path);
 if(extra.length || video.codec_name!=='h264' || +video.nb_frames!==count ||
    +video.duration<2 || +video.duration>3 || statSync(path).size>480000) throw Error(path);
 clips[path] = {original,source_sha256:sha(original),first,count,description,tool:'ffmpeg',flags,video,...asset(path)};
 console.log(id,video.width,video.height,video.duration,statSync(path).size);
 plate(lastFrame[id],original,{frame:first+count-1});
}
const paintings = {
 'winter-yard':['flow4',[0,0,764,864]],
 'street-sleeve':['flow4',[0,0,968,864]],
 'shore-foam':['flow4',null],
 'shore-footprints':['flow5',null,'shore-tracks'],
 'gate-notice':['flow4',[0,0,976,838]],
 'gate-bare':['flow4',[0,0,976,838]],
 'dawn-son':['flow4',[88,0,880,864]],
 'brother-reply':['flow5',[0,0,966,864]],
 'father-study':['flow5',[0,0,968,864]],
 'dawn-father':['flow4',[0,0,976,848]],
 'turtle-speaks':['flow3',[0,0,1152,684]],
 'turtle-bows':['flow3',[0,0,978,864]],
 'gildong-room':['flow',[24,0,948,852]],
 'lamp-pause':['flow3',[0,0,972,852]],
 'mother-stay':['flow3',[80,0,892,864]],
 'father-dusk':['flow2',[0,0,1024,862]],
 'grain-cart':['flow2',null],
 'school-listen':['flow2',[0,0,1024,844]],
 'shirt-gift':['flow2',[0,0,1032,836]],
 'shirt-step':['flow3',[116,0,936,864]],
 'jacket-offer':['flow5',[56,0,912,864]],
 'shirt-silence':['flow3',[0,0,1024,844]],
 'ruby-breeze':['flow3',[80,16,896,832]],
 'last-jewel':['flow4',[0,0,976,844]],
 'gold-return':['flow3',null],
 'match-lane':['flow5',[24,0,942,864]],
 'reed-companions':['flow2',[0,0,972,816]],
 'reed-landmark':['flow2',[0,0,960,818]],
 'royal-return':['flow5',[0,0,964,864]],
 'king-asks':['flow2',[0,0,1032,846]],
 'king-considers':['flow2',[0,0,1032,846]],
 'minister-at-loom':['flow3',[0,0,976,842]],
};
for(const [id,[folder,crop,source=id]] of Object.entries(paintings)) {
 plate(id,dir+'/'+folder+'/originals/'+source+'.png',{crop});
}
// The service downloads and settings stay in the local production archive.
// Embed every submitted prompt and reference digest in the portable record.
const removed = {
 'shore-tide':'두 동물이 물가에 있지만 자라의 등에 각진 무늬가 나타났다. 바위와 소나무가 이어지고 등판이 매끈한 shore-foam을 유지했다.',
 'shore-footprints':'자라 등에 단단한 판처럼 보이는 무늬가 있다. 매끈한 등판이 보이는 shore-tracks로 교체했다.',
 'mother-receives':'앞뒤 장면의 어머니보다 나이 들어 보인다. mother-listens로 다시 제작했다.',
 'father-news':'해 질 무렵의 뜰과 아버지의 연령이 다르다. father-dusk를 선택했다.',
 'granary-bundles':'짐을 나르는 수레가 없어 곡식의 행선지를 고르기 어렵다. grain-cart로 바꿨다.',
 'turtle-explains':'자라 등에 딱딱한 등판 무늬가 보인다. 얼굴을 가까이 잡은 turtle-speaks를 선택했다.',
 'turtle-report':'기존 용왕 그림과 같은 구도이고 자라가 가장자리에 걸린다. turtle-bows로 바꿨다.',
 welcome:'친구가 자리를 내주는 대신 창남이 쪽으로 다가간다. make-room을 다시 생성했다.'
};
const sources = {};
const submissions = read(dir+'/kling/submissions.json');
const flow = {}, kling = {};
const license = '미확인 — 생성 서비스와 참조 자료의 이용 조건, 배포 및 출품 권리 별도 확인 필요';
const copyright = '프로젝트용 AI 생성물. 권리 귀속 미확인';
const stamp = {license,copyright,created_at:'2026-12-15'};
const batches=['flow','flow2','flow3','flow4','flow5'];
for (const folder of batches) {
 const archive=dir+'/'+folder, evidence=archive+'/record.md', log=readFileSync(evidence,'utf8');
 if(!log.includes('Nano Banana 3') || !log.includes('0 크레딧')) throw Error('Verify settings in '+evidence);
 for (const section of log.split(/^## /m).slice(1)) {
  const id=section.split('\n')[0].trim(), original=archive+'/originals/'+id+'.png';
  const prompt=section.match(/^- (?:제출 )?프롬프트: (.+)/m)?.[1];
  const downloaded=section.match(/^- 다운로드 시각: (.+)/m)?.[1];
  const references=[...section.matchAll(/^ +- `([^`]+)`.*?`([a-f0-9]{64})`/gm)].map(([,path,digest])=>{
   if(sha(path)!==digest) throw Error('Reference changed: '+path);
   return {path,sha256:digest};
  });
  if (!id || !references.length || !downloaded || !prompt || !section.includes(sha(original))) throw Error(original);
  const direct=Object.values(stills).some(s=>s.original===original);
  const keyframe=Object.values(submissions).some(s=>s.input===original);
  const selected=direct||keyframe;
  if (selected===!!removed[id]) throw Error('Check art decision: '+id);
  const meta = {tool:'Google Flow',model:'Nano Banana 3',setting:'1K · 4:3 · x1 · 0 credits displayed',prompt,
    source_page:'https://flow.google.com/',reference_input:references.map(r=>r.path),evidence:[manifest,evidence,archive+'/settings.png']};
  const usage=removed[id] ?? (keyframe?'Kling 첫 화면 참조용 원화':'장면 삽화용 원화');
  flow[id]={...asset(original),...meta,downloaded,references,selected,usage};
  sources[original]={...stamp,...meta,category:'ai_image',usage};
 }
}
function pixels(path,crop) {
 const [x,y,w,h]=crop ?? [];
 const decoded=execFileSync('ffmpeg',['-v','error','-i',path,...(crop?['-vf','crop='+[w,h,x,y].join(':')]:[]),
  '-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'],{maxBuffer:16000000});
 return createHash('sha256').update(decoded).digest('hex');
}
const receipt=read(dir+'/kling/receipt.json');
for(const [id,job] of Object.entries(submissions)) {
 const input=dir+'/kling/inputs/'+id+'.png', original=dir+'/kling/originals/'+id+'.mp4';
 if (pixels(job.input,job.crop)!==pixels(input)) throw Error('First frame does not match '+id);
 const selected=Object.values(clips).some(c=>c.original===original);
 if (selected===!!removed[id] || !receipt.items.some(item=>item.id===id)) throw Error('Check movie decision: '+id);
 const meta={tool:'Kling AI',model:job.model,source_page:receipt.page,prompt:job.prompt,reference_input:[input],
  evidence:[manifest,...['settings.png','submissions.json','receipt.json'].map(n=>dir+'/kling/'+n)]};
 const usage=removed[id] ?? '선택에 따른 반응 영상 원본';
 kling[id]={...asset(original),...meta,submitted:job.submit,setting:job.setting,displayedPrice:job.price,
  firstFrame:asset(input),reference:asset(job.input),crop:job.crop??null,selected,usage};
 sources[input]={category:'ai_image',source_file:job.input,source_sha256:sha(job.input),derived_from:job.input,
  derivative_tool:'FFmpeg',crop:job.crop??null,usage:'Kling 첫 화면으로 등록한 참조 이미지',evidence:[manifest]};
 sources[original]={...stamp,...meta,category:'ai_video',usage};
}
const record={date:'2026-12-15',edition:'ensemble-v18',license,copyright,flow,kling,clips,stills};
writeFileSync(manifest,JSON.stringify(record,null,2)+'\n');
if (process.argv.includes('--register') || process.argv.includes('--check-registration')) register();

function register(){
 const file='evidence/media/overrides.json', old=readFileSync(file,'utf8'), known=JSON.parse(old);
 for (const [path,s] of Object.entries(sources)) {
  if (!s.derived_from) continue;
  const parent=sources[s.derived_from] ?? known[s.derived_from];
  // The converted prince reference records the artist's prompt on the original PNG.
  const upstream='output/assets/first-person-coverage-2026-11-09/candidates/prince_pov-v1.png';
  const prompt=parent?.prompt ?? (parent?.source?.includes(upstream) ? known[upstream]?.prompt : undefined);
  if(!parent?.tool || !prompt) throw Error('Missing source '+s.derived_from);
  sources[path]={...stamp,tool:parent.tool,model:parent.model??'미확인',prompt,source_page:parent.source_page,reference_input:[s.derived_from],...s};
 }
 for(const [path,c] of Object.entries({...clips,...stills})){
  const movie=path.endsWith('.mp4'), source=sources[c.original];
  if(!source || sha(c.original)!==c.source_sha256) throw Error('Incomplete provenance '+path);
  sources[path]={...source,category:movie?'ai_video':'ai_image',usage:movie?'선택 뒤 무음으로 한 번 재생. '+c.description:
    c.ffmpeg?'영상 재생이 끝나거나 생략될 때 보여 주는 마지막 모습':'역할별 체험 장면',
    source_file:c.original,source_sha256:c.source_sha256,derived_from:c.original,
    derivative_tool:movie?'FFmpeg':c.ffmpeg?'FFmpeg + cwebp':'cwebp',
    encoding:movie?c.flags.join(' '):[c.ffmpeg?.join(' '),'cwebp '+c.cwebp.join(' ')].filter(Boolean).join(' | ')};
 }
 for (const folder of [...batches,'kling']) {
  const page=folder==='kling'?receipt.page:'https://flow.google.com/';
  sources[dir+'/'+folder+'/settings.png']={category:'reference_capture',source_page:page,
   tool:'Ego Lite',usage:'생성 설정 화면 기록',evidence:[manifest]};
 }
 sources[dir+'/flow5/first-settings.png']={category:'reference_capture',source_page:'https://flow.google.com/',
   tool:'Ego Lite',usage:'다섯 번째 묶음을 처음 제출할 때의 1K 설정',evidence:[dir+'/flow5/first-session.md']};
 for (const [id,job] of Object.entries(kling)) {
  const file=dir+'/checks/'+id+'-motion.jpg';
  if(existsSync(file))sources[file]={category:'review_derivative',source_file:job.path,source_sha256:job.sha256,
    tool:'FFmpeg',usage:'시간 순으로 추린 여섯 프레임의 움직임 확인',evidence:[manifest]};
 }
 // Only screenshots produced by explicitly named playback or spread checks.
 const qa=dir+'/qa/';
 const tests=['choice-art','choice-clips','picture-scenes','choice-echoes','illustrated-choices','choice-passage','spreads','coast','story','journey'];
 if (existsSync(qa)) for (const folder of readdirSync(qa).sort()) {
  const match=/^(.*)-(chrome|webkit)$/.exec(folder);
  if(folder!=='preview' && (!match || !tests.includes(match[1]))) continue;
  for (const path of readdirSync(qa+folder).sort()) if(/\.(jpg|png)$/.test(path)) {
   const tool=folder==='preview'?path.split('-')[0]:match[2];
   sources[qa+folder+'/'+path]={category:'verification_capture',tool:'Playwright · '+tool,
    usage:'로컬 가상 경로 화면 점검',evidence:['docs/development/선택-반응-재생성-2026-12-15/검증결과.md']};
  }
 }
 const additions={};
 for(const [path,item] of Object.entries(sources)){
  if(!known[path]) additions[path]=item;
  else if(JSON.stringify(known[path])!==JSON.stringify(item)) throw Error('Existing metadata differs: '+path);
 }
 if(Object.keys(additions).length){
  const updated=old.replace(/\n\}\s*$/,','+JSON.stringify(additions,null,2).slice(1)+'\n');
  if (Object.keys(JSON.parse(updated)).length!==Object.keys(known).length+Object.keys(additions).length) throw Error(file);
  console.log('New media records:',Object.keys(additions).length);
  if (process.argv.includes('--register')) writeFileSync(file,updated);
 }
}
