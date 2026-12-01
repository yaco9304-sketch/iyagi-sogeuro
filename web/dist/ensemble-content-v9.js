import { longStoryWorks } from './ensemble-content-v8.js';

export const causalWorks = structuredClone(longStoryWorks);

const action = (node, id) => node.choices.find(choice => choice.id === id);
const variant = (node, when, text) => {
 node.variants = [{when,text}, ...(node.variants ?? [])];
};

{
 const work = causalWorks['honggildong-v3'], n = work.nodes;
 Object.assign(action(n.father,'comfort'), {
  label:'미안하다고 말하되 지금은 호칭을 허락하기 어렵다고 답하기',
  set:{nightResponse:'apology',heardAtNight:true},
 });
 action(n['father-listening'],'heard').set.heardAtNight = true;
 variant(n.reply,{nightResponse:'apology'}, `“그동안 네가 그런 말을 삼켰구나. 미안하다. 그래도 지금 너에게 그 호칭을 허락하기는 어렵다.”

아버지가 미안하다고 하신 것은 처음 들었다. 아버지께 여쭙고 싶던 말 한마디는 이제 꺼내기 쉬울 것 같다. 그래도 내일 형을 마주치면 부를 말은 오늘과 같다. 아버지가 들으신 마음과 내가 겪는 일은 아직 모두 풀리지 않았다.`);
 variant(n.mother,{heardAtNight:true}, `달 뜬 뜰에서 아버지가 내 말을 끝까지 들으셨다. 그날보다 아버지께 말을 꺼내기는 쉬워졌다. 그래도 이곳에서 나와 어머니를 낮추어 대하는 사람들의 눈길은 달라지지 않았다.

어머니 곁에 앉았다. 집을 떠난다면 아버지와 다시 이야기할 기회도 멀어질 것이다. 그렇더라도 내가 이 집에서 어떤 일을 겪는지 어머니께 말씀드리고 싶다.`);
 const danger = '그 뒤, 한밤중에 누군가 몰래 내 방에 들어왔다. 나는 가까스로 그 위협을 피했다.';
 n.parting.text = danger + '\n\n' + n.parting.text.replace('그 뒤 시간이 흘렀다. 나를 해치려는 사람이 있다는 것을 겪고 나니, 집을 나가려던 생각을 더 미루기 어렵다.', '이 일을 겪고 나니 집을 나가려던 생각을 더 미루기 어렵다.').replace('나는 이곳에 남게 해 달라는 말을 하러 가는 것이 아니다.', '떠나려면 인사를 드려야 한다. 남으려면 방금 겪은 위험부터 아버지께 알려야 한다.').replace('떠날 뜻은 정했지만, 어떤 말로 인사할지는 아직 정하지 못했다.', '아버지께 어떤 말을 먼저 꺼낼까?');
 n.parting.variants[0].text = n.parting.variants[0].text.replace('떠나려는 뜻도 내가 직접 전할 수 있다. 문을 나가기 전에 두 이야기 중 어느 것부터 꺼낼까?', '떠나려는 뜻도 내가 직접 전할 수 있다. 지금 이 집에서 지낼 다른 방법이 있는지 먼저 물을 수도 있다.');
 action(n.parting,'tell').set = {riskTold:true};
 n.parting.choices.push({
  id:'ask-shelter',label:'위험을 알리고, 지켜 주기 어렵다면 떠나겠다고 말하기',
  next:'shelter-reply',set:{riskTold:true},
 });
 n.parting.readingQuestions = {'ask-shelter':'원작에서 길동은 집에서 어떤 일을 겪은 뒤 아버지께 하직하러 갔나요?'};
 n['shelter-reply'] = {
  scene:2,actor:1,requires:{riskTold:true},
  text:`길동이 방금 겪은 일을 내게 말했다. 지금 눈앞에 있는 아이에게 당장 필요한 것은 오늘 밤 어디에서 안전하게 지낼 수 있느냐다. 날이 밝으면 집안에서 무슨 일이 있었는지 알아보려고 한다.

내가 있는 방 가까이에서 지내게 하고, 내 곁의 사람에게 그곳을 지키게 할 수는 있다. 길동이 여전히 떠나고 싶다면 그 뜻을 들을 수도 있다.`,
  choices:[
   {id:'offer',label:'내 가까이에 머물게 하고 사람을 두어 지키겠다고 말하기',next:'shelter-choice',set:{shelterOffered:true}},
   {id:'hear',label:'지금 지켜 주기는 어렵다고 답하고 배웅하기',next:'permission',set:{}},
  ],
  partner:{fallback:'offer',after:{}},
  readingQuestions:{offer:'원작에서 홍 판서는 길동이 겪은 일을 언제 알았나요? 내 선택에서 먼저 알게 된 때와 견주어 보세요.',hear:'원작에서 아버지는 떠나는 길동에게 어떤 말을 해 주었나요?'},
 };
 n['shelter-choice'] = {
  scene:2,actor:0,requires:{shelterOffered:true},
  text:`아버지는 곁의 방을 내어 주고, 믿는 사람을 시켜 밤새 지키겠다고 하셨다. 내가 겪은 일을 아침에 알아보겠다는 말씀도 들었다.

지금 여기서 밤을 보낼 길은 생겼다. 그래도 이 집에서 내가 늘 같은 대우를 받을 수 있게 된 것은 아니다. 오늘 밤만 안전한 방에 머물까, 어머니께 인사를 드리고 예정대로 나설까?`,
  choices:[
   {id:'stay',label:'오늘 밤은 지켜 주는 방에서 지내며 아침을 기다리기',next:'end',set:{sheltered:true,outcome:'길동은 아버지가 마련한 방에서 밤을 보냈다. 이 일을 누가 꾸몄는지는 아침에 알아보기로 했다.'}},
   {id:'leave',label:'지켜 주겠다는 말을 들었지만 그대로 떠나겠다고 답하기',next:'permission',set:{}},
  ],
  partner:{fallback:'stay',after:{}},
  readingQuestions:{stay:'내 이야기에서는 길동이 그 밤 집에 남았어요. 원작의 길동이 호칭을 허락받은 뒤에도 떠난 까닭은 무엇인가요?',leave:'아버지의 말을 듣고도 집을 나서는 길동에게 무엇이 걱정으로 남았을까요?'},
 };
 n.permission.text = n.permission.text.replace('지금은 집안에서 위협을 겪고 이별하러 두 발로 찾아왔다.', '지금은 떠나겠다는 뜻을 두 발로 찾아와 전한다. 무엇 때문에 그렇게 서둘러 떠나려는지 다 알지는 못한다.');
 variant(n.permission,{riskTold:true}, `길동에게 이 집에서 겪은 위험을 들었다. 오래 묻고 싶지만 길동은 떠나겠다는 뜻을 밝혔다. 처음 내 앞에서 호칭 이야기를 꺼내던 얼굴이 떠오른다.

나는 이제 나를 아버지라, 인형을 형이라 부르라고 했다. 부를 말을 허락하는 일은 내 손에 있다. 문 밖에서 겪을 일까지 내가 막아 줄 수는 없다. 길동에게 어떤 말을 더 남길까?`);
 for (const c of n.permission.choices) c.set = {kinshipAllowed:true};
 n.farewell.requires = {kinshipAllowed:true};
 for (const c of n.farewell.choices) c.set = {leftHome:true};
 variant(n.farewell,{heardAtNight:true}, `아버지가 처음 내 말을 들어 주신 것은 달밤이었다. 오늘은 나를 붙들 수 없음을 아시고, 아버지와 형을 그렇게 부르라고 하셨다. 그 말을 들으니 이 집에서 받은 상처와 아버지께 느끼는 마음이 꼭 같은 것은 아니었다.

아버지께 고마운 마음이 남는다. 그래도 같은 일을 또 겪을까 걱정되어 떠나기로 했다. 내가 이 집을 나서기 전에 어머니께도 인사를 드려야 한다.`);
 n.den.requires = {leftHome:true};
 action(n['father-rumor'],'report').when = {named:true};
 action(n['father-rumor'],'report').label = '북문에 붙은 이름이 내 아들과 같다고 조정에 알리기';
 action(n['father-rumor'],'letter').when = {named:true};
 action(n['father-rumor'],'letter').label = '북문 쪽에 사람을 보내 돌아오라는 뜻을 전하게 하기';
 n['next-step'].variants[0].text = `북문 가까이에서 누군가 나를 찾았다고 무리의 사람에게서 들었다. 아버지 댁에서 왔고, 집으로 돌아오라는 말을 남겼다고 했다. 아버지라 불러도 된다는 말씀을 듣던 날이 떠올랐다.

그 말을 들으니 아버지 안부도 궁금하다. 그 자리에 돌아가도 서자라는 내 처지는 그대로다. 나를 기다리는 활빈당 사람들에게는 지금 어떤 말을 할까?`;
 n['next-step'].variants[1].text = n['next-step'].variants[1].text.replace('조정에서 도적 홍길동이 홍판서의 아들이라는 사실을 알았다는 소문이 들린다.', '북문에 적힌 이름이 홍 판서의 아들과 같다고 조정에 전해졌다는 소문이 들린다.');
 work.keyFacts[0].cases[1].text = '북문에 붙은 이름이 홍 판서의 아들과 같다는 보고가 조정에 갔다';
 work.keyFacts[2].cases[0].text = '북문에 붙은 이름이 아들과 같다고 조정에 알렸다';
 work.keyFacts[2].cases[1].text = '북문 쪽에 사람을 보내 돌아오라는 말을 남겼다';
 for (const ending of work.endings) ending.when.leftHome = true;
 work.endings.find(e=>e.id==='wanted').text = `관아에서 무리를 찾기 시작했다. 길동은 사람이 자주 다니는 길에서 관아 사람이 가까이 오는지 살피게 되었다. 무리가 가져간 것이 있다면 가난한 사람들에게 돌아가지는 않았다.

집을 나설 때는 자신이 몸을 피해야 했다. 이제는 그의 결정을 따랐던 사람들의 발걸음까지 무거워졌다. 다니던 길에서 누구를 마주치게 될지는 아직 알 수 없다.`;
 work.endings.find(e=>e.id==='hwalbin').text = `활빈당이 가져온 것 가운데 일부가 가난한 사람들에게 갔다. 무리의 이름에 담은 뜻이 실제 몫으로 돌아갔다. 그와 함께 재물을 잃은 관아도 길동의 무리를 찾기 시작했다.

가족을 부르는 말도 뜻대로 하지 못하던 길동의 한마디에 이제는 여럿이 움직인다. 그 힘으로 도움을 받은 사람이 생겼고, 함께 움직인 사람에게는 피해야 할 관아도 생겼다.`;
 work.endings.push({
  id:'sheltered',when:{sheltered:true},title:'집에 남은 하룻밤',
  text:`길동은 홍 판서의 방 가까이에 머물렀다. 문 가까이에 사람이 지키고 서 있었다. 아버지가 사건을 알아보겠다고 한 아침까지, 길동은 어머니가 사는 집을 떠나지 않았다.

아버지의 조치 덕에 달라진 것은 오늘 밤 머무를 수 있는 곳이었다. 집안에서 길동을 대하던 태도가 달라질지는 아침에도 살펴야 했다. 길동은 그 밤에 돌문으로 가거나 활빈당을 만나지 않았다.`,
  basis:{source:'경판 30장본 1190~1234행 위협과 하직, 1244~1246행 아버지가 뒤늦게 사태를 파악함',interpretive:'위협을 길동에게서 먼저 들은 아버지가 집 안의 안전한 방을 마련하는 가상 경로.'},
 });
}

