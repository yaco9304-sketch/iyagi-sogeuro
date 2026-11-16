import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {ensembleWork,ensembleWorks} from '../web/dist/ensemble-content.js';
import {ensembleReadings} from '../web/dist/ensemble-readings.js';
import {ensembleSourcePages} from '../web/dist/ensemble-learning.js';
import {createEnsembleWorld,ensembleChoices,ensembleStep,ensembleNode} from '../web/dist/ensemble-engine.js';
const hash=value=>createHash('sha256').update(value).digest('hex');
const root=new URL('../',import.meta.url),out=new URL('evidence/literature/ensemble-v3/',root);
const bases={
 'palace-draft-v4':{
  sources:['web/dist/tokki-source.js','web/dist/tokki-experience-data-v5r2.js'],
  scope:'기존 토생전 스캔 대조의 표시용 현대어·발췌·시점 제약 재사용. 이번에 원전 스캔을 전편 재독한 기록이 아니다.',
  constraint:'간은 토끼의 주장이다. 자라는 간을 직접 확인하지 못했고 왕의 권한을 대신하지 못한다. 동행 전과 실제 육지 도착을 구별한다.',
  groups:[
   ['필요한 이유와 보고 범위',['need-explain','need-answer','evidence-reply','evidence-report'],'왕의 간 요구·토끼의 장담과 왕의 의심(PDF23·27쪽). 받은 명령·토끼의 말·직접 확인을 분리하는 협의는 가상 확장이다. 질문이 왕의 권한이나 간의 상태를 바꾸지 않는다.'],
   ['동행 전 조건',['travel-condition','turtle-condition'],'왕이 동행을 명한 뒤 실제 육지로 나감(PDF32~35쪽). 자라가 안전을 보장할 수 없음을 밝히는 협의는 새 가정이며, 선택 뒤 출발을 보류하거나 실제로 움직인다.'],
   ['육지에서 전할 말',['return-report','shore-goodbye'],'육지에서 자라의 애원과 토끼의 반전(PDF35~39쪽). 반환 보고를 의논하는 대화는 가상이다. 보고 계획을 왕의 실제 수신·처벌로 만들지 않는다.']
  ]
 },
 'honggildong-v3':{
  sources:['evidence/literature/honggildong.txt'],
  scope:'이전 원고 대조의 보관 전사1080~1135·1210~1280행과 v2 근거 기록을 재사용한다. 새로운 전편 정독이 아니다.',
  constraint:'달밤의 측은함과 꾸지람, 다른 날 어머니의 만류, 집안의 위협 뒤 호부호형 허락과 작별을 구별한다. 짧은 설득으로 신분 제약을 없애지 않는다.',
  groups:[
   ['아버지의 물음과 설명',['gildong-example','father-listening','father-reason','gildong-rule-answer'],'원작의 호칭 호소·측은하나 방자해질까 꾸짖는 서술을 바탕으로 구체적인 물음과 답을 가상으로 구성했다. 듣거나 마음을 되짚는 행동이 호칭 허락은 아니다.'],
   ['어머니가 실제로 듣는 까닭',['gildong-mother-answer','mother-detail','gildong-mother-decision','mother-plan','gildong-plan'],'어머니에게 떠날 뜻을 말하고 만류를 듣는 실제 관계를 바탕으로 설명 범위·앞날 계획을 새로 협의한다. 말하지 않은 위협을 어머니가 아는 것으로 저장하지 않는다. 오늘 머문 선택을 뒤 위협의 원인으로 만들지 않는다.']
  ]
 },
 'happy-prince-v1':{
  sources:['evidence/literature/phase37/happy-prince.txt'],
  scope:'기존 루비·눈·금박 대목 대조를 재사용하고 이번에 전사850~906행 중 금박 전달·관찰 대목을 직접 대조했다.',
  constraint:'왕자는 움직이지 못한다. 제비의 거절·실제 전달·보고를 분리한다. 한쪽 눈 전달과 두 눈 전달 뒤를 구별하고, 사적 관찰은 보고 전 상대에게 공개하지 않는다.',
  groups:[
   ['맡을 범위 협의',['ruby-scope','ruby-scope-answer','ruby-decline-reply','ruby-alternative'],'원작의 하룻밤 부탁·제비의 여행 계획에서 출발한 가상 협의다. 조건 합의가 실제 전달은 아니다. 거절 뒤 도시의 불행이나 제비의 죽음을 벌로 연결하지 않는다.'],
   ['다음 밤 머무름',['ruby-next-plan','ruby-next-reply','ruby-travel-choice','eye-capacity','eye-travel-choice'],'원작에서 떠나려던 제비가 거듭 머무르는 상황을 새로 선택 가능하게 했다. 이미 끝낸 전달이 이후 부탁의 포괄적 동의는 아니다. 남은 눈과 전달 상태를 바꾸지 않는다.'],
   ['작가의 반응 보고',['writer-look','writer-return','writer-prince-reply'],'전사770~783행에서 작가는 후원자가 자신을 알아보았다며 기뻐하지만 보낸 이가 왕자임을 알지 못한다. 제비의 현장 관찰·보고·왕자의 답은 가상 확장이다. 관찰 후 말한 범위까지만 왕자가 듣는다.'],
   ['금박을 전한 뒤',['gold-observe','gold-return','gold-reply','gold-question'],'전사858~890행에서 도시를 보고 보고하며, 금박을 받은 아이들이 웃고 빵이 생겼다고 말한다. 전달 뒤 추가 보고와 질문은 가상이다. 관찰한 행동과 들은 말을 아이들의 전체 심리로 단정하지 않는다.']
  ]
 },
 'everlasting-shirt-v1':{
  sources:['evidence/literature/phase37/shirt.txt'],
  scope:'기존 전사940~1008·1060~1120·1165~1245행 대조를 재사용하고 이번에1180~1245행의 옷 나눔·침묵·어머니 대목을 다시 읽었다.',
  constraint:'첫날의 겉옷과 다음 날의 바지·짚신, 화재·나눔·어머니의 시각 상태 공개를 구별한다. 사적 경계를 지킨 행동에 공개 망신이나 벌을 만들지 않는다.',
  groups:[
   ['수업 참여와 설명 범위',['quiet-question','quiet-answer','teacher-movement','movement-answer','participation-response','participation-step','teacher-follow','private-detail','teacher-private'],'원작의 기운 신발과 탈의 요구·망설임에서 출발해 움직임 시연, 겉옷 참여 허용, 별도 설명 시간을 가상으로 확장했다. 허용 뒤 실제 참여 행동을 받고 응답한다. 설명하지 않은 화재·가족 사정은 교사에게 주지 않는다.'],
   ['옷 나눔을 되묻기',['neighbor-response','shirt-remainder','teacher-understands'],'전사1193~1229행의 이웃 옷 나눔과 한 벌을 두 벌이라 말한 대목이 근거다. 남은 옷을 묻는 순서·설명 범위는 가상으로 고른다. 이웃을 도운 사실만으로 가족 사정 전체를 추론하지 않는다.'],
   ['짐작을 다시 살피기',['mother-sight','teacher-rethink','teacher-boundary'],'전사1229~1240행에서 교사는 어머니가 차림을 보고 알 것이라 묻고, 창남은 어머니가 앞을 못 본다고 밝힌다. 말하기를 미루는 선택과 교사의 사적 경계 존중 응답은 가상 대안이다. 대답 전에는 시각 상태를 공개하지 않는다.']
  ]
 },
 'emperor-clothes-v1':{
  sources:['evidence/literature/phase37/emperor-wikisource.txt'],
  scope:'기존 베틀·보고·행진 대목 대조를 재사용하고 이번에1046~1062행의 아이·군중·임금 속생각과 빈 옷자락을 다시 대조했다.',
  constraint:'빈 베틀과 직공의 주장을 구별한다. 임금과 신하의 두려움은 독자가 아는 서술과 실제 발화를 구별한다. 준비·행진의 결정은 임금에게 있다. 정직한 신하의 사회적 배제는 추가하지 않는다.',
  groups:[
   ['관찰과 검증 계획',['loom-notes','king-verification','minister-plan','king-plan-response'],'옷감을 못 보면서 직공의 무늬·색 설명을 듣는 원작 상황에서 출발한다. 확인 범위를 나누어 보고하고 함께 볼 것을 제안하는 과정은 가상이며, 제안을 실제 확인이나 임금의 결정으로 바꾸지 않는다.'],
   ['발화한 두려움',['minister-pressure','king-pressure'],'직무에 맞지 않는 사람이라 여겨질까 두려워하는 신하의 원작 속생각이 근거다. 두려움을 스스로 말하는 가상 경로에서만 상대가 새로 듣는다. 말하지 않는 경로에서는 관찰 보고로 한정한다.'],
   ['베틀 재확인',['inspection-check','minister-witness','inspection-decision'],'임금 역시 옷감을 보지 못하는 원작 조건을 유지한다. 함께 온 신하에게 본 것을 묻는 대화는 새 가정이다. 비어 있음 공개·준비 중단은 원작과 다른 가능성으로 둔다.'],
   ['행렬에서 다시 답하기',['king-hears','minister-public','minister-procession','king-final-word'],'전사1058~1062행의 군중 외침 뒤에도 행진을 계속하는 원작을 대조한다. 보고를 다시 확인하거나 행진을 멈추는 일은 가상 대안이다. 앞서 진실을 말한 신하에게 거짓말을 했다고 강제하지 않는다.']
  ]
 }
};

