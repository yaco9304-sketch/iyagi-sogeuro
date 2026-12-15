import { pictureWorks, emperorProposalWorks } from './ensemble-picture-scenes.js';

// Keep each arrival in the manuscript digest. No previous room or stored event is rewritten.
/** @type {typeof pictureWorks} */
export const responsiveWorks = Object.fromEntries(
 Object.entries({...pictureWorks, ...emperorProposalWorks}).map(([key,book]) => [key, {...book,nodes:{...book.nodes}}])
);
const rabbit = responsiveWorks['palace-draft-v4'];
const family = responsiveWorks['honggildong-v3'];
const prince = responsiveWorks['happy-prince-v1'];
const shirt = responsiveWorks['everlasting-shirt-v1'];
const emperor = responsiveWorks['emperor-clothes-v1'];

// The cue describes the selected action. A player's edited line remains a separate, verbatim event.
function respond(work, from, to, cues, join = (cue,body) => cue + '\n\n' + body) {
 const target = work.nodes[to];
 const arrivals = {...target.arrivals};
 arrivals[from] = Object.fromEntries(Object.entries(cues).map(([action,cue]) => [action,join(cue,target.text,action)]));
 work.nodes[to] = {...target,arrivals};
}
const firstLine = (cue,text) => cue + text.slice(text.indexOf('.')+1);
const firstParagraph = (cue,text) => cue + text.slice(text.indexOf('\n\n'));

respond(rabbit,'claim','relay',{
 liver:'간을 육지에 두고 왔다고? 토끼를 등에 태우고도 나는 그런 말을 한마디도 듣지 못했다.',
 ask:'토끼가 내게 육지로 돌아갈 길을 묻는다. 길은 내가 잘 안다. 하지만 용왕 앞에서 돌아가자는 말을 어떻게 꺼내지?'
});
respond(rabbit,'need-answer','relay',{
 return:'토끼가 돌아갈 방법을 함께 찾자고 한다. 토끼를 데려온 내가 이번에는 데려다줄 길을 찾아야 한다.',
 claim:'왕의 명을 들은 토끼가 이제야 간 이야기를 꺼낸다. 간은 육지에 두고 왔다고 한다.'
});
respond(rabbit,'relay','answer',{
 quote:'자라가 용왕께 내 말을 옮긴다. 자라의 입에서 내 이야기가 나오자 용왕의 눈길이 내게로 온다.',
 check:'자라는 내 말을 옮기고는 직접 확인하지 못했다고 덧붙였다. 이제 용왕은 내게 무엇을 보여 달라고 할까?'
});
respond(rabbit,'evidence-report','answer',{
 both:'자라는 내가 한 말에 이어 자기가 확인하지 못한 일까지 아뢰었다. 내가 더 들려줄 만한 일이 있을까?',
 quote:'자라는 나한테서 들은 이야기라고 밝히고 내 말을 용왕께 전했다. 그 말에 답할 차례가 내게 돌아왔다.'
});
respond(rabbit,'need-explain','need-answer',{
 distinguish:'자라는 용왕께 받은 명을 말하고는 자기도 미처 확인하지 못한 것이 있다고 했다.',
 mission:'자라는 병든 용왕의 약을 구해 오라는 명을 받았다고 했다.'
},firstLine);
respond(rabbit,'evidence-reply','evidence-report',{
 claim:'토끼는 간이 육지에 있다는 말을 굽히지 않는다.',
 limit:'토끼가 여기서는 간을 보여 줄 수 없다고 한다. 그렇다면 내가 용왕께 보여 드릴 수 있는 것은 무엇일까?'
},firstLine);
respond(rabbit,'escort','travel-condition',{
 mission:'용왕의 허락이 떨어지자 자라는 왕의 부탁을 내게 다시 일러 주었다.',
 heard:'용왕의 허락이 떨어졌다. 자라는 아직 내 간을 보지 못했다고 말하며 문으로 향했다.'
},firstLine);