{
 const n = causalWorks['palace-draft-v4'].nodes;
 for (const id of ['escort','travel-condition','turtle-condition']) n[id].requires = {road:1,liverClaim:true};
 for (const id of ['shore','plea','last','return-report','shore-goodbye']) n[id].requires = {onLand:true,road:2};
 variant(n['turtle-condition'],{safetyAsked:true},n['turtle-condition'].text);
 n['turtle-condition'].text = `토끼가 누구의 뜻을 받고 육지로 가는지 확인한다. 용왕이 우리 둘에게 다녀오라고 한 것은 틀림없다. 나는 간이 정말 육지에 있는지는 아직 보지 못했다.

문을 나서기 전에 들은 명을 그대로 전할 수 있다. 내가 책임질 수 있는 일까지 덧붙일 수도 있고, 이대로 나서기 어렵다면 기다리자고 할 수도 있다.`;
 variant(n.plea,{askedTurtle:true}, `토끼가 빈손으로 돌아가면 내게 어떤 일이 생기느냐고 묻는다. 용왕이 무슨 말을 하실지 나는 모른다. 간을 구해 오라는 명을 받고 뭍까지 왔다는 것만은 안다.

토끼가 그 말을 먼저 물어 주니 나도 내 처지를 말할 수 있다. 그래도 앞에서 토끼가 육지에 두고 왔다던 간을 어떻게 찾아야 할지는 여전히 알 수 없다.`);
 variant(n.plea,{leaving:true}, `토끼가 용궁으로 돌아가지 않겠다고 한다. 육지에서는 이미 내 등을 빌리지 않고도 가고 싶은 곳에 갈 수 있다.

토끼가 돌아오지 않는다면 용왕 앞에서 내가 직접 설명해야 한다. 지금 이 자리에서는 토끼가 간에 대해 무슨 뜻으로 말했는지 더 확인할 수도 있다.`);
 variant(n.plea,{revealed:true}, `토끼가 간을 몸 밖에 둘 수 없다고 말한다. 육지에 두었다던 말과는 다르다. 간을 찾아 돌아오려고 이곳까지 왔지만, 어디를 찾아야 하는지 물을 일부터 달라졌다.

나를 기다리는 용왕에게는 지금 들은 말을 전할 수 있다. 그 전에 토끼가 왜 아까 다르게 말했는지 묻거나, 빈손으로 돌아갈 내 마음을 말할 수도 있다.`);
 variant(n.plea,{returnBoundary:true}, `토끼가 떠나오기 전에 내가 했던 말을 다시 꺼낸다. 나는 바닷길을 건너게 하겠다고 했을 뿐, 다시 돌아왔을 때도 용왕이 토끼를 해치지 않으리라고 약속하지는 못했다.

그 한계는 이곳에서도 그대로다. 토끼 앞에서 할 수 있는 일은 내 처지를 말하고, 이곳에서 들은 일을 돌아가 전하는 것이다.`);
 variant(n.last,{pleaded:true}, `자라는 빈손으로 돌아가면 자기 처지가 어렵다고 했다. 왕에게 할 말이 없어 막막하다는 목소리가 들리니, 이 물가에서 나와는 다른 걱정을 안고 있다는 것을 알겠다.

그래도 또 용궁으로 가면 내 몸에 무슨 일이 생길지 모른다. 내가 무슨 마음으로 그때 말했는지 설명하거나, 이곳을 떠나지 않겠다고 분명히 답할 수 있다.`);
 variant(n.last,{willReport:true}, `자라는 여기서 들은 일을 왕에게 알리겠다고 했다. 이제 자라가 무엇을 전하느냐에 따라 왕은 내가 왜 그 말을 했는지 알게 될 수도 있다.

내가 그 말을 꺼낸 까닭을 왕은 모른다. 그 까닭을 말해 줄까, 돌아가지 않겠다는 뜻만 남길까?`);
 variant(n['shore-goodbye'],{returnReport:'confirm'}, `자라는 왕에게 전할 내 뜻을 한 번 더 확인하고 싶다고 했다. 아직 그 말을 왕 앞에서 들은 사람은 없다.

나는 육지에 남는다. 자라에게 돌아가지 않겠다는 뜻을 더 분명히 말하거나, 지금 서로 들은 만큼만 기억하고 헤어질 수 있다.`);
}

