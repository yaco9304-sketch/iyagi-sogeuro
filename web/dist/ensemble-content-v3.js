import { expandedWorks } from './ensemble-content-v2.js';

export const actionWorks = structuredClone(expandedWorks);
const choice=(id,label,next,set={},extra={})=>({id,label,next,set,...extra});
const turn=(scene,actor,text,choices,extra={})=>({scene,actor,text,choices,...extra});
const add=(work,node,item)=>work.nodes[node].choices.push(item);
function redirect(work,node,id,next,set){
 const item=work.nodes[node].choices.find(c=>c.id===id);
 item.next=next;item.set=set??{...item.set};
 if(next!=='end')delete item.set.outcome;
}

{
 const w=actionWorks['palace-draft-v4'];
 add(w,'claim',choice('ask-need','왜 내 간이 필요한지 자라에게 직접 묻기','need-explain'));
 add(w,'relay',choice('separate-evidence','들은 주장과 확인한 사실을 나누어 다시 묻기','evidence-reply'));
 for(const id of ['mission','heard'])redirect(w,'escort',id,'travel-condition',id==='mission'?{missionRepeated:true}:{uncertaintyRepeated:true});
 redirect(w,'last','explain','return-report',{rabbitReasonTold:true});
 add(w,'shore',choice('remind-limit','동행 전에 들은 보장의 한계를 짚어 말하기','plea',{returnBoundary:true},{when:{conditionNotice:'limited'}}));
 Object.assign(w.nodes,{
  'need-explain':turn(0,1,'토끼가 왜 자기 간이 필요한지 내게 물었다. 왕은 병을 고치려고 토끼의 간을 구하라고 했다. 이것이 내가 받은 명령이지만, 내가 토끼의 간을 살펴본 것은 아니다. 내가 직접 아는 일과 왕에게서 들은 부탁을 나누어 답해야 한다.',[
   choice('distinguish','왕에게 받은 명령과 확인하지 못한 점을 함께 말하기','need-answer',{needExplained:'limited'}),choice('mission','병을 고치라는 왕의 명령을 중심으로 답하기','need-answer',{needExplained:'mission'})]),
  'need-answer':turn(0,0,'자라의 설명을 들었다. 용왕이 원하는 것과 내 몸을 지키려는 내 바람이 부딪친다. 자라가 말한 것은 자기가 받은 명령이지 내 몸을 마음대로 해도 된다는 내 허락은 아니다. 그 말을 들은 뒤 어떻게 답할지 정한다.',[
   choice('boundary','내 몸을 내줄 수 없다는 뜻을 분명히 하기','refusal',{refused:true}),choice('return','육지로 돌아갈 방법을 함께 찾자고 말하기','relay',{askedReturn:true}),choice('claim','간을 육지에 두었다는 말을 꺼내기','relay',{liverClaim:true})]),
  'evidence-reply':turn(0,0,'자라가 내 말에서 직접 확인할 수 있는 부분을 되묻는다. 나는 살아서 육지로 돌아가려 하지만, 자라는 간을 가져오라는 임무를 받고 있다. 내가 한 주장을 어떻게 이어갈지에 따라 자라가 왕에게 보고할 내용도 달라진다.',[
   choice('claim','간을 육지에 두었다는 주장을 이어가기','evidence-report',{liverClaim:true,evidenceReply:'claim'}),choice('limit','지금 이 자리에서 간을 보여 줄 수 없다고 말하기','evidence-report',{evidenceReply:'unverified'}),choice('refuse','간을 내주는 일에는 동의하지 않는다고 밝히기','refusal',{refused:true})]),
  'evidence-report':turn(0,1,'토끼에게 다시 답을 들었다. 내가 간을 직접 보지 못했다는 점은 그대로다. 왕에게 전할 때 토끼의 말을 확인된 사실처럼 바꾸지 않아야 한다. 간을 얻고 싶은 내 바람과 지금 전할 수 있는 내용을 나누어 본다.',[
   choice('both','토끼가 한 말과 내가 확인하지 못한 점을 함께 보고하기','answer',{relay:'unchecked',evidenceReported:true}),choice('quote','토끼에게 들은 주장이라는 점을 붙여 보고하기','answer',{relay:'claim',evidenceReported:true})]),
  'travel-condition':turn(1,0,'용왕이 자라와 함께 다녀오도록 했고, 자라는 출발 전에 말을 전했다. 아직 바닷길을 나선 것은 아니다. 내가 다시 이곳에 돌아와야 한다면 내 몸은 안전할까? 함께 간다는 조건만 듣고 나설지, 자라가 보장할 수 있는 범위를 물을지 정한다.',[
   choice('ask-safety','다시 돌아왔을 때 내 몸을 해치지 않을 수 있는지 묻기','turtle-condition',{safetyAsked:true}),choice('confirm','누구의 명으로 무엇을 하러 가는지 다시 확인하기','turtle-condition',{safetyAsked:false}),choice('wait','조건을 더 정하기 전에는 출발하지 않겠다고 말하기','end',{outcome:'토끼는 아직 출발하지 않았다. 함께 가라는 명과 토끼가 요구하는 조건 사이에 남은 차이를 원작과 견준다.'})]),
  'turtle-condition':turn(1,1,'토끼가 출발 전에 조건을 확인한다. 나는 함께 다녀오라는 명을 받았지만, 왕이 돌아온 토끼를 어떻게 대할지 내 마음대로 보장할 권한은 없다. 내가 약속할 수 없는 것을 말하면 토끼는 그 말을 믿고 움직일 수 있다.',[
   choice('scope','내가 보장할 수 없는 점을 밝히고 함께 육지로 가기','shore',{onLand:true,conditionNotice:'limited'}),choice('mission','받은 명령의 범위를 다시 전하고 함께 육지로 가기','shore',{onLand:true,conditionNotice:'mission'}),choice('hold','약속할 수 없어 출발을 보류하기','end',{outcome:'자라는 자기 권한으로 안전을 약속하지 않고 출발을 보류했다. 두 인물은 아직 용궁에 있다.'})]),
  'return-report':turn(2,1,'토끼가 자기 목숨을 지키려 했던 일을 설명했다. 나는 아직 간을 가져오지 못했다. 돌아가서 말할 때 토끼에게 들은 까닭까지 전할지, 임무를 마치지 못했다는 결과만 전할지 정해야 한다. 내가 왕에게 어떤 말을 하겠다는지 토끼도 듣고 있다.',[
   choice('full','간을 못 구한 일과 토끼에게 들은 까닭을 함께 전하겠다고 말하기','shore-goodbye',{returnReport:'full'}),choice('result','간을 못 구했다는 결과를 중심으로 보고하겠다고 말하기','shore-goodbye',{returnReport:'result'}),choice('confirm','돌아가서 전할 토끼의 뜻을 마지막으로 확인하기','shore-goodbye',{returnReport:'confirm'})]),
  'shore-goodbye':turn(2,0,'자라가 돌아가서 무엇을 전하려는지 들었다. 나는 육지에 남으려 하고, 자라에게는 용궁으로 돌아갈 일이 남아 있다. 내 뜻이 다르게 전해지지 않도록 한 번 더 확인할 수도 있고, 여기서 말을 마칠 수도 있다.',[
   choice('boundary','용궁으로 돌아가겠다는 약속은 없었다고 분명히 하고 헤어지기','end',{outcome:'토끼는 돌아갈 약속을 하지 않았음을 분명히 했고, 자라는 그 말을 들었다. 왕이 이후 어떻게 반응했는지는 이 체험에서 정하지 않았다.'}),choice('reason','내가 설명한 까닭도 전해 달라고 부탁하고 헤어지기','end',{outcome:'토끼는 자기 목숨을 지키려 한 까닭도 전해 달라고 부탁했다. 자라가 전하겠다고 한 범위와 나란히 돌아본다.'},{when:{returnReport:'full'}}),choice('finish','자라가 전할 말을 들은 채 이별하기','end',{outcome:'토끼와 자라는 서로가 남긴 말을 듣고 대화를 마쳤다. 육지에 남은 토끼와 돌아갈 임무가 남은 자라를 함께 읽는다.'})])
 });
 w.nodes.shore.variants=[{when:{conditionNotice:'limited'},text:'자라와 육지에 닿았다. 출발 전에 자라는 왕이 내 몸을 어떻게 대할지 자기가 보장할 수 없다고 했다. 이제 내 발로 움직일 수 있지만, 용궁으로 돌아갔을 때의 위험이 사라진 것은 아니다. 그 말을 기억하며 간을 기다리는 자라에게 답한다.'}];
}

