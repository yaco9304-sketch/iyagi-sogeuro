import { responseWorks } from './ensemble-content-v4.js';
import { meterize as tokki } from './ensemble-v5/tokki.js';
import { meterize as honggildong } from './ensemble-v5/honggildong.js';
import { meterize as shirt } from './ensemble-v5/shirt.js';
import { meterize as emperor } from './ensemble-v5/emperor.js';

// ensemble-v5 adds meters, key facts and meter-driven endings. 행복한 왕자 is below; each other work
// has its own module in ./ensemble-v5/. v4 stays as published for saved rooms.
export const meterWorks = structuredClone(responseWorks);
tokki(meterWorks['palace-draft-v4']);
honggildong(meterWorks['honggildong-v3']);
shirt(meterWorks['everlasting-shirt-v1']);
emperor(meterWorks['emperor-clothes-v1']);

// Sources cited below are line numbers of evidence/literature/phase37/happy-prince.txt
// (Wilde, The Happy Prince, Gutenberg 902), the transcript the v3 scene sources already cite.
// `basis.interpretive` marks game-design simplifications that the original does not state.
const prince = meterWorks['happy-prince-v1'];

// Ported from the three-nights prototype (experiments/prince-three-nights.js: ruby 1, eyes 2, then
// the gold), with the swallow's nights as the second cost.
prince.meters = [
 {key:'treasure', label:'왕자의 보석·금박', min:0, max:4, start:4,
  units:['금박','사파이어','사파이어','루비'],
  meaning:'왕자가 하나를 내줄 때마다 줄어요. 두 눈의 사파이어가 모두 빠지면 왕자는 도시를 볼 수 없어요.',
  basis:{source:'450~451행 금박·사파이어 두 눈·칼자루의 루비, 651행 루비, 748~764행 첫 눈, 811~824행 남은 눈, 879~886행 금박', interpretive:'금박은 여러 장이지만 한 칸으로 셌다.'}},
 {key:'nights', label:'제비가 머문 밤', min:0, max:4, start:0,
  meaning:'제비가 이집트로 떠나지 않고 왕자 곁에서 보낸 밤이에요. 늘어날수록 여행은 늦어지고 겨울은 가까워져요.',
  basis:{source:'643~644행 “하룻밤 머물러”, 743행 “하룻밤 더”, 815행 “하룻밤 더”, 794~795행 겨울과 눈, 900행 점점 추워짐', interpretive:'금박을 나누는 동안을 한 밤으로 셌다.'}}
];

prince.keyFacts = [
 {label:'왕자의 눈', otherwise:'두 눈의 사파이어로 도시를 본다',
  cases:[{when:{treasure:{lte:1}}, text:'두 눈을 모두 내주어 도시를 볼 수 없다'},
   {when:{treasure:{lte:2}}, text:'한쪽 눈만 남아 있다'}]},
 {label:'제비의 여행', otherwise:'친구들을 따라 이집트로 가는 길이다',
  cases:[{when:{staying:true}, text:'이집트에 가지 않고 왕자 곁에 남기로 했다'},
   {when:{nights:{gte:1}}, text:'이집트로 가는 길을 미루고 있다'}]},
 {label:'왕자의 것을 받은 사람', otherwise:'아직 없다',
  cases:[{when:{goldGiven:true}, text:'어머니 · 작가 · 성냥팔이 소녀 · 거리의 아이들'},
   {when:{eyesGiven:2}, text:'어머니 · 작가 · 성냥팔이 소녀'},
   {when:{eyesGiven:1}, text:'어머니 · 작가'},
   {when:{rubyDelivered:true}, text:'바느질하는 어머니'}]}
];

const effect = (node, choice, set) => {
 const target = prince.nodes[node].choices.find(c => c.id === choice);
 if (!target) throw Error(`${node}/${choice}`);
 target.set = {...target.set, ...set};
};
// Each gift costs the statue one piece (651, 764, 824, 885~886행).
effect('ruby-deliver', 'deliver', {treasure:{add:-1}, nights:{add:1}}); // 643~651행: one night as messenger, the ruby out of the sword.
for (const node of ['eye-answer', 'eye-final']) effect(node, 'deliver', {treasure:{add:-1}});
effect('last-answer', 'deliver', {treasure:{add:-1}});
effect('gold-answer', 'give', {treasure:{add:-1}, nights:{add:1}});
// Agreeing to wait another night (743, 815행).
for (const node of ['ruby-next-plan', 'ruby-travel-choice']) effect(node, 'stay', {nights:{add:1}});
effect('eye-travel-choice', 'stay', {nights:{add:1}});