const works=[];
for(const [id,work] of Object.entries(ensembleWorks)){
 const previous=ensembleWork(id,'ensemble-v2'),basis=bases[id],keys=[...new Set(Object.values(work.nodes).flatMap(n=>[...n.choices,...(n.variants||[])].flatMap(c=>Object.keys(c.when||{}))))].sort();
 const stateKey=w=>JSON.stringify([w.node,keys.map(k=>[k,w.facts[k]]),w.node==='end'?w.facts.outcome:null]);
 const memo=new Map(),reached=new Set();
 function walk(w,ancestors=new Set()){
  const key=stateKey(w);assert(!ancestors.has(key),`${id}: cycle at ${w.node}`);
  if(memo.has(key))return memo.get(key);
  if(w.node==='end'){assert(w.facts.outcome);memo.set(key,0);return 0;}
  reached.add(w.node);const options=ensembleChoices(w);assert(options.length);
  const length=1+Math.max(...options.map(c=>walk(ensembleStep(w,ensembleNode(w).actor,c.id),new Set([...ancestors,key]))));memo.set(key,length);return length;
 }
 const maxTurns=walk(createEnsembleWorld(id,['a','b']));assert(maxTurns<65);assert.equal(reached.size,Object.keys(work.nodes).length);
 for(const node of Object.keys(work.nodes).filter(key=>!previous.nodes[key]))assert(basis.groups.some(group=>group[1].includes(node)),`${id}/${node}: new node lacks source rationale`);
 const sources=await Promise.all(basis.sources.map(async path=>({path,sha256:hash(await readFile(new URL(path,root)))})));
 const rows=Object.entries(work.nodes).map(([node,n])=>({node,scene:n.scene,actor:work.scenes[n.scene].roles[n.actor],kind:n.kind||'fictional-experience',source:work.scenes[n.scene].source,
  originalContext:work.scenes[n.scene].original,changedFromV2:JSON.stringify(n)!==JSON.stringify(previous.nodes[node]),
  rationale:basis.groups.find(group=>group[1].includes(node))?.[2]||basis.constraint,
  situation:n.text,variants:n.variants||[],choices:n.choices.map(c=>({action:c.id,label:c.label,requires:c.when||{},changes:c.set,next:c.next,visibility:n.private&&!c.public?'self-and-teacher':'pair'}))}));
 works.push({episode:id,title:work.title,sources,readScope:basis.scope,constraint:basis.constraint,groups:basis.groups.map(([title,nodes,rationale])=>({title,nodes,rationale})),
  configuredNodes:rows.length,configuredChoices:rows.reduce((sum,n)=>sum+n.choices.length,0),maxRouteTurns:maxTurns,reachableNodes:reached.size,
  sourceLinks:work.scenes.map((scene,index)=>({scene:index,title:scene.title,pages:ensembleSourcePages(id,'ensemble-v3',index).map(p=>({index:p.index,title:p.title,label:p.label,source:p.source}))})),rows});
}
await mkdir(out,{recursive:true});
await writeFile(new URL('branch-grounding.json',out),JSON.stringify({edition:'ensemble-v3',date:'2026-11-17',classification:'원작의 상황·권한·정보 제약에 연결한 가상 행동·반응. 원작 인용·확정 심리나 학습효과 검증이 아니다.',priorGrounding:['evidence/literature/ensemble-v1/branch-grounding.json','evidence/literature/ensemble-v2/grounding.json'],review:'메인 직접 대조와 구조 검사. 외부 검수 미실시.',works},null,2)+'\n');
await writeFile(new URL('reading-provenance.json',out),JSON.stringify({edition:'ensemble-v3',date:'2026-11-17',legacy:'v1/v2 원작 읽기와 digest 보존. 보충 대목은 v3에서만 연결한다.',translation:'왕자·임금의 새 보충 대목은 보관 영문·덴마크어의 메인 한국어 옮김. 창남 대목은 앞부분 발췌 생략·띄어쓰기 및 어른들게→어른들께 표기 정리. 원본 보존.',readings:Object.keys(ensembleWorks).flatMap(id=>ensembleReadings(id,'ensemble-v3').map((p,index)=>({episode:id,index,...p})))},null,2)+'\n');
console.log(JSON.stringify(works.map(({episode,configuredNodes,configuredChoices,maxRouteTurns,reachableNodes})=>({episode,configuredNodes,configuredChoices,maxRouteTurns,reachableNodes})),null,2));