{
 const w=actionWorks['honggildong-v3'];
 add(w,'moon',choice('ask-rule','호칭을 금하는 까닭을 아버지에게 직접 묻기','father-reason',{fatherReason:'asked'}));
 add(w,'father',choice('explain-fear','내가 염려하는 까닭을 먼저 설명하기','gildong-rule-answer',{fatherReason:'fear'}));
 add(w,'reply',choice('compare','다른 자식들과 내 처지를 나란히 들어 말하기','father-reason',{fatherReason:'comparison'}));
 add(w,'mother',choice('ask-plan','떠난 뒤 어머니가 걱정할 일을 먼저 묻기','mother-plan'));
 add(w,'mother-reply',choice('hear-plan','길동이 세운 계획부터 물어보기','gildong-plan'));
 redirect(w,'father','listen','gildong-example',{father:'물음'});
 redirect(w,'mother-reply','why','gildong-mother-answer',{mother:'까닭을 물음'});
 Object.assign(w.nodes,{
  'gildong-example':turn(0,0,'아버지가 무엇이 가장 서러운지 더 물었다. 막연히 서럽다고만 말하면 내가 바라는 것이 전해질까? 이 집에서 가족을 부르는 말조차 허락받아야 하는 내 처지를 구체적으로 설명할 기회가 생겼다.',[
   choice('name','아버지를 아버지라 부르고 싶은 일을 구체적으로 말하기','father-listening',{nightExample:'name'}),choice('place','같은 집 자식이면서 다른 대우를 받는 처지를 설명하기','father-listening',{nightExample:'place'}),choice('pause','지금 말하기 어려운 부분은 남겨 두기','father-listening',{nightExample:'limited'})]),
  'father-listening':turn(0,1,'길동에게 더 물으니 아이가 자기 말을 보탰다. 아이의 말을 들었다는 것과 집안의 호칭을 허락한다는 것은 다르다. 나는 어떤 부분을 들었고, 아직 무엇을 약속할 수 없는지 아이에게 돌려줄 차례다.',[
   choice('heard','길동이 말한 바람을 되짚어 주고 오늘은 듣겠다고 답하기','reply',{nightResponse:'heard'}),choice('limit','들은 마음과 호칭을 허락하기 어려운 점을 나누어 답하기','reply',{nightResponse:'limited'}),choice('fear','아이를 염려하는 내 마음도 함께 설명하기','reply',{nightResponse:'fear'})]),
  'father-reason':turn(0,1,'길동이 집안의 호칭과 자기 처지를 더 따져 물었다. 나는 아이가 가엾지만, 바람을 받아 주면 집안의 법도를 넘으려 할까 걱정한다. 말하지 않은 내 염려를 길동이 이미 안다고 생각할 수는 없다.',[
   choice('fear','마음을 위로했다가 법도를 넘으려 할까 염려한다고 말하기','gildong-rule-answer',{fatherReason:'fear'}),choice('custom','이 집의 신분과 법도를 근거로 답하기','gildong-rule-answer',{fatherReason:'custom'})]),
  'gildong-rule-answer':turn(0,0,'아버지가 자신의 까닭을 설명했다. 그 말을 들었다고 내가 받는 차이가 없어지지는 않는다. 아버지가 지키려는 법도가 내게는 어떤 일로 다가오는지, 다시 한 번 말할 수 있다. 오늘 대화를 여기서 마칠 수도 있다.',[
   choice('difference','법도가 내 일상에 만드는 차이를 설명한 뒤 물러나기','mother',{night:'차이를 설명함'}),choice('separate','아버지의 염려를 들었지만 내 바람은 남는다고 말하고 물러나기','mother',{night:'염려와 바람을 구별함'}),choice('finish','아버지의 설명을 들은 채 오늘 대화를 마치기','mother',{night:'설명을 듣고 마침'})]),
  'gildong-mother-answer':turn(1,0,'어머니가 왜 떠나려는지 더 물으셨다. 나는 집에서 받는 천대와 나를 적대하는 사람들의 행동을 떠올린다. 어머니를 걱정시키고 싶지 않은 마음도 있지만, 사정을 숨긴 채 안심하시라고만 하면 무엇을 아실 수 있을까?',[
   choice('threat','집안에서 두려워하는 일을 더 설명하기','mother-detail',{motherTopic:'threat',toldThreat:true}),choice('wish','집 밖에서 살아 보려는 바람을 설명하기','mother-detail',{motherTopic:'wish',toldWish:true}),choice('limit','아직 다 말하기 어려운 부분이 있다고 밝히기','mother-detail',{motherTopic:'limited'})]),
  'mother-detail':turn(1,1,'길동이 떠나려는 까닭에 대해 답했다. 아이가 말한 범위는 들었지만, 말하지 않은 일을 모두 안 것은 아니다. 내 곁에 두고 싶은 마음만 앞세우기보다 길동에게 무엇을 더 전할지 생각한다.',[
   choice('stay','오늘은 곁에 머물러 더 이야기할 수 있는지 묻기','gildong-mother-decision',{motherResponse:'stay'}),choice('return','떨어져 지내게 될 내 염려와 다시 만날 바람을 말하기','gildong-mother-decision',{motherResponse:'return'}),choice('space','지금 말하지 않은 부분까지 억지로 묻지 않겠다고 답하기','gildong-mother-decision',{motherResponse:'space'})]),
  'gildong-mother-decision':turn(1,0,'어머니가 내 말을 듣고 자신의 마음을 전하셨다. 떠나는 일은 내 뜻만의 문제가 아니라는 것을 다시 생각한다. 그렇다고 아직 정하지 못한 일을 약속할 수는 없다. 지금 어머니 앞에서 무엇을 하고 어떤 뜻을 남길까?',[
   choice('sit','오늘은 어머니 곁에 앉아 이야기를 더 듣기','parting',{motherDecision:'stayed-today'}),choice('explain','어머니의 염려를 들었지만 떠나려는 바람은 남는다고 말하기','parting',{motherDecision:'wish-remains'}),choice('uncertain','돌아올 때와 갈 곳을 확실히 약속할 수 없다고 말하기','parting',{motherDecision:'uncertain'})]),
  'mother-plan':turn(1,1,'길동이 자신이 떠나면 내가 무엇을 걱정할지 물었다. 어디로 가서 지낼지, 다시 만날 수 있을지 모르는 것이 두렵다. 아이가 계획을 세웠는지 듣기 전에 이미 안전할 것이라고 말할 수는 없다.',[
   choice('where','어디에서 어떻게 지낼 생각인지 묻기','gildong-plan'),choice('return','다시 만날 계획을 세워 두었는지 묻기','gildong-plan')]),
  'gildong-plan':turn(1,0,'어머니가 집을 나간 뒤의 일을 물으셨다. 내게 떠나고 싶은 까닭이 있어도 앞날의 모든 일이 정해진 것은 아니다. 안심시켜 드리려고 확실하지 않은 약속을 할지, 지금 아는 범위를 솔직히 나누어 말할지 생각한다.',[
   choice('unknown','앞날을 다 정하지 못했다고 말하기','mother-detail',{motherTopic:'plan-unknown'}),choice('wish','다시 만나고 싶지만 시기는 약속하지 못한다고 말하기','mother-detail',{motherTopic:'return-wish'}),choice('threat','계획보다 먼저 지금 두려운 일을 알리기','mother-detail',{motherTopic:'threat',toldThreat:true})])
 });
 w.nodes.reply.variants=[{when:{nightResponse:'heard'},text:'아버지가 내가 말한 바람을 되짚어 주었다. 오늘 내 말을 듣겠다고 했지만 호칭을 허락한 것은 아니다. 말을 더 보탤 기회가 생긴 지금, 내 바람을 더 설명할지 아버지의 염려를 물을지 정한다.'},{when:{nightResponse:'limited'},text:'아버지는 내 마음을 들었다고 하면서도 호칭을 허락하기 어렵다고 했다. 내 말을 이해하는 일과 집안에서 허락하는 일을 나누어 답한 것이다. 이 대답을 들은 뒤 무엇을 더 전할까?'}];
 w.nodes.parting.variants=[{when:{motherDecision:'stayed-today'},text:'어머니 곁에 앉아 이야기를 더 나누었다. 그로부터 시간이 흘렀다. 집안에서 나를 해치려던 위협을 겪은 뒤, 나는 이곳을 떠나기로 마음먹었다. 아버지 앞에 서니 어머니와 나누었던 말도 떠오른다. 겪은 일과 떠날 뜻을 어떻게 전할까?'}];
}