{
 const work = causalWorks['happy-prince-v1'], n = work.nodes;
 n['eye-request'].requires = {rubyDelivered:true,stayedAfterRuby:true};
 n['writer-look'].requires = {eyesGiven:1};
 n['last-request'].requires = {eyesGiven:1};
 n['match-look'].requires = {eyesGiven:2};
 n['match-prince-reply'].requires = {eyesGiven:2};
 n.city.requires = {eyesGiven:2,staying:true};
 n.gold.requires = {cityReported:true};
 n['gold-observe'].requires = {goldGiven:true};
 action(n['match-prince-reply'],'urge-leave').next = 'match-departure';
 n['match-departure'] = {
  scene:2,actor:1,requires:{eyesGiven:2,urgedEgypt:true},
  text:`나는 마지막 보석을 건네고 돌아와 왕자에게 곁에 있겠다고 했다. 왕자는 이제 앞을 볼 수 없지만 나에게 이집트로 가라고 했다. 광장에는 차가운 바람이 불고, 이집트에는 나보다 먼저 떠난 친구들이 있다.

지금 날아가면 왕자는 다시 내 날갯소리를 기다릴 수 있다. 남으면 나는 왕자가 볼 수 없는 곳을 돌아볼 수 있다. 왕자의 말을 들은 뒤, 어디로 갈지 다시 정한다.`,
  choices:[
   {id:'stay',label:'도시를 살펴 돌아오겠다고 말하고 곁에 남기',next:'city',set:{staying:true}},
   {id:'leave',label:'왕자에게 인사하고 이집트 쪽으로 떠나기',next:'end',set:{staying:false,leftAfterMatch:true,outcome:'제비는 왕자에게 인사하고 도시를 떠났다. 왕자에게는 금박이 남았고, 거리의 소식은 제비에게서 더 전해지지 않았다.'}},
  ],
  partner:{fallback:'stay',after:{}},
  readingQuestions:{stay:'원작에서 제비가 앞을 보지 못하는 왕자 곁에 남겠다고 했을 때, 이집트로 가려던 마음은 어떻게 달라졌을까요?',leave:'제비는 내 이야기에서 도시를 떠났어요. 원작에서는 앞을 보지 못하는 왕자 곁에 왜 남았을까요?'},
 };
 variant(n.city,{urgedEgypt:true}, `왕자는 나에게 이집트로 떠나라고 했지만 나는 남겠다고 대답했다. 도시를 한 번 보고 돌아오겠다고 말하고 지붕 위로 날았다. 큰집 문 앞에서는 사람들이 손을 내밀고 있었다.

다리 밑에서는 두 아이가 배고프다고 말하며 몸을 붙이고 있었다. 잠시 뒤 그곳에 있지 말라는 소리가 들렸고, 아이들은 비를 맞으며 다리 아래를 떠났다. 왕자가 내 말을 들으면 볼 수 없는 도시를 조금 다르게 생각할지도 모른다. 내가 본 일을 돌아가 전할까, 지금은 곁에 머물며 말을 미룰까?`);
 work.endings.find(e=>e.id==='blind').when.staying = true;
 work.endings.unshift({
  id:'departed-without-sight',when:{leftAfterMatch:true},title:'날갯소리가 멀어진 자리',
  text:`제비는 마지막 보석을 전한 뒤 왕자 곁에서 인사를 했다. 왕자는 제비의 날갯소리가 지붕 너머로 멀어지는 것을 들었다. 두 눈의 보석은 돌아오지 않았지만 몸을 덮은 금박은 남아 있었다.

거리에서 무슨 일이 일어나는지는 왕자가 더는 볼 수 없었다. 제비가 도시를 살펴보고 다시 말을 전하거나, 금박을 나누어 주러 날아가는 일도 없었다. 이집트에 도착하기까지 남은 길은 제비 앞에 있었다.`,
  basis:{source:'The Happy Prince 794~824행 겨울과 이집트, 소녀에게 간 마지막 눈, 889~902행 추위와 권유',interpretive:'눈을 모두 전한 때에 이집트로 떠나라는 원작 후반의 말을 앞당겼다. 실제로 떠나는 선택은 가상이다.'},
 });
}

