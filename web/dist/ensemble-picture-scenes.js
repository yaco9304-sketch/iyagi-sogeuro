import { echoEdition, hasPictureScenes } from './ensemble-picture-editions.js';
import { classroomDialogueWorks } from './ensemble-content-v13.js';

// Only copy the turns this edition edits. Published rooms replay their original manuscript.
export const pictureWorks = Object.fromEntries(Object.entries(classroomDialogueWorks)
 .map(([episode, book]) => [episode, {...book, nodes: {...book.nodes}}]));

function edit(book, id) {
 const node = structuredClone(book.nodes[id]);
 book.nodes[id] = node;
 return node;
}

function move(id, label, next, set = {}, when) {
 return {id, label, next, set, ...(when ? {when} : {})};
}

function turn(scene, actor, title, text, choices, fallback, after = {}) {
 return {scene, actor, title, text, choices, partner: {fallback, after}};
}

const point = (action, label, x, y) => ({action, label, x, y});
const picture = (art, prompt, question, ...points) => ({art, prompt, question, points});
function showAfter(node, ...entries) {
 node.variants = [...entries.map(([when, text]) => ({when, text})), ...(node.variants || [])];
}

const prince = pictureWorks['happy-prince-v1'];
const bedroom = edit(prince, 'ruby-observe');
// The table/window choice happens on arrival, before anyone knows whether the mother wakes.
const bedside = prince.nodes['ruby-bedside'] = structuredClone(bedroom);
bedside.title = '아이의 침대 곁에서';
bedside.text = '루비가 어머니의 골무 곁에 놓였다. 어머니는 눈을 뜨지 않으셨다. 침대에서 아이가 이마를 찡그리며 이불을 걷어찬다. 나는 작은 두 날개를 펼쳤다.';
bedside.plate = 'ruby-room';
bedroom.text = '나는 루비를 물고 작은 방의 창턱에 앉았다. 아이가 뒤척이고 어머니는 바느질하다 잠드셨다. 골무 곁에 루비를 살며시 놓을까? 창틀을 두드려 어머니 손에 건네 드릴까?';
bedroom.picture = picture('seamstress-arrival', '루비를 물고 도착했어요. 그림에서 제비가 다가갈 곳을 눌러 보세요.','제비가 방에서 가장 먼저 할 일은 무엇인가요?',
 point('thimble','골무 옆',66,81), point('sill','창틀 두드리기',27,32));
bedroom.choices.push(
 move('thimble','루비를 골무 곁에 살며시 놓기','ruby-bedside',{rubyPlace:'thimble'}),
 move('sill','창틀을 두드려 어머니에게 직접 건네기','ruby-mother-message',{rubyPlace:'hand'}));
bedroom.partner.fallback = 'thimble';
prince.nodes['ruby-mother-message'] = {
 ...turn(0,1,'창가에서 들은 말','톡, 톡. 어머니가 고개를 들고 손을 내미셨다. 나는 그 손바닥에 루비를 놓았다. “얘야, 이걸 누가 보냈니?” 왕자님은 여기서 어머니 목소리를 들을 수 없다. 돌아가서 무엇을 전할까?',[
  move('relay','“이걸 누가 보냈니?”라는 물음을 왕자에게 전하기','ruby-prince-message',{rubyMessage:'mother',reportedRuby:true}),
  move('brief','어머니 손에 루비를 건넸다고만 알리기','ruby-next-plan',{rubyMessage:'receipt',reportedDelivery:true}),
 ],'relay'), plate:'seamstress-at-work'
};
const report = edit(prince,'ruby-report');
report.choices.push(move('child-word','아이가 “시원하다. 열이 내리나 봐.”라고 한 말 전하기','ruby-prince-message',{rubyMessage:'child',reportedRuby:true},{fanned:true}));
report.partner.after['ruby-bedside/fan'] = 'child-word';
showAfter(report,[{fanned:true},'날개를 펄럭이자 아이는 “시원하다. 열이 내리나 봐.” 하고 눈을 감았다. 나는 왕자님 발치로 돌아왔다. 내가 들은 아이의 말을 왕자님에게도 들려드릴까?']);
prince.nodes['ruby-prince-message'] = {
 ...turn(0,0,'제비가 가져온 목소리','제비가 방금 돌아와 창가의 소식을 들려주었다.',[
  move('send-name','왕자가 보냈다고 어머니에게 전해 달라고 부탁하기','ruby-next-plan',{rubyAnswer:'name'},{rubyMessage:'mother'}),
  move('ask-child','아이의 목소리를 한 번 더 들려 달라고 하기','ruby-next-plan',{rubyAnswer:'child'},{rubyMessage:'child'}),
  move('send-thanks','소식을 가져다준 제비에게 고맙다고 말하기','ruby-next-plan',{rubyAnswer:'thanks'})
 ],'send-thanks',{'ruby-mother-message/relay':'send-name','ruby-report/child-word':'ask-child'}),
 variants:[{when:{rubyMessage:'mother'},text:'제비가 어머니의 작은 목소리를 흉내 냈다. “이걸 누가 보냈니?” 높은 기둥 위의 나에게까지 그 물음이 닿았다. 이제 내가 제비에게 답을 맡길 차례다.'},
 {when:{rubyMessage:'child'},text:'제비가 아이의 말을 그대로 들려준다. “시원하다. 열이 내리나 봐.” 여기서는 볼 수 없던 아이의 얼굴이 눈앞에 떠오른다. 나는 제비를 조금 더 가까이 불렀다.'}],
 plate:'ruby-returned'
};
showAfter(edit(prince,'ruby-next-plan'),
 [{rubyAnswer:'name'},'왕자님은 내게 누가 루비를 보냈는지 알려 드려도 좋다고 하셨다. 창가에 다시 들러 그 답을 전하자 어머니가 높은 기둥을 바라보셨다. 지붕 너머로 날이 밝기 시작한다. 이제 나는 어디로 갈까?'],
 [{rubyAnswer:'child'},'왕자님이 아이의 말을 한 번만 더 들려 달라고 하셨다. 나는 그 작은 목소리를 따라 했다. 왕자님의 얼굴이 조금 풀렸다. 날이 밝으면 나는 어디로 갈까?'],
 [{rubyMessage:'receipt'},'어머니가 루비를 받으셨다고 전했다. 왕자님은 그 손에 루비가 무사히 닿았다는 것만 아신다. 높은 기둥 곁으로 아침 바람이 불어온다. 나는 어디로 갈까?']);