respond(family,'moon','father',{
 wish:'길동이 나를 아버지라 부르고 싶다고 한다. 아이의 입에서 그 한마디가 나오자 걸음이 멎었다.',
 hurt:'길동이 무슨 일이 그토록 서러웠는지 들려준다. 나는 아이가 말을 마칠 때까지 뜰에 서 있었다.',
 ask:'나에게 길동은 어떤 아이냐고, 길동이 내 눈을 보며 묻는다. 대답을 기다리는 얼굴에 어릴 적 모습이 겹친다.'
});
respond(family,'mother','mother-reply',{
 threat:'길동이 내 곁에 앉아 이 집에서 무엇이 두려운지 털어놓는다.',
 wish:'길동이 집 밖에서 살아 보고 싶다고 한다. 내 곁을 떠난다는 말이 오늘따라 가깝게 들린다.',
 ask:'길동이 내게 무엇이 걱정되느냐고 묻는다. 아이의 사정을 물으려던 참에 내가 먼저 대답하게 되었다.'
},firstLine);
respond(family,'gildong-example','father-listening',{
 name:'길동은 나를 아버지라 부르고 싶은 순간을 하나하나 짚었다. 아이가 바라는 한마디를 내가 이 집에서 허락할 수 있을까?',
 place:'길동이 형과 자기가 이 집에서 어떤 대우를 받는지 나란히 들려준다. 두 아이를 다른 자리에 세운 사람 중에는 나도 있다.',
 pause:'길동은 입을 열었다가 다 말하기 어렵다며 멈췄다. 내가 못 들은 이야기를 짐작으로 채울 수는 없다. 지금껏 들은 이야기만 해도 마음에 걸린다.'
},firstParagraph);
respond(family,'father-reason','gildong-rule-answer',{
 fear:'아버지는 내 마음을 달래 주면 내가 집안의 법도를 넘을까 염려하셨다.',
 custom:'아버지는 이 집에서 태어난 신분에 따라 지켜야 하는 법도를 말씀하셨다.'
},firstLine);
respond(family,'mother-plan','gildong-plan',{
 where:'어머니는 어디서 어떻게 지낼 셈이냐고 물으셨다.',
 return:'어머니는 나와 다시 만날 날을 생각해 두었는지 물으셨다.'
},firstLine);
respond(family,'gildong-mother-answer','mother-detail',{
 threat:'길동이 이 집에서 두려워하는 일을 조금 더 들려주었다.',
 wish:'길동이 집을 나가 어떤 삶을 살고 싶은지 내게 들려주었다.',
 limit:'길동은 아직 다 털어놓기 어렵다고 했다. 말을 멈춘 아이 옆에 나도 잠시 말없이 앉아 있었다.'
},firstLine);
respond(family,'gildong-plan','mother-detail',{
 unknown:'길동은 앞으로의 일을 다 정해 두지는 못했다고 한다.',
 wish:'길동도 다시 만나고 싶다고 한다. 다만 그날이 언제일지는 약속하지 못했다.',
 threat:'길동은 떠난 뒤의 계획에 앞서 지금 이 집에서 두려운 일부터 꺼냈다.'
},firstLine);
respond(family,'mother-detail','gildong-mother-decision',{
 stay:'어머니는 오늘만이라도 곁에 머물러 이야기를 더 나눌 수 있겠느냐고 물으셨다.',
 return:'어머니는 떨어져 지낼 일이 걱정된다며 다시 만날 날을 기다리겠다고 하셨다.',
 space:'어머니는 내가 미처 하지 못한 말까지 캐묻지는 않겠다고 하셨다. 한동안 등잔불만 바라보았다.'
},firstLine);

respond(prince,'travel','ruby-again',{
 tell:'제비는 이집트로 가는 길이라고 했다. 내가 높은 기둥 위에서 볼 수 있는 곳보다 훨씬 먼 곳이다. 내 부탁을 들어주려면 제비는 그 먼 길을 하루 늦게 떠나야 한다.',
 ask:'제비가 왜 자기를 불렀느냐고 묻는다. 내 눈에는 저 창 안의 아이가 보이지만, 내 발치에 앉은 제비에게도 아이가 보일까? 어디부터 이야기해야 할까?'
},firstParagraph);
respond(prince,'eye-request','eye-answer',{
 'request-tell':'왕자가 내게 눈의 보석을 전해 달라고 했다. 부리 끝으로 단단한 돌턱을 한번 짚어 보았다.',
 'request-ask':'왕자가 눈의 보석을 전해 줄 수 있겠느냐고 묻는다. 나는 금세 대답하지 못하고 고개를 들었다.'
});
respond(prince,'gold','gold-answer',{
 request:'왕자가 몸에 붙은 금박을 한 장씩 떼어 사람들에게 나눠 달라고 한다.',
 'report-back':'왕자는 금박을 나눠 준 뒤에 내가 본 일도 들려 달라고 했다. 돌아와 전할 이야기를 내가 눈에 담아 두어야 한다.'
},firstLine);
respond(prince,'ruby-next-reply','ruby-travel-choice',{
 thanks:'왕자는 루비를 옮겨 줘서 고맙다며 이제 내가 무얼 하고 싶은지 물었다.',
 wish:'왕자는 내가 더 머물렀으면 좋겠다고 했다. 하지만 떠날지 남을지는 내게 맡겼다.'
},firstLine);
const nextNight = prince.nodes['ruby-next-plan'];
prince.nodes['ruby-next-plan'] = {...nextNight, variants:[
 ...nextNight.variants,
 {when:{rubyAnswer:'thanks',rubyPlace:'hand'},text:firstParagraph('어머니가 루비를 받고 물으신 말을 옮기자 왕자는 내게 소식을 가져다줘서 고맙다고 했다. 이제 내 부리에도, 왕자의 칼자루에도 루비는 없다. 돌턱에 앉아 날개를 접으니 바람이 한결 차갑다.',nextNight.text)},
 {when:{rubyAnswer:'thanks',rubyMessage:'child'},text:firstParagraph('아이의 말을 전하자 왕자는 고맙다고 했다. 방 안에서 들은 작은 목소리가 아직도 내 귀에 생생하다.',nextNight.text)}
]};