{
 const w=actionWorks['happy-prince-v1'];
 add(w,'ruby-request',choice('scope','제비가 맡을 수 있는 범위부터 묻기','ruby-alternative',{scopeAsked:true}));
 add(w,'ruby-answer',choice('limit','이번 전달만 맡고 떠나는 조건을 제안하기','ruby-scope',{limitedOffer:true}));
 redirect(w,'ruby-answer','decline','ruby-decline-reply');
 for(const id of ['report','brief'])redirect(w,'ruby-report',id,'ruby-next-plan');
 for(const [node,id] of [['eye-answer','deliver'],['eye-final','deliver']])redirect(w,node,id,'writer-look',{eyesGiven:1});
 add(w,'eye-request',choice('ask-travel','제비가 떠나려는 사정을 먼저 듣기','eye-capacity'));
 add(w,'eye-answer',choice('ask-purpose','왜 눈의 보석을 보내려는지 다시 묻기','eye-reply',{askedEyePurpose:true}));
 add(w,'gold',choice('report-back','전한 뒤 본 일을 다시 듣고 싶다고 함께 부탁하기','gold-answer',{reportBackAsked:true}));
 redirect(w,'gold-answer','give','gold-observe',{goldGiven:true});
 Object.assign(w.nodes,{
  'ruby-scope':turn(0,0,'제비는 이번 루비 전달만 맡고 떠나는 조건을 제안했다. 내게 도움이 필요하다고 해서 제비가 앞으로 할 모든 부탁을 맡은 것은 아니다. 이 범위 안에서 부탁할지, 더 큰 약속을 요구하지 않고 제비를 보내 줄지 답한다.',[
   choice('accept-scope','이번 전달만 부탁하고 이후 머무름은 따로 묻겠다고 답하기','ruby-scope-answer',{rubyScope:'one-delivery'}),choice('withdraw','그 조건을 듣고 이번 부탁을 거두기','end',{outcome:'왕자는 제비가 제안한 범위를 듣고 부탁을 거두었다. 루비는 옮겨지지 않았다.'})]),
  'ruby-scope-answer':turn(0,1,'왕자는 이번 전달 뒤에 더 머무를지는 따로 묻겠다고 했다. 아직 내가 루비를 옮긴 것은 아니다. 내가 제안한 범위를 왕자가 받아들인 지금, 실제로 맡을지 다시 답한다.',[
   choice('accept','이번 전달을 맡겠다고 확정하기','ruby-deliver',{acceptedRuby:true}),choice('decline','그 범위도 맡기 어렵다고 답하기','ruby-decline-reply')]),
  'ruby-decline-reply':turn(0,0,'제비가 이번 부탁을 맡지 않겠다고 답했다. 나는 움직일 수 없고 루비도 아직 이곳에 있다. 더 부탁하고 싶지만 제비가 거절한 뜻을 없었던 일로 할 수는 없다. 여기서 보내 주거나, 제비가 할 수 있는 일이 있는지 한 번 더 물을 수 있다.',[
   choice('release','거절을 듣고 제비를 보내 주기','end',{outcome:'왕자는 거절을 듣고 제비를 보내 주었다. 루비는 동상에 남았다. 부탁과 전달이 다르다는 점을 원작과 견준다.'}),choice('ask-scope','다른 범위라면 맡을 수 있는지 한 번 더 묻기','ruby-alternative',{scopeAsked:true})]),
  'ruby-alternative':turn(0,1,'왕자가 내가 맡을 수 있는 범위를 물었다. 나는 이집트로 가려던 새다. 머무를 때와 할 일을 나누어 제안할 수 있지만, 답했다고 루비가 곧바로 옮겨지는 것은 아니다. 지킬 수 있는 범위만 말하고 싶다.',[
   choice('one-delivery','이번 루비 전달만 맡고 이후 일은 따로 정하자고 제안하기','ruby-scope',{limitedOffer:true}),choice('leave','이번에는 맡지 않고 떠나겠다고 답하기','end',{outcome:'제비는 맡을 범위를 생각한 뒤 이번에는 떠나겠다고 답했다. 루비 전달은 일어나지 않았다.'})]),
  'ruby-next-plan':turn(0,1,'왕자에게 돌아와 전달에 대해 말을 전했다. 이번 부탁은 마쳤지만, 다음 밤까지 머무르겠다는 약속까지 한 것은 아니다. 따뜻한 나라로 가려던 내 계획과 왕자 곁에 머무는 일을 다시 생각한다.',[
   choice('stay','한 밤 더 머물기로 정하기','eye-request',{stayedAfterRuby:true}),choice('leave','이번 전달을 마쳤으니 여행을 계속하겠다고 말하기','end',{outcome:'제비는 루비 전달을 마치고 여행을 계속하겠다고 말했다. 아직 눈의 보석을 부탁하거나 전하는 일은 일어나지 않았다.'}),choice('ask','떠나는 내게 왕자가 무슨 말을 하고 싶은지 듣기','ruby-next-reply')]),
  'ruby-next-reply':turn(0,0,'제비가 전달을 마친 뒤 자신의 여행을 다시 생각하고 있다. 나는 제비에게 고마움을 전할 수 있지만, 한 번 도와주었다는 이유로 계속 머물러야 한다고 정할 수는 없다. 지금 제비에게 무엇을 전할까?',[
   choice('thanks','전해 준 일에 고마움을 말하고 제비의 뜻을 묻기','ruby-travel-choice'),choice('wish','곁에 머물러 주었으면 하는 내 바람을 말하되 선택을 맡기기','ruby-travel-choice')]),
  'ruby-travel-choice':turn(0,1,'왕자가 내게 말을 전했다. 전달을 마친 일과 더 머무를지는 나누어 정할 수 있다. 나는 지금 이 자리에 남을지, 따뜻한 나라로 향할지 답해야 한다.',[
   choice('stay','한 밤 더 머무르겠다고 답하기','eye-request',{stayedAfterRuby:true}),choice('leave','왕자의 말을 듣고도 여행을 계속하기','end',{outcome:'제비는 왕자의 말을 들었지만 여행을 계속하기로 했다. 루비 전달 뒤의 머무름을 스스로 다시 정했다.'})]),
  'eye-capacity':turn(1,1,'왕자가 다음 부탁에 앞서 내 여행 사정을 물었다. 나는 이집트로 가려던 길을 미뤘다. 지금 더 머물 수 있는지와 어떤 일을 맡을지는 따로 답할 수 있다. 아직 눈의 보석은 두 개 모두 남아 있다.',[
   choice('hear','조금 더 머물 수 있으니 부탁을 듣겠다고 답하기','eye-answer',{eyeCapacityTold:true}),choice('leave','더 머물기 어렵다고 밝히고 떠나기','end',{outcome:'제비는 더 머물기 어렵다고 말했다. 한쪽 눈의 보석도 아직 옮겨지지 않았다.'})]),
  'writer-look':turn(1,1,'나는 한쪽 눈의 보석을 작가에게 전했다. 작가는 누가 보냈는지 알지 못한 채 누군가 자신의 작품을 알아봐 준 것이라고 말한다. 왕자는 이 방에서 그 말을 직접 듣지 못했다. 돌아가서 내가 본 것과 들은 것을 어디까지 전할까?',[
   choice('detail','작가가 한 말과 보석을 놓은 일을 함께 전하기','writer-prince-reply',{writerReport:'detail'},{public:true}),choice('brief','보석을 전했다는 것만 알리기','writer-prince-reply',{writerReport:'brief'},{public:true}),choice('wait','현장에서 들은 말은 마음에 두고 먼저 왕자에게 돌아가기','writer-return',{}, {public:false})],{private:true}),
  'writer-return':turn(1,1,'왕자 곁으로 돌아왔다. 작가의 방에서 들은 말은 아직 전하지 않았다. 왕자는 내가 돌아온 것은 알지만, 내가 현장에서 무엇을 들었는지는 내 말이 있어야 알 수 있다.',[
   choice('detail','내가 직접 들은 작가의 말도 전하기','writer-prince-reply',{writerReport:'detail'}),choice('brief','이번에는 전달을 마쳤다는 말까지만 하기','writer-prince-reply',{writerReport:'brief'})]),
  'writer-prince-reply':turn(1,0,'제비가 작가에게 다녀와 말을 전했다. 나는 한쪽 눈으로 도시를 볼 수 있지만, 작가의 방에서 제비가 들은 말을 모두 저절로 아는 것은 아니다. 지금 전해 준 범위를 확인하고 제비에게 답한다.',[
   choice('heard','전달에 대한 보고를 듣고 고마움을 전하기','last-request'),choice('travel','제비의 남은 여행 계획도 다시 묻기','eye-travel-choice')],{variants:[{when:{writerReport:'detail'},text:'제비가 보석을 놓고 작가에게서 들은 말까지 전했다. 작가는 내가 보냈다는 것을 알지 못한다고 한다. 나는 제비가 전해 준 일로 그 방의 모습을 새로 생각한다. 제비에게 무엇을 답할까?'}]}),
  'eye-travel-choice':turn(1,1,'작가에게 보석을 전한 뒤 왕자가 내 여행 계획을 다시 물었다. 왕자는 이제 한쪽 눈만 남아 있다. 그 사실을 알고 있어도 내 여행을 언제까지 미룰 수 있는지는 내가 답해야 한다.',[
   choice('stay','한 밤 더 곁에 남겠다고 답하기','last-request'),choice('leave','이번 일을 마치고 떠나겠다고 말하기','end',{outcome:'제비는 작가에게 보석을 전한 뒤 떠나겠다고 말했다. 왕자에게는 한쪽 눈의 보석이 남아 있다.'})]),
  'gold-observe':turn(3,1,'나는 왕자의 금박을 거리의 사람들에게 나누어 주었다. 아이들이 먹을 것이 생겼다고 말하며 거리에서 웃고 노는 모습을 보았다. 왕자는 앞을 볼 수 없어서 지금 내가 보고 들은 일을 알지 못한다. 무엇을 전할까?',[
   choice('detail','내가 본 사람들의 행동과 들은 말을 전하기','gold-reply',{goldReport:'detail'},{public:true}),choice('brief','금박을 나누어 주었다는 결과만 전하기','gold-reply',{goldReport:'brief'},{public:true}),choice('return','본 일을 생각하며 먼저 왕자 곁으로 돌아가기','gold-return')],{private:true}),
  'gold-return':turn(3,1,'왕자 곁으로 돌아왔다. 금박을 전한 일과 그 뒤 현장에서 본 일은 나누어 말할 수 있다. 내 눈으로 본 것과 내가 짐작한 마음도 다르다. 이번에는 어디까지 이야기할까?',[
   choice('detail','내가 직접 본 행동과 들은 말까지 전하기','gold-reply',{goldReport:'detail'}),choice('brief','전달을 마쳤다는 것까지만 말하기','gold-reply',{goldReport:'brief'})]),
  'gold-reply':turn(3,0,'제비가 금박을 전한 뒤 내게 돌아와 말했다. 나는 제비가 전해 준 범위에서 사람들의 일을 생각한다. 내가 바란 도움과 실제로 보고된 일이 같은지도 돌아보며 제비에게 답한다.',[
   choice('heard','보고를 듣고 이번에 전해진 일과 남은 일을 함께 생각하기','end',{outcome:'왕자는 제비가 보고한 일을 듣고 답했다. 금박을 전한 사실과 두 인물이 새로 알게 된 범위를 함께 돌아본다.'}),choice('ask','제비가 직접 본 것은 무엇인지 한 번 더 묻기','gold-question')],{variants:[{when:{goldReport:'detail'},text:'제비가 금박을 전하고 아이들에게서 본 행동과 들은 말도 이야기했다. 나는 앞을 볼 수 없지만 제비의 보고로 그 모습을 생각할 수 있다. 내가 바랐던 것과 실제로 전해진 일을 나누어 제비에게 답한다.'}]}),
  'gold-question':turn(3,1,'왕자가 내가 직접 무엇을 보았는지 다시 물었다. 사람들의 마음을 전부 안다고 말할 수는 없다. 내가 실제로 본 행동과 들은 말의 범위에서 대답한다.',[
   choice('observe','직접 본 행동과 들은 말을 나누어 설명하기','end',{outcome:'제비는 관찰한 것과 들은 것을 나누어 말했다. 왕자는 그 보고를 통해 현장의 일을 알게 되었다.'}),choice('limit','내가 알 수 없는 마음까지 짐작하지 않겠다고 답하기','end',{outcome:'제비는 관찰한 범위와 알 수 없는 마음을 구별해 답했다. 이 체험 뒤의 겨울과 마지막 장면은 원작에서 읽는다.'})])
 });
 w.nodes['eye-reply'].variants=[{when:{askedEyePurpose:true},text:'제비가 왜 눈의 보석을 보내려는지 다시 물었다. 내 칼자루의 루비는 이미 보냈고, 작가는 추위와 배고픔으로 글을 쓰지 못하고 있다. 보석을 보내려는 뜻을 설명할 수 있지만, 제비가 실제로 맡을지는 다시 대답을 들어야 한다.'}];
}

