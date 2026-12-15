import { reactionVideos } from './reaction-videos.js';
import { dialogueScene } from './ensemble-content-v13.js';
import { echoEdition, hasResponsiveScenes } from './ensemble-picture-editions.js';

// A clip shows one completed gesture. Do not infer an answer from a request,
// the text a pupil typed, an unseen event, or the oldest action in a catch-up.
const descriptions = {
 report:'자라가 용왕을 향해 고개를 돌린다.',
 king:'용왕이 가슴에 손을 얹고 눈을 뜬다.',
 'listen-still':'물가에 토끼가 멈춰 서자 자라가 고개를 든다.',
 speak:'길동이 아버지를 올려다보며 다시 입을 연다.',
 gate:'길동이 집을 돌아보며 문밖으로 나선다.',
 writer:'작가가 고개를 들었다가 책상 위 제비꽃을 내려다본다.',
 greet:'구두를 만지던 창남이가 고개를 든다.',
 inspect:'임금이 직공들 사이에서 베틀을 들여다본다.',
 scope:'자라가 고개를 들고 토끼가 귀를 기울인다.',
 mission:'육지로 가는 길에 자라가 앞서고 토끼가 뒤따른다.',
 hold:'용왕이 용궁 마루에 남은 토끼와 자라를 굽어본다.',
 match:'소녀가 두 손에 받은 푸른 보석을 내려다본다.',
 grass:'토끼가 풀숲으로 사라지고 자라가 그 자리를 바라본다.',
 shore:'자라가 토끼 쪽으로 목을 낮춘다.',
 listen:'달빛 아래 아버지가 잠시 눈길을 내린다.',
 shoe:'창남이 구두를 고쳐 신던 모습이 떠오른다.',
 loom:'임금이 직공의 손끝을 따라 빈 베틀을 살핀다.',
 ask:'제비가 고개를 기울이고 위를 올려다본다.',
 accept:'제비가 고개를 돌려 앞을 바라본다.',
 decline:'제비가 고개를 돌려 지붕 너머를 본다.'
};
const inspections = ['king','after-question','king-verification','king-plan-response','king-pressure','king-deadline'];
// Use the same confirmed action keys and dialogue variants as the published edition.
const princeClips = {
 'swallow-question-ruby-v2':'ask', 'swallow-accept-ruby-v2':'accept', 'swallow-refuse-ruby-v2':'decline',
 'prince-ruby-request-v1':'request', 'first-sapphire-request-v1':'first', 'last-sapphire-request-v1':'last',
 'gold-leaf-request-v2':'gold', 'ruby-departure-v1':'depart', 'sapphire-roof-v2':'roof',
 'swallow-leave-empty-v1':'fly', 'swallow-rest-ledge-v1':'rest'
};
for (const clip of Object.values(reactionVideos)) {
 const id = princeClips[clip.id];
 if (id && !descriptions[id]) descriptions[id] = clip.description;
}

// These shots settle on a specific illustration. Keep the same framing for
// the last video frame, slow connections, reduced motion and resumed pages.
function shot(id, name, width, height, alt, description, keepTogether = false) {
 const path = 'assets/scenes/' + name + '-v18';
 const frame = {src:path+'.webp', small:path+'-640.webp', width, height, alt,
  focus:'50% 42%', frameGesture:true, keepTogether};
 return {id, frame, description};
}
const turtle = shot('turtle-hears','turtle-looks-up',1040,884,
 '자라가 토끼 쪽으로 목을 뻗고 있다.', '자라가 눈을 깜박이고 토끼 쪽으로 고개를 든다.');
const father = shot('father-rule','father-lowers',1040,884,
 '아버지가 두 손을 모은 채 눈길을 내렸다.', '아버지가 안채 쪽으로 시선을 돌린 뒤 눈을 감고 고개를 숙인다.');
const listening = shot('mother-listens','mother-inclines',1020,900,
 '어머니가 갠 옷 위에 두 손을 놓고 길동 쪽으로 고개를 기울였다.', '어머니가 옷 위에 손을 멈추고 길동 쪽으로 고개를 기울인다.');