{
 const n = causalWorks['everlasting-shirt-v1'].nodes;
 n['participation-step'].requires = {jacketAllowed:true};
 action(n.tomorrow,'remember').when = {known:{gte:1}};
 action(n.tomorrow,'space').set = {secondDaySpace:true};
 variant(n.tomorrow,{motherKnown:true,fireKnown:false}, `어제는 창남이 어머니께 셔츠를 드렸다는 말을 들었다. 오늘 교문에서 아이를 보니 바지와 짚신 차림이다. 어제 들은 말로 오늘 신발과 바지까지 다 알 수는 없다.

먼 길을 걸어온 아이가 그 자리에 선다. 어제 들은 말부터 되짚을지, 오늘 달라진 것만 물을지, 아이가 먼저 입을 열 때까지 기다릴지 정한다.`);
 variant(n.tomorrow,{boundary:'later',known:0}, `어제 창남은 자세한 이야기를 나중에 하겠다고 했다. 오늘도 짚신 소리를 듣고 고개를 돌리지만, 아이가 말하지 않은 사정은 오늘 차림만으로 알 수 없다.

차림이 바뀐 것을 보고 지금 물어볼 수도 있고, 어제처럼 창남이 준비될 때까지 기다릴 수도 있다.`);
 variant(n['next-explain'],{secondDaySpace:true}, `선생님은 나를 보고도 잠시 기다리셨다. 먼저 대답해야 할 질문을 듣지는 않았다. 나는 어제 이웃에게 건넨 바지와 어머니께 드린 셔츠를 떠올렸다.

그때의 일을 내 말로 꺼낼 수도 있고, 지금은 내 마음에 남겨 둘 수도 있다. 무엇부터 말할지, 아무 말도 더 하지 않을지는 내가 정할 수 있다.`);
 action(n['next-explain'],'limit').label = '자세한 일은 지금 말하지 않겠다고 밝히기';
 action(n['teacher-understands'],'stop').set.boundary = 'family';
 const ask = action(n.last,'ask');
 ask.when = {boundary:'open',known:{gte:1,lte:3}};
 ask.next = 'final-disclosure';
 ask.label = '덧붙이고 싶은 말이 있는지 조심스럽게 묻기';
 ask.set = {};
 variant(n.last,{limitedDisclosure:true}, `창남은 오늘 처음부터 모든 일을 말하지는 않겠다고 했다. 아이의 신발과 차림은 내가 보았다. 그 까닭은 아직 창남에게서 들을 수 있는 부분까지만 안다.

지금은 더 말해 달라고 재촉하지 않고, 내가 본 것을 성급하게 짐작했음을 인정하거나 창남이 마음을 정할 때까지 기다릴 수 있다.`);
 variant(n.last,{boundary:'family'}, `가족 이야기는 이 자리에서 더 이어 가지 않기로 했다. 지금 내가 아는 일은 창남이 직접 말해 준 데까지다. 내가 짐작했던 일을 사실처럼 말하면 창남이 방금 정한 범위를 넘어갈 수 있다.

지금까지 들은 말에 답을 남기거나, 아이가 더 말하고 싶을 때까지 기다린다.`);
 n['final-disclosure'] = {
  scene:2,actor:0,requires:{boundary:'open',known:{gte:1,lte:3}},
  text:`선생님이 덧붙이고 싶은 말이 있느냐고 물으셨다. 방금 내가 알려 드린 데까지는 이제 선생님도 아신다.

그 뒤의 이야기를 할 때와 자리는 내가 정하고 싶다. 여기에서 이야기를 마치거나, 나중에 따로 이야기하고 싶다고 말씀드릴 수 있다.`,
  choices:[
   {id:'stop',label:'지금 들려드린 이야기까지만 하겠다고 답하기',next:'end',set:{boundary:'limit',outcome:'창남은 이미 말한 데까지 이야기하고 멈추었다. 선생님에게 새로 전해진 사정은 없다.'}},
   {id:'later',label:'나중에 따로 이야기하고 싶다고 답하기',next:'end',set:{boundary:'later',outcome:'창남은 자세한 이야기를 나중으로 정했다. 선생님은 창남이 오늘 들려준 이야기까지만 들었다.'}},
  ],
  partner:{fallback:'stop',after:{}},
  readingQuestions:{stop:'원작에서 창남이가 한 말을 더 듣고 교실의 반응은 어떻게 달라졌나요?',later:'원작에서 친구들이 듣고 있던 자리는 창남이가 이야기하기에 어떤 자리였을까요?'},
 };
}