{
 const w=actionWorks['everlasting-shirt-v1'];
 add(w,'shoes',choice('quiet','체조 전에 따로 이야기할 시간을 먼저 주기','quiet-question',{quietOffered:true}));
 add(w,'explain',choice('show-movement','고쳐 신은 신발로 움직일 수 있는지 직접 보여 주기','teacher-movement',{movementShown:true}));
 add(w,'jacket',choice('propose','겉옷을 입고 체조에 함께할 방법을 제안하기','participation-response',{participationProposed:true}));
 add(w,'teacher',choice('defer','지금 설명을 강요하지 않고 나중에 듣겠다고 답하기','today',{disclosureDeferred:true}));
 add(w,'next-explain',choice('separate','어머니께 한 말과 실제 남은 옷을 나누어 설명하기','teacher-understands',{shirtCountTold:true,motherKnown:true}));
 redirect(w,'teacher','allow','participation-step',{jacketAllowed:true});
 redirect(w,'next-explain','neighbors','neighbor-response',{neighborsKnown:true});
 Object.assign(w.nodes,{
  'quiet-question':turn(0,1,'창남에게 체조 전에 따로 이야기할 시간을 주었다. 지금 확인하려는 일과 집안 사정을 전부 말하게 하는 것은 다르다. 아이가 지금 대답할 수 있는 범위를 생각하며 무엇을 먼저 물을지 고른다.',[
   choice('shoes','신발을 고쳐 신으며 불편했던 점을 묻기','quiet-answer',{quietQuestion:'shoes'}),choice('school','먼 길을 와서 수업에 함께하기 어려운 점이 있는지 묻기','quiet-answer',{quietQuestion:'school'})]),
  'quiet-answer':turn(0,0,'선생님이 다른 아이들 앞에서 곧바로 캐묻기보다 따로 말할 시간을 주었다. 지금 필요한 신발 이야기만 할 수도 있고 집에서 있었던 일을 알릴 수도 있다. 말할 기회를 받았다고 모든 일을 털어놓아야 하는 것은 아니다.',[
   choice('shoes','신발을 고쳐 신으며 여기까지 온 일을 말하기','jacket',{shoesTold:true}),choice('fire','마을에 불이 났던 일을 알리기','jacket',{fireKnown:true}),choice('later','아직 말하기 어려워 나중에 이야기하겠다고 하기','jacket',{later:true})]),
  'teacher-movement':turn(0,1,'창남이 고쳐 신은 신발로 움직일 수 있는지 직접 보여 주었다. 나는 겉모습만 본 것이 아니라 아이의 움직임도 보게 되었다. 그렇다고 집안 사정까지 알게 된 것은 아니다. 방금 본 것을 바탕으로 어떻게 답할까?',[
   choice('join','움직임을 확인하고 수업에 함께하도록 하기','jacket',{movementAcknowledged:true}),choice('ask','그래도 불편한 점이 있는지 더 묻기','movement-answer',{movementAsked:true})]),
  'movement-answer':turn(0,0,'내가 움직여 보이자 선생님이 그래도 불편한 것이 있는지 물었다. 할 수 있다는 것을 보여 준 일과 어려운 것이 전혀 없다는 말은 같지 않다. 지금 내 상태를 어느 정도 전할지 정한다.',[
   choice('able','지금은 움직일 수 있다고 답하기','jacket',{movementReply:'able'}),choice('clothes','신발과 별개로 옷에 대해 말하고 싶은 일이 있다고 알리기','jacket',{movementReply:'clothes'}),choice('private','자세한 것은 따로 이야기하고 싶다고 답하기','jacket',{privateAsked:true})]),
  'participation-response':turn(1,1,'창남이 겉옷을 입은 채 함께할 방법을 제안했다. 나는 제안을 들었지만 아직 아이가 왜 그렇게 말하는지 모두 아는 것은 아니다. 옷차림을 똑같이 하게 하는 일과 수업에 참여하게 하는 일을 나누어 답할 수 있다.',[
   choice('allow','겉옷을 입고 함께하도록 답하기','participation-step',{jacketAllowed:true}),choice('private','먼저 따로 설명할 시간을 주기','private-detail',{privateAllowed:true}),choice('scope','지금 말할 수 있는 부분만 물어보기','private-detail',{askedScope:true})]),
  'participation-step':turn(1,0,'선생님이 겉옷을 입고 함께해도 된다고 답했다. 내 차림 그대로 수업에 참여할 수 있는 조건이 생겼다. 나는 지금 체조를 시작할 수도 있고, 아직 전하지 못한 어려움이 있다면 먼저 말할 수도 있다.',[
   choice('join','겉옷을 입고 체조에 함께하기','teacher-follow',{participationStep:'joined'}),choice('explain','참여하기 전에 따로 설명할 시간을 부탁하기','private-detail',{privateAsked:true}),choice('difficulty','겉옷을 입어도 남는 어려움이 있다고 말하기','teacher-follow',{participationStep:'difficulty'})]),
  'teacher-follow':turn(1,1,'내가 허용한 뒤 창남이 실제로 행동하고 말을 전했다. 허용했다는 내 말만으로 아이의 일이 모두 끝났다고 생각할 수는 없다. 방금 아이가 한 행동을 확인하고 다음 말을 돌려준다.',[
   choice('acknowledge','방금 한 행동을 확인하고 참여를 이어가도록 하기','today',{participationResponse:'acknowledged'}),choice('listen','아직 말할 것이 있다면 들을 시간을 주기','today',{participationResponse:'listening'})],{variants:[{when:{participationStep:'difficulty'},text:'창남은 겉옷을 입어도 남는 어려움이 있다고 했다. 나는 그 어려움의 내용을 아직 다 듣지 못했다. 할 수 있다고 단정하지 않고, 지금 확인할 범위와 따로 들을 시간을 정해 답한다.'}]}),
  'private-detail':turn(1,0,'선생님이 지금 말할 수 있는 범위를 들으려 한다. 나는 마을의 불과 어머니께 옷을 드린 일을 알고 있다. 선생님은 내가 말하기 전에는 그 모든 일을 알 수 없다. 어디까지 설명할지 정한다.',[
   choice('fire','마을에 불이 난 일을 먼저 알리기','teacher-private',{fireKnown:true,privateTopic:'fire'}),choice('mother','어머니께 셔츠를 드렸다는 일까지만 설명하기','teacher-private',{motherKnown:true,privateTopic:'mother'}),choice('later','지금은 자세한 설명을 미루고 싶다고 답하기','teacher-private',{privateTopic:'later'})]),
  'teacher-private':turn(1,1,'창남이 따로 말한 범위의 사정을 들었다. 내게 설명할 기회를 가졌다고 해서 말하지 않은 일까지 안 것은 아니다. 아이가 전한 내용과 남겨 둔 부분을 구별하며 수업을 이어갈 방법을 답한다.',[
   choice('keep-jacket','말해 준 범위까지만 듣고 겉옷을 입고 함께하도록 하기','today',{jacketAllowed:true}),choice('time','자세한 이야기는 아이가 원할 때 다시 듣겠다고 답하기','today',{disclosureDeferred:true})]),
  'neighbor-response':turn(2,1,'창남이 불을 겪은 이웃에게 옷을 나누어 준 일을 말했다. 처음 보았던 옷차림만으로는 알지 못했던 까닭이다. 하지만 남에게 옷을 주었다는 말만으로 지금 창남에게 무엇이 남아 있는지까지 알 수는 없다.',[
   choice('remaining','그 뒤 창남 자신에게 남은 옷은 어떤지 묻기','shirt-remainder'),choice('heard','들은 일을 되짚어 주고 지금은 더 묻지 않기','last',{neighborResponse:'heard'})]),
  'shirt-remainder':turn(2,0,'선생님이 옷을 나누어 준 뒤 내게 남은 것이 무엇인지 물었다. 남을 도운 일만 이야기하면 지금 내가 추운 차림인 까닭은 다 전해지지 않는다. 그렇지만 어머니의 사정까지 모두 설명할지는 따로 정할 수 있다.',[
   choice('own','나 자신이 입을 옷도 적어졌다는 사실을 설명하기','last',{ownClothesTold:true}),choice('mother','어머니께 셔츠를 드리며 더 있다고 말한 일까지 설명하기','teacher-understands',{shirtCountTold:true,motherKnown:true}),choice('limit','이웃에게 준 일까지만 말하고 자세한 가족 이야기는 미루기','last',{limitedDisclosure:true})]),
  'teacher-understands':turn(2,1,'창남은 자기 셔츠가 더 있다고 말하며 어머니께 드렸지만, 실제로는 자기 몫이 남지 않았다고 설명했다. 나는 방금 그 차이를 들었다. 어머니가 알고 있는 일까지 내가 확실히 아는 것은 아니다.',[
   choice('ask','그러면 어머니는 창남의 차림을 보고 아시지 않는지 묻기','mother-sight'),choice('listen','어머니의 사정을 더 말하고 싶은지 조심스럽게 묻기','mother-sight'),choice('stop','지금까지 들은 범위를 확인하고 더 묻지 않기','last',{familyBoundary:true})]),
  'mother-sight':turn(2,0,'선생님이 어머니가 내 차림을 보시면 아시지 않겠느냐는 말을 꺼냈다. 어머니는 내가 여덟 살 때부터 앞을 보지 못하신다. 선생님은 그 사정을 아직 듣지 못했다. 이 사실을 지금 밝힐지, 여기서는 말을 멈출지 내가 정한다.',[
   choice('tell','어머니가 앞을 보지 못하신다는 사정을 말하기','teacher-rethink',{motherSightKnown:true}),choice('limit','가족의 사정은 지금 더 말하고 싶지 않다고 밝히기','teacher-boundary',{familyBoundary:true})]),
  'teacher-rethink':turn(2,1,'창남이 어머니가 앞을 보지 못하신다고 말했다. 어머니가 아이의 옷차림을 보면 알 것이라는 내 짐작이 맞지 않았다. 방금 새로 알게 된 사실과 내가 섣불리 생각했던 것을 구별해 답해야 한다.',[
   choice('revise','내가 알지 못한 채 짐작했던 점을 인정하기','last',{sightResponse:'revised'}),choice('hear','말하기 어려운 일을 들었다고 답하고 기다리기','last',{sightResponse:'heard'})]),
  'teacher-boundary':turn(2,1,'창남은 가족 이야기를 더 말하고 싶지 않다고 밝혔다. 내가 아직 모르는 사정은 남아 있다. 대답하지 않았다는 이유로 내 짐작을 사실처럼 채울 수는 없다. 지금 아이가 정한 범위에 어떻게 답할까?',[
   choice('respect','더 설명하라고 요구하지 않고 들은 범위까지만 확인하기','last',{boundaryRespected:true}),choice('later','나중에 따로 이야기하고 싶을 때 들을 수 있다고 답하기','last',{laterOffered:true})])
 });
}

