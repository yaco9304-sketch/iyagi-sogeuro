// Re-encode only the confirmed movement. The original films and their provenance remain intact.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const manifest = {};
const shoreArchive='output/assets/tokki-recap-kling-2026-11-05/clips/';
const path = 'web/dist/assets/reactions/';
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const probe = file => JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=width,height,codec_type,codec_name,duration','-of','json',file])).streams;
// Produce the new cuts separately so rebuilding the new edition never overwrites an older clip.
const echoes=process.argv.includes('--v18');
const courtyard='output/assets/flow-recap-keyframes-2026-11-13/videos/';
const scenes=echoes ? [
 ['report',shoreArchive+'S5-court-take1',2.68,2.65,'자라가 용왕을 향해 고개를 돌린다.'],
 ['king','output/assets/tokki-recap-watercolor-v2-2026-11-05/clips/S1-king-ill-take1',3.48,2.8,'용왕이 가슴에 손을 얹고 눈을 뜬다.'],
 ['listen-still','tokki-shore-motion',2.5,2.5,'물가에 토끼가 멈춰 서자 자라가 고개를 든다.'],
 ['speak',courtyard+'H01-conversation-quality-v3',4.75,2.85,'길동이 아버지를 올려다보며 다시 입을 연다.'],
 ['gate',courtyard+'H02-departure-quality-v1',0.1,2.85,'길동이 집을 돌아보며 문밖으로 나선다.'],
 ['writer','prince-writer-motion',0.08,2.9,'작가가 고개를 들었다가 책상 위 제비꽃을 내려다본다.'],
 ['greet','shirt-shoe-motion',3.52,2.86,'구두를 만지던 창남이가 고개를 든다.'],
 ['inspect','emperor-loom-motion',3.42,2.72,'임금이 직공들 사이에서 베틀을 들여다본다.']
] : [
 ['scope',shoreArchive+'S4-foyer-take1',4.15,2.7,'자라가 고개를 들고 토끼가 귀를 기울인다.'],
 ['mission',shoreArchive+'S7-departure-take1',3.21,2.75,'육지로 가는 길에 자라가 앞서고 토끼가 뒤따른다.'],
 ['hold',shoreArchive+'S6-court-take1',7.1,2.7,'용왕이 용궁 마루에 남은 토끼와 자라를 굽어본다.'],
 ['match','prince-match-sapphire-flow-v1',2.05,2.36,'소녀가 두 손에 받은 푸른 보석을 내려다본다.'],
 ['grass','tokki-recap-seek-v4',71.75,2.625,'토끼가 풀숲으로 사라지고 자라가 그 자리를 바라본다.'],
 ['shore','tokki-shore-motion',0,2.45,'가까이 선 자라가 토끼 쪽으로 목을 낮춘다.'],
 ['listen','gildong-moon-motion',1.2,2.95,'달빛 아래 아버지가 잠시 눈길을 내린다.'],
 ['shoe','shirt-shoe-motion',0.3,2.75,'창남이 구두를 내려다보며 손으로 고쳐 신는 모습이 떠오른다.'],
 ['loom','emperor-loom-motion',0.35,2.8,'임금의 눈길이 직공의 손끝에서 빈 베틀로 옮겨 간다.'],
 ['accept','swallow-accept-ruby-v2',0,2.25,'제비가 고개를 돌려 앞을 바라본다.'],
 ['decline','swallow-refuse-ruby-v2',0.55,2.9,'제비가 고개를 돌려 지붕 너머를 본다.'],
 ['request','prince-ruby-request-v1',1.1,2.7,'왕자의 칼자루에 박힌 루비가 가까이 보인다.'],
 ['first','first-sapphire-request-v1',1.7,2.5,'왕자의 두 눈에 푸른 보석이 빛난다.'],
 ['last','last-sapphire-request-v1',1.3,2.7,'왕자의 한쪽 눈에 남은 푸른 보석이 가까이 보인다.'],
 ['gold','gold-leaf-request-v2',1.9,2.85,'달빛 속 왕자의 금빛 어깨가 가까이 보인다.'],
 ['depart','ruby-departure-v1',0,2,'제비가 루비를 물고 돌턱을 떠난다.'],
 ['roof','sapphire-roof-v2',0.65,2.95,'제비가 보석을 물고 지붕 틈으로 날아간다.'],
 ['fly','swallow-leave-empty-v1',0.55,2.9,'제비가 돌턱을 박차고 날아간다.'],
 ['rest','swallow-rest-ledge-v1',0.5,2.4,'제비가 돌턱 위에 날개를 접고 앉아 쉰다.'],
 ['ask','swallow-question-ruby-v2',0.85,2.65,'제비가 고개를 기울이고 위를 올려다본다.']
];
for(const [label,name,start,length,description] of scenes){
 const original=(name.includes('/')?'':label==='grass'?'web/dist/assets/video/':path)+name+'.mp4',target=path+'cue-'+label+'.mp4';
 const flags=['-y','-nostdin','-v','error','-ss',String(start),'-i',original,'-t',String(length),'-map','0:v:0','-an','-vf','fps=24,scale=896:-2:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-preset','slow','-crf',label==='match'?'27':'23','-movflags','+faststart',target];
 // Spend fewer bytes on moving paper grain, with a hard ceiling on the downloaded clip.
 for(let crf=echoes?24:Number(flags[flags.indexOf('-crf')+1]); crf<=29; crf+=2) {
  flags[flags.indexOf('-crf')+1]=String(crf);
  execFileSync('ffmpeg',flags);
  if (!echoes || statSync(target).size<=480000) break;
 }
 const streams=probe(target);
 if(streams.length!==1||streams[0].codec_type!=='video'||Number(streams[0].duration)<2||Number(streams[0].duration)>3||statSync(target).size>550000) throw Error(target);
 manifest[target]={original,source_sha256:sha(original),description,tool:'ffmpeg',flags,sha256:sha(target),bytes:statSync(target).size,video:streams[0]};
 console.log(label,statSync(target).size,streams[0].duration);
}
const record=echoes?'evidence/media/choice-echoes-20261214.json':'evidence/media/choice-clips-20261214.json';
writeFileSync(record,JSON.stringify(manifest,null,2)+'\n');
if (echoes) {
 const metadata='evidence/media/overrides.json';
 const old=readFileSync(metadata,'utf8'), source=JSON.parse(old), additions={};
 for(const [file,clip] of Object.entries(manifest)) {
  const origin=source[clip.original];
  if(!origin?.prompt || !(origin.reference_input || origin.references))throw Error(clip.original);
  const info={
   category:'ai_video',tool:origin.tool,model:origin.model,source_page:origin.source_page,
   created_at:'2026-12-14',prompt:origin.prompt,reference_input:origin.reference_input ?? origin.references,
   license:origin.license,copyright:origin.copyright,evidence:[record,...(origin.evidence??[])],
   usage:'선택 직후 한 번 재생하는 무음 영상. '+clip.description,source_file:clip.original,
   source_sha256:clip.source_sha256,derived_from:clip.original,derivative_tool:'FFmpeg',encoding:clip.flags.join(' ')
  };
  if (!source[file]) additions[file]=info;
  else if(JSON.stringify(info)!==JSON.stringify(source[file]))throw Error('Existing metadata differs: '+file);
 }
 if(Object.keys(additions).length)writeFileSync(metadata,old.replace(/\n\}\s*$/,','+JSON.stringify(additions,null,2).slice(1)+'\n'));
}