const gildong = pictureWorks['honggildong-v3'];
const fatherTopics = {
 father:{listen:'wish', rule:'rule', comfort:'sorry', 'explain-fear':'fear'},
 'father-listening':{heard:'wish',limit:'rule',fear:'fear'},
 'father-reason':{fear:'fear',custom:'rule'}
};
for (const [id, topics] of Object.entries(fatherTopics)) {
 for (const choice of edit(gildong,id).choices) choice.set = {...choice.set, fatherWord:topics[choice.id]};
}
const mother = edit(gildong,'mother');
mother.picture = picture('gildong-mother-listens','어머니가 곁을 내주셨어요. 아버지에게 들은 말을 어떻게 할까요?','뜰에서 나눈 말을 어머니께 들려드릴까요?',
 point('relay-father','어머니께 들려드리기',63,48), point('keep-word','조용히 곁에 앉기',24,78));
mother.choices.push(move('relay-father','뜰에서 아버지께 들은 말씀을 어머니께 전하기','mother-heard',{gildongRelay:'spoken'}),
 move('keep-word','아버지 말씀은 간직하고 어머니 곁에 앉기','mother-quiet',{gildongRelay:'kept'}));
const topics = [
 ['rule','아버지가 집안 법도 때문에 호칭을 허락하기 어렵다고 하신 일','“법도라는 말을 들었을 때, 너는 뭐라고 답하고 싶었니?”'],
 ['fear','아버지가 길동을 염려한다고 하신 일','“아버지가 염려하신다는 말을 듣고 네 마음은 어땠느냐?”'],
 ['sorry','아버지가 미안하다고 하신 일','“아버지가 미안하다고 하셨구나. 너는 그때 무슨 말을 삼켰니?”'],
 ['wish','아버지가 길동의 바람을 더 듣겠다고 하신 일','“아버지가 네 말을 더 듣고 싶어 하셨구나. 네 바람을 내게도 들려주겠니?”']
];
gildong.nodes['mother-heard'] = {
 ...turn(1,1,'길동이 전한 아버지 말씀','길동이 뜰에서 들은 이야기를 내게 전한다. 아이가 들려준 말에서부터 물어보고 싶다.',[
  ...topics.map(([key,,reply])=>move('ask-'+key,reply,'gildong-mother-answer',{motherAsked:'father'},{fatherWord:key})),
  move('ask-spoken','“그 말씀을 너는 어떻게 들었니?” 하고 길동에게 묻기','gildong-mother-answer',{motherAsked:'meaning'},{fatherWord:'spoken'}),
  move('hear','그 말을 들은 길동의 마음부터 묻기','gildong-mother-answer',{motherAsked:'father'})
 ],'hear',Object.fromEntries(Object.entries(fatherTopics).flatMap(([id,words])=>Object.entries(words).map(([act,key])=>[id+'/'+act,'ask-'+key])))),
 variants:topics.map(([key,message])=>({when:{fatherWord:key},text:'길동이 '+message+'을 내게 들려주었다. 나는 하던 일을 멈추고 아이 쪽으로 몸을 돌렸다. 어떤 말부터 묻는 게 좋을까?'})),
 plate:'mother'
};
gildong.nodes['mother-quiet'] = {...turn(1,1,'말없이 앉은 길동','길동이 조용히 내 곁에 앉았다. 뜰에서 무슨 말이 오갔는지 내게는 들려주지 않았다. 나는 아이가 자기 이야기를 꺼낼 자리를 내어 준다.',[
 move('wait','길동이 입을 열 때까지 등잔 심지를 다듬기','gildong-mother-answer',{motherAsked:'wait'}),
 move('ask','지금 가장 하고 싶은 일을 조심스럽게 묻기','gildong-mother-answer',{motherAsked:'wish'})
 ],'wait'),plate:'gildong-mother'};
