// Reuse the recorded class paths so each preview is the actual web asset for that turn.
// The gallery is local evidence. Nothing in the reader downloads the gallery or its images.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ensembleWorks} from '../../../web/dist/ensemble-content.js';
import {createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView} from '../../../web/dist/ensemble-engine.js';
import {soloDialogueSpeech} from '../../../web/dist/ensemble-content-v13.js';
import {turnIllustration} from '../../../web/dist/ensemble-turn-art.js';
import {choiceClip} from '../../../web/dist/choice-clips.js';
import {gestures,gesturePlates,gestureStills} from '../../../web/tests/fixtures/choice-gestures.js';
import {sceneSound} from '../../../web/dist/scene-sound.js';
const reactions=[...gesturePlates,...gestureStills];

const root = new URL('../../../', import.meta.url);
const out = new URL('output/development/choice-sound-20261215/',root);
mkdirSync(out,{recursive:true});
const uri = file => 'data:' + (file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.mp4')?'video/mp4':'image/webp') + ';base64,' +
  readFileSync(new URL('web/dist/'+file,root)).toString('base64');
const titles = {
 "shore-startle": "간을 몸 밖에 둘 수 있겠소?",
 "shore-caution": "물가에 닿은 두 발",
 "palace-door": "열린 용궁 문",
 "shore-question": "문턱에서 돌아본 토끼",
 "turtle-appeal": "빈손으로 돌아가면",
 "father-concern": "아버지는 저를 어찌 보십니까?",
 "gildong-return-look": "걸음을 멈춘 길동",
 "gildong-silent": "뒤에서 들린 목소리",
 "mother-question": "어머니께 꺼낸 걱정",
 "gildong-homeward": "다시 뵐 날을 바라며",
 "temple-courtyard": "빈 궤짝이 남은 절",
 "father-sorrow": "떠나는 아들을 보며",
 "son-distance": "대문 너머를 보는 길동",
 "study-question": "무엇을 위해 공부하느냐?",
 "spring-guest": "봄에 돌아온 제비",
 "attic-outside": "다락방의 작은 창",
 "winter-ledge": "눈이 쌓이는 빈자리",
 "winter-ruby": "남겨 둔 루비",
 "window-lit": "창문에 불이 켜진 밤",
 "swallow-echo": "아이가 뭐라고 했니?",
 "southward": "남쪽으로 가는 길",
 "stone-touch": "더 날 수 있겠니?",
 "stone-wing": "발치에 남은 깃털",
 "ruby-quiet": "눈을 감고 있는 아이",
 "nile-talk": "갈대밭에서 만난 친구",
 "nile-drink": "강물에 부리를 대고",
 "prince-answer": "아이가 전한 한마디",
 "writer-desk": "시든 제비꽃 사이에",
 "school-wait": "창남이가 입을 열 때까지",
 "teacher-admit": "처음엔 내가 미처 몰랐구나",
 "village-ashes": "불이 지나간 마을",
 "teacher-looks": "나중에 말씀드릴게요",
 "teacher-line": "체조를 시작하기 전에",
 "boy-to-line": "친구들이 기다리는 곳",
 "boy-quiet": "입을 다문 창남이",
 "jacket-close": "겉옷의 단추를 짚으며",
 "winter-pause": "교문을 돌아보며",
 "waiting-hand": "둘이서 나눈 약속",
 "loom-protest": "빈 베틀 앞의 두 직공",
 "palace-passage": "임금 앞에 돌아온 신하"
};
function replay(episode,seat,path,edition) {
 let world = createEnsembleWorld(episode,['a','b'],edition), view=ensembleWorldView(world,world.members[seat]);
 let still = turnIllustration(view), film;
 for(const act of path.split(' ').filter(Boolean)) {
  world = ensembleStep(world,ensembleNode(world).actor,act,soloDialogueSpeech(world,act));
  const next = ensembleWorldView(world,world.members[seat]);
  still = turnIllustration(next,still.src);
  film = choiceClip(view,next,false);
  view = next;
 }
 return {view,still,film};
}
const library=Object.entries(ensembleWorks).map(([episode,{title}])=>{
 const pages=reactions.filter(row=>row[1]===episode).map(([name,,seat,path,node,cue])=>{
  const {view,still,film:arrival}=replay(episode,seat,path,'ensemble-v18');
  const old=replay(episode,seat,path,'ensemble-v17');
  assert.equal(view.node,node);
  assert.equal(old.view.node,node);
  assert.equal(still.src,'assets/scenes/'+name+'-v18.webp');
  // Two of the new stills follow videos from an earlier set.
  // Only the five new clips belong in this preview.
  const film=cue?arrival:null;
  assert.equal(film?.id,cue);
  const heading=titles[name];
  assert.ok(heading,name);
  const source=gestures.find(g=>g[0]===cue);
  const sound=cue && sceneSound(replay(episode,seat,source[5],'ensemble-v18').view,view,true);
  if(cue) assert(sound,name);
  const choice=view.events.findLast(e=>e.actor===seat);
  const body=film?.description??still.alt;
  return {name,title:heading,body,action:choice?.label,
    sound:sound?uri('assets/sounds/'+sound+'.mp3'):'',role:view.role,chapter:view.title,
    still:uri(still.src),alt:still.alt,before:uri(old.still.src),oldAlt:old.still.alt,
    movie:film?uri(film.src):'',description:film?.description};
 }).sort((a,b)=>Number(!!b.movie)-Number(!!a.movie));
 return {title,pages};
});
const template=readFileSync(new URL('../선택-반응-재생성-2026-12-15/reader.html',import.meta.url),'utf8');
const path=new URL('선택-반응-보기.html',out);
writeFileSync(path,template.replace('/*MEDIA*/[]',()=>JSON.stringify(library).replaceAll('<','\\u003c')));
console.log(fileURLToPath(path), library.map(b=>[b.title,b.pages.length,b.pages.filter(p=>p.movie).length]));