{
 const w=actionWorks['emperor-clothes-v1'];
 add(w,'loom',choice('separate-notes','내 눈에 보인 것과 직공에게 들은 설명을 나누어 기억하기','loom-notes',{}, {private:true}));
 add(w,'report',choice('compare','본 것과 들은 설명을 나란히 구별해 보고하기','king-verification',{report:'separated'}));
 add(w,'king',choice('ask-pressure','보이지 않는다고 말하기 어려운 까닭을 신하에게 묻기','minister-pressure'));
 add(w,'inspection',choice('check','칭찬하기 전에 옷감 자체를 다시 확인하기','inspection-check'));
 redirect(w,'public','tell','king-hears',{heardPublic:true});
 redirect(w,'last','continue','minister-procession',{processionContinued:true});
 Object.assign(w.nodes,{
  'loom-notes':turn(0,0,'베틀에서 내 눈에 보이는 것은 무엇인지 다시 살핀다. 직공들이 설명한 무늬와 빛깔은 들었지만 옷감을 본 것은 아니다. 두 가지를 섞지 않도록 기억해 두면 임금에게 무엇을 보고할지 정할 때 근거가 될 수 있다.',[
   choice('empty','옷감을 보지 못했다는 관찰을 분명히 기억하기','report',{observedEmpty:true,heardPattern:false}),choice('both','옷감은 보지 못했고 설명만 들었다는 점을 함께 기억하기','report',{observedEmpty:true,heardPattern:true})],{private:true}),
  'king-verification':turn(1,1,'신하는 자기 눈에는 옷감이 보이지 않았고 직공들은 무늬를 설명했다고 구별해 보고했다. 보고가 자세해졌어도 내가 옷감을 직접 본 것은 아니다. 무엇으로 확인할지 신하와 의논하거나 내가 직접 갈 수 있다.',[
   choice('plan','어떤 방법으로 확인할지 신하에게 제안하게 하기','minister-plan'),choice('inspect','내가 직접 베틀을 보러 가기','inspection',{inspect:true}),choice('hold','옷감이 확인될 때까지 준비를 미루기','end',{outcome:'임금은 나누어 보고한 내용을 듣고 준비를 미뤘다. 아직 행진은 시작되지 않았다.'})]),
  'minister-plan':turn(1,0,'임금이 옷감을 어떻게 확인할지 내 제안을 물었다. 직공들이 이름 붙인 무늬를 다시 말하는 것만으로 옷감이 있다는 증거가 되지는 않는다. 내가 할 수 있는 확인 방법과 임금의 결정을 구별해 제안한다.',[
   choice('together','함께 가서 베틀에 실제로 무엇이 있는지 보자고 제안하기','king-plan-response',{verificationPlan:'inspect'}),choice('hold','확인되기 전에는 행진 준비를 미루자고 제안하기','king-plan-response',{verificationPlan:'hold'})]),
  'king-plan-response':turn(1,1,'신하가 확인할 방법을 제안했다. 제안이 나왔다는 것과 실제로 확인한 것은 다르다. 준비를 진행할 권한은 내게 있다. 직접 확인하러 갈지, 확인되기 전까지 준비를 미룰지 결정한다.',[
   choice('inspect','제안을 듣고 직접 옷감을 확인하러 가기','inspection',{inspect:true}),choice('hold','확인 전에는 준비를 진행하지 않기','end',{outcome:'임금은 검증 제안을 듣고 준비를 보류했다. 옷감 확인과 행진이 저절로 일어난 것은 아니다.'})]),
  'minister-pressure':turn(1,0,'임금은 보이지 않는다고 말하는 일이 왜 어려운지 내게 물었다. 나는 베틀 앞에서 내 지위와 능력을 의심받을까 두려웠다. 그 마음은 아직 내 속에 있던 것이며, 지금 말해야 임금이 알 수 있다.',[
   choice('tell','내 직무에 맞지 않는 사람으로 여겨질까 두려웠다고 밝히기','king-pressure',{pressureDisclosed:true}),choice('fact','속마음 대신 내가 본 것과 듣기만 한 것을 구별해 답하기','king-pressure',{pressureDisclosed:false,report:'separated'})]),
  'king-pressure':turn(1,1,'신하에게 말하기 어려웠던 까닭을 물어 대답을 들었다. 신하가 입 밖에 낸 범위와 내가 짐작하는 속마음은 구별해야 한다. 그 대답을 들은 뒤 옷감을 확인하는 방법을 다시 정한다.',[
   choice('inspect','대답을 듣고 내가 직접 베틀을 확인하러 가기','inspection',{inspect:true}),choice('plan','본 것과 들은 말을 나누어 확인할 계획을 묻기','minister-plan'),choice('hold','확인하기 전까지 준비를 미루기','end',{outcome:'임금은 신하의 대답을 듣고 준비를 미뤘다. 신하의 말과 옷감의 존재를 같은 것으로 처리하지 않았다.'})],{variants:[{when:{pressureDisclosed:true},text:'신하는 직무에 맞지 않는 사람으로 여겨질까 두려웠다고 밝혔다. 나는 그 마음을 신하의 말로 처음 들었다. 두려운 마음을 들었다고 옷감의 존재가 확인된 것은 아니다. 다음 확인 방법을 정한다.'}]}),
  'inspection-check':turn(1,1,'직공들의 설명을 들은 뒤 베틀 자체를 다시 살폈다. 여전히 내 눈에는 옷감이 보이지 않는다. 칭찬하는 말과 눈앞의 상태를 나누어 생각하며, 함께 온 신하가 직접 본 것도 물어볼 수 있다.',[
   choice('witness','신하도 실제로 무엇을 보았는지 묻기','minister-witness'),choice('decide','내가 본 사실을 바탕으로 공개할 말을 정하기','inspection-decision')]),
  'minister-witness':turn(1,0,'임금이 베틀 앞에서 내가 직접 무엇을 보았는지 물었다. 나는 여기까지 와서도 내 눈으로 옷감을 확인하지 못했다. 앞서 했던 보고가 있다면 그 말도 남아 있다. 지금 어떤 사실을 공개할지 정한다.',[
   choice('empty','나도 옷감을 보지 못했다고 말하기','inspection-decision',{witnessReport:'empty'}),choice('heard','직공의 설명을 들었지만 옷감은 확인하지 못했다고 구별하기','inspection-decision',{witnessReport:'separated'})]),
  'inspection-decision':turn(1,1,'베틀 앞에서 확인한 일과 지금 들은 말을 바탕으로 공개적으로 답할 차례다. 어떤 말을 하면 행진 준비가 이어지고, 어떤 결정을 하면 아직 시작하지 않을 수 있다. 마음속 생각만으로 사람들에게 내 뜻이 전해지지는 않는다.',[
   choice('admit','내 눈에도 옷감이 보이지 않는다고 밝히기','truth-response',{publicClaim:'empty'}),choice('delay','옷감이 확인되지 않았으니 준비를 멈추기','end',{outcome:'임금은 베틀을 다시 확인한 뒤 준비를 멈췄다. 행진은 아직 시작되지 않았다.'}),choice('praise','아름답다고 공개적으로 말하고 준비를 계속하기','public',{procession:true,publicClaim:'praise'})]),
  'king-hears':turn(2,1,'신하가 행진 중에 들리는 아이와 사람들의 말을 내게 전했다. 나는 베틀 앞에서 아무것도 보지 못했던 일을 떠올린다. 지금 들은 말이 누가 한 말인지, 신하가 직접 확인한 것인지 다시 물을 수도 있다.',[
   choice('ask','신하가 직접 본 것과 사람들에게서 들은 말을 나누어 묻기','minister-public'),choice('answer','지금 들은 말을 바탕으로 내 행동을 정하기','last')]),
  'minister-public':turn(2,0,'임금이 내가 직접 본 것과 거리에서 들은 말을 나누어 물었다. 아이와 사람들이 한 말은 들었다. 내 앞 보고와 베틀에서 실제로 본 일도 함께 떠오른다. 어떤 부분을 분명히 할까?',[
   choice('separate','내가 옷감을 보지 못한 일과 지금 들은 말을 구별해 전하기','last',{publicReport:'separated'}),choice('correct','이전에 확인하지 못한 것을 칭찬한 부분이 있다면 바로잡기','last',{publicReport:'corrected'})]),
  'minister-procession':turn(2,0,'임금은 사람들의 말을 듣고도 행진을 계속하기로 했다. 나는 그 곁에서 걷고 있다. 베틀 앞에서 본 것과 지금 거리에서 들은 말이 떠오른다. 옆에서 걷는 임금에게 내가 확인한 범위를 다시 분명히 말할까, 이대로 따를까?',[
   choice('correct','내가 직접 확인한 것과 확인하지 못한 것을 다시 분명히 말하기','king-final-word',{lateReport:'corrected'}),choice('continue','더 말을 보태지 않고 행진을 따르기','king-final-word',{lateReport:'followed'})]),
  'king-final-word':turn(2,1,'행진을 계속하기로 한 뒤 신하도 행동하고 말을 전했다. 한번 계속 걷겠다고 했어도 방금 들은 말을 다시 생각할 수 있다. 사람들 앞에서 내 뜻을 어떤 행동으로 남길지 마지막으로 정한다.',[
   choice('continue','신하의 말을 들었지만 행진을 끝까지 이어가기','end',{outcome:'임금은 다시 생각할 기회 뒤에도 행진을 이어갔다. 신하의 보고와 임금의 판단이 어떻게 이어졌는지 원작과 견준다.'}),choice('pause','행진을 멈추고 들은 말에 답하기','end',{processionPaused:true,outcome:'임금은 계속 걷다가 신하의 말을 다시 듣고 행진을 멈췄다. 끝까지 행진하는 원작과 달라진 조건을 살핀다.'})])
 });
}

// A scoped refusal is final; it cannot reopen an endless negotiation cycle.
redirect(actionWorks['happy-prince-v1'],'ruby-scope-answer','decline','end',{outcome:'제비는 왕자가 범위를 받아들인 뒤에도 맡기 어렵다고 답했다. 실제 전달은 일어나지 않았고 루비는 남아 있다.'});