respond(shirt,'shoes','explain',{
 ask:'선생님이 내 구두를 보고 어떻게 고쳐 신었느냐고 물으셨다. 나도 모르게 발끝을 내려다보았다.',
 greet:'선생님이 먼 길을 걸어온 내게 말을 건네셨다. 교문에 들어서고 나니 발에 힘이 조금 풀린다.',
 observe:'선생님이 내 쪽을 바라보신다. 아직 아무것도 묻지 않으셨다. 운동장 흙 위에 내 발자국이 나란히 찍혀 있다.'
});
respond(shirt,'jacket','teacher',{
 tell:'저고리 안에 셔츠가 없다는 창남의 말에 나는 줄을 맞추던 손을 멈추었다.',
 ask:'창남이 저고리를 입은 채 체조를 함께하고 싶다고 한다. 운동장에서는 아이들이 줄을 맞춘다.',
 private:'창남이 내게 따로 이야기할 수 있느냐고 묻는다. 줄을 맞추는 아이들이 바로 곁에 있다.'
},(cue,text)=>cue+' '+text.slice(text.indexOf('내가 같은 차림')));
respond(shirt,'teacher','today',{
 listen:'선생님은 내 이야기를 따로 들어 주실 시간을 내셨다.',
 question:'선생님이 내가 어디까지 이야기하고 싶은지 먼저 물으셨다.',
 defer:'선생님은 지금 다 설명할 필요가 없다며 나중에 듣겠다고 하셨다.'
},firstLine);
respond(shirt,'teacher-follow','today',{
 acknowledge:'선생님은 내가 방금 한 동작을 보시고 그대로 이어 가도 된다고 하셨다.',
 listen:'선생님이 아직 할 말이 있으면 들려 달라고 하셨다.'
},firstLine);
respond(shirt,'teacher-private','today',{
 'keep-jacket':'선생님은 내가 한 이야기까지만 들으시고 저고리를 입고 체조해도 된다고 하셨다.',
 time:'선생님은 내가 더 이야기하고 싶을 때 다시 듣겠다고 하셨다.'
},firstLine);
respond(shirt,'quiet-question','quiet-answer',{
 shoes:'선생님은 우리 둘만 있는 자리에서 구두를 고쳐 신고 걷기가 어땠느냐고 물으셨다.',
 school:'선생님은 따로 나를 불러 먼 길을 걸어와 수업을 듣기가 힘들지는 않으냐고 물으셨다.'
},firstLine);
respond(shirt,'participation-response','private-detail',{
 private:'선생님이 아이들 곁에서 조금 떨어져 내 이야기를 들을 시간을 내셨다.',
 scope:'선생님은 지금 말할 수 있는 만큼만 이야기해 달라고 하셨다.'
},firstLine);
respond(shirt,'private-detail','teacher-private',{
 fire:'창남이 나한테만 마을에 불이 난 일을 이야기했다. 운동장에서 구두와 저고리를 보았을 때는 알 수 없던 일이다.',
 mother:'창남은 어머니께 셔츠를 드렸다는 데서 이야기를 맺었다. 그 뒤의 이야기는 듣지 못했다.',
 later:'창남이는 지금은 더 이야기하기 어렵다고 했다. 나는 아직 이 아이가 어떤 일을 겪었는지 다 알 수 없다.'
},firstParagraph);

respond(emperor,'report','king',{
 truth:'신하는 옷감이 보이지 않았다고 했다. 내 귀를 의심했다. 베틀 앞에 선 신하의 눈에 아무것도 보이지 않았다니.',
 praise:'신하가 무늬를 칭찬한다. 나는 아직 그 방에 가 보지도 않았는데, 벌써 새 옷을 입은 내 모습이 떠오른다.',
 uncertain:'신하는 한 번 더 확인해야겠다고 했다. 그토록 믿고 보낸 신하가 어째서 바로 대답하지 못할까?'
});
respond(emperor,'question','after-question',{
 admit:'다시 물으니 신하는 옷감을 보지 못했다고 분명히 말했다. 나도 베틀 앞에 가면 무엇이 보일까?',
 repeat:'신하는 아까처럼 옷감을 칭찬했다. 두 번 같은 대답을 들었다. 그래도 나는 아직 그 옷감을 만져 본 적이 없다.',
 separate:'신하는 직공의 설명과 제 눈으로 본 일을 나누어 말했다. 방금 들은 이야기 중에서 내가 직접 확인할 수 있는 것은 무엇일까?'
},firstParagraph);
respond(emperor,'minister-witness','inspection-decision',{
 empty:'신하도 옷감이 보이지 않았다고 했다. 나는 다시 베틀을 바라보았다.',
 heard:'신하는 직공에게서 옷감에 관한 설명을 들었지만, 정작 옷감은 확인하지 못했다고 했다.'
},firstLine);