showAfter(edit(gildong,'gildong-mother-answer'),
 [{motherAsked:'meaning'},'“그 말씀을 너는 어떻게 들었니?” 어머니는 내가 들려드린 말의 뜻을 넘겨짚지 않고 내게 물으신다. 나는 그때 어떤 마음이었는지 떠올렸다.'],
 [{motherAsked:'father'},'어머니는 내가 옮긴 말을 가만히 듣고, 그 말을 들은 나는 어땠느냐고 물으셨다. 아버지 이야기를 더 할 수도, 이제 내 앞날 이야기를 할 수도 있다.'],
 [{motherAsked:'wait'},'어머니가 등잔 심지를 다듬으신다. 묻지 않고 내 옆에 앉아 계신다. 뜰에서 있었던 일을 말하지 않아도 된다. 이제 내 이야기를 꺼내 볼까?'],
 [{motherAsked:'wish'},'어머니는 내가 무엇을 하고 싶은지 물으셨다. 아버지와 주고받은 말은 내 마음속에 그대로 있다. 지금 어떤 대답을 할까?']);

const shirt = pictureWorks['everlasting-shirt-v1'];
const recess = edit(shirt,'today');
recess.picture = picture('shirt-quiet-talk','줄로 돌아가기 전이에요. 창남이가 선생님에게 어떤 말을 맡길까요?','친구들에게도 들려주고 싶은 말이 있나요?',
 point('invite-line','친구들에게 전해 주세요',72,50), point('keep-between','둘만의 말로 두기',32,69));
recess.choices.push(move('invite-line','“나도 같이 체조하고 싶어.” 이 말만 친구들에게 전해 달라고 부탁하기','teacher-entrusted',{classMessage:'invitation'}),
 move('keep-between','내 이야기는 둘만 간직하고 싶다고 말하기','teacher-entrusted',{classMessage:'private'}));
shirt.nodes['teacher-entrusted'] = {
 ...turn(1,1,'창남이가 맡긴 말','창남이가 다시 친구들 쪽을 바라본다.',[
  move('pass','“창남이도 너희와 같이 체조하고 싶대.” 하고 그 말만 건네기','tomorrow',{classHeard:'invitation'},{classMessage:'invitation'}),
  move('between','고개를 끄덕이고 다른 아이들에게는 말하지 않기','tomorrow',{classHeard:'quiet'})
 ],'between',{'today/invite-line':'pass','today/keep-between':'between'}),
 variants:[{when:{classMessage:'invitation'},text:'“나도 같이 체조하고 싶어.” 창남이는 이 말만 친구들에게 전해 달란다. 신발이나 옷에 얽힌 다른 이야기는 내 몫이 아니다. 줄에 먼저 가 있는 아이들이 이쪽을 바라본다.'},
 {when:{classMessage:'private'},text:'창남이는 우리 둘 사이에만 두고 싶다고 했다. 돌아서는 아이에게 고개를 끄덕인다. 다른 아이들이 이쪽을 바라본다.'}],
 plate:'teacher-changnam-pov-v2'
};
showAfter(edit(shirt,'tomorrow'),
 [{classHeard:'invitation'},'다음 체조 시간, 한 아이가 팔 하나만큼 옆으로 비켜 섰다. “창남아, 같이 하자! 여기 자리 있어.” 어제 내가 전한 것은 함께 체조하고 싶다는 말 한마디였다. 짚신을 신고 오는 창남이를 보며 나는 오늘 어떻게 말을 걸지 생각한다.'],
 [{classHeard:'quiet'},'다음 체조 시간이다. 아이들은 자기 자리에 서서 구령을 기다린다. 창남이와 나눈 말은 우리 사이에 그대로 있다. 저쪽에서 짚신을 신은 창남이가 걸어온다. 오늘은 어떻게 맞을까?']);

const emperor = pictureWorks['emperor-clothes-v1'];
const parade = edit(emperor,'public');
parade.picture = picture('procession','길가에서 “신하도 옷감을 봤대!”라는 말이 들려요. 먼저 누구에게 갈까요?','그 말을 듣고 누구에게 먼저 이야기할까요?',
 point('to-crowd','말을 옮긴 사람',23,53), point('to-king','행렬 속 임금',58,40));
parade.choices.push(move('to-crowd','소문을 옮긴 사람에게 내가 실제로 본 것을 말하기','street-listener',{reportTo:'crowd'}),
 move('to-king','임금 곁으로 가서 들리는 소문을 먼저 알리기','king-rumor',{reportTo:'king'}));
