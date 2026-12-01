import { causalWorks } from './ensemble-content-v9.js';

export const revisedWorks = structuredClone(causalWorks);

const choice = (node, id) => node.choices.find(item => item.id === id);
const variant = (node, when, text) => {
 node.variants = [{when,text}, ...(node.variants ?? [])];
};

{
 const work = revisedWorks['honggildong-v3'], n = work.nodes;
 const attack = '한밤중에 특재가 내 방에 몰래 들어왔다. 특재는 초난이 아버지와 의논했다고 했다. 그 말이 참인지 나는 모른다. 칼을 든 특재를 막은 뒤 나를 해치려던 관상녀도 찾아갔다. 두 사람은 그날 내 손에 목숨을 잃었다.';
 const speak = '아버지께 방금 겪은 일을 먼저 말씀드릴까, 어머니를 두고 떠나는 마음을 먼저 전할까?';
 const ask = '아버지께 방금 겪은 일을 먼저 말씀드릴까? 지난번처럼 내 말을 다 들어 주신다면 오늘만이라도 지켜 주실 수 있는지 묻고 싶다.';
 const stayedWithMother = '그날 어머니 곁에서 이야기를 더 나누었다. 어머니가 걱정하시던 일이 떠오른다.';
 n.parting.text = attack + '\n\n집 밖으로 가야 할 까닭이 생겼다. 아버지 앞에 서니 특재에게 들은 말부터 어떻게 꺼낼지 망설여진다. ' + speak;
 n.parting.variants = [];
 variant(n.parting,{motherDecision:'stayed-today'},attack+'\n\n'+stayedWithMother+' '+speak);
 variant(n.parting,{heardAtNight:true},attack+'\n\n달밤에 아버지가 내 말을 다 들으셨던 일이 생각난다. '+ask);
 variant(n.parting,{heardAtNight:true,motherDecision:'stayed-today'},attack+'\n\n'+stayedWithMother+' '+ask);
 choice(n.parting,'tell').label = '위협과 두 사람의 죽음을 알리고 떠나겠다고 말하기';
 choice(n.parting,'ask-shelter').label = '그날 일을 알리고 아버지에게 오늘 밤 지켜 달라고 청하기';
 choice(n.parting,'ask-shelter').when = {heardAtNight:true};
 n.parting.partner.after['father/comfort'] = 'ask-shelter';
 n.parting.partner.after['father-listening/heard'] = 'ask-shelter';

 n['shelter-reply'].text = `길동은 특재가 칼을 들고 찾아왔고, 자기 손에 특재와 관상녀가 죽었다고 말했다. 특재가 초난이 나와 의논했다고 말했다는 것도 들었다. 지금 내가 아는 것은 길동에게 들은 이야기까지다.

오늘 밤에는 내 방 가까이에 길동을 두고 믿는 사람에게 문을 지켜 달라고 할 수 있다. 날이 밝으면 초난이 무엇을 했는지 알아보고 길동이 한 일도 더 들어야 한다. 길동이 그래도 떠나겠다면 그 뜻부터 들어야겠다.`;
 n['shelter-choice'].text = `아버지는 곁의 방을 내어 주고, 믿는 사람을 시켜 밤새 지키겠다고 하셨다. 아침에는 초난이 무슨 일을 했는지 알아보고 내가 한 일도 더 듣겠다고 하셨다.

밖으로 나서지 않고 밤을 보낼 길이 생겼다. 그래도 두 사람이 죽은 사실은 그대로다. 내일도 이 집에서 아버지나 형을 마음대로 부를 수 있는 건 아니다. 오늘 밤만 여기 머물까, 어머니께 인사를 드리고 나설까?`;
 choice(n['shelter-choice'],'stay').set.outcome = '길동은 홍 판서가 사람을 세워 지키는 방에서 밤을 보냈다. 특재가 전한 말과 길동이 한 일은 아침에 다시 살피기로 했다.';
 const riskText = '길동에게서 두 사람이 죽었다는 말을 들었다. 특재는 초난이 나와 의논했다고 말했다는 것이다. 그 이야기를 더 묻고 싶지만 길동은 떠나려 한다.';
 const permission = '나는 이제 나를 아버지라, 인형을 형이라 부르라고 했다. 부를 말을 허락하는 일은 내 손에 있다. 문 밖에서 겪을 일까지 내가 막아 줄 수는 없다. 길동에게 어떤 말을 더 남길까?';
 n.permission.variants[0].text = riskText+'\n\n'+permission;
 variant(n.permission,{shelterOffered:true},riskText+' 지켜 주겠다고 말했지만 길동은 뜻을 굽히지 않았다.\n\n'+permission);
 variant(n.farewell,{shelterOffered:true,heardAtNight:true},`달밤에 아버지가 내 속마음을 들으셨다. 오늘은 사람을 두어 나를 지키겠다고도 하셨다. 내가 떠나겠다고 하자 이제 아버지와 형을 그렇게 불러도 좋다고 하셨다.

그 말은 오래 기다렸다. 그래도 아버지 곁의 방 하나로 두 사람이 죽은 일이 풀리지는 않는다. 이 집에서 어머니와 내가 받는 대우도 그대로다. 어머니께도 인사를 드린 뒤 문을 나서려고 한다.`);
 work.keyFacts[0].otherwise = '홍 판서 댁에서 길동으로 불린다';
 work.keyFacts[0].cases.push({when:{leftHome:true},text:'집을 나섰고 활빈당 이름으로 자신을 아직 드러내지 않았다'});
 const fatherFact = work.keyFacts[2];
 fatherFact.otherwise = '집에서 길동과 지낸다';
 fatherFact.cases.push(
  {when:{sheltered:true},text:'곁의 방에 길동을 머물게 하고 사람을 세웠다'},
  {when:{leftHome:true},text:'떠나는 길동에게 아버지와 형을 그렇게 부르라고 했다'},
  {when:{kinshipAllowed:true},text:'아버지와 형을 그렇게 부르라고 허락했다'},
  {when:{shelterOffered:true},text:'사람을 세워 밤새 지키겠다고 말했다'},
  {when:{riskTold:true},text:'그날 밤 길동이 겪은 일을 길동에게 들었다'},
  {when:{heardAtNight:true},text:'달밤에 길동의 속마음을 들었다'},
 );
 const end = work.endings.find(item => item.id === 'sheltered');
 end.text = `길동은 홍 판서의 방 가까이에 머물렀다. 문 앞에는 아버지가 고른 사람이 섰다. 길동은 그 밤에 돌문으로 가지 않았고 활빈당도 만나지 않았다.

아침이면 특재가 누구의 말을 전했는지, 길동이 그 밤에 무엇을 했는지 다시 이야기해야 한다. 당장 쉴 방은 생겼지만 어머니와 자신을 대하는 집안 사람들의 태도까지 달라진 것은 아니었다.`;
 end.basis.interpretive = '길동이 두 사람의 죽음과 특재의 주장을 먼저 알린 가상 경로. 홍 판서의 보호는 그날 밤 위험을 줄이고 출발을 미루는 데 그친다.';
}

