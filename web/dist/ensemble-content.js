// New, immutable manuscript. Existing single-role editions keep their own rules and records.
export const ensembleVersion = 'ensemble-v1';
export const ensembleWritingVersion = 'ensemble-writing-v1';
export const isEnsemble = value => value?.activityVersion === ensembleVersion;
const choice = (id, label, next, set = {}, extra = {}) => ({ id, label, next, set, ...extra });
const node = (scene, actor, text, choices, extra = {}) => ({ scene, actor, text, choices, ...extra });
const scene = (title, roles, source, original) => ({ title, roles, source, original });
export const ensembleWorks = {
 'palace-draft-v4': {
  title:'토끼전', start:'claim', roles:['토끼','자라'],
  scenes:[
   scene('용왕 앞에서', ['토끼','자라'], '토생전 필사본 · 스캔 PDF23·27쪽', '토끼는 간을 몸 밖에 두고 다닌다고 말한다. 용왕은 처음에는 그 말을 의심한다.'),
   scene('돌아갈 조건', ['토끼','자라'], '토생전 필사본 · 스캔 PDF32~33쪽', '용왕은 간을 가져와 병을 낫게 해 달라고 하고 자라에게 토끼와 함께 가도록 한다.'),
   scene('육지에서', ['토끼','자라'], '토생전 필사본 · 스캔 PDF35~39쪽', '토끼는 간이 더위에 상했을지 모른다고 말한다. 자라가 자기 처지를 들어 애원하자, 토끼는 간을 마음대로 넣었다 뺐다 할 수 있겠느냐고 말한다.')],
  nodes:{
   claim:node(0,0,'용왕은 내 간으로 병을 고치려 한다. 자라가 곁에서 듣고 있다. 나는 어떻게 이곳을 벗어날까?',[
    choice('liver','간을 육지에 두고 왔다고 말하기','relay',{liverClaim:true}),choice('ask','자라에게 돌아갈 방법을 묻기','relay',{askedReturn:true}),choice('stop','간을 내줄 수 없다고 말하기','refusal',{refused:true})]),
   relay:node(0,1,'토끼의 말을 들었다. 나는 간을 직접 본 적이 없다. 용왕에게 무엇을 전할까?',[
    choice('quote','토끼에게 들은 말이라고 전하기','answer',{relay:'claim'}),choice('check','확인하지 못한 말이라고 함께 알리기','answer',{relay:'unchecked'}),choice('question','토끼에게 왕의 부탁에 어떻게 답할지 묻기','clarify')]),
   clarify:node(0,0,'자라가 내 대답을 기다린다. 무엇을 분명히 할까?',[
    choice('claim','육지에 간을 두었다는 말을 이어가기','answer',{liverClaim:true}),choice('return','먼저 육지로 보내 달라고 요청하기','answer',{askedReturn:true})]),
   answer:node(1,0,'용왕은 병을 고칠 간을 기다리고 있다. 돌아갈 허락을 받으려면 어떤 조건을 말할까?',[
    choice('escort','자라와 함께 육지로 가겠다고 요청하기','escort',{escortRequested:true},{when:{liverClaim:true}}),choice('alone','혼자 나가게 해 달라고 요청하기','alone',{aloneRequested:true},{when:{liverClaim:true}}),choice('claim-now','간을 육지에 두었다는 말을 꺼내기','answer',{liverClaim:true},{when:{liverClaim:false}}),choice('withdraw','간을 가져오겠다는 약속은 하지 않기','refusal',{refused:true})]),
   alone:node(1,1,'왕은 간을 기다린다. 나는 토끼를 혼자 보내도 된다는 명을 받지 않았다.',[
    choice('accompany','함께 가는 조건을 다시 전하기','escort'),choice('wait','허락 없이 보내지 않고 기다리기','end',{outcome:'용궁에서 돌아갈 조건을 정하지 못했다. 여기서 가상 체험을 마치고 원작의 귀환을 읽는다.'})]),
   escort:node(1,1,'용왕이 간을 가져오라며 함께 다녀오도록 한다. 나는 무엇을 확인할까?',[
    choice('mission','왕의 부탁을 다시 전하고 함께 나가기','shore',{onLand:true,missionRepeated:true}),choice('heard','간을 보지 못했다는 점을 말하고 함께 나가기','shore',{onLand:true,uncertaintyRepeated:true}),choice('delay','아직 확인하고 싶은 것이 있어 출발을 미루기','end',{outcome:'자라는 출발을 미뤘다. 토끼와 자라는 아직 용궁에 있다.'})]),
   shore:node(2,0,'자라와 육지에 닿았다. 자라는 간을 가져오기를 기다린다. 이제 나는 무엇을 말할까?',[
    choice('reveal','간을 몸 밖에 둘 수 없다고 밝히기','plea',{revealed:true}),choice('leave','용궁으로 돌아가지 않겠다고 말하기','plea',{leaving:true}),choice('hear','자라가 빈손으로 돌아가면 어떻게 되는지 묻기','plea',{askedTurtle:true})]),
   plea:node(2,1,'나는 간을 가져오라는 임무를 받았다. 토끼는 땅 위에 있고, 내가 받은 임무는 아직 끝나지 않았다.',[
    choice('plead','빈손으로 돌아갈 내 처지를 들어 부탁하기','last',{pleaded:true}),choice('confirm','토끼가 한 말의 뜻을 확인하기','last',{checked:true}),choice('report','돌아가서 내가 들은 일을 알리겠다고 말하기','last',{willReport:true})]),
   last:node(2,0,'자라의 대답을 들었다. 내 마지막 말을 전하자.',[
    choice('explain','내 목숨을 지키려 했다고 설명하기','end',{outcome:'토끼는 자신이 위협받았던 일을 설명했다. 자라에게는 아직 끝내지 못한 임무가 남아 있다.'}),choice('leave','돌아가지 않겠다는 뜻을 분명히 하기','end',{outcome:'토끼는 돌아가지 않겠다고 했다. 토끼의 벗어남과 자라의 남은 처지를 함께 읽어 본다.'})]),
   refusal:node(0,1,'토끼는 간을 내주겠다는 약속을 하지 않았다. 내가 왕에게 전할 수 있는 것은 들은 말이다.',[
    choice('relay','토끼가 약속하지 않았다고 알리기','end',{outcome:'간을 가져오겠다는 약속과 귀환 조건이 마련되지 않았다. 원작에서 토끼가 어떤 말을 꺼냈는지 읽는다.'}),choice('ask','토끼가 돌아갈 조건을 말하도록 요청하기','answer',{returnAsked:true},{when:{returnAsked:false}})])
  }, question:'용궁과 육지에서 토끼의 말은 어떻게 달리 들리나요? 자라의 말도 근거로 들어 보세요.'
 },
 'honggildong-v3': {
  title:'홍길동전',start:'moon',roles:['길동','아버지'],
  scenes:[
   scene('달밤의 부자',['길동','아버지'],'경판 30장본 · 원전 전사1080~1103행','길동은 아버지와 형을 제대로 부르지 못하는 서러움을 말한다. 아버지는 가엾게 여기면서도 크게 꾸짖는다.'),
   scene('다른 날, 어머니 방',['길동','어머니'],'경판 30장본 · 원전 전사1104~1135행','다른 날 길동은 어머니에게 떠나려는 뜻을 말한다. 어머니는 만류하고, 길동은 집안에서 자신을 해치려는 일을 말한다.'),
   scene('위협 뒤의 작별',['길동','아버지'],'경판 30장본 · 원전 전사1210~1242행','집안의 위협을 겪은 뒤 길동이 하직한다. 아버지는 이제 호부호형을 허락한다. 길동은 감사하면서도 떠나고 어머니에게도 작별한다.'),
   scene('집 밖에서 얻은 힘',['길동','아버지'],'경판 30장본 · 원전 전사1243~1362행','길동은 집을 나가 무리의 우두머리가 된다. 사찰을 속이고 재물을 빼앗는 대목 뒤에, 불의한 재물을 빼앗고 어려운 사람을 구제한다는 서술도 이어진다.')],
  nodes:{
   moon:node(0,0,'아버지가 내 앞에 있다. 큰일을 하고 싶지만, 집에서는 부르고 싶은 호칭도 마음대로 부르지 못한다.',[
    choice('wish','부르고 싶은 호칭을 말하기','father',{first:'호칭을 부르고 싶다는 마음'}),choice('hurt','서러운 까닭을 설명하기','father',{first:'서러움의 까닭'}),choice('ask','아버지가 나를 어떻게 보는지 묻기','father',{first:'아버지가 나를 보는 마음'})]),
   father:node(0,1,'길동이 내게 말을 꺼냈다. 아이가 가엾지만 집안의 법도도 마음에 걸린다.',[
    choice('listen','무엇이 가장 서러운지 더 묻기','reply',{father:'물음'}),choice('rule','집안의 법도를 들어 답하기','reply',{father:'법도'}),choice('comfort','가엾은 마음을 전하되 약속은 하지 않기','reply',{father:'위로'})]),
   reply:node(0,0,'아버지의 대답을 들었다. 오늘 밤 무엇을 더 전할까?',[
    choice('reason','내 바람이 무엇인지 더 설명하기','mother',{night:'바람을 설명함'}),choice('question','아버지가 염려하는 일을 묻기','mother',{night:'염려를 물음'}),choice('leave','오늘 대화를 마치고 물러나기','mother',{night:'물러남'})]),
   mother:node(1,0,'다른 날, 어머니의 방이다. 나는 집을 떠나려는 마음을 꺼낸다.',[
    choice('threat','집안에서 두려워하는 일을 알리기','mother-reply',{toldThreat:true}),choice('wish','집 밖에서 살고 싶은 뜻을 먼저 말하기','mother-reply',{toldWish:true}),choice('ask','어머니가 염려하는 일을 묻기','mother-reply',{askedMother:true})]),
   'mother-reply':node(1,1,'지금 나는 어머니를 맡는다. 길동이 떠나려는 말을 꺼냈다. 아이를 곁에 두고 싶은 마음이 있다.',[
    choice('why','떠나려는 까닭을 더 묻기','parting',{mother:'까닭을 물음'}),choice('stay','곁에 남기를 바라며 만류하기','parting',{mother:'만류함'}),choice('where','어디로 가려는지 묻기','parting',{mother:'행선지를 물음'})]),
   parting:node(2,0,'원작의 뒤이은 사건: 집안의 위협을 겪은 뒤다. 나는 아버지에게 하직하려 한다.',[
    choice('tell','떠날 뜻과 내가 겪은 일을 알리기','permission',{parting:'사정을 알림'}),choice('regret','모시지 못하는 아쉬움을 전하기','permission',{parting:'아쉬움을 전함'}),choice('ask','떠나는 내게 해 줄 말을 묻기','permission',{parting:'당부를 물음'})]),
   permission:node(2,1,'지금 나는 다시 아버지다. 원작의 이 자리에서 아버지는 호부호형을 허락한다. 떠나는 아이에게 어떤 말을 더 전할까?',[
    choice('safe','무사하기를 당부하기','farewell',{partingFather:'무사를 당부함'}),choice('ask','가려는 곳을 물어보기','farewell',{partingFather:'행선지를 물음'}),choice('heart','헤어지는 내 마음을 전하기','farewell',{partingFather:'마음을 전함'})]),
   farewell:node(2,0,'부를 수 있게 된 호칭과 떠나려는 마음이 함께 남아 있다. 아버지에게 답하고 작별하자.',[
    choice('thanks','허락에 고마움을 전하고 떠나기','outside',{farewell:'허락에 감사함'}),choice('worry','떠나도 남는 염려를 전하기','outside',{farewell:'남은 염려를 전함'}),choice('wish','다시 만날 바람을 전하기','outside',{farewell:'재회를 바람'})]),
   outside:node(3,0,'여기서 가상 대화를 마친다. 원작의 길동은 어머니에게도 하직하고 집 밖에서 무리의 우두머리가 된다. 힘을 얻은 뒤의 행동까지 원작에서 이어 읽자.',[choice('read','원작의 앞뒤 대목과 견주기','end',{outcome:'집 안에서의 호칭과 집 밖에서 얻은 힘을 함께 읽는다. 길동의 행동에 공감한 부분과 다시 생각하게 된 부분을 구별한다.'})],{kind:'bridge'})
  },question:'호부호형을 허락받은 뒤에도 길동은 떠납니다. 앞의 대화와 집 밖의 행동을 함께 읽으면 길동이 어떻게 보이나요?'
 },
 'happy-prince-v1': {
  title:'행복한 왕자',start:'ruby-request',roles:['왕자','제비'],
  scenes:[
   scene('첫 번째 밤, 루비',['왕자','제비'],'Wilde, The Happy Prince · Gutenberg902 · 전사598~688행','왕자는 재봉하는 어머니와 아픈 아이에게 루비를 보내 달라고 한다. 제비는 한 밤 머물러 루비를 전하고 돌아와 이야기한다. 어머니는 전달할 때 잠들어 있다.'),
   scene('다음 밤, 한쪽 눈',['왕자','제비'],'Gutenberg902 · 전사716행 이후','왕자는 춥고 배고픈 작가에게 눈의 보석을 보내 달라고 한다. 제비는 주저하다가 보석을 전한다. 작가는 누가 보냈는지 알지 못한다.'),
   scene('남은 눈과 머무름',['왕자','제비'],'Gutenberg902 · 전사788~858행','왕자는 성냥을 망가뜨린 소녀에게 다른 눈의 보석을 주려 한다. 제비는 왕자가 볼 수 없게 되자 곁에 남는다.'),
   scene('보이지 않는 도시',['왕자','제비'],'Gutenberg902 · 전사858~990행','제비는 도시의 어려운 사람들을 보고 왕자에게 전한다. 왕자는 금박을 나누어 준다. 겨울에 제비가 죽고 왕자의 심장이 갈라진다. 사람들과 마지막 장면의 가치 판단은 서로 다르다.')],
  nodes:{
   'ruby-request':node(0,0,'나는 높은 곳의 동상이다. 아픈 아이와 재봉하는 어머니를 보지만 움직일 수 없다. 여행 중인 제비가 내 곁에 있다.',[
    choice('request','루비를 전해 달라고 부탁하기','ruby-answer',{requested:'ruby'}),choice('ask','제비가 어디로 가는 길인지 먼저 묻기','travel'),choice('withdraw','이번 부탁을 하지 않기','end',{outcome:'왕자는 부탁하지 않았다. 루비는 동상에 남았다. 실제 원작에서 부탁과 응답이 어떻게 이어졌는지 읽는다.'})]),
   travel:node(0,1,'나는 따뜻한 이집트로 가는 길이다. 왕자가 내 여행을 물었다.',[choice('tell','이집트로 가려는 계획을 말하기','ruby-again',{travelTold:true}),choice('ask','왕자가 나를 부른 까닭 묻기','ruby-again',{reasonAsked:true})]),
   'ruby-again':node(0,0,'제비의 대답을 들었다. 도움이 필요한 사람들에게 루비를 보내고 싶다.',[choice('request','하룻밤 머물러 루비를 전해 달라고 부탁하기','ruby-answer',{requested:'ruby'}),choice('withdraw','여행을 보내 주고 부탁을 거두기','end',{outcome:'왕자는 부탁을 거두었다. 제비의 전달은 일어나지 않았다.'})]),
   'ruby-answer':node(0,1,'왕자가 루비를 전해 달라고 부탁했다. 내가 맡아야 실제로 옮길 수 있다.',[choice('accept','한 밤 머물러 맡겠다고 답하기','ruby-deliver',{acceptedRuby:true}),choice('question','어머니와 아이의 사정을 더 묻기','ruby-explain'),choice('decline','여행을 계속하려고 거절하기','end',{outcome:'제비는 부탁을 거절했다. 루비는 전달되지 않았다.'})]),
   'ruby-explain':node(0,0,'아이는 아프고 어머니는 재봉을 하고 있다. 나는 그곳에 갈 수 없다.',[choice('explain','내가 본 사정을 설명하고 다시 부탁하기','ruby-reanswer',{explained:true}),choice('withdraw','부탁을 거두기','end',{outcome:'왕자는 부탁을 거두었다. 루비는 동상에 남아 있다.'})]),
   'ruby-reanswer':node(0,1,'왕자가 사정을 설명했다. 이번 부탁에 답하자.',[choice('accept','맡겠다고 답하기','ruby-deliver',{acceptedRuby:true}),choice('decline','떠나겠다고 답하기','end',{outcome:'제비는 떠나겠다고 했다. 루비는 전달되지 않았다.'})]),
   'ruby-deliver':node(0,1,'부탁을 맡았다. 아직 루비를 전달하지는 않았다.',[choice('deliver','루비를 가지고 어머니의 집으로 가기','ruby-observe',{rubyDelivered:true}),choice('return','왕자에게 돌아가 맡을 수 없다고 알리기','end',{outcome:'제비는 전달 전에 그만두겠다고 알렸다. 루비를 받은 사람은 없다.'})]),
   'ruby-observe':node(0,1,'어머니는 잠들어 있다. 나는 골무 옆에 루비를 놓았다. 아픈 아이가 보인다.',[choice('fan','날개로 아이에게 바람을 보내기','ruby-report',{fanned:true}),choice('watch','아이의 모습을 살펴보고 돌아가기','ruby-report',{observed:true})],{private:true}),
   'ruby-report':node(0,1,'왕자에게 돌아왔다. 내가 현장에서 본 일을 전할까?',[choice('report','어머니가 잠들어 있었고 루비를 놓았다고 알리기','eye-request',{reportedRuby:true}),choice('brief','전달을 마쳤다는 것만 알리기','eye-request',{reportedDelivery:true})]),
   'eye-request':node(1,0,'다음 밤이다. 춥고 배고파 글을 마치지 못하는 작가가 보인다. 내 눈에는 보석이 있다.',[choice('request','한쪽 눈의 보석을 전해 달라고 부탁하기','eye-answer',{requested:'eye'}),choice('stop','눈의 보석은 보내지 않기로 하기','end',{outcome:'왕자는 눈의 보석을 남겼다. 도시를 바라볼 수 있는 두 눈이 남아 있다.'})]),
   'eye-answer':node(1,1,'왕자는 눈의 보석을 보내 달라고 한다. 나는 그 부탁에 주저한다.',[choice('deliver','부탁을 받아 작가에게 보석을 전하기','last-request',{eyesGiven:1}),choice('object','눈을 떼는 일에 반대하기','eye-reply',{objectedEye:true}),choice('leave','이번에는 여행을 계속하겠다고 말하기','end',{outcome:'제비는 이번 전달을 하지 않았다. 왕자에게 두 눈의 보석이 남아 있다.'})]),
   'eye-reply':node(1,0,'제비가 눈의 보석을 떼는 일에 반대했다.',[choice('ask','도움을 주고 싶은 뜻을 설명하고 다시 요청하기','eye-final'),choice('withdraw','눈의 보석을 남기기로 하기','end',{outcome:'왕자는 제비의 반대를 듣고 요청을 거두었다. 눈의 보석은 남아 있다.'})]),
   'eye-final':node(1,1,'왕자의 뜻을 들었다. 내 대답이 필요하다.',[choice('deliver','보석을 전하기','last-request',{eyesGiven:1}),choice('decline','그래도 눈의 보석은 떼지 않기','end',{outcome:'제비는 눈의 보석을 떼지 않았다. 요청만으로 전달은 일어나지 않았다.'})]),
   'last-request':node(2,0,'그 다음 밤이다. 성냥을 망가뜨린 소녀가 보인다. 남은 눈의 보석을 주면 나는 더 볼 수 없다.',[choice('request','남은 눈의 보석도 부탁하기','last-answer'),choice('keep','남은 눈의 보석을 지키기','end',{outcome:'한쪽 눈의 보석은 남겼다. 원작의 왕자가 다른 눈까지 준 일을 다시 읽는다.'})]),
   'last-answer':node(2,1,'이번 보석까지 전하면 왕자는 볼 수 없게 된다. 내가 결정할 차례다.',[choice('deliver','소녀에게 보석을 전하고 왕자 곁에 남기','city',{eyesGiven:2,staying:true}),choice('decline','더는 눈의 보석을 떼지 않겠다고 답하기','end',{outcome:'제비는 남은 눈의 보석을 떼지 않았다. 왕자는 한쪽 눈으로 도시를 바라볼 수 있다.'})]),
   city:node(3,1,'왕자는 이제 앞을 볼 수 없다. 도시를 살피니 굶주린 아이들과 문 앞에 앉은 사람들이 보인다.',[choice('tell','도시에서 본 어려움을 왕자에게 보고하기','gold',{cityReported:true},{public:true}),choice('stay','보고를 미루고 왕자 곁에 머물기','end',{outcome:'제비는 곁에 머물렀지만 도시의 사정을 아직 전하지 않았다. 왕자가 그 보고를 듣고 했던 일을 원작에서 읽는다.'})],{private:true}),
   gold:node(3,0,'제비가 도시에서 본 어려움을 내게 전했다. 내 몸에는 금박이 남아 있다.',[choice('request','금박을 떼어 나누어 달라고 부탁하기','gold-answer'),choice('ask','제비가 계속 날 수 있을지 묻기','capacity',{askedCapacity:true}),choice('stop','새 부탁을 멈추기','end',{outcome:'왕자는 새 부탁을 멈췄다. 원작의 금박과 마지막 장면을 따로 읽는다.'})]),
   capacity:node(3,1,'왕자가 내가 계속 날 수 있는지 물었다. 내 상태를 먼저 전하자.',[choice('able','아직 날 수 있다고 알리기','gold-request',{capacity:'able'}),choice('tired','지금은 쉬어야 한다고 알리기','end',{outcome:'제비는 쉬어야 한다고 말했다. 왕자는 아직 금박을 나누어 달라는 부탁을 하지 않았다.'})]),
   'gold-request':node(3,0,'제비는 아직 날 수 있다고 말했다. 금박에 대해 부탁할까?',[choice('request','금박을 나누어 달라고 부탁하기','gold-answer'),choice('rest','부탁하지 않고 함께 머물기','end',{outcome:'왕자는 새 부탁을 하지 않았다. 금박은 남아 있다.'})]),
   'gold-answer':node(3,1,'왕자가 내게 말을 전했다. 나는 어떻게 답할까?',[choice('give','금박을 나누어 주겠다고 답하고 전하기','end',{goldGiven:true,outcome:'제비가 금박을 전했다. 여기서 체험을 마치고 겨울의 제비와 동상을 보는 사람들의 말을 원작에서 읽는다.'}),choice('rest','지금은 쉬어야 한다고 답하기','end',{outcome:'제비는 쉬겠다고 답했다. 금박은 아직 전하지 않았다. 그 뒤의 원작은 별도로 읽는다.'})])
  },question:'왕자의 부탁과 제비의 응답 중 무엇이 다음 일을 바꾸었나요? 원작에서 두 인물의 마음을 읽을 수 있는 말을 짚어 보세요.'
 },
 'everlasting-shirt-v1': {
  title:'만년 샤쓰',start:'shoes',roles:['창남','선생님'],
  scenes:[
   scene('운동장에 온 창남',['창남','선생님'],'만년 셔츠 · 전사940~1060행','창남은 재치가 있고 먼 길을 걸어 학교에 온다. 신발을 고쳐 신느라 늦기도 한다. 겉모습만으로 그의 생활을 다 알 수는 없다.'),
   scene('첫날, 겉옷 아래',['창남','선생님'],'만년 셔츠 · 전사1060~1165행','체조 시간 선생님은 겉옷을 벗으라고 한다. 창남은 안에 셔츠를 입지 않았다. 선생님은 끝내 울먹이고 겉옷을 입도록 한다.'),
   scene('다음 날, 바지와 짚신',['창남','선생님'],'만년 셔츠 · 전사1165~1245행','다음 날 창남은 바지와 짚신 차림으로 온다. 화재와 이웃에게 옷을 준 사정을 말하고, 앞을 보지 못하는 어머니께 자기 셔츠도 드렸음을 밝힌다. 반 아이들은 조용해진다.')],
  nodes:{
   shoes:node(0,1,'창남이 운동장에 왔다. 신발과 옷차림이 눈에 들어온다. 나는 아직 그 집에서 있었던 일을 모른다.',[choice('ask','신발을 고쳐 신은 까닭을 묻기','explain'),choice('greet','먼 길을 온 창남에게 말을 건네기','explain'),choice('observe','지금 보이는 모습부터 확인하기','explain')]),
   explain:node(0,0,'나는 먼 길을 걸어 학교에 온다. 선생님이 내 모습을 보고 말을 건넸다.',[choice('shoes','고쳐 신은 신발 이야기를 하기','jacket',{shoesTold:true}),choice('fire','마을에 불이 났던 사정을 먼저 말하기','jacket',{fireKnown:true}),choice('private','사정은 따로 말하고 싶다고 하기','jacket',{privateAsked:true})]),
   jacket:node(1,0,'체조 시간이다. 나는 겉옷 안에 셔츠가 없다. 선생님이 겉옷에 대해 말한다. 어떻게 내 상황을 전할까?',[choice('tell','안에 셔츠가 없다고 말하기','teacher',{shirtKnown:true}),choice('ask','겉옷을 입고 함께하겠다고 말하기','teacher',{keepJacket:true}),choice('private','따로 설명할 시간을 부탁하기','teacher',{privateAsked:true})]),
   teacher:node(1,1,'창남의 말을 들었다. 아직 듣지 않은 사정까지 안다고 생각하지 말자. 어떻게 답할까?',[choice('allow','겉옷을 입고 함께하도록 답하기','today',{jacketAllowed:true}),choice('listen','따로 사정을 들을 시간을 주기','today',{privateAllowed:true}),choice('question','창남이 말하고 싶은 범위를 물어보기','today',{askedScope:true})]),
   today:node(1,0,'선생님의 응답을 들었다. 오늘 어떤 말을 더 전할까?',[choice('fire','불이 난 마을 이야기를 전하기','tomorrow',{fireKnown:true}),choice('mother','어머니께 셔츠를 드린 사정을 전하기','tomorrow',{motherKnown:true}),choice('wait','자세한 사정은 나중에 이야기하기','tomorrow',{later:true})]),
   tomorrow:node(2,1,'다음 날이다. 창남은 바지와 짚신 차림으로 왔다. 어제 들은 말을 기억하며 오늘의 사정을 묻는다.',[choice('ask','바지와 짚신에 얽힌 사정 묻기','next-explain'),choice('remember','어제 들은 이야기와 오늘 모습을 연결해 묻기','next-explain'),choice('space','창남이 설명할 때까지 기다리기','next-explain')],{variants:[{when:{fireKnown:true},text:'다음 날이다. 나는 어제 마을의 화재 이야기를 들었다. 바지와 짚신을 신은 창남에게 아직 듣지 못한 사정을 묻는다.'}]}),
   'next-explain':node(2,0,'원작에서 창남은 이웃에게 옷을 주고, 어머니께는 셔츠가 더 있다고 말하며 자기 셔츠를 드렸다. 나는 어떤 사정을 더 전할까?',[choice('neighbors','이웃에게 옷을 나누어 준 사정을 전하기','last',{neighborsKnown:true}),choice('mother','어머니께 셔츠를 드린 일을 설명하기','last',{motherKnown:true}),choice('limit','지금 말하고 싶은 부분까지만 설명하기','last',{limitedDisclosure:true})]),
   last:node(2,1,'창남이 말한 사정을 들었다. 처음 옷차림을 보았을 때의 생각과 견주어 어떤 말을 돌려줄까?',[choice('revise','처음에 다 알지 못했던 점을 전하기','end',{outcome:'선생님은 처음에 알지 못했던 점을 말했다. 원작의 웃음과 뒤의 침묵을 함께 읽는다.'}),choice('ask','아직 모르는 부분을 조심스럽게 묻기','end',{outcome:'선생님은 아직 모르는 점이 있음을 남겼다. 창남이 말한 것과 독자가 추측한 것을 구별한다.'}),choice('thanks','이야기를 들었다고 답하고 기다리기','end',{outcome:'선생님은 이야기를 듣고 기다렸다. 원작의 반응과 이 체험의 반응을 비교한다.'})])
  },question:'창남의 겉모습을 보았을 때와 사정을 들은 뒤, 같은 말이 어떻게 달리 들리나요? 원작의 웃음과 침묵을 근거로 읽어 보세요.'
 },
 'emperor-clothes-v1': {
  title:'벌거벗은 임금님',start:'loom',roles:['신하','임금'],
  scenes:[
   scene('옷감 확인',['신하','임금'],'Keiserens nye Klæder · 전사995~1026행','직공들은 어리석거나 직무에 맞지 않으면 옷감이 보이지 않는다고 주장한다. 첫 신하는 빈 베틀을 보고도 아름답다고 말한다.'),
   scene('보고를 받은 임금',['신하','임금'],'Keiserens nye Klæder · 전사1025~1045행','다른 관리도 확인하러 가서 칭찬한다. 임금도 직접 가서 보지 못하지만 아름답다고 한다. 속마음과 공개한 말이 갈라진다.'),
   scene('행진과 아이의 말',['신하','임금'],'Keiserens nye Klæder · 전사1045~1070행','행진에서 아이가 아무것도 입지 않았다고 말한다. 그 말은 퍼지고 사람들도 말한다. 임금은 그 말이 맞다고 여기면서도 행진을 계속한다.')],
  nodes:{
   loom:node(0,0,'내 앞에 빈 베틀이 있다. 직공들은 무능하면 옷감이 보이지 않는다고 말한다. 나는 무엇을 확인할까?',[choice('look','베틀에 실제로 무엇이 있는지 다시 보기','report',{checked:true}),choice('ask','직공들이 말하는 무늬를 물어보기','report',{heardPattern:true}),choice('return','본 것을 기억하고 임금에게 돌아가기','report')],{private:true}),
   report:node(0,0,'내가 본 것과 직공들이 주장한 것은 같지 않다. 임금에게 무엇을 보고할까?',[choice('truth','아무 옷감도 보지 못했다고 말하기','king',{report:'empty'}),choice('praise','직공에게 들은 무늬를 칭찬하며 보고하기','king',{report:'praise'}),choice('uncertain','확신할 수 없어 더 확인해야 한다고 보고하기','king',{report:'uncertain'})]),
   king:node(1,1,'신하의 보고를 받았다. 내 지위에 어울리지 않으면 보이지 않는다는 말이 마음에 걸린다.',[choice('inspect','내가 직접 옷감을 확인하러 가기','inspection',{inspect:true}),choice('question','신하가 직접 본 것인지 다시 묻기','question'),choice('delay','확실해질 때까지 행진 준비를 미루기','end',{outcome:'임금은 행진 준비를 미뤘다. 아직 행진은 시작되지 않았다. 원작의 직접 확인과 행진을 읽는다.'})]),
   question:node(1,0,'임금이 내가 직접 무엇을 보았는지 묻는다. 앞서 한 보고를 어떻게 이어갈까?',[choice('admit','옷감을 보지 못했다고 분명히 하기','after-question',{report:'empty'}),choice('repeat','앞서 한 칭찬을 이어가기','after-question',{report:'praise'},{when:{report:'praise'}}),choice('separate','직공에게 들은 말과 본 것을 구별하기','after-question',{report:'uncertain'})]),
   'after-question':node(1,1,'신하에게 다시 물어보고 대답을 들었다. 다음에는 어떻게 확인할까?',[choice('inspect','내가 직접 옷감을 보러 가기','inspection',{inspect:true}),choice('delay','행진 준비를 미루고 더 확인하기','end',{outcome:'임금은 준비를 미루었다. 직접 확인과 행진은 아직 일어나지 않았다.'})]),
   inspection:node(1,1,'직접 간 자리에도 빈 베틀이 있다. 내 눈에 보이는 것과 다른 이의 칭찬을 함께 생각한다. 공개적으로 어떻게 말할까?',[choice('praise','아름답다고 말하고 행진 준비를 계속하기','public',{procession:true,publicClaim:'praise'}),choice('admit','옷감이 보이지 않는다고 밝히기','truth-response',{publicClaim:'empty'}),choice('delay','지금 결정하지 않고 준비를 멈추기','end',{outcome:'임금은 준비를 멈췄다. 행진은 아직 시작되지 않았다.'})]),
   'truth-response':node(1,0,'임금은 옷감이 보이지 않는다고 밝혔다. 내가 앞서 임금에게 한 보고를 다시 떠올린다.',[choice('confirm','나도 직접 본 사실을 말하기','end',{outcome:'신하와 임금은 본 것을 다시 말했다. 여기서 가상 경로를 마치고 원작의 행진과 견준다.'}),choice('own','내가 앞서 했던 보고를 설명하기','end',{outcome:'신하는 앞 보고를 설명했다. 임금의 공개 발언 때문에 이후의 조건이 원작과 달라졌다.'})]),
   public:node(2,0,'행진이 시작되고 아이의 말이 퍼진다. 원작에서는 사람들이 임금이 아무것도 입지 않았다고 말한다. 내 앞 보고와 지금 들리는 말은 어떤가?',[choice('tell','아이와 사람들이 하는 말을 임금에게 전하기','last',{heardPublic:true}),choice('correct','내 앞 보고를 바로잡겠다고 말하기','last',{corrected:true}),choice('keep','내 앞 보고를 유지하기','last',{kept:true})]),
   last:node(2,1,'아이와 사람들의 말이 들리고 신하도 내게 답했다. 이제 어떤 행동을 할까?',[choice('continue','들었지만 행진은 계속하기','end',{outcome:'임금은 행진을 계속했다. 원작의 속마음과 끝까지 이어 간 행동을 함께 읽는다.'}),choice('pause','행진을 멈추고 들은 말에 답하기','end',{outcome:'임금은 행진을 멈췄다. 이 선택은 끝까지 행진하는 원작과 다르다.'}),choice('ask','신하에게 앞 보고를 다시 묻기','end',{outcome:'임금은 앞 보고를 다시 물었다. 여기서 체험을 마치고 원작의 결말과 비교한다.'})])
  },question:'본 것·남에게 한 말·마지막 행동은 서로 같았나요? 원작의 임금이 행진을 계속한 대목을 근거로 해석해 보세요.'
 }
};
export const ensembleFor = value => isEnsemble(value) ? ensembleWorks[value.episode] : null;