emperor.nodes['street-listener'] = {
 ...turn(2,0,'다시 전해지는 말','“이분도 봤대!” 옆 사람에게 말하던 이가 내 소매를 잡았다. 나는 내 눈에는 옷감이 보이지 않았다고 말했다. 그 사람이 몸을 돌린다. “잠깐! 신하도 옷감을 보지 못했대.” 이제 저 소리가 어디까지 갈까?',[
  move('follow','달라진 말이 행렬까지 가는지 곁에서 듣기','last',{streetEcho:'corrected'}),
  move('tell-king','임금에게 가서 거리에서 말이 바뀐 까닭을 알리기','king-rumor',{streetEcho:'corrected'})
 ],'follow'),plate:'emperor-listening'
};
emperor.nodes['king-rumor'] = {
 ...turn(2,1,'행렬 곁에서 온 신하','신하가 내 옆으로 바짝 다가왔다. 신하도 옷감을 보았다는 말이 거리에 돈다고 한다. 저 사람들은 나와 신하의 대화를 들을 수 없다. 내가 지금 누구 말을 먼저 들어 볼까?',[
  move('source','신하에게 자기 눈으로 본 것을 묻기','minister-public',{kingAskedSource:true}),
  move('street','걸음을 늦추고 길가 사람의 말을 듣기','last',{kingListenedStreet:true})
 ],'source'),
 variants:[{when:{streetEcho:'corrected'},text:'신하가 다가와 거리 사람들이 방금 어떻게 말을 고쳐 전했는지 알려 주었다. 길가에서도 신하가 옷감을 보지 못했다는 소리가 들린다. 신하에게 직접 물을까, 사람들의 소리를 더 들을까?'}],
 plate:'king'
};
showAfter(edit(emperor,'last'),
 [{streetEcho:'corrected'},'아이의 목소리에 또 다른 사람의 말이 겹쳤다. “신하도 보지 못했대.” 행렬 옆에서 전해 오는 말이 달라졌다. 걸음을 멈추고 답할까, 그대로 갈까?'],
 [{kingListenedStreet:true},'나는 걸음을 늦췄다. 길 양쪽에서 신하도 보았다는 속삭임과 아이의 맑은 목소리가 한꺼번에 들린다. 내 다음 걸음을 모두 지켜보고 있다.']);
const exposed = edit(emperor,'exposed-weavers');
exposed.picture = picture('emperor-weavers','행진을 하기 전에 빈 베틀이 드러났어요. 임금에게 무엇부터 청할까요?','빈 베틀을 본 뒤 무엇부터 할까요?',
 point('recover','금과 비단을 되찾기',32,68),point('tell-town','궁 밖에 알리기',71,44));
showAfter(emperor.nodes['street-listener'],[{heardPattern:true},'“신하도 무늬를 보셨다지요?” 나는 그 사람에게 직공의 무늬 설명을 들었지만 직접 본 옷감은 없다고 말했다. 그가 옆으로 몸을 돌려 외친다. “무늬는 직공이 한 말이래. 신하가 본 게 아니었어!” 몇 걸음 밖에서도 새 말이 들린다.']);
parade.partner.fallback = 'to-crowd';
parade.partner.after['report/praise'] = 'to-king';
parade.partner.after['king-deadline/march'] = 'to-king';
mother.partner.fallback = 'relay-father';
recess.partner = {fallback:'invite-line',after:{'teacher/defer':'keep-between','teacher-private/time':'keep-between','teacher-private/keep-jacket':'keep-between'}};
for (const [id,words] of Object.entries(fatherTopics)) {
 for (const choice of gildong.nodes[id].choices) if (words[choice.id]) choice.spokenSet = {fatherWord:'spoken'};
}
const departure = edit(prince,'departure-witness');
departure.picture = picture('prince-night-roofs','제비가 떠난 밤이에요. 높은 기둥에서 어디를 바라볼까요?','제비가 떠난 뒤 어디를 바라볼까요?',
 point('city','도시의 불빛',29,70),point('bird','남쪽 하늘',70,31));