const waiting = shot('mother-waits','wick-mother',1040,884,
 '어머니가 등잔 심지를 들여다보고 있다.', '어머니가 등잔에 눈을 둔 채 심지를 다듬는다.');
const swallow = shot('swallow-route','swallow-route',1280,720,
 '돌턱에 앉은 제비가 왕자를 올려다본다.', '제비가 지붕 쪽으로 몸을 기울여 날개를 살짝 폈다가 다시 왕자를 올려다본다.', true);
const space = shot('make-room','welcome-changnam',1040,884,
 '운동장에서 친구가 옆으로 비켜서서 창남이와 눈을 맞춘다.', '친구가 손을 내밀며 옆으로 비켜서고 창남이와 눈을 맞춘다.', true);
const report = shot('minister','minister-news',1108,828,
 '행렬의 그늘 아래 신하가 임금에게 몸을 기울였다.', '신하가 길가를 흘끗 보고 임금에게 몸을 기울여 말한다.');

const shoreStartle = shot('shore-startle','shore-startle',1108,828,
 '바닷물이 발에 닿은 자라가 토끼 쪽으로 목을 길게 뻗었다.', '파도가 밀려오자 자라가 눈을 깜박이고 토끼 쪽으로 목을 쭉 뻗는다.', true);
const fatherConcern = shot('father-concern','father-concern',1108,828,
 '아버지가 미간을 좁히고 길동 쪽으로 몸을 기울였다.', '아버지가 눈을 떴다가 입을 살짝 벌리고 길동 쪽으로 몸을 기울인다.');
const springGuest = shot('spring-guest','spring-guest',1108,828,
 '봄볕이 드는 돌턱에 돌아온 제비가 왕자를 올려다본다.', '돌턱에 앉은 제비가 날개를 한 번 폈다 접고 왕자를 올려다본다.', true);
const schoolWait = shot('school-wait','school-wait',1108,828,
 '운동장에 선 창남이 고개를 들어 선생님을 바라본다.', '잠시 눈을 감았던 창남이 고개를 조금 들고 선생님을 바라본다.');
const loomProtest = shot('loom-protest','loom-protest',1108,828,
 '한 직공은 빈 베틀 위로 손을 내밀고, 다른 직공은 그 손을 내려다본다.', '나이 든 직공이 빈 베틀 위로 손을 내밀자 다른 직공이 그쪽을 내려다본다.', true);

export function settledReaction(view, event) {
 if (view.edition !== echoEdition || !event || event.private) return;
 const {episode, seat, node} = view;
 const {node:from, action} = event;
 const previous = view.events.at(-2);
 const own = previous?.actor===seat && previous.id+1===event.id ? previous : undefined;
 switch (episode) {
  case 'palace-draft-v4':
   if (seat===0 && node==='last' && from==='plea' && action==='plead' &&
       own?.node==='shore' && own.action==='reveal' && !own.private) return shoreStartle;
   if (seat===0 && from==='relay' && action==='question' && node==='clarify') return turtle;
   break;
  case 'honggildong-v3':
   if (seat!==0) return;
   if (from==='father' && action==='explain-fear' && node==='gildong-rule-answer') return fatherConcern;
   if (from==='father' && action==='rule' && node==='reply') return father;
   if (node==='gildong-mother-answer') {
    // A spoken version of the courtyard exchange uses ask-spoken.
    if (from==='mother-heard' && ['ask-rule','ask-spoken','ask-fear','ask-sorry','ask-wish'].includes(action)) return listening;
    if (from==='mother-quiet' && action==='wait') return waiting;
   }
   break;
  case 'happy-prince-v1':
   // The bird's arrival is public. Only the prince can remember what he meant to ask.
   if (seat===0 && node==='spring-meeting' && from==='spring-choice' && action==='return' &&
       own?.node==='winter-memory' && own.action==='hear-journey') return springGuest;
   if (seat===0 && from==='travel' && action==='tell' && node==='ruby-again') return swallow;
   break;
  case 'everlasting-shirt-v1':
   if (seat===1 && node==='last' && from==='teacher-rethink' && action==='hear') return schoolWait;
   if (from==='teacher-entrusted' && action==='pass' && node==='tomorrow') return space;
   break;
  case 'emperor-clothes-v1':
   if (seat===0 && node==='exposed-weavers' && from==='truth-response' && action==='confirm') return loomProtest;
   // In solo mode the king can answer in the same update as the report.
   if (from==='public' && action==='to-king' &&
      (node==='king-rumor' || (seat===0 && node==='minister-public'))) return report;
 }
}

