// Rebuild the five reaction movies, their final poses and the illustrated branches.
// Run tools/prepare_story_sounds.mjs first. Originals stay in the local archive.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync, readdirSync, existsSync } from 'node:fs';

const dir = 'output/development/choice-sound-20261215';
const manifest = 'evidence/media/choice-sound-20261215.json';
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const read = file => JSON.parse(readFileSync(file,'utf8'));
const probe = file => JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries',
 'stream=codec_type,codec_name,width,height,nb_frames,r_frame_rate,duration,pix_fmt','-of','json',file])).streams;
const asset = path => ({path,sha256:sha(path),bytes:statSync(path).size});
const clips = {}, stills = {};
// Start and number of frames (24 fps). The still is the last included frame,
// taken from the master to avoid a second lossy transcode of the web video.
const shots = {
 "shore-startle": [
  1,
  61,
  "파도가 밀려오자 자라가 눈을 깜박이고 토끼 쪽으로 목을 쭉 뻗는다.",
  "바닷물이 발에 닿은 자라가 토끼 쪽으로 목을 길게 뻗었다.",
  true
 ],
 "father-concern": [
  0,
  66,
  "아버지가 눈을 떴다가 입을 살짝 벌리고 길동 쪽으로 몸을 기울인다.",
  "아버지가 미간을 좁히고 길동 쪽으로 몸을 기울였다."
 ],
 "spring-guest": [
  0,
  57,
  "돌턱에 앉은 제비가 날개를 한 번 폈다 접고 왕자를 올려다본다.",
  "봄볕이 드는 돌턱에 돌아온 제비가 왕자를 올려다본다.",
  true
 ],
 "school-wait": [
  0,
  59,
  "잠시 눈을 감았던 창남이 고개를 조금 들고 선생님을 바라본다.",
  "운동장에 선 창남이 고개를 들어 선생님을 바라본다."
 ],
 "loom-protest": [
  0,
  57,
  "나이 든 직공이 빈 베틀 위로 손을 내밀자 다른 직공이 그쪽을 내려다본다.",
  "한 직공은 빈 베틀 위로 손을 내밀고, 다른 직공은 그 손을 내려다본다.",
  true
 ]
};
const paintings = {
 "winter-ledge": [
  1,
  [
   0,
   0,
   1072,
   864
  ],
  "눈 내리는 지붕들 앞, 왕자의 발치에 빈자리가 보인다.",
  "29% 48%",
  true
 ],
 "winter-ruby": [
  1,
  [
   76,
   0,
   992,
   864
  ],
  "눈 덮인 도시 아래로 불빛이 비치고 왕자의 허리에는 아직 루비가 있다.",
  "65% 50%"
 ],
 "window-lit": [
  1,
  [
   0,
   0,
   1044,
   864
  ],
  "눈 내리는 저녁, 성에 낀 작은 창 안에 주황빛 불이 켜졌다."
 ],
 "teacher-admit": [
  1,
  [
   0,
   0,
   1036,
   864
  ],
  "선생님이 가슴에 손을 얹고 창남에게 말한다."
 ],
 "palace-passage": [
  1,
  [
   0,
   0,
   1044,
   864
  ],
  "베틀을 뒤로하고 돌아온 신하가 임금 앞에 섰다.",
  "51% 40%",
  true
 ],
 "palace-door": [
  2,
  [
   46,
   0,
   1026,
   864
  ],
  "용궁 마루에서 바다로 나가는 문이 활짝 열려 있다."
 ],
 "shore-question": [
  2,
  [
   50,
   0,
   1022,
   864
  ],
  "용궁 문턱에서 토끼가 앞발을 들고 자라를 돌아본다."
 ],
 "gildong-return-look": [
  2,
  [
   74,
   0,
   990,
   864
  ],
  "길동이 걸음을 멈추고 뒤를 돌아본다."
 ],
 "gildong-silent": [
  2,
  [
   60,
   0,
   998,
   864
  ],
  "길동은 달빛 아래서 두 손을 포개고 눈길을 내렸다."
 ],
 "mother-question": [
  2,
  [
   0,
   0,
   1020,
   864
  ],
  "떠나겠다는 말을 들은 어머니가 옷깃에 손을 대고 길동을 올려다본다."
 ],
 "gildong-homeward": [
  2,
  [
   0,
   0,
   1064,
   864
  ],
  "대문을 등진 길동이 아침 햇살 속으로 한 발 내디뎠다.",
  "50% 48%",
  true
 ],
 "temple-courtyard": [
  2,
  [
   0,
   0,
   1064,
   864
  ],
  "산사 마당 한쪽에 나무 궤짝 뚜껑이 열린 채 놓여 있다.",
  "37% 55%"
 ],
 "father-sorrow": [
  2,
  [
   0,
   0,
   1040,
   864
  ],
  "아침 마당의 아버지가 두 손을 소매에 넣고 눈길을 내렸다."
 ],
 "son-distance": [
  2,
  [
   60,
   0,
   988,
   864
  ],
  "아침 마당에 선 길동이 두 손을 모은 채 대문 쪽으로 시선을 돌린다."
 ],
 "study-question": [
  2,
  [
   0,
   0,
   1068,
   864
  ],
  "낮에 책을 읽다가 아버지를 올려다보는 길동의 모습이 떠오른다."
 ],
 "swallow-echo": [
  3,
  [
   20,
   0,
   1044,
   864
  ],
  "제비가 달빛 아래 돌턱에서 고개를 돌려 왕자를 올려다본다.",
  "46% 45%"
 ],
 "southward": [
  3,
  [
   0,
   0,
   1072,
   864
  ],
  "왕자가 서 있는 기둥을 떠나 남쪽으로 날아가던 제비의 모습이 떠오른다.",
  "40% 42%",
  true
 ],
 "stone-touch": [
  3,
  [
   10,
   0,
   1050,
   864
  ],
  "왕자의 옷자락 아래 거친 돌턱에 눈이 소복이 쌓였다."
 ],
 "stone-wing": [
  5,
  [
   38,
   0,
   1020,
   864
  ],
  "왕자의 발치, 눈 쌓인 돌 위에 작은 깃털 하나가 놓여 있다.",
  "49% 52%"
 ],
 "ruby-quiet": [
  5,
  [
   172,
   0,
   980,
   788
  ],
  "창으로 달빛이 들어오던 방에서 아이가 이마에 수건을 얹고 눈을 감고 있었다.",
  "65% 48%"
 ],
 "nile-talk": [
  5,
  [
   70,
   0,
   1000,
   864
  ],
  "갈대 줄기에 앉은 두 제비가 서로 마주 본다.",
  "50% 46%",
  true
 ],
 "nile-drink": [
  5,
  [
   26,
   0,
   1048,
   864
  ],
  "제비가 부리를 가져다 댄 강물에 동그란 물결이 퍼진다.",
  "61% 58%"
 ],
 "prince-answer": [
  5,
  [
   30,
   0,
   1042,
   864
  ],
  "두 눈에 푸른 보석이 빛나는 왕자가 발치를 내려다본다.",
  "53% 42%"
 ],
 "attic-outside": [
  5,
  [
   16,
   0,
   1056,
   864
  ],
  "기둥 너머 지붕들 사이로 불 꺼진 다락방 창이 보인다.",
  "44% 49%"
 ],
 "writer-desk": [
  5,
  [
   92,
   0,
   964,
   842
  ],
  "다락방 책상, 시든 제비꽃 사이에 놓아둔 푸른 보석이 떠오른다.",
  "36% 46%"
 ],
 "village-ashes": [
  4,
  [
   0,
   0,
   1064,
   864
  ],
  "창남이 마을에 불이 난 뒤, 낮은 돌담 너머에 검게 탄 서까래가 남아 있다.",
  "38% 52%"
 ],
 "teacher-looks": [
  4,
  [
   68,
   0,
   1010,
   864
  ],
  "운동장에서 선생님이 창남이를 바라보며 기다린다.",
  "48% 41%"
 ],
 "boy-to-line": [
  4,
  [
   22,
   0,
   1052,
   864
  ],
  "창남이가 운동장에 줄을 선 친구들 쪽으로 눈을 돌렸다.",
  "38% 45%",
  true
 ],
 "boy-quiet": [
  4,
  [
   64,
   0,
   1000,
   864
  ],
  "창남이는 두 손을 포갠 채 입을 다물고 눈길을 옆으로 돌렸다.",
  "45% 38%"
 ],
 "jacket-close": [
  4,
  [
   94,
   0,
   984,
   864
  ],
  "창남이가 겉옷 깃의 단추에 손을 대며 선생님께 말한다.",
  "49% 44%"
 ],
 "winter-pause": [
  4,
  [
   56,
   0,
   986,
   864
  ],
  "기운 바지에 짚신을 신고 선 창남이가 교문 쪽으로 잠시 고개를 돌렸다.",
  "54% 48%",
  true
 ],
 "waiting-hand": [
  4,
  [
   40,
   0,
   1024,
   844
  ],
  "친구들과 떨어진 곳에서 창남이와 선생님이 나란히 서 있다.",
  "48% 41%",
  true
 ],
 "shore-caution": [
  4,
  [
   0,
   0,
   1152,
   794
  ],
  "토끼가 왼쪽 모래에서 몸을 낮췄다. 물가의 자라가 목을 뻗어 토끼를 바라본다.",
  "50% 55%",
  true
 ],
 "teacher-line": [
  6,
  [
   0,
   0,
   1060,
   864
  ],
  "선생님이 손바닥을 펴서 창남이에게 손을 내민다. 뒤에서 아이들이 줄을 맞춰 기다린다.",
  "46% 48%",
  true
 ],
 "turtle-appeal": [
  6,
  [
   56,
   0,
   1008,
   864
  ],
  "모래에 앞발을 짚은 자라가 토끼 쪽을 올려다보며 입을 조금 벌린다.",
  "42% 44%"
 ]
};
const removed = {"ready-line":"줄 앞의 인물도 친구들과 같은 학생복 차림이다. 교사가 체조에 함께하자고 말하는 순간이 드러나지 않아 제외했다.","turtle-plea":"앞 장면과 시선 방향이 바뀌고 등 가장자리가 각진 판처럼 나뉘어 있다. 토끼를 향한 자라의 얼굴이 잘 보이는 그림을 골랐다.","shore-pause":"등에 각진 판처럼 나뉜 선이 뚜렷하다. 앞 장면의 매끈한 등과 다른 모습이라 제외했다.","shore-edge":"등판은 수면 아래에 있으나 머리가 토끼 몸통보다 커 보인다. 직전 용궁 대화 영상의 상대 크기와 멀어져 제외했다."};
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
 plate(id,original,{frame:first+count-1});
}
for (const [id,[batch,crop]] of Object.entries(paintings)) plate(id,dir+'/flow'+batch+'/originals/'+id+'.png',{crop});