const rabbit = pictureWorks['palace-draft-v4'];
const coastNeeds = {onLand:true,road:2};
const rabbitSpots = [point('rabbit-water','물가에 남기',76,39),point('rabbit-grass','풀숲으로 뛰기',22,25)];
const turtleSpots = [point('turtle-water','물가에서 기다리기',76,39),point('turtle-sand','뭍에 올라가기',28,84)];
const rabbitPrompt = '두 발이 땅에 닿았어요. 토끼가 설 자리를 눌러 보세요.';
const turtlePrompt = '토끼를 뭍까지 데려왔어요. 자라가 설 자리를 눌러 보세요.';
const rabbitMoves = [
 move('rabbit-water','물가에 남아 자라 쪽을 돌아보기','shore-turtle-position',{rabbitSpot:'water'}),
 move('rabbit-grass','풀숲 어귀까지 먼저 뛰어가기','shore-turtle-position',{rabbitSpot:'grass'})
];
const turtleMoves = [
 move('turtle-water','앞발을 물에 담근 채 기다리기','shore-rabbit-position',{turtleSpot:'water'}),
 move('turtle-sand','모래를 밟고 풀숲 쪽으로 올라가기','shore-rabbit-position',{turtleSpot:'sand'})
];
const rabbitPartner = {fallback:'rabbit-grass',after:{'turtle-condition/scope':'rabbit-water','turtle-resolve/scope':'rabbit-water'}};
const turtlePartner = {fallback:'turtle-water',after:{'turtle-condition/mission':'turtle-sand','turtle-resolve/mission':'turtle-sand'}};
for (const [id,node] of Object.entries(rabbit.nodes)) {
 if (node.choices.some(c=>c.next==='shore')) for (const c of edit(rabbit,id).choices) if (c.next==='shore') c.next='shore-positions';
}
// Either seat may place first. The second seat sees the same neutral shore.
rabbit.nodes['shore-positions'] = {
 ...turn(2,0,'처음 발을 디딘 물가','바닷물이 닿는 모래와 풀숲 사이에는 몇 걸음 거리가 있다. 서로 자리를 정하면 어디에서 마주 보게 될까?',[
  ...rabbitMoves.map(c=>({...c,actor:0})),...turtleMoves.map(c=>({...c,actor:1}))
 ],rabbitPartner.fallback,rabbitPartner.after),
 paired:true,private:true,requires:coastNeeds,
 picture:picture('shore',rabbitPrompt,'토끼는 어디에 설까요?',...rabbitSpots), partnerPicture:picture('shore',turtlePrompt,'자라는 어디에 설까요?',...turtleSpots)
};
function finishPlacement(choices, field, positions) {
 return choices.flatMap(c=>positions.map(value=>{
  const distant = (c.set.rabbitSpot === 'grass' && value === 'water') || (c.set.turtleSpot === 'water' && value === 'grass');
  return {...c,next:'shore',when:{[field]:value},set:{...c.set,shoreDistance:distant?'far':'near'}};
 }));
}
for (const [id,actor,choices,partner,scenePicture] of [
 ['shore-rabbit-position',0,finishPlacement(rabbitMoves,'turtleSpot',['water','sand']),rabbitPartner,picture('shore',rabbitPrompt,'토끼는 어디에 설까요?',...rabbitSpots)],
 ['shore-turtle-position',1,finishPlacement(turtleMoves,'rabbitSpot',['grass','water']),turtlePartner,picture('shore',turtlePrompt,'자라는 어디에 설까요?',...turtleSpots)]
]) {
 rabbit.nodes[id] = {...turn(2,actor,'처음 발을 디딘 물가','물가와 풀숲이 눈앞에 있다. 내가 설 자리를 정하면 둘이 어디에서 마주 보는지 드러난다.',choices,partner.fallback,partner.after),
  private:true,finishesPair:'shore-positions',requires:coastNeeds,picture:scenePicture};
}
const shore = edit(rabbit,'shore');
shore.choices.forEach(c=>{c.when={...c.when,shoreDistance:'near'};});
shore.choices.push(
 move('whisper','자라에게만 “나는 여기 남겠소.” 하고 속삭이기','shore-report',{shoreWords:'whisper'},{shoreDistance:'near'}),
 move('call','자라 쪽으로 “돌아가지 않겠소!” 하고 외치기','shore-report',{shoreWords:'called'}),
 move('silent','아무 말 없이 풀숲 안으로 들어가기','shore-report',{shoreWords:'silence'},{shoreDistance:'far'}));
shore.partner.fallback='call';
shore.partner.after['shore-positions/rabbit-water']='whisper';
shore.partner.after['shore-rabbit-position/rabbit-water']='whisper';
showAfter(shore,
 [{shoreDistance:'far'},'나는 풀숲 어귀, 자라는 저 아래 물가에 있다. 파도에 잔말이 묻힌다. 크게 한마디 외치면 들릴 거리다. 그대로 숲으로 들어갈까, 마지막 말을 남길까?'],
 [{rabbitSpot:'grass',turtleSpot:'sand'},'풀숲 어귀에서 멈춰 서니 자라도 뭍으로 올라와 있다. 바닷소리 너머로 자라의 숨소리가 들린다. 여기서는 다른 누구도 듣지 못할 만큼 작은 소리로 말할 수 있다.'],
 [{shoreDistance:'near'},'물가에서 돌아보니 자라가 가까이 있다. 파도가 발밑을 한 번 훑고 지나간다. 낮은 소리로 말을 건네도 자라에게 들리겠다.']);