{
 const work = causalWorks['emperor-clothes-v1'], n = work.nodes;
 action(n.report,'praise').set.praisedOnce = true;
 for (const id of ['public','king-hears','minister-public','last']) n[id].requires = {procession:true,marched:1};
 for (const id of ['minister-procession','king-final-word']) n[id].requires = {processionContinued:true,marched:2};
 n.public.text = n.public.text.replace('행진이 시작되자 길가와 창가에 있던 사람들이 옷 이야기를 한다.', '베틀 앞에서 임금이 칭찬한 뒤, 직공들은 옷을 다 지었다고 했다. 임금이 거울 앞에서 옷을 입는 시늉을 하고, 시종들은 보이지 않는 옷자락에 손을 댔다. 행진이 시작되자 길가와 창가에 있던 사람들이 옷 이야기를 한다.');
 action(n.public,'correct').when = {praisedOnce:true};
 action(n['minister-public'],'correct').when = {praisedOnce:true};
 const ask = action(n.last,'ask');
 Object.assign(ask,{label:'걸음을 이어가며 신하에게 실제로 무엇을 봤는지 묻기',next:'minister-procession',set:{processionContinued:true,checkingReport:true,marched:{add:1}}});
 n['minister-procession'].partner.after['last/ask'] = 'correct';
 variant(n.last,{kept:true}, `신하는 별다른 말을 붙이지 않고 내 곁을 걷는다. 사람들 사이에서는 아이가 처음 꺼낸 말이 자꾸 커진다. 빈 베틀 앞에서 내가 눈을 돌리던 순간이 떠오른다.

시종들의 손은 아직 들려 있고 행진도 끝나지 않았다. 내가 할 수 있는 것은 여기서 멈추거나, 걸음을 이으면서 신하의 말과 내가 본 일을 다시 확인하는 것이다.`);
 variant(n.last,{corrected:true}, `신하가 자기 보고를 고치겠다고 했다. 아이의 말도 앞쪽에서 뒤쪽으로 번진다. 눈앞에 아무것도 보이지 않았을 때 나는 신하의 칭찬을 들은 적이 있다. 이제 같은 보고가 그대로 남아 있지 않다.

나는 걸음을 멈추고 들은 말에 답할 수도 있고, 걸음을 잇거나 신하의 설명을 한 번 더 들을 수도 있다.`);
 variant(n['minister-procession'],{checkingReport:true}, `임금은 행진을 이으면서 그날 내가 직접 무엇을 봤는지 물었다. 나는 발을 맞추며 빈 틀과 직공의 손을 떠올린다. 나의 말은 아직 다른 사람들의 목소리 사이로 임금에게 닿을 만큼 가깝다.

처음 보고와 직접 본 일을 나누어 설명할 수 있다. 지금은 더 말을 보태지 않고 행진을 따를 수도 있다.`);
 variant(n['king-final-word'],{lateReport:'followed'}, `신하는 새 말을 보태지 않고 따라 걷는다. 거울 앞을 떠날 때 사람들의 칭찬을 기대했는데, 뒤에서 들리는 말은 새 옷이 보이지 않는다는 이야기다.

시종들은 아직 옷자락을 받치는 모양으로 따라온다. 그대로 끝까지 걸을지, 이제라도 자리에서 멈출지 내가 정한다.`);
 work.keyFacts[2].cases[0].text = '행진이 시작된 뒤, 아이가 아무것도 안 입었다고 말했다';
}