const sources = {};
const submissions = read(dir+'/kling/submissions.json');
for (const [id,job] of Object.entries(submissions)) {
 job.input=dir+'/flow1/originals/'+id+'.png';
 job.crop=[0,0,1072,804];
}
const flow = {}, kling = {};
const license = '미확인 — 생성 서비스와 참조 자료의 이용 조건, 배포 및 출품 권리 별도 확인 필요';
const copyright = '프로젝트용 AI 생성물. 권리 귀속 미확인';
const stamp = {license,copyright,created_at:'2026-12-15'};
const batches=['flow1','flow2','flow3','flow4','flow5','flow6','flow7'];
for (const folder of batches) {
 const archive=dir+'/'+folder, evidence=archive+'/record.md', log=readFileSync(evidence,'utf8');
 if(!log.includes('Nano Banana 3') || !log.includes('0 크레딧')) throw Error('Verify settings in '+evidence);
 for (const section of log.split(/^## /m).slice(1)) {
  const id=section.split('\n')[0].trim(), original=archive+'/originals/'+id+'.png';
  const prompt=section.match(/^- (?:제출 )?프롬프트: (.+)/m)?.[1];
  const downloaded=section.match(/다운로드 시각: (\S+)/)?.[1];
  const submitted=section.match(/제출 시각: (\S+)/)?.[1];
  const result=section.match(/Flow 결과: (https:\/\/flow.google.com\/\S+)/)?.[1];
  const references=[...section.matchAll(/^ +- `([^`]+)`.*?`([a-f0-9]{64})`/gm)].map(([,path,digest])=>{
   if(sha(path)!==digest) throw Error('Reference changed: '+path);
   return {path,sha256:digest};
  });
  if (!id || !references.length || !downloaded || !prompt || !section.includes(sha(original))) throw Error(original);
  const spec=read(archive+'/brief.json').find(x=>x.id===id);
  if(!result || !submitted || spec?.prompt!==prompt ||
      JSON.stringify(spec.references)!==JSON.stringify(references.map(r=>r.path))) throw Error('Check prompt and references: '+id);
  const direct=Object.values(stills).some(s=>s.original===original);
  const keyframe=Object.values(submissions).some(s=>s.input===original);
  const selected=direct||keyframe;
  if (selected===!!removed[id]) throw Error('Check art decision: '+id);
  const meta = {tool:'Google Flow',model:'Nano Banana 3',setting:'1K · 4:3 · x1 · 0 credits displayed',prompt,
    source_page:'https://flow.google.com/',reference_input:references.map(r=>r.path),evidence:[manifest,evidence,archive+'/settings.png']};
  const usage=removed[id] ?? (keyframe?'Kling 첫 화면 참조용 원화':'장면 삽화용 원화');
  flow[id]={...asset(original),...meta,submitted,downloaded,result,references,selected,usage};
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
 if (selected===!!removed[id] || !receipt.items.some(item=>item.id===id && item.promptMatches)) throw Error('Check movie decision: '+id);
 const meta={tool:'Kling AI',model:job.model,source_page:receipt.page,prompt:job.prompt,reference_input:[input],
  evidence:[manifest,...['settings.png','submissions.json','receipt.json'].map(n=>dir+'/kling/'+n)]};
 const usage=removed[id] ?? '선택에 따른 반응 영상 원본';
 kling[id]={...asset(original),...meta,submitted:job.submittedAt,downloaded:receipt.items.find(x=>x.id===id).downloaded,setting:job.setting,displayedPrice:job.price,
  firstFrame:asset(input),reference:asset(job.input),crop:job.crop??null,selected,usage};
 sources[input]={category:'ai_image',source_file:job.input,source_sha256:sha(job.input),derived_from:job.input,
  derivative_tool:'FFmpeg',crop:job.crop??null,usage:'Kling 첫 화면으로 등록한 참조 이미지',evidence:[manifest]};
 sources[original]={...stamp,...meta,category:'ai_video',usage};
}
const sounds=read(dir+'/sounds/record.json');
if(sha(sounds.generator.path)!==sounds.generator.sha256) throw Error('Run tools/prepare_story_sounds.mjs first');
for(const [path,sound] of Object.entries(sounds.results)){
 const {original,sha256,description,flags}=sound;
 if (sha(path)!==sha256 || sha(original.path)!==original.sha256) throw Error('Sound mismatch: '+path);
 const meta={category:'original_sound',tool:'Node.js · FFmpeg',source_file:sounds.generator.path,
  source_sha256:sounds.generator.sha256,created_at:stamp.created_at,
  usage:description,license:'별도 공개 라이선스 미지정',copyright:'프로젝트용으로 직접 합성한 소리. 외부 음원이나 녹음 샘플은 사용하지 않음.',
  evidence:[manifest,sounds.generator.path,dir+'/sounds/record.json']};
 sources[original.path]={...meta,sha256:original.sha256};
 sources[path]={...meta,source_original:original.path,sha256,conversion:flags};
}
const record={date:'2026-12-15',edition:'ensemble-v18',license,copyright,flow,kling,clips,stills,sounds};
writeFileSync(manifest,JSON.stringify(record,null,2)+'\n');
if (process.argv.includes('--register') || process.argv.includes('--check-registration')) register();

function register(){
 const file='evidence/media/overrides.json', old=readFileSync(file,'utf8'), known=JSON.parse(old);
 for (const [path,s] of Object.entries(sources)) {
  if (!s.derived_from) continue;
  const parent=sources[s.derived_from] ?? known[s.derived_from];
  const prompt=parent?.prompt;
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
 for (const [id,job] of Object.entries(kling)) {
  const file=dir+'/kling/'+id+'-frames.jpg';
  if(existsSync(file))sources[file]={category:'review_derivative',source_file:job.path,source_sha256:job.sha256,
    tool:'FFmpeg',usage:'시간 순으로 추린 아홉 프레임의 움직임 확인',evidence:[manifest]};
 }
 // Only screenshots produced by explicitly named playback or spread checks.
 const qa=dir+'/qa/';
 const tests=['choice-art','choice-clips','picture-scenes','choice-echoes','illustrated-choices','choice-passage','spreads','scene-sounds','sound-effects','journey','phone','laptop','played-fork','reading-coach-chain','reading-results','shared-reading-roles','class-writing-followup'];
 if (existsSync(qa)) for (const folder of readdirSync(qa).sort()) {
  const match=/^(.*)-(chrome|webkit)$/.exec(folder);
  if(folder!=='preview' && (!match || !tests.includes(match[1]))) continue;
  for (const path of readdirSync(qa+folder).sort()) if(/\.(jpg|png)$/.test(path)) {
   const tool=folder==='preview'?path.split('-')[0]:match[2];
   sources[qa+folder+'/'+path]={category:'verification_capture',tool:'Playwright · '+tool,
    usage:'로컬 가상 경로 화면 점검',evidence:['docs/development/선택의-몸짓과-소리-2026-12-15/검증결과.md']};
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