rabbit.nodes['shore-report'] = {
 ...turn(2,1,'자라가 가져갈 소식','나는 바다 쪽으로 몸을 돌린다. 용왕께 무슨 소식을 가져갈까?',[
  move('heard-quiet','토끼가 여기 남겠다고 내게 속삭인 말 전하기','shore-part',{turtleNews:'quiet'},{shoreWords:'whisper'}),
  move('heard-call','토끼가 돌아가지 않겠다고 외친 말 전하기','shore-part',{turtleNews:'call'},{shoreWords:'called'}),
  move('saw','내 눈으로 본 토끼의 마지막 모습만 전하기','shore-part',{turtleNews:'sight'})
 ],'saw',{'shore/whisper':'heard-quiet','shore/call':'heard-call'}),
 variants:[{when:{shoreWords:'whisper'},text:'토끼가 내게만 “나는 여기 남겠소.” 하고 속삭였다. 용궁에 돌아가 그 한마디를 전할까, 뭍에서 본 일만 전할까?'},
 {when:{shoreWords:'called'},text:'파도 소리 너머로 “돌아가지 않겠소!” 하는 외침은 또렷이 들렸다. 그 말까지 용왕께 전할까?'},
 {when:{shoreWords:'silence'},text:'토끼의 귀가 풀숲 속으로 사라졌다. 토끼의 말은 하나도 들리지 않았다. 용왕이 무슨 말을 남겼느냐고 물으시면, 내가 본 것까지만 말씀드릴 수 있다.'}],
 plate:'t04'
};
rabbit.nodes['shore-part'] = {...turn(2,0,'물가에 남은 두 길','자라가 바다 쪽으로 돌아섰다. 풀잎이 바람에 흔들린다. 나는 이제 내 발로 갈 길을 정한다.',[
 move('look','자라가 물에 들어가는 모습까지 바라보기','end',{outcome:'토끼는 물가를 돌아보았다. 자라는 뭍에서 직접 보고 들은 것을 안고 용궁으로 향했다.'}),
 move('run','발밑의 흙을 차고 산길을 달리기','end',{outcome:'토끼는 산길로 달려갔다. 자라는 뭍에서 저마다 고른 길을 보고 용궁으로 돌아갔다.'})
 ],'run'),plate:'tokki-shore-separation-v1'};
const palace = edit(rabbit,'palace-kept');
palace.picture = picture('tokki-court-v1','토끼가 궁에 남았어요. 자라는 어디로 갈까요?','궁에 남은 토끼를 위해 자라는 어디로 갈까요?',
 point('plead-king','용왕 곁',64,43),point('go-alone','육지로 난 문',26,67));

// The ending can return to the original passage for the action the reader recalls.
function linkReading(node, actions, question) {
 node.readingQuestions = {...node.readingQuestions, ...Object.fromEntries(actions.map(action => [action, question]))};
}
linkReading(bedroom, ['thimble','sill'], '원작에서 제비는 루비를 어디에 놓았나요? 그 덕분에 누가 제비를 보았을까요?');
linkReading(prince.nodes['ruby-mother-message'], ['relay','brief'], '원작에서 왕자가 창가의 일을 알게 되는 건 누구의 말 덕분인가요?');
linkReading(report, ['child-word'], '원작에서 날갯짓을 느낀 아이는 뭐라고 하나요? 왕자에게 어떤 말을 옮기고 싶나요?');
linkReading(mother, ['relay-father','keep-word'], '원작에서 길동이 어머니에게 먼저 꺼낸 말은 무엇인가요? 내가 옮긴 말과 함께 떠올려 보세요.');
linkReading(recess, ['invite-line','keep-between'], '원작에서 창남이는 자기 옷 이야기를 언제 꺼내나요? 그때까지 친구들은 무엇을 알고 있었나요?');
linkReading(shirt.nodes['teacher-entrusted'], ['pass','between'], '원작에서 친구들이 창남이를 바라보는 눈길은 어느 말에서 달라지나요?');
linkReading(parade, ['to-crowd','to-king'], '원작에서 아이의 말은 어떻게 행렬 전체에 전해지나요? 내가 먼저 말을 건 사람도 떠올려 보세요.');
linkReading(emperor.nodes['street-listener'], ['follow','tell-king'], '원작 속 사람들은 누구의 말을 옆 사람에게 옮기나요? 내 장면과 어떤 점이 닮았나요?');
linkReading(emperor.nodes['king-rumor'], ['source','street'], '원작에서 임금은 거리 사람들의 말을 듣고도 어떻게 걷나요?');
linkReading(shore, ['whisper','call','silent'], '원작에서 뭍에 선 토끼는 자라에게 어떤 말을 남기나요? 내 토끼는 어디에 서 있었나요?');
linkReading(rabbit.nodes['shore-report'], ['heard-quiet','heard-call','saw'], '원작에서 자라가 뭍에서 직접 들은 말은 무엇인가요? 용왕에게 옮긴다면 어느 말까지 할 수 있을까요?');
linkReading(rabbit.nodes['shore-part'], ['look','run'], '원작에서 뭍에 닿은 토끼는 자라와 어떻게 헤어지나요? 내가 떠난 모습과 함께 보세요.');

