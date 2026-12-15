// Deterministic miniature Foley. Run from the repository root with ffmpeg.
// No downloaded samples. Render the masters separately from the web edits.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const masterDir = 'output/development/choice-sound-20261215/sounds';
mkdirSync(masterDir, {recursive:true});
const rate = 44100, tau = 2 * Math.PI;
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const asset = path => ({path,bytes:statSync(path).size,sha256:digest(path)});
const results = {};
function render(id, description, seconds, score) {
  const mix = new Float64Array(Math.round(seconds*rate));
  let sequence = Number.parseInt(createHash('sha256').update(id).digest('hex').slice(0,8),16);
  function random() {
    sequence ^= sequence << 13;
    sequence ^= sequence >>> 17;
    sequence ^= sequence << 5;
    return (sequence >>> 0) / 4294967296;
  }
  function layer(start, duration, gain, sample) {
    const at = Math.round(start*rate), count = Math.min(mix.length-at,Math.round(duration*rate));
    for (let i=0; i<count; i++) mix[at+i] += gain*sample(i/rate,i/count);
  }
  // Two running low-passes with a shared source produce a band of air.
  function air(start, duration, gain, low, high, rise = .28) {
    const a = 1-Math.exp(-tau*low/rate), b = 1-Math.exp(-tau*high/rate);
    let dark = 0, bright = 0;
    layer(start,duration,gain,(t,x)=>{
      const v = random() * 2 - 1;
      dark += (v-dark)*a;
      bright += (v-bright)*b;
      const envelope = x < rise ? x/rise : (1-x)/(1-rise);
      return (bright-dark)*Math.sin(envelope*Math.PI/2)**2;
    });
  }
  // Short inharmonic modes, with a brief rounded attack. Never a chord.
  function tap(start,freq,gain,decay,bend=0) {
    layer(start,decay*7,gain,t=>(1-Math.exp(-1900*t))*Math.exp(-t/decay)
      * Math.sin(tau*freq*t*(1+bend*t)));
  }
  function grit(start,count,duration,gain,base) {
    for (let i=0; i<count; i++) {
      const at = start+random()*duration;
      air(at,.012+random()*.047,gain*(.14+.86*random()),base,base*3,.15);
    }
  }
  function impact(at, low, gain) {
    air(at,.13,gain,85,1450,.047);
    for (const [ratio, strength, decay] of [[1,.46,.05],[2.17,.24,.035],[3.79,.11,.024],[6.31,.05,.012]]) {
      tap(at,low*ratio,gain*strength,decay,-.23);
    }
  }
  score({air,tap,grit,impact,random});
  // Leave space for narration. A single low early reflection softens hard transients.
  const pcm = new Float32Array(mix.length);
  for (let i=0;i<mix.length;i++) {
    const echo = [.031,.054,.097].reduce((n,delay,j)=>n+(mix[i-Math.round(delay*rate)]||0)*(.12-.03*j),0);
    pcm[i] = (mix[i]+echo)*Math.min(1,i/180,(mix.length-i-1)/2800);
  }
  const rms = Math.sqrt(pcm.reduce((s,x)=>s+x*x,0)/pcm.length);
  const gain = .074/rms;
  for (let i=0;i<pcm.length;i++) pcm[i]=.49*Math.tanh(pcm[i]*gain/.49);
  const original = masterDir+'/'+id+'.wav', path = 'web/dist/assets/sounds/story-'+id+'.mp3';
  const flags = ['-nostdin','-v','error','-y','-f','f32le','-ar',String(rate),'-ac','1','-i','pipe:0',
    '-map_metadata','-1','-bitexact','-c:a','pcm_s16le',original,'-map_metadata','-1','-bitexact','-c:a','libmp3lame','-b:a','80k',path];
  execFileSync('ffmpeg',flags,{input:Buffer.from(pcm.buffer)});
  results[path] = {id,description,seconds,original:asset(original),flags,...asset(path)};
}