function gesture(view,event) {
 const {node,action} = event;
 const echoes = view.edition === echoEdition;
 switch (view.episode) {
  case 'palace-draft-v4':
   if (echoes && node==='evidence-report') {
    if (action==='both') return 'report';
    if (action==='quote') return 'king';
   }
   if (echoes && node==='shore' && action==='hear') return 'listen-still';
   if (node==='turtle-condition' || node==='turtle-resolve') {
    if ((action==='scope'||action==='mission') && view.node==='shore-positions') return action;
    if (action==='hold' && ['court-presses','turtle-resolve'].includes(view.node)) return 'hold';
   }
   if (node==='shore' && action==='whisper') return 'shore';
   if (node==='shore' && action==='silent') return 'grass';
   break;
  case 'honggildong-v3':
   if (echoes && view.seat===0 && node==='reply' && action==='reason') return 'speak';
   if (echoes && view.seat===0 && node==='farewell' && action==='worry') return 'gate';
   if (node==='father' && action==='listen') return 'listen';
   break;
  case 'everlasting-shirt-v1':
   if (echoes && node==='shoes' && action==='greet') return 'greet';
   if (node==='explain' && action==='shoes') return 'shoe';
   break;
  case 'emperor-clothes-v1':
   if (echoes && node==='inspection' && action==='check' && view.node==='inspection-check') return 'inspect';
   if (inspections.includes(node) && action==='inspect' && view.node==='inspection') return 'loom';
   break;
  case 'happy-prince-v1':
   // Do not show the writer's roof to the statue, or a visual view after losing sight.
   if (view.seat === 0 && (view.events.some(e=>e.node==='last-answer' && e.action==='deliver') ||
       (['eye-answer','eye-final'].includes(node) && action==='deliver'))) return;
   if (echoes && view.seat===1 && node==='eye-final' && action==='deliver' && view.node==='writer-look') return 'writer';
   if (view.seat===1 && ['last-answer','last-next-answer'].includes(node) && action==='deliver' && view.node==='match-look') return 'match';
   const fork=dialogueScene(view.episode,view.edition);
   const act=fork?.node === node && fork.lines.some(line=>line.id===action) ? fork.action : action;
   const video=reactionVideos[view.episode+'/'+node+'/'+act];
   return video && princeClips[video.id];
 }
}

export function choiceClip(before,view,solo) {
 if (!before || !view || !hasResponsiveScenes(view.edition) || before.edition!==view.edition ||
     before.episode!==view.episode || before.seat!==view.seat || before.world!==view.world ||
     view.revision<=before.revision || view.node==='end') return null;
 const latest=view.events.at(-1);
 if (!latest || latest.id!==view.revision || latest.private) return null;
 // At most one visible partner response may be batched with a solo choice.
 const diff=view.revision-before.revision;
 if (diff>1 && (!solo || diff!==2)) return null;
 for(const e of view.events.slice(-diff).reverse()) {
  if (e.id<=before.revision || e.private || (e!==latest && e.actor!==view.seat)) continue;
  const shot=settledReaction(view,e);
  const id=shot?.id ?? gesture(view,e);
  if (id) return { id, src:'assets/reactions/cue-'+id+'.mp4', description:shot?.description ?? descriptions[id],
   frame:shot?.frame, revision:view.revision };
 }
 return null;
}
