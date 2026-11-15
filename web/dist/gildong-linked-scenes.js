const origin = (kind, location, note) => ({kind, scene:'다른 날 어머니에게 떠날 뜻을 전하는 길동',location,note});
const adapted = origin('adapted','30장 경판본 · 보관 전사본1104–1116행','다른 날의 원작 대면을 짧게 옮겨 이 선택의 반응으로 놓았어요.');
const made = origin('new','30장 경판본 · 보관 전사본1104–1116행','원작 어머니의 말과 처지를 바탕으로, 실제로 전한 말의 범위에서 만든 가상 대답이에요. 원작 대사는 아니에요.');
const say=(text,o=made)=>({speaker:'mother',text,origin:o});
const n=text=>({kind:'narration',text}),s=(speaker,text)=>({kind:'speech',speaker,text});
const reading=value=>({...value,reading:value.pages.flat().map(b=>b.speaker?`${b.speaker}: “${b.text}”`:b.text).join('\n\n')});

export function createGildongLinkedScenes(previous, motherReading) {
 const work=structuredClone(previous);
 work.version='gildong-linked-scenes-v1';
 work.title='부르고 싶은 말, 떠나려는 마음';
 work.sourceExplanation='달밤의 대화와 다른 날 어머니를 만나는 장면을 체험해요. 뒤의 원작 사건은 내 선택의 결과와 구별해 읽어요.';
 // Keep the two encounters on their original days; the previous edition remains separately resumable.
 const endNight = {id:'gd-end-night',gist:'오늘은 물러나기',label:'오늘은 물러나 생각하기',speech:'오늘은 이만 물러가겠습니다.',reply:{speaker:'father',text:'들어가 쉬어라. 오늘 밤 이야기는 여기서 멈추자.',origin:{kind:'new',scene:'달밤 아버지와 길동',location:'30장 경판본1094–1102행',note:'달밤의 꾸중과 물러남을 바탕으로 만든 가상 대답이에요.'}},next:'unspoken'};
 work.nodes.answer.choices=work.nodes.answer.choices.map(c=>c.id==='g-mother'?{...endNight,id:'gd-end-early'}:c);
 work.nodes.pause.choices=work.nodes.pause.choices.filter(c=>c.id!=='g-mother-later');
 work.readings[0].actions=work.readings[0].actions.map(id=>id==='g-mother'?'gd-end-early':id).filter(id=>id!=='g-mother-later');
 if(work.readings[0].momentPriority)work.readings[0].momentPriority=work.readings[0].momentPriority.map(id=>id==='g-mother'?'gd-end-early':id).filter(id=>id!=='g-mother-later');
 work.readings[0].actions.push('gd-end-early');
 work.readings[0].momentPriority?.push('gd-end-early');
 delete work.nodes.mother;
 const oldEnds=new Set(Object.keys(work.endings));
 for(const node of Object.values(work.nodes))for(const choice of node.choices){
  if(oldEnds.has(choice.next))choice.next='leaving-day';
 }
 const image={src:'assets/scenes/gildong-mother-pov-v1.webp',width:1672,height:941,alt:'방에서 내 말을 듣는 어머니'};
 work.nodes['leaving-day']={sceneChangeAfterReply:true,recallFirstSpeech:true,title:'다른 날, 어머니 방을 찾아왔다.',location:'다른 날 · 어머니 방',image,
  observation:'그날 밤 방으로 돌아왔다. 천대받는 처지가 서러워 밤이면 잠을 이루기 어렵다. 다른 날, 어머니 방을 찾아왔다.',
  question:'어머니께 어떤 말을 꺼낼까?',choices:[
   {id:'gd-leave',gist:'집을 떠날 뜻을 전하기',label:'천대받는 집을 떠나고 싶다고 하기',speech:'천대받으며 지내는 일을 견디기 어렵습니다. 어머니 곁을 떠나려 합니다.',sets:{departureTold:true},reply:say('그런 처지에 놓인 이가 너뿐이더냐. 어찌 그런 마음을 먹어 어미의 마음을 태우느냐.',adapted),next:'leaving-answer'},
   {id:'gd-ask',gist:'떠나려는 마음과 어머니의 걱정 묻기',label:'떠나려는 마음을 전하고 어머니의 걱정을 묻기',speech:'이 집 밖에서 길을 찾고 싶습니다. 제가 떠나려 하니 어머니께서는 무엇이 가장 걱정되십니까?',sets:{departureTold:true},reply:say('떠나겠다니, 어찌 그런 마음을 먹었느냐. 그 말을 듣는 어미의 마음은 생각해 보았느냐.'),next:'leaving-answer'},
   {id:'gd-pause',gist:'떠날 뜻을 아직 말하지 않기',label:'오늘은 떠날 뜻을 말하지 않기',speech:'앞으로 어떻게 지낼지 아직 생각하고 있습니다. 오늘은 더 생각해 보겠습니다.',reply:say('생각할 일이 있느냐. 이리 앉아 보아라.'),next:'left-unsaid'},
  ]};
 work.nodes['leaving-answer']={title:'어머니의 말을 듣고 다시 말한다.',location:'다른 날 · 어머니 방',image,
  observation:'어머니가 내 말을 듣고 되묻는다. 나는 곁에 앉아 있다.',question:'어머니의 말에 어떻게 답할까?',choices:[
   {id:'gd-hope',gist:'떠나려는 뜻과 바람 전하기',label:'떠나려는 뜻을 다시 전하기',speech:'천대를 받으며 지내는 것이 서럽습니다. 이곳을 떠나려 합니다. 어머니께서도 몸을 돌보아 주십시오.',reply:say('떠나겠다는 네 말을 듣고 어미는 슬프구나.'),next:'hope-and-worry'},
   {id:'gd-uncertain',gist:'아직 정하지 못한 것도 밝히기',label:'어디로 갈지는 아직 정하지 못했다고 하기',speech:'떠나고 싶은 마음은 있지만 어디에서 어떻게 지낼지는 아직 정하지 못했습니다.',reply:say('정하지도 못하고 떠나려 하느냐. 그 말을 들으니 걱정이 더 앞서는구나.'),next:'uncertain-road'},
   {id:'gd-stay-today',gist:'오늘은 곁에 머물기',label:'오늘은 어머니 곁에 머물겠다고 하기',speech:'어머니의 걱정을 들었습니다. 오늘은 곁에 있으면서 더 생각하겠습니다.',reply:say('그래, 오늘은 여기 함께 있자. 생각한 것이 있으면 들려다오.'),next:'stay-today'},
  ]};
 work.endings={
  'left-unsaid':{title:'말하지 않은 뜻이 남는다.',text:'떠날 뜻을 말하지 않은 채 어머니 곁에 앉았다. 원작의 길동은 무엇을 전했을까?'},
  'hope-and-worry':{title:'내 바람과 어머니의 슬픔',text:'떠나려는 뜻을 다시 전했고, 어머니는 슬프다고 말했다. 나는 그 말을 듣고 있다.'},
  'uncertain-road':{title:'정하지 못한 길을 말한 뒤',text:'갈 곳을 정하지 못했다고 말했다. 어머니는 내 앞에서 걱정을 드러냈다.'},
  'stay-today':{title:'오늘 곁에 남기로 했다.',text:'오늘은 어머니 곁에 머물겠다고 말했다. 어머니는 함께 있자고 답했다.'},
 };
 const actions=['gd-leave','gd-ask','gd-pause','gd-hope','gd-uncertain','gd-stay-today'];
 const leaving={...structuredClone(motherReading),id:'gildong-leaving-day',passage:'gildong-leaving-day',actions,momentPriority:['gd-hope','gd-uncertain','gd-stay-today','gd-leave','gd-ask','gd-pause'],
  question:'달밤 아버지와 다른 날 어머니가 모두 너뿐이 아니라고 해요. 두 말은 길동에게 어떻게 다르게 들렸을까요?'};
 leaving.pages=structuredClone(leaving.pages);
 leaving.pages=leaving.pages.map(page=>page.map(beat=>beat.text==='길동은 떠나려는 뜻을 더 말했고, 어머니도 슬퍼했다.'
  ? n('길동은 옛날 길산이라는 사람을 본받아 세상을 벗어나려 한다고 했다. 또 아버지의 첩 초란이 자기와 어머니를 원수처럼 여겨 큰 화를 당할까 두렵다고 했다. 어머니도 슬퍼했다.') : beat));
 leaving.help='원작의 “마음을 태우느냐”라는 표현에서 느낀 것과, 내가 어머니께 들은 대답을 나누어 읽어 보세요.';
 leaving.location+='; 1114–1118행 길산·초란 설명과 어머니 반응 제작진 요약';
 leaving.reading=leaving.pages.flat().map(b=>b.speaker?`${b.speaker}: ${b.text}`:b.text).join('\n\n');
 const farewell=reading({id:'gildong-permission-parting',passage:'gildong-permission-parting',title:'아버지와 어머니에게 하직하는 길동',readingLabel:'제작진 현대어 옮김·중간 사건 요약',
  time:'체험보다 뒤 · 원작의 이별',location:'30장 경판본 · 보관 전사본1118–1240행 중 위협 사건 요약,1212–1238행 대사 발췌',
  context:'앞서 고른 말의 결과가 아니에요. 원작에서는 집안에서 길동을 해치려는 일이 벌어져요. 길동이 그 위기를 벗어난 뒤, 아버지를 찾아가 하직하는 대목이에요.',
  pages:[
   [s('길동','집안에 소인을 죽이려 한 사람이 있어 겨우 목숨을 보전했습니다. 이제 곁에서 모실 길이 없어 하직을 고합니다.'),n('아버지는 눈물 흘리는 길동을 보고 가엾게 여겨 달랬다.'),s('아버지','네가 품은 한을 짐작하니, 오늘부터 아버지를 아버지라, 형을 형이라 부르는 것을 허락한다.'),s('길동','소자가 품은 한을 아버지께서 풀어 주셨으니 죽어도 한이 없습니다. 아버지께서는 오래도록 건강히 지내십시오.'),n('길동이 절하고 하직하자, 아버지는 붙잡지 못하고 무사하기만을 당부했다.')],
   [n('길동은 다시 어머니를 찾아가 이별을 알렸다. 어머니는 아들의 손을 잡고 울며 말했다.'),s('어머니','어디로 가려느냐. 한집에 있어도 늘 네가 그리웠는데, 이제 정처 없이 보내고 어찌 지내겠느냐. 빨리 돌아와 다시 만나기를 바란다.'),n('길동은 절하고 집을 나섰다.')],
  ],comparePage:0,actions:[],question:'달밤에는 소인이라던 길동이 이제 소자라고 말해요. 부르는 말의 변화는 어떻게 들리나요?',
  help:'소인은 자신을 낮춰 부르는 말, 소자는 부모에게 아들이 자신을 이르는 말이에요. 길동의 말과 아버지의 대답을 함께 읽어요.'});
 work.readings=[work.readings[0],leaving,farewell];
 return work;
}

export function createGildongLinkedScenesV2(previous) {
 const work=structuredClone(previous);
 work.version='gildong-linked-scenes-v2';
 const farewell=work.readings.find(r=>r.id==='gildong-permission-parting');
 const [father,mother]=farewell.pages;
 farewell.pages=[father.slice(0,3),father.slice(3),mother];
 farewell.comparePage=1;
 return work;
}