render('surf','젖은 모래에 밀려왔다가 빠지는 파도',2.25,({air,grit})=>{
  air(0,2.14,1,85,690,.22);
  air(.12,1.94,.29,510,5000,.31);
  air(.75,1.33,.17,1400,8200,.55);
  grit(.48,123,1.35,.042,2050);
});
render('water','물속에서 크기가 다른 물방울이 잇따라 오르는 소리',1.12,({air,tap,random})=>{
  air(0,1.02,1,74,460,.26);
  for (const t of [.12,.156,.24,.53,.59,.75]) {
    tap(t,360+520*random(),.1+.17*random(),.022,2.4);
    air(t,.094,.16,480,2200);
  }
});
render('grass','풀잎을 스치며 사라지는 가벼운 발',1.25,({air,grit})=>{
  for (const [t,g] of [[0,1],[.28,.71],[.55,.42],[.78,.16]]) {
    air(t,.3,.75*g,380,3000,.17);
    grit(t,15,.14,.18*g,1920);
  }
});
render('sleeve','몸을 기울일 때 소매가 겹쳐 스치는 소리',.97,({air})=>{
  air(.02,.55,1,190,970,.41);
  air(.08,.39,.34,1300,4600,.5);
  air(.36,.54,.53,340,1810,.39);
});
render('threshold','문턱을 넘어 마루에 발을 딛는 소리',1.24,({impact,air})=>{
  impact(.046,118,.8); impact(.565,113,.63);
  air(.15,.43,.29,240,880); air(.68,.35,.18,260,1680);
});
render('flight','제비가 짧게 날개를 펴고 다시 접는 소리',1.24,({air,grit})=>{
  for (const [t,g] of [[.02,.66],[.19,1],[.39,.82],[.62,.54],[.85,.21]]) {
    air(t,.175,g,110,1230,.38);
    air(t+.04,.14,.34*g,760,4050,.37);
    grit(t+.01,7,.094,.058*g,1210);
  }
});
render('wind','돌기둥 곁을 지나가는 차가운 바람',2.26,({air})=>{
  air(0,2.18,.91,75,530,.35);
  air(.14,1.68,.36,405,650,.56);
  air(.68,1.45,.16,1320,3240,.29);
});
render('yard','모래가 깔린 운동장에 발을 내딛는 소리',1.18,({impact,grit,air})=>{
  for (const [t,g] of [[.05,.79],[.51,.97]]) {
    impact(t,90,g*.56); grit(t+.01,45,.18,.15*g,1430);
    air(t,.25,.51*g,210,1670,.31);
  }
});
render('shuffle','발을 조금 옆으로 옮기며 모래가 밀리는 소리',.9,({grit,air,impact})=>{
  air(0,.58,.6,185,1320,.42); grit(.11,44,.32,.096,1600);
  impact(.445,105,.32); air(.45,.36,.48,280,2410,.16);
});
render('timber','베틀 나무틀을 손으로 짚을 때 나는 소리',.9,({impact,air,tap})=>{
  impact(.036,194,.51); impact(.21,144,.25);
  air(.142,.45,.37,350,1230);
  tap(.11,399,.061,.11,.45);
});
render('street','길 위에 겹쳐 들리는 여러 사람의 발걸음',2,({impact,grit,air,random})=>{
  air(0,1.93,.48,95,460,.38);
  for(let i=0;i<11;i++) {
    const at = .026+.148*i+.047*random();
    impact(at,97+82*random(),(.31+random()*.39)*(1-i*.042));
    grit(at,9,.09,.036,1250);
  }
});
writeFileSync(masterDir+'/record.json',JSON.stringify({generator:asset('tools/prepare_story_sounds.mjs'),results},null,2)+'\n');
console.log(Object.keys(results).length,'sounds',Object.values(results).reduce((s,x)=>s+x.bytes,0),'bytes');