// v4 let the prince's thanks lead straight into the third night, so the swallow never agreed to it.
// In the original the swallow says “I will stay with you one night longer” (815행) before the last eye;
// v5 routes that thanks through the swallow's own choice so every night on the meter is one it chose.
const thanks = prince.nodes['writer-prince-reply'].choices.find(c => c.id === 'heard');
thanks.next = 'eye-travel-choice';
thanks.set = {...thanks.set, thankedForWriter:true};
prince.nodes['eye-travel-choice'].variants = [{
 when:{thankedForWriter:true},
 text:'왕자가 작가에게 다녀온 일을 듣고 고맙다고 했다. 왕자에게는 이제 한쪽 눈만 남아 있다. 바람은 어제보다 차고, 친구들은 이집트에서 나를 기다린다. 오늘 밤도 이곳에 머물지, 이제 길을 떠날지는 내가 정한다.'
}];

// Endings are chosen by the two meters at the end. Each names what the characters gave up, not a grade.
prince.endings = [
 {id:'kept', when:{treasure:{gte:4}}, title:'그대로 빛나는 왕자',
  text:'왕자의 칼자루에는 루비가, 두 눈에는 사파이어가 그대로 있다. 제비는 왕자의 심부름으로 머문 밤이 없다. 아무것도 잃지 않았지만, 바느질하는 어머니의 방에도 아무것도 닿지 않았다.',
  basis:{source:'606~610행 바느질하는 어머니와 열이 나는 아이', interpretive:'원작에 없는 갈래다. 보석을 보내지 않았을 때를 가정했다.'}},
 {id:'journey', when:{treasure:{gte:2, lte:3}, nights:{lte:2}}, title:'아직 이집트로 갈 수 있는 제비',
  text:'왕자는 보석을 내주었지만 아직 한쪽 눈 이상으로 도시를 볼 수 있다. 제비가 머문 밤은 두 밤을 넘지 않았다. 제비의 여행은 늦어졌지만 겨울이 오기 전에 떠날 수 있다.',
  basis:{source:'684~686행 첫 밤 뒤, 743~764행 둘째 밤', interpretive:'원작의 제비는 남는다. 그 전에 떠났을 때를 가정했다.'}},
 {id:'third-night', when:{treasure:{gte:2, lte:3}, nights:{gte:3}}, title:'한쪽 눈과 세 번째 밤',
  text:'제비는 세 번째 밤까지 왕자 곁에 머물렀다. 왕자에게는 한쪽 눈이 남아 도시를 볼 수 있다. 머문 밤만큼 겨울은 가까워졌고, 제비는 아직 이집트로 가지 않았다.',
  basis:{source:'794~795행 겨울과 눈, 815~817행 셋째 밤', interpretive:'원작에서는 이 밤에 남은 눈도 보낸다. 눈을 남겼을 때를 가정했다.'}},
 {id:'blind', when:{treasure:{gte:1, lte:1}}, title:'앞을 볼 수 없는 왕자 곁에',
  text:'왕자는 두 눈을 모두 내주어 이제 도시를 볼 수 없다. 제비는 이집트 대신 왕자 곁에 남았다. 왕자는 제비가 전해 주는 말로만 도시를 알 수 있다.',
  basis:{source:'831~832행 “You are blind now, so I will stay with you always.”', interpretive:false}},
 {id:'grey', when:{treasure:{lte:0}}, title:'잿빛이 된 왕자와 추워지는 제비',
  text:'금박까지 모두 나누어 왕자는 칙칙한 잿빛이 되었다. 거리의 아이들은 빵이 생겼다고 외쳤다. 제비가 머문 밤은 길어졌고, 눈과 서리가 오면서 제비는 점점 추워진다.',
  basis:{source:'885~889행 금박과 잿빛·빵, 893~900행 눈·서리·점점 추워지는 제비', interpretive:false}}
];