{
 const work = revisedWorks['palace-draft-v4'], n = work.nodes;
 const rabbitWords = work.keyFacts[0].cases;
 rabbitWords.unshift(rabbitWords.splice(1, 1)[0]);
 work.keyFacts[1].cases.find(item => item.when.returnReport === 'confirm').text = '왕에게 무엇을 전할지 토끼의 뜻을 되물었다';
 choice(n.last,'leave').set.leaving = true;
 choice(n['shore-goodbye'],'boundary').set.leaving = true;
 choice(n['shore-goodbye'],'finish').label = '여기서 서로 갈 길을 가기';
 n['shore-goodbye'].readingQuestions.finish = '토끼와 자라가 헤어져요. 원작에서 토끼는 자라에게 마지막으로 어떤 말투로 말을 건네나요?';
}

{
 const work = revisedWorks['happy-prince-v1'], n = work.nodes;
 const deliver = choice(n['last-answer'],'deliver');
 deliver.label = '남은 눈의 보석을 소녀에게 건네기';
 delete deliver.set.staying;
 n['last-answer'].readingQuestions.deliver = '제비가 보석을 건넨 뒤 왕자는 무엇을 잃었나요? 원작에서 소녀는 그 보석을 무엇이라 불렀나요?';
 for (const id of ['match-look','match-return']) {
  choice(n[id],'brief').label = '소녀에게 보석을 건넸다는 말만 먼저 전하기';
 }
 n['match-return'].text = n['match-return'].text.replace('보석을 전한 사실과 곁에 남겠다는 뜻을 먼저 말할까', '보석을 전했다는 사실만 먼저 말할까');
 const reply = n['match-prince-reply'];
 reply.text = `발치에서 날개 소리가 났다. 제비가 돌아와 소녀에게 보석을 건넸다고 했다. 이제는 두 눈으로 제비가 돌아오는 모습을 바라볼 수 없다.

제비가 돌아와서 마음이 놓인다. 그런데 바람은 차고, 제비의 친구들은 이미 이집트로 떠났다. 제비에게 고맙다고 먼저 말할까, 추워지기 전에 이집트로 떠나라고 말할까?`;
 reply.variants = [{
  when:{matchReport:'detail'},
  text:'제비에게서 소녀가 보석을 예쁜 유리 조각이라 부르며 웃고 달려갔다는 말을 들었다. 그 아이 얼굴은 이제 내 눈으로 볼 수 없다.'+'\n\n'+reply.text.split('\n\n')[1],
 }];
 choice(reply,'grateful').next = 'match-departure';
 reply.readingQuestions = {
  'urge-leave':'원작에서 왕자는 두 눈을 잃고도 왜 제비에게 이집트로 가라고 했을까요?',
  grateful:'원작에서 왕자는 눈을 잃은 뒤 제비에게 먼저 무엇을 하라고 했나요?',
 };
 const departure = n['match-departure'];
 departure.requires = {eyesGiven:2};
 departure.text = `마지막 보석을 건네고 돌아오니 왕자가 고맙다고 했다. 왕자는 이제 내가 날개를 접는 소리로 내가 어디에 있는지 알아차린다. 바람은 더 차가워졌고, 친구들은 이집트에 가 있다.

나도 따뜻한 곳으로 가고 싶다. 하지만 떠나고 나면 왕자는 이 높은 곳에 홀로 남는다. 지금 친구들이 있는 쪽으로 날아갈까, 왕자에게 늘 곁에 있겠다고 할까?`;
 variant(departure,{urgedEgypt:true},`내가 마지막 보석을 전하고 돌아오자 왕자는 이집트로 떠나라고 말했다. 자기 눈이 모두 사라졌는데도 내 여행을 먼저 생각해 준 말이었다. 바람은 더 차가워졌고, 친구들은 먼저 이집트에 갔다.

나도 따뜻한 곳으로 가고 싶다. 하지만 떠나고 나면 왕자는 이 높은 곳에 홀로 남는다. 지금 왕자의 말대로 날아갈까, 늘 곁에 있겠다고 답할까?`);
 choice(departure,'stay').label = '왕자에게 늘 곁에 있겠다고 말하기';
 departure.partner.after['match-prince-reply/urge-leave'] = 'leave';
 choice(departure,'leave').set.hasDeparted = true;
 departure.readingQuestions = {
  stay:'원작의 제비는 첫날 “하룻밤”을, 마지막 눈을 전한 뒤에는 “늘”을 말해요. 무엇을 겪고 이 말이 달라졌을까요?',
  leave:'왕자는 이집트로 가라고 했지만 원작의 제비는 남아요. 제비가 떠나려는 마음과 남으려는 마음을 각각 보여 주는 말이나 행동을 찾아보세요.',
 };
 for (const [id, node] of Object.entries(n)) {
  if (id === 'match-departure') continue;
  const leave = choice(node,'leave');
  if (leave?.next !== 'end') continue;
  leave.set.hasDeparted = true;
  if (!leave.set.outcome.includes('지붕 너머로 날아갔다')) {
   leave.set.outcome += ' 제비는 이집트 쪽으로 날아갔다.';
  }
 }
 const cityRequest = '내가 남겠다고 하자 왕자는 도시를 둘러보고 무슨 일이 있는지 들려 달라고 했다. 지붕 위로 날았다.';
 n.city.text = n.city.text.replace('왕자가 볼 수 없게 된 뒤, 나는 지붕 위를 날아 도시의 거리를 살폈다.',cityRequest+' 아래로 도시의 거리가 보였다.');
 n.city.variants[0].text = n.city.variants[0].text.replace('도시를 한 번 보고 돌아오겠다고 말하고 지붕 위로 날았다.',cityRequest);
 work.keyFacts[1].cases.unshift({when:{hasDeparted:true},text:'왕자 곁을 떠나 이집트 쪽으로 날아갔다'});
 const end = work.endings.find(item => item.id === 'departed-without-sight');
 end.basis = {
  source:'The Happy Prince 824~845행 마지막 보석, 왕자의 이집트 권유, 제비의 대답',
  interpretive:'왕자의 출발 권유는 원작에 있다. 제비가 받아들여 실제로 떠나는 전개는 가상이다.',
 };
}