// These turns keep the whole passage on the right page. The same controls move
// outside the illustration if a restored alternate has different sight lines.
function onPage(plates, question, ...points) {
 return {...picture(plates[0],question,question,...points), inStory:plates};
}
export const illustratedTurns = {
 'palace-draft-v4':{
  'evidence-report':onPage(['turtle-court-pov-v1'],'자라는 용왕께 어디까지 아뢸까요?',
   point('both','간은 못 봤다고 덧붙이기',34,69),point('quote','토끼 말만 아뢰기',75,32)),
  'shore-part':onPage(['turtle-water-v17','t04'],'산길로 뛸까요, 자라가 떠나는 모습을 더 볼까요?',
   point('look','자라 지켜보기',71,29),point('run','산길로 뛰기',25,62))
 },
 'honggildong-v3':{
  'shelter-choice':onPage(['gildong-annex','gildong-empty-courtyard-v1'],'오늘 밤 어디에서 지낼까요?',
   point('stay','방에 머물기',75,63),point('leave','집 떠나기',29,30)),
  granary:onPage(['gildong-north-gate'],'수레에 실은 곡식을 어디로 가져갈까요?',
   point('share','백성에게 나누기',31,40),point('keep','소굴로 옮기기',72,73))
 },
 'happy-prince-v1':{
  'ruby-bedside':onPage(['seamstress-table-pov-v6'],'아이 곁에서 제비는 무엇을 할까요?',
   point('fan','바람 보내기',73,65),point('watch','살펴보고 돌아가기',29,36)),
  'nile-memory':onPage(['prince-nile-v1','prince-nile-reeds'],'강가에서 만난 친구와 어느 길을 살필까요?',
   point('landmark','돌아갈 길 알려 주기',71,29),point('companions','같이 갈 길 찾기',30,72))
 },
 'everlasting-shirt-v1':{
  'teacher-entrusted':onPage(['teacher-changnam-pov-v2','s04','shirt-friend-v1'],'창남이가 부탁한 한마디를 친구들에게 전할까요?',
   point('pass','한마디 전하기',75,32),point('between','둘만 간직하기',29,67)),
  'classroom-practice':onPage(['shirt-exercise'],'어디에서 첫 동작을 할까요?',
   point('line','친구들 사이에서',71,25),point('place','내 자리에서',28,71))
 },
 'emperor-clothes-v1':{
  'loom-notes':onPage(['emperor-weavers','emperor-weavers-first-visit'],'빈 베틀 앞에서 무엇을 기억해 둘까요?',
   point('empty','빈 베틀만',34,69),point('both','직공의 말까지',74,43)),
  'king-rumor':onPage(['march-minister-v17'],'누구의 이야기를 먼저 들어 볼까요?',
   point('source','신하에게 묻기',76,73),point('street','거리의 말 듣기',24,33))
 }
};

export function pictureAt(view) {
 if (!hasPictureScenes(view.edition) || !view.myTurn) return null;
 const spread = view.edition === echoEdition && illustratedTurns[view.episode]?.[view.node];
 // When Changnam asks for privacy there is only one permitted action.
 if (spread && view.choices?.length === spread.points.length &&
     spread.points.every(p => view.choices.some(c => c.id === p.action))) {
  // illustratedTurns belongs to the saved manuscript. Additional artwork with
  // compatible touch positions is presentation data only.
  const extra = {
   'shore-part':['tokki-shore-v1'],
   granary:['grain-cart-v18'],
   'nile-memory':['nile-talk-v18','nile-drink-v18'],
   'king-rumor':['minister-news-v18'],
   'teacher-entrusted':['boy-to-line-v18'],
   'classroom-practice':['teacher-line-v18']
  }[view.node];
  if (!extra) return spread;
  const last = view.events?.at(-1);
  // On the invitation plate Changnam's open spot is beside the teacher's hand.
  const points = view.node==='classroom-practice' && last?.node==='last' && last.action==='revise'
    ? spread.points.map(p => p.action==='place' ? {...p,x:55,y:74} : p)
    : spread.points;
  return {...spread,points,inStory:[...spread.inStory,...extra]};
 }
 const node = pictureWorks[view.episode]?.nodes[view.node];
 // Keep presentation overrides out of the published manuscript used to resume classrooms.
 if (node === exposed && view.edition === echoEdition && view.events.at(-1)?.action === 'confirm') {
  return {...node.picture, controls:'below'};
 }
 if (node === mother || node === recess) return {...node.picture, art:picturePlate(view), controls:'below'};
 return (node?.paired && view.seat === 1 ? node.partnerPicture : node?.picture) ?? null;
}

function princeAtTheColumn(episode, node, seat) {
 return episode === 'happy-prince-v1' && seat === 0 && ['ruby-observe','ruby-bedside','ruby-mother-message','ruby-report'].includes(node);
}

export function picturePlate(view) {
 if (!hasPictureScenes(view.edition)) return null;
 const node = pictureWorks[view.episode]?.nodes[view.node];
 // A stationary statue cannot see inside the room until the swallow reports back.
 if (princeAtTheColumn(view.episode, view.node, view.seat)) return 'ruby-away';
 if (view.node === 'shore' && view.shorePositions) return view.shorePositions.distance === 'far' ? 'tokki-shore-separation-v1' : 'tokki-shore-reply';
 const last = view.events.at(-1);
 if (view.node === 'gildong-mother-answer' && last?.node === 'mother-heard') return 'mother';
 if (view.node === 'gildong-mother-answer' && last?.node === 'mother-quiet') return 'gildong-mother';
 if (view.episode === 'everlasting-shirt-v1' && view.node === 'today') return view.seat === 0 ? 'shirt-teacher-aside' : 'teacher-changnam-pov-v2';
 if (view.node === 'teacher-entrusted' && view.seat === 0) return 's02';
 if (view.node === 'tomorrow' && last?.node === 'teacher-entrusted') return last.action === 'pass' ? 'shirt-exercise' : 'shirt-friend-v1';
 if (view.node === 'minister-public' && last?.node === 'king-rumor') return 'king';
 return node?.picture?.art ?? node?.plate ?? null;
}

