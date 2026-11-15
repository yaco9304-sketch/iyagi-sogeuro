import {writeFileSync} from 'node:fs';
const root=process.cwd();
const {gildongLinkedScenesV1,gildongLinkedScenesV2}=await import(root+'/web/dist/character-experience-data.js');
const {gildongBranchBasis:b}=await import(root+'/web/dist/gildong-branch-basis-data.js');
const {contentDigest}=await import(root+'/web/dist/content-digest.js');
const reasons={
 'gd-end-early':['father','길동이 더 호소하지 않고 물러난다.','꾸중 뒤 물러남이라는 원작 국면을, 학생이 먼저 대화를 멈추는 길로 바꾸었다.','원작에서 아버지가 명한 물러남을 자발적으로 요청한 가상이다.'],
 'gd-leave':['mother','떠나려는 뜻을 직접 밝힌다.','그 뜻을 듣고 크게 놀라 만류한 실제 어머니의 말을 짧게 옮겼다.','체험의 첫 발화는 천대와 떠날 뜻만 전한다. 길산과 초란에 대한 원작 말은 이어 읽는 지면에 별도 요약했다.'],
 'gd-ask':['mother','떠날 마음을 밝히고 어머니의 걱정을 묻는다.','원작에서 놀라고 슬퍼한 대면을 바탕으로 떠나는 말에 놀라 되묻는 반응을 구성했다.','원작의 직접 대사가 아니며 어머니의 모든 동기를 설명하지 않는다.'],
 'gd-pause':['mother','떠날 뜻을 밝히지 않는다.','어머니는 전해지지 않은 뜻을 모르는 상태로 두고 생각할 일이 있는지 묻고 앉도록 권한다.','떠나려는 마음을 즉시 알아차렸다고 가정하지 않는다. 원작에는 이 침묵 분기가 없다.'],
 'gd-hope':['mother','떠나려는 바람을 다시 전한다.','원작에서 뜻을 더 밝힌 뒤에도 어머니가 슬퍼했다는 서술을 유지했다.','말을 잘해서 어머니의 허락을 얻는 성공 판정이 아니다.'],
 'gd-uncertain':['mother','갈 곳을 정하지 못했다고 밝힌다.','기존의 놀람과 슬픔에 더해 방금 들은 불확실성에 걱정을 표하는 가상 반응이다.','걱정이 반드시 커진다는 원작 사실이 아니다. 가능한 해석 하나이며 정답 반응이 아니다.'],
 'gd-stay-today':['mother','오늘은 머무르겠다고 한다.','당일 떠나지 않음만 전달됐으므로 앞으로의 뜻과 신분 제약은 해결하지 않는다.','원작에 없는 당일 유예다. 끝내 떠나지 않는 결말로 확장하지 않는다.'],
};
const endingReasons={
 'left-unsaid':'떠날 뜻을 듣지 못한 어머니는 그 뜻을 모르는 상태로 남긴다. 원작의 떠나겠다는 발화와 비교하도록, 침묵을 허락이나 설득의 성공으로 해석하지 않고 대면만 마친다.',
 'hope-and-worry':'떠나려는 뜻을 들은 어머니가 슬퍼했다는 원작 서술을 유지한다. 학생이 바람을 다시 전해도 그 슬픔과 신분 제약이 해소되었다고 쓰지 않는다.',
 'uncertain-road':'어머니가 원작에서 떠나는 뜻에 놀라고 만류한 반응을 바탕으로, 갈 곳을 정하지 못했다는 새 정보에 걱정을 드러내는 한 가지 가상 반응을 구성했다. 이후 출가의 성패는 확정하지 않는다.',
 'stay-today':'오늘만 머물겠다는 학생 행동에 당일 함께 있자는 반응만 붙였다. 원작의 떠날 뜻과 대조할 수 있도록 하되, 이후에도 떠나지 않는다거나 집안의 갈등이 해결됐다고 확대하지 않는다.',
};
function build(w){
const entries=[];
for(const [node,n] of Object.entries(w.nodes))for(const c of n.choices){
 const old=b.entries.filter(e=>e.node===node&&e.action===c.id);
 if(old.length){for(const e of old)entries.push({...structuredClone(e),snapshot:{...structuredClone(e.snapshot),next:c.next}});continue;}
 const [anchor,change,reason,limit]=reasons[c.id];
 entries.push({id:`${node}/${c.id}/default`,node,action:c.id,after:null,anchors:[anchor],change,reason,limit,preserve:anchor==='father'?'달밤 대화로 호칭·신분 규칙은 바뀌지 않는다.':'어머니는 실제로 들은 말만 안다. 당일 말로 집안 제약·뒤 위협·호칭 허락·실제 출가가 확정되지 않는다.',question:anchor==='father'?'호소를 멈추어도 길동에게 남은 것은 무엇인가?':'아버지와 어머니가 모두 너뿐이 아니라고 하는 말은 어떻게 다르게 들리는가?',reading:anchor==='father'?'honggildong-name':'gildong-leaving-day',snapshot:{reply:c.reply,next:c.next,transition:c.transition||'',listeners:c.listeners||[c.reply.speaker]},review:'pending-literary-review'});
}
return {...structuredClone(b),id:w.version.replace('scenes','basis'),version:w.version,workDigest:contentDigest(w),entries,endings:Object.fromEntries(Object.entries(w.endings).map(([id,e])=>[id,{snapshot:e,anchors:['mother'],review:'pending-literary-review',reason:endingReasons[id],limit:'이 대화의 마무리만이다. 뒤의 호칭 허락과 실제 이별을 학생 선택 결과로 연결하지 않는다.'}]))};
}
writeFileSync(root+'/web/dist/gildong-linked-basis-data.js',[
 ['gildongLinkedBasis',gildongLinkedScenesV1],['gildongLinkedBasisV2',gildongLinkedScenesV2]
].map(([name,work])=>'export const '+name+' = '+JSON.stringify(build(work),null,2)+';\n').join('\n'));