{
 const work = revisedWorks['everlasting-shirt-v1'], n = work.nodes;
 const disclosure = n['final-disclosure'];
 disclosure.text = `선생님이 덧붙이고 싶은 말이 있느냐고 물으셨다. 방금 내가 알려 드린 데까지는 이제 선생님도 아신다.

아직 말하지 않은 일 가운데 하나를 지금 꺼낼 수 있다. 여기까지 말하고 마치거나, 나중에 따로 이야기하겠다고 해도 된다.`;
 disclosure.partner.after['neighbor-response/heard'] = 'mother';
 disclosure.partner.after['teacher-rethink/revise'] = 'neighbors';
 const topics = [
  ['fire','마을에 불이 났다고 알리기',{fireKnown:false},'fireKnown','창남은 마을에 불이 났다고 말했다. 선생님은 창남의 차림 뒤에 화재가 있었음을 알게 되었다.','원작에서 불이 난 뒤, 창남은 누구를 찾아갔나요?'],
  ['neighbors','불이 난 뒤 이웃에게 옷을 나누었다고 말하기',{fireKnown:true,neighborsKnown:false},'neighborsKnown','창남은 불이 난 뒤 이웃에게 옷을 나누었다고 말했다. 선생님은 옷의 행방을 창남에게서 들었다.','원작에서 창남은 이웃에게 옷을 건넬 때 어떤 말을 했나요?'],
  ['mother','어머니께 셔츠를 드렸다고 말하기',{neighborsKnown:true,motherKnown:false},'motherKnown','창남은 어머니께 셔츠를 드렸다고 말했다. 선생님은 창남이 자기 셔츠를 입고 오지 않은 까닭을 하나 더 들었다.','원작에서 창남은 어머니께 셔츠를 드리며 뭐라고 했나요?'],
  ['mother-sight','어머니가 앞을 보지 못하신다고 말하기',{motherKnown:true,motherSightKnown:false},'motherSightKnown','창남은 어머니가 앞을 보지 못하신다고 말했다. 선생님은 창남에게서 집 이야기를 하나 더 듣게 되었다.','어머니의 사정을 알고 다시 읽으면 원작에서 창남이 셔츠가 더 있다고 한 말은 어떻게 들리나요?'],
 ];
 for (const [id,label,when,flag,outcome,question] of topics) {
  disclosure.choices.unshift({id,label,when,next:'end',set:{[flag]:true,known:{add:1},outcome}});
  disclosure.readingQuestions[id] = question;
 }
 const all = work.endings.find(item => item.id === 'all');
 all.text = all.text.replace('한 벌 더 있다고 했던 말까지 꺼낸 뒤, 창남은 어머니가 앞을 보지 못하신다는 것을 알려 주었다.', '창남은 어머니가 앞을 보지 못하신다는 것도 알려 주었다.');
}

{
 const n = revisedWorks['emperor-clothes-v1'].nodes;
 choice(n['king-final-word'],'pause').set.outcome = '임금은 거리에서 퍼지는 말을 들으며 행진 도중 멈췄다. 끝까지 행진하는 원작과 달라진 순간을 살핀다.';
 choice(n['king-final-word'],'continue').label = '거리에서 퍼지는 말을 듣고도 행진을 끝까지 이어가기';
}