export function pictureView(world, seat) {
 if (!hasPictureScenes(world.edition)) return {};
 if (princeAtTheColumn(world.episode, world.node, seat)) return {node:'ruby-observe',title:'제비를 기다리는 밤'};
 if (world.episode === 'honggildong-v3' && world.node === 'mother' && seat === 0) {
  const father = world.events.findLast(e=>!e.private && e.actor === 1 && fatherTopics[e.node]);
  if (father) {
   const topic = topics.find(([key]) => key === world.facts.fatherWord);
   return {pictureMemory: father.speech || topic?.[1] || father.label};
  }
 }
 if (world.episode === 'palace-draft-v4' && world.facts.shoreDistance && world.node === 'shore') {
  return {shorePositions:{rabbit:world.facts.rabbitSpot,turtle:world.facts.turtleSpot,distance:world.facts.shoreDistance}};
 }
 return {};
}

export function heardFather(world) {
 if (!hasPictureScenes(world.edition) || world.episode !== 'honggildong-v3' || world.facts.fatherWord !== 'spoken') return '';
 if (world.node !== 'mother' && (world.node !== 'mother-heard' || world.facts.gildongRelay !== 'spoken')) return '';
 return world.events.findLast(e=>!e.private && e.actor===1 && fatherTopics[e.node])?.speech?.trim() || '';
}

shore.picture = picture('shore','둘이 선 자리가 드러났어요. 자라에게 닿을 말을 골라 보세요.','이 거리에서 자라에게 어떻게 뜻을 전할까요?',
 point('whisper','작은 소리로 말하기',30,26),point('silent','풀숲 안으로',22,25),point('call','자라에게 외치기',73,30));

const outcomes = {
 'happy-prince-v1':{
  'ruby-observe':{thimble:'루비가 골무 옆에 놓였다. 잠든 어머니 곁에서 아이의 숨소리가 들린다.',sill:'창틀을 두드리자 어머니가 깨어나 루비를 받았다. “이걸 누가 보냈니?”'},
  'ruby-bedside':{fan:'날갯짓을 느낀 아이가 “시원하다. 열이 내리나 봐.” 하고 말했다.',watch:'제비는 아이의 모습을 눈에 담았다. 방에서는 아무 말도 듣지 않았다.'},
  'ruby-mother-message':{relay:'어머니가 물으신 말이 높은 기둥 위의 왕자에게 닿았다.',brief:'왕자는 어머니가 루비를 받으셨다는 소식만 들었다.'}
 },
 'honggildong-v3':{mother:{'relay-father':'어머니가 하던 일을 멈추었다. 이제 어머니도 길동이 옮긴 말씀을 안다.','keep-word':'길동은 조용히 곁에 앉았다. 뜰에서 무슨 말이 오갔는지는 길동에게 남았다.'}},
 'everlasting-shirt-v1':{
  today:{'invite-line':'창남이는 함께 체조하고 싶다는 한마디를 선생님에게 맡겼다.','keep-between':'창남이 말에 선생님이 고개를 끄덕였다. 두 사람이 나눈 이야기는 둘만 간직한다.'},
  'teacher-entrusted':{pass:'친구들이 창남이도 같이 체조하고 싶다는 말을 들었다.',between:'선생님은 친구들에게 그 말을 옮기지 않았다.'}
 },
 'emperor-clothes-v1':{public:{'to-crowd':'말을 옮기던 사람이 몸을 돌려 옆 사람에게 새로 들은 말을 전한다.','to-king':'신하는 행렬 속 임금 곁으로 갔다. 길가에는 아직 처음 소문이 돌고 있다.'}},
 'palace-draft-v4':{shore:{whisper:'가까이 있던 자라에게만 토끼의 작은 목소리가 닿았다.',call:'자라가 파도 소리 너머로 토끼의 외침을 들었다.',silent:'풀숲에 토끼의 귀가 사라졌다. 자라에게 남은 것은 자기가 본 모습이다.'}}
};
export function pictureConsequence(episode, event) {
 return outcomes[episode]?.[event.node]?.[event.action];
}

const pilotEmperor = {...emperor, nodes: {...emperor.nodes}};
showAfter(edit(pilotEmperor, 'king-plan-response'),
 [{verificationPlan:'inspect'}, '베틀에 다녀온 신하의 보고를 들었다. 나는 아직 베틀을 보지 못했다. 신하와 함께 가면 거기에 무엇이 있는지 내 눈으로 볼 수 있다. 다만 직공들은 내가 무슨 말을 할지 기다릴 것이다. 지금 가 볼지, 행진 준비를 미룰지는 내가 정한다.'],
 [{verificationPlan:'hold'}, '베틀에 다녀온 신하의 보고를 들었다. 나는 아직 옷감이 있는지 직접 확인하지 못했다. 행진 준비를 미루면 베틀을 살펴볼 시간이 생긴다. 대신 행진을 기다리는 사람들에게 까닭을 말해야 한다. 준비를 미룰지, 지금 베틀에 가 볼지는 내가 정한다.']);
export const emperorProposalWorks = {'emperor-clothes-v1': pilotEmperor};
